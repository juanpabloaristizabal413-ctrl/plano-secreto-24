/* =====================================================================
   sorpresas.js · carta secreta, sobres, cupones, antojos, checklist,
                  buzón de deseos, cápsula del tiempo, ruleta, logros
                  y TODOS los huevos de pascua 🥚
   ---------------------------------------------------------------------
   HUEVOS DE PASCUA (spoilers para el programador):
   1. Tocar 7 veces el corazón del logo        → lluvia de corazones
   2. Palabra secreta "maracuya" (teclado o pie) → tema Galaxia
   3. Estrella fugaz en la portada              → mensaje secreto
   4. 20 toques en "¿Quién ama más?"            → empate infinito
   5. 3 toques en la firma del programador      → modo papasote
   6. Abrir la app entre 11 pm y 5 am            → búho enamorado
   7. Abrir la app un día 24                     → es nuestro día
   8. Abrir los 6 sobres / trivia perfecta       → logros + confeti
   9. 10 logros                                  → coleccionista + Galaxia
   10. Escribir "teamo" en cualquier parte       → corazón gigante
   ===================================================================== */
import {
  $, $$, el, toast, lluvia, confeti, estallido, mostrarMensaje, confirmar,
  copiarTexto, elegir, formatearFecha, vibrar, reduceMovimiento
} from './utilidades.js';
import {
  estado, almacen, desbloquear, LOGROS, logrosObtenidos, escuchar,
  desbloquearTema
} from './estado.js';

/* =====================================================================
   CARTA SECRETA (solo sin internet)
   ===================================================================== */
export function renderCarta() {
  const nodo = $('#carta-secreta');
  if (!nodo) return;
  const carta = estado.datos.carta;
  nodo.replaceChildren(
    el('h3', { id: 'carta-titulo' }, carta.titulo),
    carta.subtitulo ? el('p', { class: 'carta__sub' }, carta.subtitulo) : null,
    ...carta.parrafos.map((p) => el('p', {}, p)),
    el('p', { class: 'carta__firma' }, carta.firma || estado.datos.config.firma)
  );
}

/* =====================================================================
   SOBRES "ÁBREME CUANDO…"
   ===================================================================== */
export function renderSobres() {
  const contenedor = $('#sobres');
  if (!contenedor) return;
  const sobres = estado.datos.sobres;
  const abiertos = almacen.leer('sobresAbiertos', []);
  contenedor.replaceChildren();

  sobres.forEach((sobre) => {
    const abierto = abiertos.includes(sobre.id);
    const boton = el('button', {
      class: 'sobre' + (abierto ? ' abierto' : ''),
      type: 'button',
      'aria-label': 'Ábreme cuando ' + sobre.cuando + (abierto ? ' (ya abierto)' : '')
    },
      el('span', { class: 'sobre__sello', 'aria-hidden': 'true' }, sobre.emoji || '💌'),
      abierto ? el('span', { class: 'sobre__check' }, '💗') : null,
      el('span', { class: 'sobre__texto' }, 'Ábreme cuando ' + sobre.cuando)
    );
    boton.addEventListener('click', (e) => abrirSobre(sobre, boton, e));
    contenedor.append(boton);
  });
  actualizarProgresoSobres();
}

function actualizarProgresoSobres() {
  const abiertos = almacen.leer('sobresAbiertos', []);
  const total = estado.datos.sobres.length;
  const nodo = $('#sobres-progreso');
  if (nodo) {
    nodo.textContent = abiertos.length >= total && total
      ? `Abriste los ${total} sobres 💗 Puedes releerlos cuando quieras.`
      : `Llevas ${abiertos.length} de ${total} sobres abiertos. Sin orden ni apuro.`;
  }
}

function abrirSobre(sobre, boton, evento) {
  const abiertos = almacen.leer('sobresAbiertos', []);
  boton.classList.add('abierto');
  vibrar(20);
  if (evento && evento.clientX) estallido(evento.clientX, evento.clientY, ['💌', '💗', '✨']);
  setTimeout(() => mostrarMensaje(sobre.titulo, sobre.texto, sobre.emoji || '💌'), 380);

  if (!abiertos.includes(sobre.id)) {
    abiertos.push(sobre.id);
    almacen.guardar('sobresAbiertos', abiertos);
    if (!boton.querySelector('.sobre__check')) boton.append(el('span', { class: 'sobre__check' }, '💗'));
    desbloquear('sobre1');
    if (abiertos.length === estado.datos.sobres.length) {
      setTimeout(() => {
        desbloquear('sobresTodos');
        confeti();
        toast('¡Abriste todos los sobres! Eres oficialmente la dueña de mi correo de amor 📬', { icono: '💗', duracion: 6000 });
      }, 900);
    }
    actualizarProgresoSobres();
  }
}

/* =====================================================================
   CUPONES CANJEABLES
   ===================================================================== */
export function renderCupones() {
  const contenedor = $('#cupones');
  if (!contenedor) return;
  const canjeados = almacen.leer('cupones', {});
  contenedor.replaceChildren();

  estado.datos.cupones.forEach((cupon) => {
    const fecha = canjeados[cupon.id];
    const tarjeta = el('div', { class: 'cupon' + (fecha ? ' canjeado' : '') },
      el('span', { class: 'cupon__emoji', 'aria-hidden': 'true' }, cupon.emoji),
      el('div', { class: 'cupon__info' },
        el('h4', {}, cupon.titulo),
        el('p', {}, fecha ? `Canjeado el ${formatearFecha(fecha)} 💗` : cupon.detalle)
      ),
      fecha
        ? el('span', { class: 'cupon__sello' }, 'CANJEADO')
        : el('button', { class: 'boton', type: 'button', onclick: () => canjear(cupon) }, 'Canjear')
    );
    contenedor.append(tarjeta);
  });
}

async function canjear(cupon) {
  const ok = await confirmar(`¿Canjear "${cupon.titulo}"? Muéstrame esta pantalla y yo cumplo, palabra de papasote 😎`, { si: '¡Canjear!', no: 'Todavía no' });
  if (!ok) return;
  const canjeados = almacen.leer('cupones', {});
  canjeados[cupon.id] = Date.now();
  almacen.guardar('cupones', canjeados);
  renderCupones();
  lluvia({ cantidad: 24, emojis: [cupon.emoji, '💗', '✨'] });
  toast(`Cupón canjeado: ${cupon.titulo}. Ya quedó registrado, no me puedo escapar 🤭`, { icono: '🎟️' });
  desbloquear('cupon');
}

/* =====================================================================
   ANTOJOS Y CHECKLIST DE PLANES
   ===================================================================== */
export function renderAntojos() {
  const contenedor = $('#lista-antojos');
  if (!contenedor) return;
  contenedor.replaceChildren(...estado.datos.antojos.map((a) =>
    el('article', { class: 'antojo revelar' },
      el('span', { class: 'antojo__emoji', 'aria-hidden': 'true' }, a.emoji),
      el('h4', {}, a.nombre),
      el('p', {}, a.texto)
    )
  ));
}

export function renderPlanes() {
  const lista = $('#lista-planes');
  if (!lista) return;
  const hechos = almacen.leer('planesHechos', []);
  lista.replaceChildren();
  estado.datos.planes.forEach((plan) => {
    const marcado = hechos.includes(plan.id);
    const casilla = el('input', { type: 'checkbox', id: 'plan-' + plan.id });
    casilla.checked = marcado;
    casilla.addEventListener('change', () => {
      const actuales = almacen.leer('planesHechos', []);
      const nuevos = casilla.checked ? [...new Set([...actuales, plan.id])] : actuales.filter((id) => id !== plan.id);
      almacen.guardar('planesHechos', nuevos);
      item.classList.toggle('hecho', casilla.checked);
      if (casilla.checked) {
        const r = casilla.getBoundingClientRect();
        estallido(r.left + 10, r.top + 10, ['✅', '💗', '✨']);
      }
      actualizarProgresoPlanes();
    });
    const item = el('li', {},
      el('label', { class: 'plan' + (marcado ? ' hecho' : ''), for: 'plan-' + plan.id },
        casilla,
        el('span', { class: 'plan__emoji', 'aria-hidden': 'true' }, plan.emoji),
        el('span', { class: 'plan__texto' }, plan.texto)
      )
    );
    lista.append(item);
  });
  actualizarProgresoPlanes();
}

function actualizarProgresoPlanes() {
  const total = estado.datos.planes.length;
  const hechos = almacen.leer('planesHechos', []).filter((id) => estado.datos.planes.some((p) => p.id === id)).length;
  $('#progreso-planes-barra').style.width = total ? (hechos / total) * 100 + '%' : '0';
  $('#progreso-planes-texto').textContent = hechos === total && total
    ? `¡${total} de ${total}! Cumplimos toda la lista… hora de inventar más planes 💗`
    : `${hechos} de ${total} planes cumplidos`;
  // al cambiar una casilla, el label se re-evalúa:
  $$('#lista-planes .plan').forEach((label) => label.classList.toggle('hecho', label.querySelector('input').checked));
}

/* =====================================================================
   BUZÓN DE DESEOS (24 y 31)
   ===================================================================== */
let diaBuzon = '24';

export function prepararBuzon() {
  const form = $('#form-deseo');
  if (!form) return;
  $$('#buzon .pestana').forEach((p) => p.addEventListener('click', () => {
    diaBuzon = p.dataset.dia;
    $$('#buzon .pestana').forEach((x) => {
      x.classList.toggle('activa', x === p);
      x.setAttribute('aria-selected', x === p ? 'true' : 'false');
    });
    $('#deseo-texto').placeholder = diaBuzon === '24' ? 'Deseo que el 24 nosotros…' : 'Para el año que viene deseo…';
    renderDeseos();
  }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const campo = $('#deseo-texto');
    const texto = campo.value.trim();
    if (!texto) { campo.classList.add('sacudir'); setTimeout(() => campo.classList.remove('sacudir'), 600); return; }
    const deseos = almacen.leer('deseos', { 24: [], 31: [] });
    deseos[diaBuzon] = deseos[diaBuzon] || [];
    deseos[diaBuzon].push({ texto, fecha: Date.now() });
    almacen.guardar('deseos', deseos);
    campo.value = '';
    renderDeseos();
    lluvia({ cantidad: 16, emojis: ['✨', '⭐', '💫'] });
    toast('Deseo guardado. Ojalá se cumpla (yo haré mi parte) ✨', { icono: '📮' });
    desbloquear('deseo');
  });

  $('#btn-copiar-deseos').addEventListener('click', async () => {
    const deseos = almacen.leer('deseos', { 24: [], 31: [] });
    const bloque = (dia, titulo) => (deseos[dia] && deseos[dia].length)
      ? `${titulo}\n${deseos[dia].map((d) => '• ' + d.texto).join('\n')}`
      : '';
    const texto = [bloque('24', '🎄 Mis deseos para el 24:'), bloque('31', '🎆 Mis deseos para el 31:')].filter(Boolean).join('\n\n');
    if (!texto) { toast('Todavía no hay deseos para copiar.', { icono: '📮' }); return; }
    const ok = await copiarTexto(texto + '\n\n💗');
    toast(ok ? 'Copiado. Mándamelo cuando quieras, sin afán 💗' : 'No se pudo copiar, intenta de nuevo.', { icono: '📋' });
  });

  renderDeseos();
}

function renderDeseos() {
  const lista = $('#lista-deseos');
  const deseos = almacen.leer('deseos', { 24: [], 31: [] });
  const actuales = deseos[diaBuzon] || [];
  lista.replaceChildren();
  if (!actuales.length) {
    lista.append(el('li', { class: 'vacio' }, 'Aún no hay deseos aquí. ¿Cuál es el primero?'));
    return;
  }
  actuales.forEach((d, i) => lista.append(el('li', { class: 'deseo' },
    el('span', { 'aria-hidden': 'true' }, diaBuzon === '24' ? '🎄' : '🎆'),
    el('p', {}, d.texto),
    el('button', {
      class: 'boton-borrar', type: 'button', 'aria-label': 'Borrar deseo',
      onclick: () => {
        const todos = almacen.leer('deseos', { 24: [], 31: [] });
        todos[diaBuzon].splice(i, 1);
        almacen.guardar('deseos', todos);
        renderDeseos();
      }
    }, '✕')
  )));
}

/* =====================================================================
   CÁPSULA DEL TIEMPO
   ===================================================================== */
function fechaISO(fecha) {
  const d = new Date(fecha);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function prepararCapsula() {
  const form = $('#form-capsula');
  if (!form) return;
  const campoFecha = $('#capsula-fecha');
  const hoy = new Date();
  const manana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
  // Por defecto: el próximo 24 de diciembre
  let sugerida = new Date(hoy.getFullYear(), 11, 24);
  if (sugerida <= hoy) sugerida = new Date(hoy.getFullYear() + 1, 11, 24);
  campoFecha.min = fechaISO(manana);
  campoFecha.value = fechaISO(sugerida);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const texto = $('#capsula-texto').value.trim();
    const fecha = campoFecha.value;
    if (!texto || !fecha) return;
    const [a, m, d] = fecha.split('-').map(Number);
    const apertura = new Date(a, m - 1, d).getTime();
    if (apertura <= Date.now()) { toast('Elige una fecha en el futuro, viajera del tiempo ⏳', { icono: '⏳' }); return; }
    const capsulas = almacen.leer('capsulas', []);
    capsulas.push({ id: Date.now(), texto, apertura, creada: Date.now() });
    almacen.guardar('capsulas', capsulas);
    $('#capsula-texto').value = '';
    renderCapsulas();
    toast(`Cápsula enterrada. Se abre el ${formatearFecha(apertura)} 🔒`, { icono: '⏳' });
    desbloquear('capsula');
  });
  renderCapsulas();
}

function renderCapsulas() {
  const lista = $('#lista-capsulas');
  const capsulas = almacen.leer('capsulas', []).sort((x, y) => x.apertura - y.apertura);
  lista.replaceChildren();
  if (!capsulas.length) {
    lista.append(el('li', { class: 'vacio' }, 'No hay cápsulas enterradas todavía.'));
    return;
  }
  capsulas.forEach((c) => {
    const lista_ = c.apertura <= Date.now();
    const dias = Math.ceil((c.apertura - Date.now()) / 86400000);
    lista.append(el('li', { class: 'capsula-item' + (lista_ ? '' : ' bloqueada') },
      el('span', { 'aria-hidden': 'true' }, lista_ ? '🔓' : '🔒'),
      el('p', {}, lista_
        ? `(${formatearFecha(c.creada)}) ${c.texto}`
        : `Se abre el ${formatearFecha(c.apertura)} · faltan ${dias} día${dias === 1 ? '' : 's'}`),
      el('button', {
        class: 'boton-borrar', type: 'button', 'aria-label': 'Borrar cápsula',
        onclick: async () => {
          if (!(await confirmar('¿Borrar esta cápsula del tiempo?', { si: 'Borrar', no: 'Dejarla' }))) return;
          almacen.guardar('capsulas', almacen.leer('capsulas', []).filter((x) => x.id !== c.id));
          renderCapsulas();
        }
      }, '✕')
    ));
  });
}

/* =====================================================================
   RULETA DE PLAN + ANTOJO (canvas)
   ===================================================================== */
const COLORES_RULETA = ['#ff6f91', '#ffc2a1', '#b49cff', '#f6d38b', '#ff9bb3', '#7ef0c8', '#9fb4ff', '#ffb36b'];
let anguloRuleta = 0;
let girando = false;

function dibujarRuleta() {
  const lienzo = $('#lienzo-ruleta');
  if (!lienzo) return;
  const ctx = lienzo.getContext('2d');
  const planes = estado.datos.ruleta.planes;
  const tam = lienzo.width;
  const centro = tam / 2;
  const radio = centro - 4;
  const porcion = (Math.PI * 2) / planes.length;
  ctx.clearRect(0, 0, tam, tam);
  ctx.save();
  ctx.translate(centro, centro);
  ctx.rotate(anguloRuleta);
  planes.forEach((plan, i) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radio, i * porcion, (i + 1) * porcion);
    ctx.closePath();
    ctx.fillStyle = COLORES_RULETA[i % COLORES_RULETA.length];
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.rotate(i * porcion + porcion / 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3b2430';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(plan.length > 16 ? plan.slice(0, 15) + '…' : plan, radio - 12, 0);
    ctx.restore();
  });
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fillStyle = '#fffaf3';
  ctx.fill();
  ctx.font = '22px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('💗', 0, 1);
  ctx.restore();
}

export function prepararRuleta() {
  const boton = $('#btn-girar');
  if (!boton) return;
  dibujarRuleta();
  renderHistorialRuleta();
  boton.addEventListener('click', () => {
    if (girando) return;
    girando = true;
    boton.disabled = true;
    $('#resultado-ruleta').textContent = 'Girando… 🎲';
    const planes = estado.datos.ruleta.planes;
    const porcion = (Math.PI * 2) / planes.length;
    const elegido = Math.floor(Math.random() * planes.length);
    // El puntero está arriba (-90°). Calculamos el ángulo final para que quede en el elegido.
    const objetivo = -Math.PI / 2 - (elegido * porcion + porcion / 2);
    const vueltas = Math.PI * 2 * (5 + Math.floor(Math.random() * 3));
    const inicio = anguloRuleta;
    const actualNormal = ((inicio % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let delta = ((objetivo - actualNormal) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const final = inicio + vueltas + delta;
    const duracion = reduceMovimiento() ? 300 : 4200;
    const t0 = performance.now();
    const facilitar = (t) => 1 - Math.pow(1 - t, 4);

    const cuadro = (ahora) => {
      const t = Math.min(1, (ahora - t0) / duracion);
      anguloRuleta = inicio + (final - inicio) * facilitar(t);
      dibujarRuleta();
      if (t < 1) { requestAnimationFrame(cuadro); return; }
      girando = false;
      boton.disabled = false;
      const antojo = elegir(estado.datos.ruleta.antojos);
      const plan = planes[elegido];
      $('#resultado-ruleta').textContent = `🎉 Plan: ${plan} · Antojo: ${antojo}`;
      const historial = almacen.leer('ruleta', []);
      historial.unshift({ plan, antojo, fecha: Date.now() });
      almacen.guardar('ruleta', historial.slice(0, 5));
      renderHistorialRuleta();
      lluvia({ cantidad: 20, emojis: ['🎉', '💗', '✨', '🍟', '🥤'] });
      vibrar([30, 40, 30]);
      desbloquear('ruleta');
    };
    requestAnimationFrame(cuadro);
  });
}

function renderHistorialRuleta() {
  const lista = $('#historial-ruleta');
  const historial = almacen.leer('ruleta', []);
  lista.replaceChildren(...historial.map((h) =>
    el('li', {}, `${formatearFecha(h.fecha, { day: 'numeric', month: 'short' })}: ${h.plan} + ${h.antojo}`)
  ));
}

/* =====================================================================
   PANEL DE LOGROS
   ===================================================================== */
export function renderLogros() {
  const grilla = $('#logros-grilla');
  if (!grilla) return;
  const obtenidos = logrosObtenidos();
  const ids = Object.keys(LOGROS);
  $('#logros-conteo').textContent = `${ids.filter((id) => obtenidos[id]).length}/${ids.length}`;
  grilla.replaceChildren(...ids.map((id) => {
    const l = LOGROS[id];
    const tiene = Boolean(obtenidos[id]);
    return el('div', { class: 'logro' + (tiene ? '' : ' bloqueado'), title: tiene ? l.desc : l.pista },
      el('span', { class: 'logro__icono', 'aria-hidden': 'true' }, tiene ? l.icono : '❓'),
      el('h4', {}, tiene ? l.titulo : 'Secreto'),
      el('p', {}, tiene ? l.desc : 'Pista: ' + l.pista)
    );
  }));
}
escuchar('logro', renderLogros);

/* =====================================================================
   ¿QUIÉN AMA MÁS?
   ===================================================================== */
export function prepararQuienAmaMas() {
  const barraElla = $('#barra-ella');
  const barraEl = $('#barra-el');
  const frase = $('#frase-quien-ama');
  if (!barraElla) return;
  const datos = estado.datos.quienAmaMas;
  let puntos = almacen.leer('quienAmaMas', { ella: 0, el: 0 });

  const pintar = () => {
    const total = puntos.ella + puntos.el || 1;
    // Truco del programador: "yo" siempre va un poquito adelante 😏 (hasta el empate infinito)
    let porcentajeElla = puntos.ella + puntos.el === 0 ? 50 : (puntos.ella / total) * 100;
    if (!almacen.leer('empateInfinito', false)) porcentajeElla = Math.min(porcentajeElla, 48);
    else porcentajeElla = 50;
    barraElla.style.flexBasis = porcentajeElla + '%';
    barraEl.style.flexBasis = (100 - porcentajeElla) + '%';
    barraElla.textContent = `Tú ${puntos.ella}`;
    barraEl.textContent = `Yo ${puntos.el}`;
  };

  const votar = (quien, e) => {
    puntos[quien]++;
    almacen.guardar('quienAmaMas', puntos);
    frase.textContent = elegir(quien === 'ella' ? datos.frasesElla : datos.frasesEl);
    estallido(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, quien === 'ella' ? ['💗', '💖'] : ['💜', '😏']);
    vibrar(15);
    if (puntos.ella + puntos.el >= 20 && !almacen.leer('empateInfinito', false)) {
      almacen.guardar('empateInfinito', true);
      desbloquear('empate');
      frase.textContent = '♾️ Empate infinito: la ciencia confirma que nos amamos igual de infinito.';
      mostrarMensaje('Empate infinito ♾️', [
        'Bueno, amor, después de tanto discutir, el sistema decidió algo que yo ya sabía: esto no tiene ganador, porque los dos amamos con todo.',
        'Igual, para que conste en el código fuente, el programador se reserva el derecho de seguir diciendo "yo más" hasta el fin de los tiempos. 😏💗'
      ], '♾️');
      lluvia();
    }
    pintar();
  };

  $('#btn-ama-ella').addEventListener('click', (e) => votar('ella', e));
  $('#btn-ama-el').addEventListener('click', (e) => votar('el', e));
  pintar();
}

/* =====================================================================
   HUEVOS DE PASCUA
   ===================================================================== */
export function prepararHuevos() {
  // 1) Siete toques al corazón del logo
  const logo = $('#logo-corazon');
  let toques = 0;
  let temporizador = null;
  logo.addEventListener('click', (e) => {
    toques++;
    logo.classList.remove('golpe');
    void logo.offsetWidth;
    logo.classList.add('golpe');
    clearTimeout(temporizador);
    temporizador = setTimeout(() => { toques = 0; }, 2500);
    if (toques === 7) {
      toques = 0;
      lluvia({ cantidad: 60 });
      vibrar([40, 60, 40, 60, 120]);
      toast('Siete latidos, uno por cada día de la semana que pienso en ti 💓', { icono: '💓', duracion: 5000 });
      desbloquear('corazon7');
    } else if (toques === 1) {
      document.getElementById('inicio').scrollIntoView({ behavior: 'smooth' });
    }
  });

  // 2) Palabra secreta (escrita en el teclado en cualquier parte o en el pie)
  const palabra = normalizar(estado.datos.config.palabraSecreta || 'maracuya');
  let buffer = '';
  document.addEventListener('keydown', (e) => {
    if (e.target.matches && e.target.matches('input, textarea')) return;
    if (e.key.length !== 1) return;
    buffer = (buffer + normalizar(e.key)).slice(-20);
    if (buffer.endsWith(palabra)) { buffer = ''; activarPalabraSecreta(); }
    if (buffer.endsWith('teamo')) { buffer = ''; corazonGigante(); }
  });
  $('#form-palabra').addEventListener('submit', (e) => {
    e.preventDefault();
    const campo = $('#palabra-secreta');
    const intento = normalizar(campo.value);
    campo.value = '';
    if (intento === palabra) activarPalabraSecreta();
    else if (intento === 'teamo') corazonGigante();
    else if (intento === 'papasote' || intento === 'papi') {
      toast('Ese es tu novio, sí señora 😎 Pero esa no es la palabra.', { icono: '😏' });
    } else if (intento) {
      campo.classList.add('sacudir');
      setTimeout(() => campo.classList.remove('sacudir'), 600);
      toast(elegir(['Casi… es una fruta amarilla y rica 🤫', 'Nop. Pista: se toma en jugo bien frío 🥤', 'Mmm no. Piensa en nuestro jugo favorito.']), { icono: '🔐' });
    }
  });

  // 3) Estrella fugaz (cada 20–40 s en la portada, si está visible)
  programarEstrella();

  // 5) Firma del programador → modo papasote
  const firma = $('#firma-programador');
  let toquesFirma = 0;
  let tFirma = null;
  firma.addEventListener('click', () => {
    toquesFirma++;
    clearTimeout(tFirma);
    tFirma = setTimeout(() => { toquesFirma = 0; }, 1500);
    if (toquesFirma === 3) {
      toquesFirma = 0;
      firma.textContent = 'Hecho con 💗 por tu papasote programador profesional 😎';
      mostrarMensaje('Modo papasote activado 😎', [
        'Ajá, la descubriste. Detrás de este código hay un muchacho que se cree muy papi y muy programador profesional, pero que en realidad se derrite cada vez que le dices "mi amor".',
        'Este botón no hace nada más que recordarte que tu programador tiene una sola usuaria VIP en todo el mundo, y eres tú. Soporte técnico 24/7, sin costo, con abrazos incluidos.'
      ], '😎');
      desbloquear('papasote');
    }
  });

  // 6) Búho enamorado: 11 pm – 5 am
  const hora = new Date().getHours();
  if (hora >= 23 || hora < 5) {
    setTimeout(() => {
      toast('¿Qué haces despierta tan tarde, mi cielo? Descansa… y no tienes que responderme nada hasta mañana 🌙', { icono: '🦉', duracion: 7000 });
      desbloquear('nocturna');
    }, 2500);
  }

  // 7) Día 24 de cualquier mes
  const dia = estado.datos.config.diaAniversario || 24;
  if (new Date().getDate() === dia) {
    setTimeout(() => {
      toast('¡Hoy es 24! Feliz mes, amor 💗', { icono: '📅', duracion: 5000 });
      desbloquear('dia24');
      lluvia({ cantidad: 30 });
    }, 1500);
  }

  // Mensajito para cuando el programador abra la consola 👀
  console.log('%c💗 Hola, programador profesional. Esta app fue hecha con amor (y algunos bugs ya arreglados).', 'color:#ff6f91;font-size:14px;font-weight:bold');
}

function normalizar(texto) {
  return String(texto || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
}

function activarPalabraSecreta() {
  desbloquearTema('galaxia');
  lluvia({ cantidad: 50, emojis: ['🥤', '🌌', '✨', '💜', '⭐'] });
  mostrarMensaje('¡Maracuyá mágico! 🥤', [
    'Lo sabía, mi cielo: no hay nada más nuestro que un jugo de maracuyá bien frío.',
    'Desbloqueaste el tema Galaxia 🌌. Ahora puedes cambiarlo cuando quieras con el botón de tema de arriba. Este universo de colores es tan grande como lo que siento por ti (o sea, infinito, pero no cabía en la pantalla).'
  ], '🥤');
  desbloquear('palabra');
}

function corazonGigante() {
  const capa = $('#capa-efectos');
  const corazon = el('span', { class: 'efecto efecto--estallido', style: { fontSize: '160px' } }, '💗');
  corazon.style.setProperty('--x', innerWidth / 2 + 'px');
  corazon.style.setProperty('--y', innerHeight / 2 + 'px');
  corazon.style.setProperty('--dx', '0px');
  corazon.style.setProperty('--dy', '-40px');
  corazon.style.animationDuration = '2s';
  capa.append(corazon);
  setTimeout(() => corazon.remove(), 2100);
  toast('Y yo a ti, muchísimo más 💗', { icono: '🥰' });
}

function programarEstrella() {
  const cielo = $('#portada-cielo');
  if (!cielo || reduceMovimiento()) return;
  const lanzar = () => {
    const portada = document.getElementById('inicio');
    const rect = portada.getBoundingClientRect();
    const visible = rect.bottom > 0 && rect.top < innerHeight && !document.hidden;
    if (visible) {
      const estrella = el('button', {
        class: 'estrella-fugaz',
        type: 'button',
        'aria-label': 'Estrella fugaz (atrápala)',
        style: { top: Math.round(20 + Math.random() * 180) + 'px', left: '0px' }
      }, '⭐');
      estrella.addEventListener('click', (e) => {
        e.stopPropagation();
        estallido(e.clientX, e.clientY, ['⭐', '✨', '💫']);
        estrella.remove();
        mostrarMensaje('¡Atrapaste una estrella! 🌠', elegir(estado.datos.mensajesEstrella), '🌠');
        desbloquear('estrella');
      });
      cielo.append(estrella);
      setTimeout(() => estrella.remove(), 3800);
    }
    setTimeout(lanzar, 20000 + Math.random() * 20000);
  };
  setTimeout(lanzar, 9000);
}

/* Reacciona a cambios de modo para refrescar lo que depende de él */
escuchar('modo', (modo) => {
  if (modo === 'offline') {
    renderSobres();
    renderCupones();
  }
});
