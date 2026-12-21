/* ==========================================================================
   entrada.js · "Abrir el plano / Levantar el telón"
   Trazos CAD que se dibujan solos, sello del 24, contador y accesos directos.
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;
  var intervalo = null;

  P.salas.entrada = function () {
    var d = P.datos, cfg = d.config || {}, ent = d.entrada || {};
    var raiz = P.$('#entrada');
    P.$('#entrada-trazos').innerHTML = P.arte.trazosEntrada();
    P.$('#entrada-titulo').textContent = ent.titulo || 'El Plano Secreto del 24';
    P.$('#entrada-sub').textContent = ent.subtitulo || 'Para mi amada Sharay Nicole Valencia';
    P.$('#entrada-intro').textContent = ent.intro || '';
    P.$('#btn-telon').textContent = ent.botonAbrir || 'Levantar el telón';

    var sello = P.$('#entrada-sello');
    sello.innerHTML = P.arte.sello({ texto: '24', leyenda: '· PARA MI AMADA SHARAY NICOLE VALENCIA ·', aria: 'Sello del 24', semilla: 'sello24' });
    sello.addEventListener('click', function () {
      sello.classList.remove('latido'); void sello.offsetWidth; sello.classList.add('latido');
      P.vibrar(12);
    });
    P.toques(sello, 7, function () {
      P.logro('sello7');
      P.confeti(90);
      P.toast('Rompiste el lacre siete veces. Para mi amada Sharay Nicole Valencia, en todas las escalas.', 'Secreto');
    }, 800);

    /* Meses juntos */
    var meses = P.mesesDesde(cfg.fechaInicio);
    var dias = P.diasDesde(cfg.fechaInicio);
    P.$('#entrada-meses').textContent = meses ? (meses + ' meses · ' + dias.toLocaleString('es') + ' días construyendo esto juntos') : '';

    /* Accesos directos */
    var accesos = P.$('#entrada-accesos');
    accesos.innerHTML = '';
    ['carta', 'rockola', 'acertijos', 'navidad', 'sobres'].forEach(function (id) {
      var s = P.salaInfo(id); if (!s) { return; }
      accesos.appendChild(P.el('button', {
        class: 'chip', type: 'button',
        html: P.arte.icono(s.icono) + '<span>' + P.esc(s.nombre) + '</span>',
        onclick: function () { cerrar(id); }
      }));
    });

    P.$('#btn-telon').addEventListener('click', function () { cerrar('planta', true); });
    P.$('#btn-abrir-plano').addEventListener('click', function () { cerrar('planta', false); });

    actualizarContador();
    intervalo = setInterval(actualizarContador, 1000);

    /* Si llegan con un #/sala en la URL, saltamos la entrada directo */
    if (location.hash && location.hash.length > 2 && location.hash !== '#/planta') {
      raiz.classList.add('oculta');
      raiz.hidden = true;
      clearInterval(intervalo);
    } else {
      document.body.classList.add('con-entrada');
    }
  };

  function actualizarContador() {
    var cfg = P.datos.config || {};
    var destino = P.fecha(cfg.diaRegalo) || new Date(new Date().getFullYear(), 11, 24);
    var cont = P.$('#entrada-contador');
    var partes = P.partesCuenta(destino.getTime());
    if (partes.ms <= 0) {
      var hoy = new Date();
      var esDia = hoy.getDate() === 24 && hoy.getMonth() === 11;
      cont.classList.add('cumplido');
      cont.innerHTML = '<p class="gotica contador-hoy">' + (esDia ? 'Hoy es nuestro 24' : 'El sello ya está abierto') + '</p>';
      clearInterval(intervalo);
      return;
    }
    P.$$('b[data-u]', cont).forEach(function (b) { b.textContent = P.pad(partes[b.dataset.u]); });
  }

  function cerrar(destino, conTelon) {
    var raiz = P.$('#entrada');
    if (raiz.classList.contains('abriendo')) { return; }
    raiz.classList.add('abriendo');
    if (conTelon) { raiz.classList.add('con-telon'); }
    P.logro('telon');
    P.vibrar(20);
    location.hash = '#/' + destino;
    setTimeout(function () {
      raiz.classList.add('oculta');
      document.body.classList.remove('con-entrada');
      setTimeout(function () { raiz.hidden = true; clearInterval(intervalo); }, 700);
    }, conTelon ? 1300 : 350);
  }

  /* Volver a ver la entrada (desde la planta) */
  P.verEntrada = function () {
    var raiz = P.$('#entrada');
    raiz.hidden = false;
    raiz.classList.remove('oculta', 'abriendo', 'con-telon');
    document.body.classList.add('con-entrada');
    clearInterval(intervalo);
    actualizarContador();
    intervalo = setInterval(actualizarContador, 1000);
    window.scrollTo(0, 0);
  };
})();