/* ==========================================================================
   estado.js · Progreso en localStorage, datos del plano y logros
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;
  var LLAVE = 'plano24-estado';

  function base() {
    return {
      version: 2,
      acertijos: {},        /* { a1: true } */
      pistasVistas: {},     /* { a1: 2 } */
      cupones: {},          /* desbloqueados { c1: true } */
      canjeados: {},        /* { c1: '2026-12-24' } */
      sobres: {},           /* abiertos { s1: true } */
      logros: {},           /* { id: fechaISO } */
      respuestas: { mood: '', primero: '', cajitas: ['', '', ''], sello: '' },
      capsulas: [],         /* [{ texto, creada, abrir }] */
      records: { rotacion3: 0, rotacion4: 0, sellos: 0, trivia: 0 },
      quien: { yo: 0, tu: 0 },
      salasVistas: {},
      secretos: {},         /* { german: true } */
      tema: 'granate',
      modoRegalo: false,
      vistaPreviaOffline: false,
      ultimaCancion: 't01'
    };
  }

  function fusionar(destino, origen) {
    Object.keys(origen).forEach(function (k) {
      if (origen[k] && typeof origen[k] === 'object' && !Array.isArray(origen[k]) && destino[k] && typeof destino[k] === 'object') {
        fusionar(destino[k], origen[k]);
      } else if (origen[k] !== undefined) {
        destino[k] = origen[k];
      }
    });
    return destino;
  }

  var almacenOk = true;
  function leer() {
    try {
      var crudo = localStorage.getItem(LLAVE);
      return crudo ? fusionar(base(), JSON.parse(crudo)) : base();
    } catch (e) {
      almacenOk = false;
      return base();
    }
  }

  P.estado = leer();

  P.guardar = function () {
    try { localStorage.setItem(LLAVE, JSON.stringify(P.estado)); }
    catch (e) {
      if (almacenOk) { P.toast('No pude guardar el progreso en este navegador (modo privado o sin espacio).', 'Aviso'); }
      almacenOk = false;
    }
  };

  P.reiniciarProgreso = function () {
    var conservar = { modoRegalo: P.estado.modoRegalo };
    P.estado = fusionar(base(), conservar);
    P.guardar();
  };

  /* Modo taller = vista del creador (no bloqueada para regalo) */
  P.taller = function () { return !P.estado.modoRegalo; };

  /* ---------- Catálogo de logros ---------- */
  P.LOGROS = {
    telon:        { t: 'Se levantó el telón', d: 'Entraste al plano por primera vez.' },
    carta:        { t: 'Memoria leída', d: 'Leíste la carta principal hasta el final.' },
    rockola:      { t: 'DJ de la catedral', d: 'Escuchaste (o intentaste) tu primera canción.' },
    rockola8:     { t: 'Rockola completa', d: 'Abriste las 8 fichas de canciones.' },
    acertijo1:    { t: 'Primera cerradura', d: 'Resolviste tu primer acertijo.' },
    acertijosTodos: { t: 'Arquitecta de cerraduras', d: 'Resolviste todos los acertijos.' },
    lupa:         { t: 'Ojo de arquitecta', d: 'Usaste la lupa en una captura.' },
    cupon:        { t: 'Vale aceptado', d: 'Canjeaste tu primer cupón.' },
    codigo:       { t: 'Cerrajera', d: 'Abriste algo con un código secreto.' },
    rotacion:     { t: 'Plano encajado', d: 'Armaste el plano rotando las piezas.' },
    sellos:       { t: 'Cazadora de sellos', d: 'Hiciste 300 puntos en la caza de sellos.' },
    combo:        { t: 'Combo infinito', d: 'Lograste un combo x8 en la caza de sellos.' },
    trivia:       { t: 'Cómplice perfecta', d: 'Trivia de complicidad sin un solo error.' },
    sobre:        { t: 'Sobre abierto', d: 'Abriste un sobre “Ábreme cuando…”.' },
    sobres6:      { t: 'Todos los sobres', d: 'Abriste los 6 sobres de la cámara oscura.' },
    offline:      { t: 'Cámara oscura', d: 'Entraste al plano sin señal.' },
    navidad:      { t: 'Doce campanadas', d: 'Abriste el regalo de medianoche.' },
    respuestas:   { t: 'Respondió sin presión', d: 'Dejaste algo en el Estudio.' },
    capsula:      { t: 'Viajera del tiempo', d: 'Guardaste una cápsula del tiempo.' },
    german:       { t: 'Expediente G', d: 'Encontraste el Archivo de Risas.' },
    empate:       { t: 'Empate infinito', d: '24 rondas de ¿quién ama más?' },
    sello7:       { t: 'Lacre roto', d: 'Tocaste 7 veces el sello del 24.' },
    luna:         { t: 'En el nombre de la luna', d: 'Activaste el tema lunar.' },
    agua:         { t: 'Agua fría, agua caliente', d: 'Activaste el tema de Ranma ½.' },
    chiguiro:     { t: 'Paso de chigüiro', d: 'Invocaste al chigüiro.' },
    nutrias:      { t: 'No se sueltan', d: 'Invocaste a las nutrias.' },
    papasote:     { t: 'Modo papasote', d: 'Encontraste al papasote oficial.' },
    buho:         { t: 'Búho enamorado', d: '¿Despierta a esta hora, dormilona? El plano te espera mañana también. Te amo.' },
    dia24:        { t: 'Es nuestro día', d: 'Abriste el plano un día 24. Feliz nosotros.' },
    coleccion:    { t: 'Coleccionista del plano', d: 'Conseguiste 15 logros.' }
  };

  P.logro = function (id) {
    if (!P.LOGROS[id] || P.estado.logros[id]) { return false; }
    P.estado.logros[id] = new Date().toISOString();
    P.guardar();
    P.toast(P.LOGROS[id].d, 'Logro · ' + P.LOGROS[id].t);
    P.actualizarLogros && P.actualizarLogros();
    if (Object.keys(P.estado.logros).length >= 15) { setTimeout(function () { P.logro('coleccion'); }, 900); }
    return true;
  };

  P.actualizarLogros = function () {
    var n = P.$('#logros-cuenta');
    if (n) { n.textContent = Object.keys(P.estado.logros).length + '/' + Object.keys(P.LOGROS).length; }
  };

  P.mostrarLogros = function () {
    var lista = P.el('ul', { class: 'logros-lista', role: 'list' });
    Object.keys(P.LOGROS).forEach(function (id) {
      var tiene = !!P.estado.logros[id];
      lista.appendChild(P.el('li', { class: tiene ? 'tiene' : '' }, [
        P.el('span', { class: 'logro-sello', html: tiene ? P.arte.selloMini('estrella') : '<span>?</span>' }),
        P.el('div', {}, [
          P.el('b', { text: tiene ? P.LOGROS[id].t : 'Logro escondido' }),
          P.el('span', { class: 'suave', text: tiene ? P.LOGROS[id].d : 'Sigue recorriendo el plano…' })
        ])
      ]));
    });
    P.modal({ cota: 'Registro de obra', titulo: 'Logros del plano', html: lista });
  };

  /* ---------- Datos (data/plano.json) ---------- */
  P.datos = null;
  P.cargarDatos = function () {
    return fetch('./data/plano.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.json(); })
      .then(function (d) { P.datos = d; return d; });
  };

  /* Helpers de búsqueda */
  P.cancion = function (id) { return (P.datos.canciones || []).filter(function (c) { return c.id === id; })[0]; };
  P.cupon = function (id) { return (P.datos.cupones || []).filter(function (c) { return c.id === id; })[0]; };
  P.salaInfo = function (id) { return (P.datos.salas || []).filter(function (s) { return s.id === id; })[0]; };

  P.desbloquearCupon = function (id, silencioso) {
    if (!id || P.estado.cupones[id]) { return false; }
    P.estado.cupones[id] = true;
    P.guardar();
    var c = P.cupon(id);
    if (c && !silencioso) { P.toast(c.titulo, 'Cupón desbloqueado'); }
    if (P.salas.refrescarSobres) { P.salas.refrescarSobres(); }
    return true;
  };

  P.revelarSecreto = function (id) {
    if (P.estado.secretos[id]) { return false; }
    P.estado.secretos[id] = true;
    P.guardar();
    if (P.salas.refrescarPlanta) { P.salas.refrescarPlanta(); }
    return true;
  };
})();