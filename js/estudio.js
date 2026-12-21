/* ==========================================================================
   estudio.js · Respuestas cortas de 1 clic, 3 cajitas de una línea,
   frase para el sello del 24, "Copiar resumen" y cápsula del tiempo.
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;

  P.salas.estudio = function () {
    var r = P.datos.respuestas || {};
    var R = P.estado.respuestas;
    var cont = P.$('#estudio');
    cont.innerHTML = '';

    function grupoChips(titulo, opciones, llave) {
      var grupo = P.el('div', { class: 'chips', role: 'group', 'aria-label': titulo });
      opciones.forEach(function (op) {
        grupo.appendChild(P.el('button', {
          class: 'chip', type: 'button', 'aria-pressed': String(R[llave] === op), text: op,
          onclick: function () {
            R[llave] = R[llave] === op ? '' : op;
            P.guardar();
            P.$$('.chip', grupo).forEach(function (c) { c.setAttribute('aria-pressed', String(c.textContent === R[llave])); });
            if (R[llave]) { P.logro('respuestas'); P.toast('Guardado aquí, sin presión.', 'Estudio', 1800); }
            pintarResumen();
          }
        }));
      });
      return P.el('section', { class: 'bloque lamina' }, [P.el('p', { class: 'etiqueta', text: titulo }), grupo]);
    }

    cont.appendChild(grupoChips('¿Cómo te sientes ahorita? (1 clic)', r.moods || [], 'mood'));
    cont.appendChild(grupoChips('¿Qué abriste (o abrirás) primero?', r.primero || [], 'primero'));

    /* 3 cajitas de una línea */
    var cajitas = P.el('section', { class: 'bloque lamina' }, [P.el('p', { class: 'etiqueta', text: 'Tres cajitas de una sola línea (si te provoca)' })]);
    (r.cajitas || []).forEach(function (pregunta, i) {
      var campo = P.el('input', { class: 'campo', type: 'text', maxlength: '90', placeholder: pregunta, 'aria-label': pregunta, value: R.cajitas[i] || '' });
      var t;
      campo.addEventListener('input', function () {
        R.cajitas[i] = campo.value;
        clearTimeout(t);
        t = setTimeout(function () { P.guardar(); if (campo.value.trim()) { P.logro('respuestas'); } pintarResumen(); }, 400);
      });
      cajitas.appendChild(P.el('label', { class: 'cajita' }, [P.el('span', { class: 'mono suave', text: P.pad(i + 1) }), campo]));
    });
    cont.appendChild(cajitas);

    /* Frase para el sello del 24 */
    var previa = P.el('div', { class: 'sello-frase-previa' });
    var campoSello = P.el('input', { class: 'campo', type: 'text', maxlength: '48', placeholder: r.sello || 'Una frase para el sello del 24', value: R.sello || '', 'aria-label': 'Frase para el sello del 24' });
    function pintarSello() {
      previa.innerHTML = P.arte.sello({ texto: '24', leyenda: (R.sello ? '· ' + R.sello.toUpperCase() + ' ·' : '· ESCRIBE TU FRASE ·'), semilla: 'frase' });
    }
    var tSello;
    campoSello.addEventListener('input', function () {
      R.sello = campoSello.value;
      pintarSello();
      clearTimeout(tSello);
      tSello = setTimeout(function () { P.guardar(); pintarResumen(); }, 400);
    });
    pintarSello();
    cont.appendChild(P.el('section', { class: 'bloque lamina sello-frase' }, [
      previa,
      P.el('div', {}, [P.el('p', { class: 'etiqueta', text: 'Una frase para el sello del 24' }), campoSello, P.el('p', { class: 'suave italica', text: 'Queda grabada alrededor del lacre.' })])
    ]));

    /* Resumen + copiar */
    var resumen = P.el('pre', { class: 'resumen mono' });
    function pintarResumen() { resumen.textContent = textoResumen(); }
    pintarResumen();
    cont.appendChild(P.el('section', { class: 'bloque lamina' }, [
      P.el('p', { class: 'etiqueta', text: 'Resumen para cuando vuelva el internet' }),
      resumen,
      P.el('div', { class: 'fila' }, [
        P.el('button', { class: 'btn primario', type: 'button', html: P.arte.icono('copiar') + ' Copiar resumen', onclick: function () {
          P.copiar(textoResumen()).then(function (ok) {
            P.toast(ok ? 'Copiado. Pégalo en el chat cuando quieras (sin afán).' : 'No pude copiar automático: mantén presionado el texto para copiarlo.', 'Resumen');
          });
        } }),
        navigator.share ? P.el('button', { class: 'btn', type: 'button', text: 'Compartir', onclick: function () {
          navigator.share({ title: 'Mi resumen del Plano del 24', text: textoResumen() }).catch(function () {});
        } }) : null
      ])
    ]));

    /* Cápsula del tiempo */
    var capsula = P.el('section', { class: 'bloque lamina' });
    cont.appendChild(capsula);
    P.capsula(capsula);
  };

  function textoResumen() {
    var R = P.estado.respuestas, r = P.datos.respuestas || {};
    var lineas = ['✦ Plano Secreto del 24 · mi resumen ✦'];
    if (R.mood) { lineas.push('Ánimo: ' + R.mood); }
    if (R.primero) { lineas.push('Abrí primero: ' + R.primero); }
    (r.cajitas || []).forEach(function (p, i) { if (R.cajitas[i] && R.cajitas[i].trim()) { lineas.push(p.replace(/…$/, '') + ': ' + R.cajitas[i].trim()); } });
    if (R.sello && R.sello.trim()) { lineas.push('Frase del sello: “' + R.sello.trim() + '”'); }
    var res = (P.datos.acertijos || []).filter(function (a) { return P.estado.acertijos[a.id]; }).length;
    lineas.push('Acertijos: ' + res + '/' + (P.datos.acertijos || []).length + ' · Logros: ' + Object.keys(P.estado.logros).length);
    lineas.push('Quién ama más: tú ' + P.estado.quien.tu + ' · yo ' + P.estado.quien.yo);
    if (lineas.length <= 3) { lineas.splice(1, 0, '(Todavía no escribí nada… pero te amo igual)'); }
    return lineas.join('\n');
  }
  P.textoResumen = textoResumen;

  /* ======================== CÁPSULA DEL TIEMPO ======================== */
  P.capsula = function (cont) {
    cont.innerHTML = '';
    cont.appendChild(P.el('p', { class: 'etiqueta', text: 'Cápsula del tiempo (se guarda en este celular)' }));
    cont.appendChild(P.el('p', { class: 'suave italica', text: 'Escribe algo para la versión de nosotros del próximo 24. Queda sellado hasta esa fecha.' }));
    var texto = P.el('textarea', { class: 'campo', maxlength: '600', placeholder: 'Querido nosotros del futuro…', 'aria-label': 'Mensaje de la cápsula' });
    var ahora = new Date();
    var proximo = new Date(ahora.getFullYear() + (ahora.getMonth() === 11 && ahora.getDate() >= 24 ? 1 : 0), 11, 24);
    if (proximo - ahora < 86400000 * 3) { proximo = new Date(proximo.getFullYear() + 1, 11, 24); }
    var fecha = P.el('input', { class: 'campo', type: 'date', value: proximo.toISOString().slice(0, 10), 'aria-label': 'Fecha de apertura' });
    cont.appendChild(texto);
    cont.appendChild(P.el('div', { class: 'fila', style: 'margin-top:.6rem' }, [
      P.el('label', { class: 'mono suave', text: 'Abrir el:' }), fecha,
      P.el('button', { class: 'btn', type: 'button', text: 'Sellar cápsula', onclick: function () {
        if (!texto.value.trim()) { texto.focus(); return; }
        P.estado.capsulas.push({ texto: texto.value.trim(), creada: new Date().toISOString(), abrir: fecha.value });
        P.guardar();
        P.logro('capsula');
        P.toast('Cápsula sellada hasta el ' + fecha.value + '.', 'Cápsula del tiempo');
        P.capsula(cont);
      } })
    ]));
    var lista = P.el('ul', { class: 'capsulas', role: 'list' });
    P.estado.capsulas.forEach(function (c, i) {
      var lista_ = new Date(c.abrir + 'T00:00:00') <= new Date();
      lista.appendChild(P.el('li', { class: lista_ ? 'lista' : '' }, [
        P.el('span', { class: 'capsula-sello', html: P.arte.icono(lista_ ? 'sobre' : 'candado') }),
        P.el('div', {}, [
          P.el('b', { text: lista_ ? 'Cápsula lista para abrir' : 'Sellada hasta el ' + c.abrir }),
          lista_ ? P.el('p', { text: c.texto }) : P.el('p', { class: 'suave mono', text: 'Creada el ' + c.creada.slice(0, 10) + ' · ' + c.texto.length + ' caracteres' })
        ]),
        P.el('button', { class: 'btn mini fantasma', type: 'button', text: '×', 'aria-label': 'Borrar cápsula', onclick: function () {
          P.confirmar('¿Borrar cápsula?', 'Se borra solo de este celular.', 'Borrar', function () { P.estado.capsulas.splice(i, 1); P.guardar(); P.capsula(cont); });
        } })
      ]));
    });
    if (P.estado.capsulas.length) { cont.appendChild(lista); }
  };
})();
