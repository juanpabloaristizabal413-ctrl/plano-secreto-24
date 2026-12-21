/* =====================================================================
   galeria.js · línea de tiempo, galería Polaroid, lightbox con zoom,
                swipe táctil, autoplay y visor de fotos sin internet
   ---------------------------------------------------------------------
   Las fotos se leen de data/recuerdos.json. Para agregar fotos:
   1. Copia tus archivos a para-mi-pareja/assets/fotos/
   2. En recuerdos.json → "fotos", agrega: { "id": "foto25", "imagen": "assets/fotos/foto25.jpg", ... }
   /* [FOTO: foto01.jpg … foto24.jpg → assets/fotos/] *\/
   ===================================================================== */
import { $, $$, el, polaroid, fotoProtegida, toast, abrirModal, cerrarModal } from './utilidades.js';
import { estado, todasLasFotos, escuchar } from './estado.js';
import { estaEnCache } from './red.js';

const POR_PAGINA = 24;          // con 100+ fotos se cargan de a 24 ("Ver más")
const INTERVALO_AUTOPLAY = 3800;

let categoriaActual = 'todas';
let efectoActual = 'normal';
let pagina = 1;
let fotosFiltradas = [];

/* =====================================================================
   LÍNEA DE TIEMPO
   ===================================================================== */
export function renderLineaTiempo() {
  const lista = $('#linea-tiempo');
  if (!lista) return;
  lista.replaceChildren();
  const capitulos = estado.datos.capitulos;
  if (!capitulos.length) {
    lista.append(el('li', { class: 'vacio' }, 'Agrega capítulos en data/recuerdos.json → "capitulos".'));
    return;
  }
  capitulos.forEach((cap, i) => {
    /* [FOTO: capitulo01.jpg … capitulo08.jpg] */
    const foto = polaroid({ imagen: cap.imagen, pie: cap.titulo, clase: 'polaroid--capitulo' });
    foto.tabIndex = 0;
    foto.addEventListener('click', () => abrirLightbox(capitulos.map((c) => ({ imagen: c.imagen, pie: c.titulo, fecha: c.fecha })), i));
    lista.append(el('li', { class: 'capitulo revelar' },
      el('div', { class: 'capitulo__punto', 'aria-hidden': 'true' }, cap.emoji || '💗'),
      el('div', { class: 'capitulo__texto' },
        el('p', { class: 'capitulo__numero' }, 'Capítulo ' + (cap.numero || i + 1)),
        el('p', { class: 'capitulo__fecha' }, cap.fecha || ''),
        el('h3', {}, cap.titulo),
        el('p', {}, cap.texto)
      ),
      el('div', { class: 'capitulo__foto' }, foto)
    ));
  });
}

/* =====================================================================
   GALERÍA POLAROID
   ===================================================================== */
export function iniciarGaleria() {
  renderFiltros();
  renderGaleria();

  $$('#filtros-efecto .chip').forEach((chip) => chip.addEventListener('click', () => {
    efectoActual = chip.dataset.efecto;
    $$('#filtros-efecto .chip').forEach((c) => c.classList.toggle('activo', c === chip));
    $('#galeria-grilla').dataset.efecto = efectoActual;
    $('#lightbox-marco').dataset.efecto = efectoActual;
  }));

  $('#btn-ver-mas').addEventListener('click', () => { pagina++; renderGaleria({ agregar: true }); });
  $('#btn-presentacion').addEventListener('click', () => {
    if (!fotosFiltradas.length) { toast('Todavía no hay fotos en esta categoría.', { icono: '📷' }); return; }
    abrirLightbox(fotosFiltradas, 0, { autoplay: true });
  });

  prepararLightbox();
}

function renderFiltros() {
  const contenedor = $('#filtros-categoria');
  contenedor.replaceChildren();
  const usadas = new Set(estado.datos.fotos.map((f) => f.categoria));
  estado.datos.categorias
    .filter((c) => c.id === 'todas' || usadas.has(c.id))
    .forEach((cat) => {
      contenedor.append(el('button', {
        class: 'chip' + (cat.id === categoriaActual ? ' activo' : ''),
        type: 'button',
        dataset: { categoria: cat.id },
        onclick: (e) => {
          categoriaActual = cat.id;
          pagina = 1;
          $$('#filtros-categoria .chip').forEach((c) => c.classList.toggle('activo', c === e.currentTarget));
          renderGaleria();
        }
      }, `${cat.emoji || ''} ${cat.nombre}`.trim()));
    });
}

function renderGaleria({ agregar = false } = {}) {
  const grilla = $('#galeria-grilla');
  fotosFiltradas = estado.datos.fotos.filter((f) => categoriaActual === 'todas' || f.categoria === categoriaActual);
  const desde = agregar ? (pagina - 1) * POR_PAGINA : 0;
  const hasta = pagina * POR_PAGINA;
  if (!agregar) grilla.replaceChildren();

  if (!fotosFiltradas.length) {
    grilla.append(el('p', { class: 'vacio' }, 'Aún no hay fotos aquí. Agrégalas en data/recuerdos.json → "fotos".'));
  }

  fotosFiltradas.slice(desde, hasta).forEach((foto, i) => {
    const indice = desde + i;
    /* [FOTO: foto01.jpg … → la ruta viene de "imagen" en recuerdos.json] */
    const tarjeta = polaroid({ imagen: foto.imagen, pie: foto.pie, fecha: foto.fecha });
    tarjeta.tabIndex = 0;
    tarjeta.setAttribute('role', 'button');
    tarjeta.setAttribute('aria-label', 'Ver en grande: ' + (foto.pie || 'foto'));
    tarjeta.addEventListener('click', () => abrirLightbox(fotosFiltradas, indice));
    tarjeta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirLightbox(fotosFiltradas, indice); }
    });
    grilla.append(tarjeta);
  });

  const mostradas = Math.min(hasta, fotosFiltradas.length);
  $('#btn-ver-mas').hidden = mostradas >= fotosFiltradas.length;
  $('#galeria-conteo').textContent = fotosFiltradas.length
    ? `Mostrando ${mostradas} de ${fotosFiltradas.length} recuerdos`
    : '';
}

/* =====================================================================
   LIGHTBOX: zoom (botones, doble toque, rueda, pellizco), swipe y autoplay
   ===================================================================== */
const lb = { lista: [], indice: 0, zoom: 1, x: 0, y: 0, autoplay: null };

export function abrirLightbox(lista, indice = 0, { autoplay = false } = {}) {
  if (!lista || !lista.length) return;
  lb.lista = lista;
  lb.indice = indice;
  $('#lightbox-marco').dataset.efecto = efectoActual;
  abrirModal('lightbox');
  mostrar(0);
  if (autoplay) iniciarAutoplay(); else detenerAutoplay();
}

function mostrar(direccion) {
  const marco = $('#lightbox-marco');
  const item = lb.lista[lb.indice];
  const pintar = () => {
    reiniciarZoom();
    marco.replaceChildren(polaroid({ imagen: item.imagen, pie: '', lazy: false }));
    $('#lightbox-pie').textContent = [item.pie, item.fecha].filter(Boolean).join(' · ');
    $('#lightbox-contador').textContent = `${lb.indice + 1} / ${lb.lista.length}`;
    marco.classList.remove('sale-izq', 'sale-der');
  };
  if (direccion) {
    marco.classList.add(direccion > 0 ? 'sale-izq' : 'sale-der');
    setTimeout(pintar, 180);
  } else {
    pintar();
  }
  // precarga la siguiente
  const siguiente = lb.lista[(lb.indice + 1) % lb.lista.length];
  if (siguiente) { const img = new Image(); img.src = './' + siguiente.imagen; }
}

function pasar(delta) {
  if (lb.lista.length < 2) return;
  lb.indice = (lb.indice + delta + lb.lista.length) % lb.lista.length;
  mostrar(delta);
}

function imagenActual() { return $('#lightbox-marco img'); }

function aplicarZoom() {
  const img = imagenActual();
  if (!img) return;
  img.style.transform = `translate(${lb.x}px, ${lb.y}px) scale(${lb.zoom})`;
  img.style.cursor = lb.zoom > 1 ? 'grab' : '';
}

function cambiarZoom(nuevo) {
  lb.zoom = Math.min(4, Math.max(1, nuevo));
  if (lb.zoom === 1) { lb.x = 0; lb.y = 0; }
  aplicarZoom();
}

function reiniciarZoom() { lb.zoom = 1; lb.x = 0; lb.y = 0; aplicarZoom(); }

function iniciarAutoplay() {
  detenerAutoplay();
  lb.autoplay = setInterval(() => pasar(1), INTERVALO_AUTOPLAY);
  $('#lb-autoplay').classList.add('activo');
  $('#lb-autoplay').textContent = '⏸';
}

function detenerAutoplay() {
  clearInterval(lb.autoplay);
  lb.autoplay = null;
  const b = $('#lb-autoplay');
  if (b) { b.classList.remove('activo'); b.textContent = '▶'; }
}

function prepararLightbox() {
  const escenario = $('#lightbox-escenario');
  const modal = $('#lightbox');

  $('#lb-anterior').addEventListener('click', () => { detenerAutoplay(); pasar(-1); });
  $('#lb-siguiente').addEventListener('click', () => { detenerAutoplay(); pasar(1); });
  $('#lb-zoom-mas').addEventListener('click', () => cambiarZoom(lb.zoom + 0.5));
  $('#lb-zoom-menos').addEventListener('click', () => cambiarZoom(lb.zoom - 0.5));
  $('#lb-autoplay').addEventListener('click', () => (lb.autoplay ? detenerAutoplay() : iniciarAutoplay()));
  modal.addEventListener('cerrado', detenerAutoplay);

  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'ArrowRight') { detenerAutoplay(); pasar(1); }
    if (e.key === 'ArrowLeft') { detenerAutoplay(); pasar(-1); }
    if (e.key === '+') cambiarZoom(lb.zoom + 0.5);
    if (e.key === '-') cambiarZoom(lb.zoom - 0.5);
  });

  escenario.addEventListener('dblclick', () => cambiarZoom(lb.zoom > 1 ? 1 : 2.2));
  escenario.addEventListener('wheel', (e) => {
    e.preventDefault();
    cambiarZoom(lb.zoom + (e.deltaY < 0 ? 0.25 : -0.25));
  }, { passive: false });

  // Gestos con Pointer Events: swipe, arrastre con zoom, pellizco y doble toque
  const punteros = new Map();
  let inicio = null;
  let distanciaInicial = 0;
  let zoomInicial = 1;
  let ultimoToque = 0;

  escenario.addEventListener('pointerdown', (e) => {
    escenario.setPointerCapture(e.pointerId);
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 1) {
      inicio = { x: e.clientX, y: e.clientY, px: lb.x, py: lb.y, t: Date.now() };
      if (e.pointerType === 'touch' && Date.now() - ultimoToque < 300) {
        cambiarZoom(lb.zoom > 1 ? 1 : 2.2);
        inicio = null;
      }
      ultimoToque = Date.now();
    } else if (punteros.size === 2) {
      const [a, b] = [...punteros.values()];
      distanciaInicial = Math.hypot(a.x - b.x, a.y - b.y);
      zoomInicial = lb.zoom;
      inicio = null;
    }
  });

  escenario.addEventListener('pointermove', (e) => {
    if (!punteros.has(e.pointerId)) return;
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 2) {
      const [a, b] = [...punteros.values()];
      const distancia = Math.hypot(a.x - b.x, a.y - b.y);
      if (distanciaInicial > 0) cambiarZoom(zoomInicial * (distancia / distanciaInicial));
    } else if (inicio && lb.zoom > 1) {
      lb.x = inicio.px + (e.clientX - inicio.x);
      lb.y = inicio.py + (e.clientY - inicio.y);
      aplicarZoom();
    }
  });

  const soltar = (e) => {
    if (!punteros.has(e.pointerId)) return;
    punteros.delete(e.pointerId);
    if (inicio && lb.zoom === 1 && punteros.size === 0) {
      const dx = e.clientX - inicio.x;
      const dy = e.clientY - inicio.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        detenerAutoplay();
        pasar(dx < 0 ? 1 : -1);
      } else if (dy > 110 && Math.abs(dy) > Math.abs(dx) * 1.5) {
        cerrarModal('lightbox'); // deslizar hacia abajo para cerrar
      }
    }
    if (punteros.size === 0) inicio = null;
  };
  escenario.addEventListener('pointerup', soltar);
  escenario.addEventListener('pointercancel', soltar);
}

/* =====================================================================
   VISOR SIN INTERNET: muestra solo las fotos que ya están en caché
   ===================================================================== */
export async function renderVisorOffline() {
  const visor = $('#visor-offline');
  const estadoNodo = $('#visor-estado');
  const cajaPendientes = $('#visor-pendientes-caja');
  const listaPendientes = $('#visor-pendientes');
  if (!visor) return;

  const fotos = todasLasFotos();
  if (!('caches' in window)) {
    estadoNodo.textContent = 'Este navegador no permite guardar fotos para ver sin internet.';
    return;
  }

  const revisadas = await Promise.all(fotos.map(async (f) => ({ ...f, lista: await estaEnCache(f.imagen) })));
  const listas = revisadas.filter((f) => f.lista);
  const pendientes = revisadas.filter((f) => !f.lista);

  visor.replaceChildren();
  listaPendientes.replaceChildren();

  if (listas.length) {
    estadoNodo.textContent = `✅ ${listas.length} de ${fotos.length} fotos están listas sin internet. Tócalas para verlas en grande.`;
    listas.forEach((f, i) => {
      const tarjeta = el('figure', { class: 'polaroid', tabindex: '0', role: 'button' },
        el('span', { class: 'etiqueta-lista' }, '✓ lista sin red'),
        fotoProtegida(f.imagen, f.pie || 'Recuerdo'),
        el('figcaption', { class: 'polaroid__pie' }, f.pie || '')
      );
      tarjeta.addEventListener('click', () => abrirLightbox(listas, i));
      visor.append(tarjeta);
    });
  } else {
    estadoNodo.textContent = fotos.length
      ? '📷 Todavía no hay fotos guardadas sin internet. Cuando tengas conexión, toca "Guardar todo para ver sin internet" (y si aún no has puesto las fotos en assets/fotos/, aquí aparecerán apenas las pongas).'
      : 'No hay fotos configuradas en data/recuerdos.json.';
  }

  if (pendientes.length) {
    cajaPendientes.hidden = false;
    pendientes.forEach((f) => listaPendientes.append(el('li', {}, '⏳ ' + f.imagen.split('/').pop() + (f.pie ? ' — ' + f.pie : ''))));
  } else {
    cajaPendientes.hidden = true;
  }
}

/* Re-render cuando cambie la conexión o la caché */
escuchar('modo', (modo) => { if (modo === 'offline') renderVisorOffline(); });
escuchar('cache', () => { if (estado.modo === 'offline') renderVisorOffline(); });
