/* ==========================================================================
   secretos.js · Palabras clave, temas escondidos, criaturas, logros ocultos
   y la discusión oficial: ¿quién ama más?
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;

  function criatura(svg, clase, ms) {
    var capa = P.$('#capa-efectos');
    var c = P.el('div', { class: 'criatura ' + clase, html: svg });
    capa.appendChild(c);
    setTimeout(function () { if (c.parentNode) { c.parentNode.removeChild(c); } }, ms || 9000);
  }

  function aplicarTema(t) {
    P.estado.tema = t; P.guardar();
    document.documentElement.setAttribute('data-tema', t);
  }

  var PALABRAS = {
    sailor: tLuna, sailormoon: tLuna, luna: tLuna, serena: tLuna,
    ranma: function () {
      var nuevo = P.estado.tema === 'agua' ? 'granate' : 'agua';
      aplicarTema(nuevo); P.logro('agua');
      P.toast(nuevo === 'agua' ? 'Agua fría: el plano cambió de forma.' : 'Agua caliente: el plano volvió a ser quien es.', 'Ranma ½');
    },
    granate: function () { aplicarTema('granate'); P.toast('Tema granate original restaurado.', 'Tema'); },
    chiguiro: fChiguiro, capibara: fChiguiro,
    nutria: fNutrias, nutrias: fNutrias,
    papasote: fPapasote, papi: fPapasote,
    german: function () {
      if (P.revelarSecreto('german')) { P.toast('Se abrió un muro en la planta: el Archivo de Risas.', 'Cuarto secreto'); }
      P.logro('german');
      location.hash = '#/german';
    },
    teamo: function () {
      var capa = P.$('#capa-efectos');
      var c = P.el('div', { class: 'corazon-gigante', html: '<svg viewBox="0 0 24 24"><path d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z" fill="#a8293f"/></svg><p class="gotica">Yo más</p>' });
      capa.appendChild(c);
      setTimeout(function () { c.remove(); }, 3200);
      P.vibrar([40, 60, 40, 60, 120]);
    },
    alison: function () { P.toast('Hoy toca partida de cartas con Alison. Yo reparto, ustedes hacen trampa.', 'Secreto'); },
    dormir: function () {
      document.documentElement.classList.add('modo-dormir');
      P.toast('Modo dormir: luces bajitas. Duerme, campeona. Toca cualquier parte para despertar.', 'Buenas noches');
      setTimeout(function () { document.addEventListener('click', function f() { document.documentElement.classList.remove('modo-dormir'); document.removeEventListener('click', f, true); }, true); }, 300);
    }
  };
  function tLuna() {
    var nuevo = P.estado.tema === 'luna' ? 'granate' : 'luna';
    aplicarTema(nuevo); P.logro('luna');
    P.toast(nuevo === 'luna' ? 'En el nombre de la luna… el plano se tiñó de plata lunar.' : 'La luna se ocultó. Volvemos al granate.', 'Tema lunar');
  }
  function fChiguiro() { criatura(P.arte.chiguiro(), 'camina', 10000); P.logro('chiguiro'); P.toast('Un chigüiro pasó tranquilo por el plano. Zen total.', 'Secreto'); }
  function fNutrias() { criatura(P.arte.nutrias(), 'flota', 9000); P.logro('nutrias'); P.toast('Dos nutrias tomadas de la mano. No se sueltan, como nosotros.', 'Secreto'); }
  function fPapasote() {
    P.logro('papasote');
    document.documentElement.classList.add('modo-papasote');
    P.toast('Modo papasote activado: el plano ahora viene con sombrero, bastón y mucha confianza.', 'Papasote');
    setTimeout(function () { document.documentElement.classList.remove('modo-papasote'); }, 12000);
  }

  P.secretos = {
    palabra: function (texto, silencioso) {
      var k = P.compacto(texto);
      if (PALABRAS[k]) { PALABRAS[k](); return true; }
      if (!silencioso) {
        P.probarCodigo(texto);
      }
      return false;
    }
  };

  P.iniciarSecretos = function () {
    document.documentElement.setAttribute('data-tema', P.estado.tema || 'granate');

    var buffer = '';
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) { return; }
      if (!e.key || e.key.length !== 1) { return; }
      buffer = (buffer + P.normalizar(e.key)).slice(-14);
      Object.keys(PALABRAS).forEach(function (w) {
        if (w.length >= 4 && buffer.slice(-w.length) === w) { buffer = ''; PALABRAS[w](); }
      });
    });

    var campo = P.$('#inscripcion');
    var grabar = function () { if (!campo.value.trim()) { return; } P.secretos.palabra(campo.value); campo.value = ''; };
    P.$('#btn-inscribir').addEventListener('click', grabar);
    campo.addEventListener('keydown', function (e) { if (e.key === 'Enter') { grabar(); } });

    var frasesTu = ['Tú dices que tú… ', 'Tú insistes que tú… ', 'Tú juras que tú… ', 'Tú gritas que tú… '];
    var frasesYo = ['pero yo más.', 'pero yo, por un punto.', 'pero el plano dice que yo.', 'pero mi corazón no miente: yo.'];
    P.$('#btn-quien').addEventListener('click', function () {
      var q = P.estado.quien;
      q.tu++; q.yo++;
      P.guardar();
      var total = q.tu;
      var m = P.$('#quien-marcador');
      if (total % 24 === 0) {
        P.logro('empate');
        m.textContent = 'Empate infinito (' + total + ' a ' + total + '). El jurado se rindió y nos declaró ganadores a los dos.';
        P.confeti(60);
      } else {
        m.textContent = frasesTu[total % frasesTu.length] + frasesYo[total % frasesYo.length] + '  · Tú ' + q.tu + ' — Yo ' + (q.yo + 1);
      }
      P.vibrar(10);
    });

    P.toques(P.$('#pie-firma'), 3, function () {
      P.toast('Hecho a mano, línea por línea, por tu programador profesional (y papasote de planta).', 'Firma');
    });

    var h = new Date().getHours();
    if (h >= 23 || h < 5) {
      setTimeout(function () { P.logro('buho'); }, 2500);
    }
    var hoy = new Date();
    if (hoy.getDate() === 24) {
      setTimeout(function () { if (!P.logro('dia24')) { P.toast(hoy.getMonth() === 11 ? 'Hoy es EL 24. Feliz Navidad, feliz nosotros.' : 'Hoy es 24: es nuestro día.', 'Día 24'); } }, 3500);
    }
  };
})();