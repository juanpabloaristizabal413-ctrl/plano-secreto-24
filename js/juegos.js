/* ==========================================================================
   juegos.js · Taller de Juegos
   1) Encaje de planos (rotar piezas)  2) Caza de sellos con combo
   3) Trivia de complicidad
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;
  var pestana = 'rotacion';
  var temporizadores = [];

  function limpiar() { temporizadores.forEach(function (t) { clearInterval(t); clearTimeout(t); }); temporizadores = []; }

  P.salas.juegos = function () {
    limpiar();
    var cont = P.$('#juegos');
    cont.innerHTML = '';
    var tabs = P.el('div', { class: 'filtros', role: 'tablist' });
    [['rotacion', 'Encaje de planos', 'planta'], ['sellos', 'Caza de sellos', 'estrella'], ['trivia', 'Trivia de complicidad', 'corazon']].forEach(function (t) {
      tabs.appendChild(P.el('button', {
        class: 'chip', type: 'button', role: 'tab', 'aria-pressed': String(pestana === t[0]),
        html: P.arte.icono(t[2]) + '<span>' + t[1] + '</span>',
        onclick: function () { pestana = t[0]; P.salas.juegos(); }
      }));
    });
    cont.appendChild(tabs);
    var area = P.el('div', { class: 'juego lamina' });
    cont.appendChild(area);
    ({ rotacion: rotacion, sellos: sellos, trivia: trivia })[pestana](area);
  };
  P.salas.salirJuegos = limpiar;

  /* ======================== 1. ENCAJE DE PLANOS ======================== */
  var nivel = 3;
  function rotacion(area) {
    var uri = P.svgUri(P.arte.laminaRotacion());
    var giros = [], movimientos = 0, inicio = 0, terminado = false;

    area.appendChild(P.el('div', { class: 'juego-cabeza' }, [
      P.el('div', {}, [
        P.el('h3', { text: 'Encaje de planos' }),
        P.el('p', { class: 'suave italica', text: 'Las piezas de la lámina se giraron. Toca cada una para rotarla 90° hasta que el plano quede derecho.' })
      ]),
      P.el('div', { class: 'fila' }, [
        P.el('button', { class: 'chip', type: 'button', 'aria-pressed': String(nivel === 3), text: '3×3', onclick: function () { nivel = 3; P.salas.juegos(); } }),
        P.el('button', { class: 'chip', type: 'button', 'aria-pressed': String(nivel === 4), text: '4×4', onclick: function () { nivel = 4; P.salas.juegos(); } })
      ])
    ]));
    var marcador = P.el('div', { class: 'juego-marcador mono' });
    var tablero = P.el('div', { class: 'rotacion-tablero', style: '--n:' + nivel });
    var guia = P.el('img', { class: 'rotacion-guia', src: uri, alt: 'Lámina de referencia' });
    area.appendChild(marcador);
    area.appendChild(P.el('div', { class: 'rotacion-zona' }, [tablero, P.el('figure', { class: 'rotacion-ref' }, [guia, P.el('figcaption', { class: 'mono', text: 'Referencia' })])]));
    area.appendChild(P.el('div', { class: 'fila centro-fila' }, [P.el('button', { class: 'btn', type: 'button', text: 'Barajar de nuevo', onclick: function () { P.salas.juegos(); } })]));

    var total = nivel * nivel;
    for (var i = 0; i < total; i++) {
      var g = [90, 180, 270, 0][P.azar(0, 3)];
      giros.push(g);
    }
    if (giros.every(function (g) { return g % 360 === 0; })) { giros[0] = 90; }

    giros.forEach(function (g, idx) {
      var fila = Math.floor(idx / nivel), col = idx % nivel;
      var pieza = P.el('button', {
        class: 'pieza-rot', type: 'button', 'aria-label': 'Pieza ' + (idx + 1),
        style: 'background-image:url("' + uri + '");background-size:' + (nivel * 100) + '% ' + (nivel * 100) + '%;background-position:' + (col / (nivel - 1) * 100) + '% ' + (fila / (nivel - 1) * 100) + '%;transform:rotate(' + g + 'deg)'
      });
      pieza.addEventListener('click', function () {
        if (terminado) { return; }
        if (!inicio) { inicio = Date.now(); }
        giros[idx] += 90;
        movimientos++;
        pieza.style.transform = 'rotate(' + giros[idx] + 'deg)';
        pieza.classList.toggle('derecha', giros[idx] % 360 === 0);
        P.vibrar(8);
        pintar();
        if (giros.every(function (x) { return x % 360 === 0; })) { ganar(); }
      });
      if (g % 360 === 0) { pieza.classList.add('derecha'); }
      tablero.appendChild(pieza);
    });

    var llave = 'rotacion' + nivel;
    function pintar() {
      var seg = inicio ? Math.floor((Date.now() - inicio) / 1000) : 0;
      var record = P.estado.records[llave];
      marcador.innerHTML = '<span>Movimientos: <b>' + movimientos + '</b></span><span>Tiempo: <b>' + P.formatoTiempo(seg) + '</b></span><span>Récord: <b>' + (record ? record + ' mov.' : '—') + '</b></span>';
    }
    pintar();
    temporizadores.push(setInterval(function () { if (inicio && !terminado) { pintar(); } }, 1000));

    function ganar() {
      terminado = true;
      tablero.classList.add('completo');
      var r = P.estado.records[llave];
      var nuevo = !r || movimientos < r;
      if (nuevo) { P.estado.records[llave] = movimientos; P.guardar(); }
      P.logro('rotacion');
      P.confeti(80);
      setTimeout(function () {
        P.modal({
          cota: 'Plano encajado', titulo: 'Quedó perfecto, arquitecta',
          html: '<p>Lo armaste en <b>' + movimientos + '</b> movimientos' + (nuevo ? ' (¡nuevo récord!)' : '') + '. Así de bien vas a dejar todos tus planos: derechitos, precisos y con el 24 en el centro.</p>',
          botones: [{ texto: 'Jugar otra vez', clase: 'primario', accion: function () { P.salas.juegos(); } }]
        });
      }, 700);
    }
  }

  /* ======================== 2. CAZA DE SELLOS ======================== */
  function sellos(area) {
    var BUENOS = ['luna', 'nutria', 'chiguiro', 'nota', 'cartas', 'corazon', 'compas'];
    var puntos = 0, combo = 1, mejorCombo = 1, tiempo = 30, jugando = false;
    var huecos = [];

    area.appendChild(P.el('div', { class: 'juego-cabeza' }, [
      P.el('div', {}, [
        P.el('h3', { text: 'Caza de sellos' }),
        P.el('p', { class: 'suave italica', text: 'Toca los sellos de lacre antes de que se escondan. Seguidos suben el combo. Evita las manchas de tinta. El sello dorado del 24 vale oro.' })
      ])
    ]));
    var marcador = P.el('div', { class: 'juego-marcador mono' });
    var fachada = P.el('div', { class: 'sellos-fachada' });
    for (var i = 0; i < 12; i++) {
      var h = P.el('button', { class: 'hueco', type: 'button', 'aria-label': 'Ventana ' + (i + 1) });
      huecos.push(h);
      fachada.appendChild(h);
    }
    var comboTxt = P.el('div', { class: 'combo gotica', 'aria-live': 'polite' });
    var boton = P.el('button', { class: 'btn primario', type: 'button', text: 'Empezar (30 s)', onclick: empezar });
    area.appendChild(marcador);
    area.appendChild(P.el('div', { class: 'sellos-zona' }, [fachada, comboTxt]));
    area.appendChild(P.el('div', { class: 'fila centro-fila' }, [boton]));

    function pintar() {
      marcador.innerHTML = '<span>Puntos: <b>' + puntos + '</b></span><span>Combo: <b>x' + combo + '</b></span><span>Tiempo: <b>' + tiempo + 's</b></span><span>Récord: <b>' + (P.estado.records.sellos || 0) + '</b></span>';
    }
    pintar();

    huecos.forEach(function (h) {
      h.addEventListener('click', function () {
        if (!jugando || !h.dataset.tipo) { return; }
        var tipo = h.dataset.tipo;
        clearTimeout(Number(h.dataset.t));
        h.classList.add('tocado');
        if (tipo === 'tinta') {
          combo = 1; puntos = Math.max(0, puntos - 15);
          flotar(h, '−15', true); P.vibrar([30, 30, 30]);
        } else {
          var valor = (tipo === 'oro' ? 50 : 10) * combo;
          puntos += valor;
          flotar(h, '+' + valor);
          combo = Math.min(combo + 1, 12);
          if (combo > mejorCombo) { mejorCombo = combo; }
          if (combo >= 8) { P.logro('combo'); }
          comboTxt.textContent = combo > 2 ? 'Combo x' + combo : '';
          comboTxt.classList.remove('pulso'); void comboTxt.offsetWidth; comboTxt.classList.add('pulso');
          P.vibrar(10);
        }
        setTimeout(function () { vaciar(h); }, 160);
        pintar();
      });
    });

    function vaciar(h) {
      h.innerHTML = ''; delete h.dataset.tipo; h.classList.remove('activo', 'tocado', 'tinta', 'oro');
    }

    function aparecer() {
      if (!jugando) { return; }
      var libres = huecos.filter(function (h) { return !h.dataset.tipo; });
      if (!libres.length) { return; }
      var h = libres[P.azar(0, libres.length - 1)];
      var r = Math.random();
      var tipo = r < .18 ? 'tinta' : r < .24 ? 'oro' : BUENOS[P.azar(0, BUENOS.length - 1)];
      h.dataset.tipo = tipo;
      h.classList.add('activo');
      if (tipo === 'tinta') { h.classList.add('tinta'); h.innerHTML = '<span class="mancha"></span>'; }
      else if (tipo === 'oro') { h.classList.add('oro'); h.innerHTML = P.arte.sello({ texto: '24', color: '#7a5a1e', claro: '#e4c56a', semilla: 'oro' + Math.random() }); }
      else { h.innerHTML = P.arte.sello({ icono: tipo, semilla: tipo + Math.random() }); }
      var vida = Math.max(650, 1400 - (30 - tiempo) * 22);
      h.dataset.t = String(setTimeout(function () {
        if (h.dataset.tipo && h.dataset.tipo !== 'tinta') { combo = 1; comboTxt.textContent = ''; pintar(); }
        vaciar(h);
      }, vida));
    }

    function flotar(h, texto, malo) {
      var f = P.el('span', { class: 'flotante' + (malo ? ' malo' : ''), text: texto });
      h.appendChild(f);
    }

    function empezar() {
      limpiar();
      puntos = 0; combo = 1; mejorCombo = 1; tiempo = 30; jugando = true;
      huecos.forEach(vaciar);
      boton.disabled = true;
      pintar();
      var ritmo = function () {
        aparecer();
        if (Math.random() < .35 + (30 - tiempo) / 60) { aparecer(); }
        if (jugando) { temporizadores.push(setTimeout(ritmo, Math.max(380, 820 - (30 - tiempo) * 14))); }
      };
      ritmo();
      temporizadores.push(setInterval(function () {
        tiempo--;
        pintar();
        if (tiempo <= 0) { terminar(); }
      }, 1000));
    }

    function terminar() {
      jugando = false;
      limpiar();
      huecos.forEach(vaciar);
      boton.disabled = false;
      boton.textContent = 'Jugar otra vez';
      comboTxt.textContent = '';
      var nuevo = puntos > (P.estado.records.sellos || 0);
      if (nuevo) { P.estado.records.sellos = puntos; P.guardar(); }
      if (puntos >= 300) { P.logro('sellos'); }
      pintar();
      var mensaje = puntos >= 600 ? 'Nivel leyenda. Ni el papasote oficial llega a tanto.' : puntos >= 300 ? '¡Cazadora oficial de sellos! Te mereces un beso con lacre.' : 'Bien jugado, mi cielo. ¿Revancha? El plano no se cansa.';
      P.modal({
        cota: 'Fin de la caza', titulo: puntos + ' puntos',
        html: '<p>' + mensaje + '</p><p class="mono suave">Mejor combo: x' + mejorCombo + (nuevo ? ' · ¡Nuevo récord!' : '') + '</p>',
        botones: [{ texto: 'Revancha', clase: 'primario', accion: function () { setTimeout(empezar, 200); } }]
      });
      if (nuevo && puntos > 0) { P.confeti(50); }
    }
  }

  /* ======================== 3. TRIVIA DE COMPLICIDAD ======================== */
  function trivia(area) {
    var preguntas = P.datos.trivia || [];
    var i = 0, aciertos = 0;
    area.appendChild(P.el('div', { class: 'juego-cabeza' }, [
      P.el('div', {}, [
        P.el('h3', { text: 'Trivia de complicidad' }),
        P.el('p', { class: 'suave italica', text: 'Preguntas que solo tú (y yo) podemos responder. No hay respuestas malas, solo respuestas más chistosas.' })
      ])
    ]));
    var caja = P.el('div', { class: 'trivia' });
    area.appendChild(caja);

    function mostrar() {
      caja.innerHTML = '';
      if (i >= preguntas.length) { return final(); }
      var q = preguntas[i];
      caja.appendChild(P.el('p', { class: 'mono', text: 'Pregunta ' + (i + 1) + ' de ' + preguntas.length + ' · aciertos ' + aciertos }));
      caja.appendChild(P.el('div', { class: 'trivia-barra' }, [P.el('i', { style: 'width:' + (i / preguntas.length * 100) + '%' })]));
      caja.appendChild(P.el('h3', { class: 'trivia-pregunta', text: q.pregunta }));
      var opciones = P.el('div', { class: 'trivia-opciones' });
      q.opciones.forEach(function (op, k) {
        opciones.appendChild(P.el('button', { class: 'trivia-op', type: 'button', text: op, onclick: function () { responder(k, opciones, q); } }));
      });
      caja.appendChild(opciones);
    }

    function responder(k, opciones, q) {
      var botones = P.$$('.trivia-op', opciones);
      botones.forEach(function (b, idx) {
        b.disabled = true;
        if (idx === q.correcta) { b.classList.add('bien'); }
        else if (idx === k) { b.classList.add('mal'); }
      });
      var ok = k === q.correcta;
      if (ok) { aciertos++; P.vibrar(12); } else { P.vibrar([20, 30, 20]); }
      caja.appendChild(P.el('p', { class: 'trivia-comentario italica', text: (ok ? '¡Exacto! ' : 'Casi… ') + (q.comentario || '') }));
      caja.appendChild(P.el('button', { class: 'btn primario', type: 'button', text: i < preguntas.length - 1 ? 'Siguiente' : 'Ver resultado', onclick: function () { i++; mostrar(); } }));
    }

    function final() {
      var perfecto = aciertos === preguntas.length;
      if (aciertos > (P.estado.records.trivia || 0)) { P.estado.records.trivia = aciertos; P.guardar(); }
      if (perfecto) { P.logro('trivia'); P.confeti(90); }
      caja.appendChild(P.el('div', { class: 'trivia-final centro' }, [
        P.el('div', { class: 'trivia-sello', html: P.arte.sello({ texto: String(aciertos), semilla: 'trivia' }) }),
        P.el('h3', { text: aciertos + ' de ' + preguntas.length }),
        P.el('p', { class: 'italica', text: perfecto ? 'Cómplice perfecta. Me conoces, te conozco, y juntos somos el mejor equipo del mundo.' : 'Igual ganaste, porque la única pregunta que importa es ¿quién ama más? y ahí siempre empatamos (aunque yo voy un punto arriba).' }),
        P.el('button', { class: 'btn', type: 'button', text: 'Jugar de nuevo', onclick: function () { i = 0; aciertos = 0; mostrar(); } })
      ]));
    }
    mostrar();
  }
})();
