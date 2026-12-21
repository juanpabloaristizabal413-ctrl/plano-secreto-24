(function () {
  'use strict';

  var PIN_LUNA = '43905976';
  var RUTA_SOLUCIONES = './soluciones.html';

  var SOLUCIONES_ACERTIJOS = [
    { id: 'a1', titulo: 'Acertijo 1 · Cimientos', respuesta: '24 / veinticuatro', letra: 'M', cupon: 'CIMIENTO24' },
    { id: 'a2', titulo: 'Acertijo 2 · Roedor', respuesta: 'chigüiro / chiguiro / capibara', letra: 'I', cupon: 'CHIGUIRO' },
    { id: 'a3', titulo: 'Acertijo 3 · Ranma', respuesta: '1/2 / medio', letra: 'C', cupon: 'AGUAFRIA' },
    { id: 'a4', titulo: 'Acertijo 4 · Sailor Moon', respuesta: 'luna', letra: 'I', cupon: 'LUNA' },
    { id: 'a5', titulo: 'Acertijo 5 · Nutria', respuesta: 'nutria', letra: 'E', cupon: 'NUTRIA' },
    { id: 'a6', titulo: 'Acertijo 6 · Cifra H F S N B O', respuesta: 'german', letra: 'L', cupon: 'JAJAJA' },
    { id: 'a7', titulo: 'Acertijo 7 · Habitación', respuesta: '505', letra: 'O', cupon: 'HAB505' },
    { id: 'a8', titulo: 'Acertijo 8 · Cerradura maestra', respuesta: 'micielo / mi cielo', letra: '♥', cupon: 'MICIELO' }
  ];

  function renderBitacoraHtml() {
    var items = SOLUCIONES_ACERTIJOS.map(function (a) {
      return (
        '<li style="padding:.55rem 0;border-bottom:1px solid var(--linea)">' +
        '<b>' + window.P.esc(a.titulo) + '</b><br>' +
        '<span class="mono">Respuesta:</span> ' + window.P.esc(a.respuesta) + ' · ' +
        '<span class="mono">Letra:</span> <b class="acento">' + window.P.esc(a.letra) + '</b> · ' +
        '<span class="mono">Cupón:</span> ' + window.P.esc(a.cupon) +
        '</li>'
      );
    }).join('');

    return (
      '<p class="suave" style="margin:0 0 .7rem"><a href="' + RUTA_SOLUCIONES + '">Abrir página completa de soluciones</a></p>' +
      '<ul style="list-style:none;padding:0;margin:0">' + items + '</ul>' +
      '<p class="suave" style="margin-top:.9rem;font-size:.98rem">' +
      'Claves: <span class="mono">PAPASOTE, TEAMO, ALISON, MAQUILLAJE</span> · Cuarto oculto: <span class="mono">german</span>' +
      '</p>'
    );
  }

  function irAPaginaSoluciones() {
    try {
      sessionStorage.setItem('plano24_bitacora_ok', '1');
    } catch (e) {}
    var win = window.open(RUTA_SOLUCIONES, '_blank', 'noopener');
    if (!win) {
      window.location.href = RUTA_SOLUCIONES;
    }
  }

  function abrirBitacora() {
    var P = window.P;
    if (!P || typeof P.modal !== 'function') return;

    P.modal({
      cota: 'Acceso restringido',
      titulo: 'Bitácora del Arquitecto',
      html:
        '<p class="suave">Ingresa el PIN para ir al apartado de soluciones.</p>' +
        '<input class="campo mono" id="pin-luna-bitacora" type="password" inputmode="numeric" maxlength="12" placeholder="PIN">',
      botones: [
        { texto: 'Cancelar', clase: 'fantasma' },
        {
          texto: 'Desbloquear',
          clase: 'primario',
          accion: function () {
            var input = document.getElementById('pin-luna-bitacora');
            var pin = (input ? input.value : '').trim();
            if (pin !== PIN_LUNA) {
              if (typeof P.toast === 'function') P.toast('PIN incorrecto.', 'Luna');
              return false;
            }
            irAPaginaSoluciones();
          }
        }
      ]
    });
  }

  if (window.P && window.P.salas) {
    window.P.salas.bitacora = function () {
      var cont = window.P.$('#bitacora');
      if (!cont) return;
      cont.innerHTML = '<div class="lamina">' + renderBitacoraHtml() + '</div>';
    };
  }

  function init() {
    var luna = document.getElementById('luna-arquitecto');
    if (!luna) return;
    luna.addEventListener('dblclick', abrirBitacora);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();