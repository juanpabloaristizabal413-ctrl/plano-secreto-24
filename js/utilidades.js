/* =====================================================================
   utilidades.js · helpers de DOM, toasts, modales, efectos y fotos
   ===================================================================== */

export const $ = (selector, raiz = document) => raiz.querySelector(selector);
export const $$ = (selector, raiz = document) => [...raiz.querySelectorAll(selector)];

export const reduceMovimiento = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Crea un elemento: el('div', { class: 'x', onclick: fn }, 'texto', otroNodo) */
export function el(etiqueta, props = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(props || {})) {
    if (valor === null || valor === undefined || valor === false) continue;
    if (clave === 'class') nodo.className = valor;
    else if (clave === 'dataset') Object.assign(nodo.dataset, valor);
    else if (clave === 'style' && typeof valor === 'object') Object.assign(nodo.style, valor);
    else if (clave.startsWith('on') && typeof valor === 'function') nodo.addEventListener(clave.slice(2), valor);
    else if (clave === 'texto') nodo.textContent = valor;
    else if (valor === true) nodo.setAttribute(clave, '');
    else nodo.setAttribute(clave, valor);
  }
  for (const hijo of hijos.flat()) {
    if (hijo === null || hijo === undefined || hijo === false) continue;
    nodo.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  }
  return nodo;
}

export const azar = (min, max) => Math.random() * (max - min) + min;
export const azarEntero = (min, max) => Math.floor(azar(min, max + 1));
export const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)];
export function barajar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function formatearFecha(fecha, opciones = { day: 'numeric', month: 'long', year: 'numeric' }) {
  try { return new Date(fecha).toLocaleDateString('es-CO', opciones); }
  catch (e) { return String(fecha); }
}

export function vibrar(patron = 30) {
  try { if (navigator.vibrate) navigator.vibrate(patron); } catch (e) { /* nada */ }
}

/* ---------- Toasts ---------- */
export function toast(texto, { icono = '💗', duracion = 4000, accion = null } = {}) {
  const contenedor = $('#toasts');
  if (!contenedor) return;
  const nodo = el('div', { class: 'toast', role: 'status' },
    el('span', { class: 'toast__icono' }, icono),
    el('span', { class: 'toast__texto' }, texto)
  );
  if (accion) {
    nodo.append(el('button', {
      class: 'boton', type: 'button',
      onclick: () => { accion.fn(); cerrar(); }
    }, accion.texto));
  }
  contenedor.append(nodo);
  // máximo 3 en pantalla
  while (contenedor.children.length > 3) contenedor.firstElementChild.remove();
  let cerrado = false;
  function cerrar() {
    if (cerrado) return;
    cerrado = true;
    nodo.classList.add('saliendo');
    setTimeout(() => nodo.remove(), 320);
  }
  if (duracion > 0) setTimeout(cerrar, duracion);
  return cerrar;
}

/* ---------- Copiar al portapapeles (con respaldo) ---------- */
export async function copiarTexto(texto) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch (e) { /* uso el respaldo */ }
  const area = el('textarea', { style: { position: 'fixed', opacity: '0', top: '0' } });
  area.value = texto;
  document.body.append(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  area.remove();
  return ok;
}

/* ---------- Modales accesibles ---------- */
let ultimoFoco = null;
const pilaModales = [];

export function abrirModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  ultimoFoco = document.activeElement;
  modal.hidden = false;
  pilaModales.push(modal);
  document.body.style.overflow = 'hidden';
  const enfocable = modal.querySelector('[data-cerrar], button, [href], input, textarea');
  if (enfocable) setTimeout(() => enfocable.focus({ preventScroll: true }), 30);
}

export function cerrarModal(id) {
  const modal = typeof id === 'string' ? document.getElementById(id) : id;
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  const i = pilaModales.indexOf(modal);
  if (i >= 0) pilaModales.splice(i, 1);
  if (!pilaModales.length) document.body.style.overflow = '';
  modal.dispatchEvent(new CustomEvent('cerrado'));
  if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus({ preventScroll: true });
}

export function prepararModales() {
  document.addEventListener('click', (e) => {
    const botonCerrar = e.target.closest('[data-cerrar]');
    if (botonCerrar) { cerrarModal(botonCerrar.closest('.modal')); return; }
    if (e.target.classList && e.target.classList.contains('modal') && !e.target.classList.contains('lightbox')) {
      cerrarModal(e.target); // clic en el fondo oscuro
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pilaModales.length) cerrarModal(pilaModales[pilaModales.length - 1]);
  });
}

export function mostrarMensaje(titulo, contenido, emoji = '💌') {
  $('#mensaje-titulo').textContent = titulo;
  $('#mensaje-emoji').textContent = emoji;
  const cuerpo = $('#mensaje-cuerpo');
  cuerpo.replaceChildren();
  const parrafos = Array.isArray(contenido) ? contenido : [contenido];
  parrafos.forEach((p) => cuerpo.append(p instanceof Node ? p : el('p', {}, p)));
  abrirModal('modal-mensaje');
}

export function confirmar(texto, { si = 'Sí', no = 'Mejor no' } = {}) {
  return new Promise((resolver) => {
    $('#confirmar-texto').textContent = texto;
    const botonSi = $('#confirmar-si');
    const botonNo = $('#confirmar-no');
    botonSi.textContent = si;
    botonNo.textContent = no;
    const modal = $('#modal-confirmar');
    const terminar = (valor) => {
      botonSi.onclick = botonNo.onclick = null;
      modal.removeEventListener('cerrado', alCerrar);
      cerrarModal('modal-confirmar');
      resolver(valor);
    };
    const alCerrar = () => resolver(false);
    botonSi.onclick = () => terminar(true);
    botonNo.onclick = () => terminar(false);
    modal.addEventListener('cerrado', alCerrar, { once: true });
    abrirModal('modal-confirmar');
  });
}

/* ---------- Efectos: lluvia de corazones, confeti y estallidos ---------- */
export function lluvia({ cantidad = 36, emojis = ['💗', '💖', '💕', '❤️', '✨', '💘'], duracion = [2.6, 4.6] } = {}) {
  const capa = $('#capa-efectos');
  if (!capa) return;
  const total = reduceMovimiento() ? Math.min(8, cantidad) : cantidad;
  for (let i = 0; i < total; i++) {
    const dur = azar(duracion[0], duracion[1]);
    const nodo = el('span', {
      class: 'efecto',
      style: {
        left: azar(0, 100) + 'vw',
        animationDelay: azar(0, 1.2) + 's',
        '--dur': dur + 's'
      }
    }, elegir(emojis));
    nodo.style.setProperty('--dur', dur + 's');
    nodo.style.setProperty('--tam', azarEntero(18, 38) + 'px');
    nodo.style.setProperty('--dx', azarEntero(-80, 80) + 'px');
    nodo.style.setProperty('--giro', azarEntero(-360, 360) + 'deg');
    capa.append(nodo);
    setTimeout(() => nodo.remove(), (dur + 1.4) * 1000);
  }
}

export const confeti = () => lluvia({ cantidad: 60, emojis: ['🎉', '✨', '🎊', '💗', '⭐', '🎄'] });

export function estallido(x, y, emojis = ['💗', '💖', '✨']) {
  const capa = $('#capa-efectos');
  if (!capa) return;
  for (let i = 0; i < 12; i++) {
    const angulo = (Math.PI * 2 * i) / 12;
    const distancia = azar(50, 110);
    const nodo = el('span', { class: 'efecto efecto--estallido' }, elegir(emojis));
    nodo.style.setProperty('--x', x + 'px');
    nodo.style.setProperty('--y', y + 'px');
    nodo.style.setProperty('--dx', Math.cos(angulo) * distancia + 'px');
    nodo.style.setProperty('--dy', Math.sin(angulo) * distancia + 'px');
    nodo.style.setProperty('--tam', azarEntero(16, 26) + 'px');
    capa.append(nodo);
    setTimeout(() => nodo.remove(), 1200);
  }
}

/* =====================================================================
   FOTOS CON RESPALDO AUTOMÁTICO
   Si una foto aún no existe, en vez de una imagen rota se muestra una
   tarjeta bonita que dice exactamente dónde ponerla.
   ===================================================================== */
export function crearMarcador(ruta) {
  const nombre = String(ruta || '').split('/').pop() || 'foto.jpg';
  return el('div', { class: 'foto-marcador', role: 'img', 'aria-label': 'Espacio para la foto ' + nombre },
    el('span', { class: 'foto-marcador__icono' }, '📷'),
    el('span', { class: 'foto-marcador__titulo' }, 'Aquí va una foto nuestra'),
    el('code', {}, 'para-mi-pareja/' + ruta)
  );
}

/** Conecta una <img> para que, si falla, muestre el marcador. Funciona aunque el error ya haya ocurrido. */
export function protegerImagen(img) {
  if (!img || img.dataset.protegida) return;
  img.dataset.protegida = '1';
  const reemplazar = () => {
    if (img.dataset.fallo) return;
    const ruta = (img.getAttribute('src') || '').replace(/^\.\//, '');
    img.dataset.fallo = '1';
    img.style.display = 'none';
    img.parentElement && img.parentElement.append(crearMarcador(ruta));
  };
  img.addEventListener('error', reemplazar, { once: true });
  if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) reemplazar();
}

/** Crea un contenedor .polaroid__foto con imagen protegida */
export function fotoProtegida(ruta, alt = 'Recuerdo', { lazy = true } = {}) {
  const contenedor = el('div', { class: 'polaroid__foto' });
  /* [FOTO: cualquier ruta de assets/fotos/ que venga de data/recuerdos.json] */
  const img = el('img', {
    alt,
    loading: lazy ? 'lazy' : 'eager',
    decoding: 'async',
    draggable: 'false'
  });
  contenedor.append(img);
  protegerImagen(img);
  img.src = './' + String(ruta).replace(/^\.\//, '');
  return contenedor;
}

export function polaroid({ imagen, pie, fecha, clase = '', lazy = true }) {
  return el('figure', { class: ('polaroid ' + clase).trim() },
    fotoProtegida(imagen, pie || 'Recuerdo', { lazy }),
    el('figcaption', { class: 'polaroid__pie' },
      pie || '',
      fecha ? el('span', { class: 'polaroid__fecha' }, fecha) : null
    )
  );
}
