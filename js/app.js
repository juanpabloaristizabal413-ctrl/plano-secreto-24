/* ==========================================================================
   app.js · Arranque, enrutador por cuartos (#/sala), planta interactiva,
   carta principal, dock, pie y conexiones entre módulos.
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;
  var SALAS = ['planta', 'carta', 'rockola', 'acertijos', 'boveda', 'juegos', 'sobres', 'navidad', 'estudio', 'german', 'camara'];
  var renderUnaVez = { rockola: true };
  var renderizadas = {};
  P.salaActual = null;

  document.addEventListener('DOMContentLoaded', arrancar);

  function arrancar() {
    if (location.protocol === 'file:') { P.$('#aviso-file').hidden = false; }
    P.registrarSW();
    P.cargarDatos().then(iniciar).catch(function (e) {
      console.error('[Plano] Error leyendo data/plano.json:', e);
      P.$('#entrada').hidden = true;
      P.$('#aviso-file').hidden = false;
      P.$('#aviso-file').innerHTML = '<h2 class="gotica">No pude leer el plano</h2>' +
        '<p>Revisa que <code>data/plano.json</code> exista y no tenga errores (una coma de más, una comilla sin cerrar…).</p>' +
        '<p>Si lo abriste con doble clic, ábrelo con <b>Live Server</b> en VS Code.</p><p class="mono">' + P.esc(e.message) + '</p>';
    });
  }

  function iniciar() {
    P.salas.entrada();
    pintarBarra();
    pintarPlanta();
    pintarDock();
    pintarPie();
    P.iniciarSecretos();
    P.iniciarRecursos();
    P.actualizarLogros();
    P.actualizarRed();
    if (typeof P.comprobarRedReal === 'function') { P.comprobarRedReal(true); }
    window.addEventListener('hashchange', enrutar);
    window.addEventListener('online', P.actualizarRed);
    window.addEventListener('offline', P.actualizarRed);
    enrutar();
  }

  /* ---------- Enrutador ---------- */
  function enrutar() {
    var id = (location.hash.match(/^#\/([a-z]+)/) || [])[1] || 'planta';
    if (SALAS.indexOf(id) === -1) { id = 'planta'; }
    if (P.salaActual === 'juegos' && id !== 'juegos' && P.salas.salirJuegos) { P.salas.salirJuegos(); }
    P.salaActual = id;

    SALAS.forEach(function (s) {
      var v = P.$('#vista-' + s);
      if (v) { v.hidden = s !== id; }
    });
    var vista = P.$('#vista-' + id);
    if (vista) {
      vista.classList.remove('entrando'); void vista.offsetWidth; vista.classList.add('entrando');
    }

    if (id !== 'planta') {
      if (!renderUnaVez[id] || !renderizadas[id]) {
        try { P.salas[id](); } catch (e) { console.error('[Plano] Error en el cuarto ' + id, e); }
        renderizadas[id] = true;
      }
      if (P.estado) {
        P.estado.salasVistas = P.estado.salasVistas || {};
        P.estado.salasVistas[id] = true;
        P.guardar();
      }
    } else {
      P.salas.refrescarPlanta();
    }

    var info = P.salaInfo(id);
    var barraSala = P.$('#barra-sala');
    if (barraSala) {
      barraSala.textContent = id === 'planta' ? 'Planta general' : (info ? info.nombre : id);
    }
    document.title = (id === 'planta' ? '' : (info ? info.nombre + ' · ' : '')) + 'El Plano Secreto del 24';
    P.$$('#dock [data-sala]').forEach(function (a) { a.classList.toggle('activo', a.dataset.sala === id); a.setAttribute('aria-current', a.dataset.sala === id ? 'page' : 'false'); });
    var hojaMas = P.$('#hoja-mas');
    var dockMas = P.$('#dock-mas');
    if (hojaMas) { hojaMas.hidden = true; }
    if (dockMas) { dockMas.setAttribute('aria-expanded', 'false'); }
    P.actualizarRed();
    window.scrollTo(0, 0);
    var entrada = P.$('#entrada');
    if (entrada && !entrada.hidden && !entrada.classList.contains('abriendo')) { return; }
    var vistas = P.$('#vistas');
    if (vistas) { vistas.focus({ preventScroll: true }); }
  }
  P.ir = function (id) { location.hash = '#/' + id; };

  /* ---------- Barra superior ---------- */
  function pintarBarra() {
    var logo = P.$('#barra-logo');
    if (logo) {
      logo.innerHTML = P.arte.sello({ texto: '24', semilla: 'logo', tamTexto: 84, yTexto: 128 });
    }
    var btnGuardar = P.$('#btn-guardar');
    if (btnGuardar) { btnGuardar.addEventListener('click', P.guardarTodo); }
    var btnInstalar = P.$('#btn-instalar');
    if (btnInstalar) { btnInstalar.addEventListener('click', P.instalar); }
    var btnMusica = P.$('#btn-musica');
    if (btnMusica) {
      btnMusica.addEventListener('click', function () { P.rockola ? P.rockola.alternarActual() : null; });
    }
    var estadoRed = P.$('#estado-red');
    if (estadoRed) {
      estadoRed.addEventListener('click', P.alternarModoOffline);
      P.actualizarRed();
    }
    if (P.salas && P.salas.rockola) {
      P.salas.rockola();
      renderizadas.rockola = true;
    }
  }

  /* ---------- Simulador En línea / Sin conexión ---------- */
  P.alternarModoOffline = function () {
    if (!P.estado) { P.estado = {}; }
    var siguiente = !P.estado.vistaPreviaOffline;
    if (typeof P.activarVistaPreviaOffline === 'function') {
      P.activarVistaPreviaOffline(siguiente);
    } else {
      P.estado.vistaPreviaOffline = siguiente;
      if (typeof P.guardar === 'function') { P.guardar(); }
      if (typeof P.actualizarRed === 'function') { P.actualizarRed(); }
    }

    if (P.salas && typeof P.salas.refrescarPlanta === 'function') { P.salas.refrescarPlanta(); }
    if (P.salas && typeof P.salas.refrescarSobres === 'function') { P.salas.refrescarSobres(); }
    if (P.salaActual && P.salaActual !== 'planta' && P.salaActual !== 'sobres' && P.salas[P.salaActual]) {
      try { P.salas[P.salaActual](); } catch (e) {}
    }

    if (typeof P.toast === 'function') {
      P.toast(
        siguiente
          ? 'Modo sin conexión activado para probar Cámara Oscura y sobres.'
          : 'Volviste al estado normal de conexión.',
        'Red'
      );
    }
  };

  /* ---------- Planta general ---------- */
  function pintarPlanta() {
    var cartela = P.$('#cartela-planta');
    var cfg = (P.datos && P.datos.config) || {};
    if (cartela) {
      cartela.innerHTML =
        '<div><span class="mono">Proyecto</span><b class="gotica">El Plano Secreto del 24</b></div>' +
        '<div><span class="mono">Para</span><b>' + P.esc(cfg.nombreElla || 'mi cielo') + '</b></div>' +
        '<div><span class="mono">Dibujó</span><b>' + P.esc(cfg.firma || 'Tu programador profesional') + '</b></div>' +
        '<div><span class="mono">Escala</span><b>1:24</b></div>' +
        '<div><span class="mono">Fecha</span><b>24 · XII · ' + new Date().getFullYear() + '</b></div>';
    }
    P.salas.refrescarPlanta();
  }

  P.salas.refrescarPlanta = function () {
    var cont = P.$('#planta');
    if (!cont || !P.datos) { return; }
    cont.innerHTML = P.arte.planta(P.datos.salas, { offline: P.modoOffline(), revelados: P.estado.secretos, visitadas: P.estado.salasVistas });
    P.$$('.cuarto', cont).forEach(function (g) {
      var id = g.dataset.sala;
      var ir = function () {
        if (g.classList.contains('oculto')) {
          g.classList.remove('temblor'); void g.getBoundingClientRect(); g.classList.add('temblor');
          P.toast('Un muro sin puerta… algo se esconde detrás. Quizás un acertijo cifrado lo abra.', 'Muro');
          return;
        }
        if (g.classList.contains('sellado')) {
          P.toast('La Cámara Oscura solo se revela sin señal. Cuando quieras, modo avión.', 'Sellado');
          if (!P.taller()) { return; }
        }
        P.ir(id);
      };
      g.addEventListener('click', ir);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(); } });
    });

    var lista = P.$('#planta-lista');
    if (!lista) { return; }
    lista.innerHTML = '';
    (P.datos.salas || []).forEach(function (s) {
      var oculto = s.oculto && !P.estado.secretos[s.id];
      var sellado = s.soloOffline && !P.modoOffline();
      if (oculto) { return; }
      lista.appendChild(P.el('a', { class: 'sala-tarjeta' + (sellado ? ' sellada' : '') + (P.estado.salasVistas[s.id] ? ' vista' : ''), href: '#/' + s.id }, [
        P.el('span', { class: 'sala-ico', html: P.arte.icono(s.icono) }),
        P.el('span', { class: 'sala-txt' }, [P.el('b', { text: s.nombre }), P.el('span', { class: 'suave', text: sellado ? 'Solo sin señal' : s.detalle })]),
        P.el('span', { class: 'mono sala-cod', text: P.arte.codigo(s.id) })
      ]));
    });
  };

  /* ---------- Carta principal ---------- */
  P.salas.carta = function () {
    var c = (P.datos && P.datos.carta) || {};
    var art = P.$('#carta');
    if (!art) { return; }
    art.innerHTML = '';
    art.appendChild(P.el('div', { class: 'carta-sello', html: P.arte.sello({ icono: 'carta', semilla: 'carta', leyenda: '· MEMORIA DESCRIPTIVA · PROYECTO 24 ·' }) }));
    art.appendChild(P.el('p', { class: 'cota', text: c.subtitulo || '' }));
    art.appendChild(P.el('h3', { class: 'carta-titulo gotica', text: c.titulo || '' }));
    (c.parrafos || []).forEach(function (p, i) { art.appendChild(P.el('p', { class: 'carta-texto' + (i === 0 ? ' capitular' : ''), text: p })); });
    var firma = P.el('div', { class: 'carta-firma' }, [
      P.el('p', { class: 'italica', text: c.despedida || '' }),
      P.el('p', { class: 'gotica firma', text: c.firma || '' })
    ]);
    art.appendChild(firma);
    art.appendChild(P.el('div', { class: 'carta-siguiente' }, [
      P.el('a', { class: 'btn primario', href: '#/rockola', text: 'Ir a la Rockola' }),
      P.el('a', { class: 'btn', href: '#/acertijos', text: 'Empezar los acertijos' })
    ]));
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (e) { if (e.isIntersecting) { P.logro('carta'); io.disconnect(); } });
      }, { threshold: .8 });
      io.observe(firma);
    }
  };

  /* ---------- Dock + hoja "Más" ---------- */
  function pintarDock() {
    P.$$('#dock [data-ico]').forEach(function (i) { i.outerHTML = P.arte.icono(i.dataset.ico); });
    var hoja = P.$('#hoja-mas');
    var boton = P.$('#dock-mas');
    if (!hoja || !boton) { return; }
    boton.addEventListener('click', function () {
      var abrir = hoja.hidden;
      if (abrir) {
        hoja.innerHTML = '';
        hoja.appendChild(P.el('p', { class: 'cota izq', text: 'Todos los cuartos' }));
        ((P.datos && P.datos.salas) || []).forEach(function (s) {
          if (s.oculto && !P.estado.secretos[s.id]) { return; }
          hoja.appendChild(P.el('a', { href: '#/' + s.id, class: P.salaActual === s.id ? 'activo' : '', html: P.arte.icono(s.icono) + '<span>' + P.esc(s.nombre) + '</span>' }));
        });
      }
      hoja.hidden = !abrir;
      boton.setAttribute('aria-expanded', String(abrir));
    });
    document.addEventListener('click', function (e) {
      if (!hoja.hidden && !hoja.contains(e.target) && !boton.contains(e.target)) { hoja.hidden = true; boton.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---------- Pie ---------- */
  function pintarPie() {
    var btnLogros = P.$('#btn-logros');
    if (btnLogros) { btnLogros.addEventListener('click', P.mostrarLogros); }
    var btnReiniciar = P.$('#btn-reiniciar');
    if (btnReiniciar) {
      btnReiniciar.addEventListener('click', function () {
        P.confirmar('¿Reiniciar progreso de prueba?', 'Borra acertijos resueltos, cupones, sobres abiertos, logros, respuestas, cápsulas y récords de este celular. No borra las canciones ni imágenes guardadas.', 'Reiniciar', function () {
          P.reiniciarProgreso();
          document.documentElement.setAttribute('data-tema', 'granate');
          renderizadas = { rockola: true };
          P.actualizarLogros();
          P.salas.refrescarPlanta();
          P.toast('Progreso reiniciado. El plano está como nuevo.', 'Reinicio');
          if (P.salaActual && P.salaActual !== 'planta') { P.salas[P.salaActual](); }
        });
      });
    }
    var btnLimpiarCache = P.$('#btn-limpiar-cache');
    if (btnLimpiarCache && P.limpiarTodoCache) {
      btnLimpiarCache.addEventListener('click', function () {
        P.confirmar(
          '¿Limpiar todo el caché y empezar de cero?',
          'Borra el progreso, el Service Worker, todos los cachés offline, bases locales y recarga la página limpia.',
          'Limpiar todo',
          function () { P.limpiarTodoCache(); }
        );
      });
    }
    var q = P.estado && P.estado.quien;
    var marcador = P.$('#quien-marcador');
    if (q && q.tu && marcador) { marcador.textContent = 'Marcador actual · Tú ' + q.tu + ' — Yo ' + (q.yo + 1); }
  }
})();
