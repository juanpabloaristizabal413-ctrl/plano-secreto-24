/* =====================================================================
   red.js · conexión (con/sin internet), Service Worker, caché offline,
            indicador de archivos listos, música e instalación
   ===================================================================== */
import { $, $$, toast, abrirModal } from './utilidades.js';
import { estado, emitir, desbloquear, todasLasFotos, almacen } from './estado.js';

const CACHE_BASE = self.PMP_CACHE_BASE || 'pmp-base';
const CACHE_RECUERDOS = self.PMP_CACHE_RECUERDOS || 'pmp-recuerdos';
const ARCHIVOS_BASE = self.PMP_ARCHIVOS_BASE || ['./', './index.html'];
const hayCache = 'caches' in window;

/* =====================================================================
   1) MODO CON / SIN INTERNET
   Truco para probar: agrega ?modo=offline o ?modo=online a la URL.
   ===================================================================== */
function modoForzado() {
  const valor = new URLSearchParams(location.search).get('modo');
  return valor === 'offline' || valor === 'online' ? valor : null;
}

function calcularModo() {
  return modoForzado() || (navigator.onLine === false ? 'offline' : 'online');
}

function aplicarModo(modo, { inicial = false } = {}) {
  const cambio = estado.modo !== modo;
  estado.modo = modo;
  document.body.classList.toggle('modo-offline', modo === 'offline');
  document.body.classList.toggle('modo-online', modo === 'online');
  if (modo === 'offline') desbloquear('modoSecreto');
  if (cambio || inicial) emitir('modo', modo);
  if (cambio && !inicial) {
    if (modo === 'offline') {
      toast('Sin internet: se abrió tu rincón secreto 🌙 Sin prisa, mi cielo.', { icono: '🤫', duracion: 5500 });
      if (!location.hash || location.hash === '#inicio') setTimeout(() => irA('secreto'), 600);
    } else {
      toast('Volvió el internet: la historia, la galería y los planes están de vuelta.', { icono: '🌐' });
    }
  }
}

function irA(id) {
  const destino = document.getElementById(id);
  if (destino) destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function iniciarRed() {
  aplicarModo(calcularModo(), { inicial: true });
  window.addEventListener('online', () => aplicarModo(calcularModo()));
  window.addEventListener('offline', () => aplicarModo(calcularModo()));
}

/* =====================================================================
   2) SERVICE WORKER + ACTUALIZACIONES
   ===================================================================== */
let registro = null;
let recargarAlCambiar = false;

export async function registrarSW() {
  if (!('serviceWorker' in navigator)) {
    console.info('[red] Este navegador no soporta Service Worker.');
    return null;
  }
  if (location.protocol === 'file:') return null;
  try {
    registro = await navigator.serviceWorker.register('./sw.js', { scope: './' });

    const avisarActualizacion = () =>
      toast('Hay una versión nueva de tu regalito 🎁', {
        icono: '✨',
        duracion: 0,
        accion: { texto: 'Actualizar', fn: aplicarActualizacion }
      });

    if (registro.waiting && navigator.serviceWorker.controller) avisarActualizacion();
    registro.addEventListener('updatefound', () => {
      const nuevo = registro.installing;
      if (!nuevo) return;
      nuevo.addEventListener('statechange', () => {
        if (nuevo.state === 'installed' && navigator.serviceWorker.controller) avisarActualizacion();
        if (nuevo.state === 'activated') actualizarIndicadorCache();
      });
    });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (recargarAlCambiar) location.reload();
    });

    navigator.serviceWorker.ready.then(() => setTimeout(actualizarIndicadorCache, 800));
    return registro;
  } catch (error) {
    console.warn('[red] No se pudo registrar el Service Worker:', error);
    return null;
  }
}

function aplicarActualizacion() {
  if (registro && registro.waiting) {
    recargarAlCambiar = true;
    registro.waiting.postMessage({ tipo: 'SALTAR_ESPERA' });
  } else {
    location.reload();
  }
}

/* =====================================================================
   3) INDICADOR: "X archivos listos sin internet"
   ===================================================================== */
export async function contarCache() {
  if (!hayCache) return { total: 0, base: 0, fotos: 0, musica: false };
  const urls = new Set();
  let fotos = 0;
  let musica = false;
  const nombres = (await caches.keys()).filter((n) => n.startsWith('pmp-'));
  for (const nombre of nombres) {
    const cache = await caches.open(nombre);
    const claves = await cache.keys();
    for (const peticion of claves) {
      const url = peticion.url.split('?')[0];
      if (urls.has(url)) continue;
      urls.add(url);
      if (url.includes('/assets/fotos/')) fotos++;
      if (url.endsWith('.mp3')) musica = true;
    }
  }
  return { total: urls.size, base: urls.size - fotos - (musica ? 1 : 0), fotos, musica };
}

export async function actualizarIndicadorCache() {
  const destinos = [$('#estado-cache'), $('#estado-cache-pie')].filter(Boolean);
  if (!hayCache) {
    destinos.forEach((d) => { d.textContent = '📦 Este navegador no permite guardar para ver sin internet'; });
    return;
  }
  try {
    const { total, fotos, musica } = await contarCache();
    const texto = total
      ? `📦 ${total} archivos listos sin internet · ${fotos} foto${fotos === 1 ? '' : 's'}${musica ? ' · 🎵 música' : ''}`
      : '📦 Aún no hay archivos guardados sin internet';
    destinos.forEach((d) => {
      d.textContent = texto;
      d.classList.toggle('listo', total >= ARCHIVOS_BASE.length - 1);
    });
    emitir('cache', { total, fotos, musica });
  } catch (e) {
    destinos.forEach((d) => { d.textContent = '📦 No pude revisar la caché'; });
  }
}

/* =====================================================================
   4) GUARDAR TODO (progreso real, tolerante a fotos que no existen)
   ===================================================================== */
let guardando = false;

async function guardarUno(url, nombreCache, forzar) {
  const cache = await caches.open(nombreCache);
  if (!forzar) {
    const ya = await cache.match(url, { ignoreSearch: true });
    if (ya) return 'ya';
  }
  try {
    const respuesta = await fetch(url, { cache: forzar ? 'reload' : 'no-cache' });
    if (!respuesta.ok) return 'falta';
    await cache.put(url, respuesta);
    return 'ok';
  } catch (e) {
    return 'error';
  }
}

export async function guardarTodo({ forzar = false, alProgresar = () => {} } = {}) {
  if (!hayCache) throw new Error('Este navegador no soporta Cache Storage');
  if (guardando) return null;
  guardando = true;

  // Pedimos al navegador que no borre la caché si se llena el celular
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { /* nada */ }

  const absoluta = (ruta) => new URL(ruta, location.href).href;
  const tareas = [
    ...ARCHIVOS_BASE.map((r) => ({ url: absoluta(r), cache: CACHE_BASE, tipo: 'base' })),
    ...todasLasFotos().map((f) => ({ url: absoluta('./' + f.imagen), cache: CACHE_RECUERDOS, tipo: 'foto' })),
    { url: absoluta('./' + (estado.datos.config.musica || 'assets/musica.mp3')), cache: CACHE_RECUERDOS, tipo: 'musica' }
  ];

  const resumen = { total: tareas.length, hechos: 0, ok: 0, ya: 0, faltan: [], errores: 0 };
  let indice = 0;
  async function trabajador() {
    while (indice < tareas.length) {
      const tarea = tareas[indice++];
      const resultado = await guardarUno(tarea.url, tarea.cache, forzar);
      resumen.hechos++;
      if (resultado === 'ok') resumen.ok++;
      else if (resultado === 'ya') resumen.ya++;
      else if (resultado === 'falta') resumen.faltan.push({ ...tarea, nombre: tarea.url.split('/').pop() });
      else resumen.errores++;
      alProgresar({ ...resumen, actual: tarea.url.split('/').pop() });
    }
  }
  try {
    await Promise.all([trabajador(), trabajador(), trabajador(), trabajador()]);
    almacen.guardar('ultimoGuardado', Date.now());
    if (resumen.errores === 0) desbloquear('guardado');
  } finally {
    guardando = false;
    actualizarIndicadorCache();
  }
  return resumen;
}

/** Fuerza: busca nueva versión del SW, vuelve a descargar todo y aplica la actualización */
export async function forzarActualizacion(alProgresar) {
  if (registro) { try { await registro.update(); } catch (e) { /* sin red */ } }
  const resumen = await guardarTodo({ forzar: true, alProgresar });
  if (registro && registro.waiting) aplicarActualizacion();
  return resumen;
}

/** ¿Está esta ruta disponible sin internet? */
export async function estaEnCache(ruta) {
  if (!hayCache) return false;
  try {
    const r = await caches.match(new URL('./' + ruta.replace(/^\.\//, ''), location.href).href, { ignoreSearch: true });
    return Boolean(r && r.ok);
  } catch (e) {
    return false;
  }
}

export function prepararGuardado() {
  const boton = $('#btn-guardar-todo');
  const botonForzar = $('#btn-forzar-actualizacion');
  const barra = $('#barra-guardado');
  const texto = $('#texto-guardado');
  const resumenNodo = $('#resumen-guardado');
  if (!boton) return;

  const ultimo = almacen.leer('ultimoGuardado', null);
  if (ultimo) texto.textContent = 'Último guardado: ' + new Date(ultimo).toLocaleString('es-CO');

  const progreso = (r) => {
    const porcentaje = Math.round((r.hechos / r.total) * 100);
    barra.style.width = porcentaje + '%';
    texto.textContent = `Guardando ${r.hechos} de ${r.total} (${porcentaje}%) · ${r.actual}`;
  };

  const ejecutar = async (forzar) => {
    if (!hayCache) { toast('Este navegador no permite guardar para ver sin internet. Prueba con Chrome o Safari.', { icono: '😕' }); return; }
    if (estado.modo === 'offline' || !navigator.onLine) { toast('Necesitas internet para guardar, mi cielo.', { icono: '📶' }); return; }
    boton.disabled = true;
    botonForzar.disabled = true;
    resumenNodo.textContent = '';
    try {
      const r = forzar ? await forzarActualizacion(progreso) : await guardarTodo({ alProgresar: progreso });
      if (!r) return;
      const fotosFaltantes = r.faltan.filter((f) => f.tipo === 'foto').length;
      const musicaFalta = r.faltan.some((f) => f.tipo === 'musica');
      texto.textContent = `¡Listo! ${r.ok + r.ya} de ${r.total} archivos guardados en tu celular 💗`;
      const partes = [];
      if (fotosFaltantes) partes.push(`${fotosFaltantes} foto${fotosFaltantes === 1 ? '' : 's'} aún no existe${fotosFaltantes === 1 ? '' : 'n'} (se verá una tarjeta bonita en su lugar)`);
      if (musicaFalta) partes.push('todavía no hay canción en assets/musica.mp3');
      if (r.errores) partes.push(`${r.errores} archivo(s) no se pudieron descargar, intenta otra vez`);
      resumenNodo.textContent = partes.length ? 'Nota: ' + partes.join(' · ') + '.' : 'Todo perfecto. Ya puedes activar el modo avión y buscar el rincón secreto 🤫';
      toast(forzar ? 'Actualizado y guardado de nuevo ✨' : 'Todo guardado. Prueba el modo avión 🤫', { icono: '📥' });
    } catch (e) {
      texto.textContent = 'No se pudo guardar: ' + e.message;
    } finally {
      boton.disabled = false;
      botonForzar.disabled = false;
    }
  };

  boton.addEventListener('click', () => ejecutar(false));
  botonForzar.addEventListener('click', () => ejecutar(true));
  actualizarIndicadorCache();
}

/* =====================================================================
   5) MÚSICA OPCIONAL (falla en silencio si no existe assets/musica.mp3)
   ===================================================================== */
export function prepararMusica() {
  const audio = $('#audio-musica');
  const boton = $('#btn-musica');
  if (!audio || !boton) return;
  let disponible = true;
  audio.volume = 0.55;

  const marcarNoDisponible = () => {
    disponible = false;
    boton.classList.remove('sonando');
    boton.classList.add('apagado');
    boton.title = 'Pon una canción en assets/musica.mp3';
  };
  audio.addEventListener('error', marcarNoDisponible);
  audio.addEventListener('play', () => boton.classList.add('sonando'));
  audio.addEventListener('pause', () => boton.classList.remove('sonando'));

  boton.addEventListener('click', async () => {
    if (!disponible) {
      toast('Aún no hay canción. El programador debe ponerla en assets/musica.mp3 🎵', { icono: '🎵' });
      return;
    }
    if (audio.paused) {
      try {
        if (audio.preload === 'none') { audio.preload = 'auto'; audio.load(); }
        await audio.play();
      } catch (e) {
        marcarNoDisponible();
      }
    } else {
      audio.pause();
    }
  });
}

/* =====================================================================
   6) INSTALACIÓN (Android/Chrome e iPhone/Safari)
   ===================================================================== */
let eventoInstalar = null;

export function esIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function estaInstalada() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function mostrarPanel(plataforma) {
  $$('#modal-instalar .pestana').forEach((p) => p.classList.toggle('activa', p.dataset.plataforma === plataforma));
  $$('#modal-instalar .instalar__panel').forEach((p) => { p.hidden = p.dataset.panel !== plataforma; });
}

export function prepararInstalacion() {
  const botonAndroid = $('#btn-instalar-android');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    eventoInstalar = e;
    botonAndroid.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    eventoInstalar = null;
    toast('¡Instalada! Búscame en tu pantalla de inicio 💗', { icono: '📲' });
  });

  const abrir = () => {
    mostrarPanel(esIOS() ? 'ios' : 'android');
    abrirModal('modal-instalar');
  };
  $('#btn-instalar').addEventListener('click', abrir);
  $('#btn-abrir-instalar').addEventListener('click', abrir);
  $$('#modal-instalar .pestana').forEach((p) => p.addEventListener('click', () => mostrarPanel(p.dataset.plataforma)));

  botonAndroid.addEventListener('click', async () => {
    if (!eventoInstalar) return;
    eventoInstalar.prompt();
    try { await eventoInstalar.userChoice; } catch (e) { /* nada */ }
    eventoInstalar = null;
    botonAndroid.hidden = true;
  });

  if (estaInstalada()) {
    $('#btn-instalar').hidden = true;
  }
}
