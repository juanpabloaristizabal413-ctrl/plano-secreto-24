/* ==========================================================================
   acertijos.js · Sala de Acertijos encadenados (el motor del regalo)
   Cada acertijo desbloquea el siguiente, entrega una letra y abre un cupón.
   Incluye el componente LUPA reutilizable (P.lupa).
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;

  /* ---------- LUPA: círculo de aumento que sigue el dedo/puntero ---------- */
  P.lupa = function (marco, img, zoom) {
    zoom = zoom || 3;
    var lente = P.el('div', { class: 'lupa-lente', 'aria-hidden': 'true' });
    marco.classList.add('con-lupa');
    marco.appendChild(lente);
    var activa = false;

    function mover(e) {
      var r = img.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) { lente.style.opacity = 0; return; }
      var tam = lente.offsetWidth || 150;
      lente.style.opacity = 1;
      lente.style.left = (x - tam / 2) + 'px';
      lente.style.top = (y - tam / 2 - (e.pointerType === 'touch' ? tam * .6 : 0)) + 'px';
      lente.style.backgroundImage = 'url("' + img.currentSrc.replace(/"/g, '%22') + '")';
      lente.style.backgroundSize = (r.width * zoom) + 'px ' + (r.height * zoom) + 'px';
      lente.style.backgroundPosition = (-(x * zoom - tam / 2)) + 'px ' + (-(y * zoom - tam / 2)) + 'px';
      if (!activa) { activa = true; P.logro('lupa'); }
    }
    marco.addEventListener('pointermove', mover);
    marco.addEventListener('pointerdown', function (e) { marco.setPointerCapture && marco.setPointerCapture(e.pointerId); mover(e); });
    marco.addEventListener('pointerleave', function () { lente.style.opacity = 0; });
    marco.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') { lente.style.opacity = 0; } });
    return lente;
  };

  /* ---------- Sala ---------- */
  P.salas.acertijos = function () {
    var cont = P.$('#acertijos');
    cont.innerHTML = '';
    var lista = P.datos.acertijos || [];

    /* Barra de letras */
    var barra = P.el('div', { class: 'letras', 'aria-label': 'Letras conseguidas' });
    lista.forEach(function (a) {
      var tiene = !!P.estado.acertijos[a.id];
      barra.appendChild(P.el('span', { class: 'letra' + (tiene ? ' tiene' : ''), text: tiene ? a.letra : '·' }));
    });
    var resueltos = lista.filter(function (a) { return P.estado.acertijos[a.id]; }).length;
    cont.appendChild(P.el('div', { class: 'acertijos-cabeza lamina' }, [
      P.el('div', {}, [
        P.el('p', { class: 'mono', text: 'Progreso de la obra' }),
        P.el('p', { class: 'acertijos-progreso', html: '<b>' + resueltos + '</b> / ' + lista.length + ' cerraduras abiertas' })
      ]),
      barra
    ]));

    var grilla = P.el('div', { class: 'acertijos-grilla' });
    lista.forEach(function (a, i) {
      var resuelto = !!P.estado.acertijos[a.id];
      var bloqueado = i > 0 && !P.estado.acertijos[lista[i - 1].id] && !resuelto;
      grilla.appendChild(tarjeta(a, i, resuelto, bloqueado));
    });
    cont.appendChild(grilla);
  };

  function tarjeta(a, i, resuelto, bloqueado) {
    var cls = 'acertijo lamina' + (resuelto ? ' resuelto' : '') + (bloqueado ? ' bloqueado' : '') + (a.tipo === 'final' ? ' final' : '');
    var art = P.el('article', { class: cls, id: 'acertijo-' + a.id });
    art.appendChild(P.el('header', { class: 'acertijo-cabeza' }, [
      P.el('span', { class: 'acertijo-num gotica', text: String(i + 1) }),
      P.el('div', {}, [
        P.el('p', { class: 'mono', text: etiquetaTipo(a) }),
        P.el('h3', { text: a.titulo })
      ]),
      P.el('span', { class: 'acertijo-estado', html: resuelto ? P.arte.icono('check') : P.arte.icono(bloqueado ? 'candado' : 'llave') })
    ]));

    if (bloqueado) {
      art.appendChild(P.el('p', { class: 'suave italica', text: 'Cerradura sellada. Resuelve el acertijo anterior para abrir esta puerta.' }));
      return art;
    }

    if (a.tipo === 'anime') {
      art.appendChild(P.el('div', { class: 'acertijo-emblema', html: P.arte.emblema(a.anime) }));
    }
    art.appendChild(P.el('p', { class: 'acertijo-enunciado', text: a.enunciado }));

    if (a.tipo === 'captura') {
      var marco = P.el('div', { class: 'acertijo-captura' });
      var img = P.imagen(a.imagen, { generada: a.imagenGenerada || 'lamina-chiguiro', alt: 'Captura del acertijo', marcador: 'PON TU CAPTURA AQUÍ' });
      /* Si no existe la captura del usuario, usamos directo la lámina generada (con la palabra escondida) */
      marco.appendChild(img);
      art.appendChild(marco);
      art.appendChild(P.el('p', { class: 'mono suave', text: 'Mantén el dedo (o el mouse) sobre la lámina para usar la lupa.' }));
      setTimeout(function () { P.lupa(marco, img, 3.2); }, 0);
    }

    if (resuelto) {
      var c = P.cupon(a.recompensa);
      art.appendChild(P.el('div', { class: 'acertijo-premio' }, [
        P.el('span', { class: 'premio-letra gotica', text: a.letra }),
        P.el('div', {}, [
          P.el('p', { class: 'mono', text: 'Resuelto · letra conseguida' }),
          c ? P.el('p', { html: 'Cupón abierto: <b>' + P.esc(c.titulo) + '</b> · código <span class="mono acento">' + P.esc(c.codigo) + '</span>' }) : null,
          c ? P.el('a', { class: 'btn mini', href: '#/sobres', text: 'Ver cupón' }) : null
        ])
      ]));
      return art;
    }

    /* Formulario */
    var campo = P.el('input', { class: 'campo', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'Tu respuesta…', 'aria-label': 'Respuesta para ' + a.titulo });
    var form = P.el('form', { class: 'fila acertijo-form', onsubmit: function (e) { e.preventDefault(); probar(a, campo, art); } }, [
      campo,
      P.el('button', { class: 'btn primario', type: 'submit', text: 'Probar llave' })
    ]);
    art.appendChild(form);

    /* Pistas progresivas */
    var vistas = P.estado.pistasVistas[a.id] || 0;
    var cajaPistas = P.el('div', { class: 'acertijo-pistas' });
    function pintarPistas() {
      cajaPistas.innerHTML = '';
      (a.pistas || []).slice(0, vistas).forEach(function (p, k) {
        cajaPistas.appendChild(P.el('p', { class: 'pista', html: '<span class="mono">Pista ' + (k + 1) + '</span> ' + P.esc(p) }));
      });
      if (vistas < (a.pistas || []).length) {
        cajaPistas.appendChild(P.el('button', { class: 'btn mini fantasma', type: 'button', text: vistas ? 'Otra pista' : 'Pedir una pista', onclick: function () {
          vistas++; P.estado.pistasVistas[a.id] = vistas; P.guardar(); pintarPistas();
        } }));
      }
    }
    pintarPistas();
    art.appendChild(cajaPistas);
    return art;
  }

  function etiquetaTipo(a) {
    return ({ texto: 'Acertijo de texto', captura: 'Captura con lupa', anime: a.anime === 'ranma' ? 'Pista de Ranma ½' : 'Pista de Sailor Moon', cifra: 'Cifrado', final: 'Cerradura maestra' })[a.tipo] || 'Acertijo';
  }

  function probar(a, campo, art) {
    var resp = P.compacto(campo.value);
    if (!resp) { campo.focus(); return; }
    var ok = (a.respuestas || []).some(function (r) { return P.compacto(r) === resp; });
    if (!ok) {
      art.classList.remove('temblor'); void art.offsetWidth; art.classList.add('temblor');
      P.vibrar([20, 40, 20]);
      var frases = ['Casi, mi cielo. Gira la lámina y vuelve a mirar.', 'Esa llave no entra… pero me encanta que lo intentes.', 'Nop. Respira, pide una pista si quieres. Sin prisa.', 'Uy, esa no. Pero tú eres la arquitecta: tú puedes.'];
      P.toast(frases[P.azar(0, frases.length - 1)], 'Cerradura');
      return;
    }
    P.estado.acertijos[a.id] = new Date().toISOString();
    P.guardar();
    P.desbloquearCupon(a.recompensa, true);
    P.vibrar([30, 50, 80]);
    P.confeti(a.tipo === 'final' ? 140 : 70);
    P.logro('acertijo1');
    if (a.id === 'a6' && P.revelarSecreto('german')) {
      setTimeout(function () { P.toast('Se abrió un muro en la planta: el Archivo de Risas.', 'Cuarto secreto'); P.logro('german'); }, 1200);
    }
    var todos = (P.datos.acertijos || []).every(function (x) { return P.estado.acertijos[x.id]; });
    var c = P.cupon(a.recompensa);
    P.modal({
      cota: 'Cerradura abierta · letra ' + a.letra,
      titulo: a.tipo === 'final' ? 'Abriste la cerradura maestra' : '¡Llave correcta!',
      html: '<div class="premio-modal">' + P.arte.sello({ icono: (c && c.sello) || 'llave', semilla: a.id }) +
        '<p>' + (a.tipo === 'final' ? 'Mi cielo. Eso eres. Abriste todo el plano, y con eso todo lo que hay en mí. Te amo, arquitecta.' : 'Ganaste la letra <b class="gotica acento" style="font-size:1.6em">' + P.esc(a.letra) + '</b> y se abrió la siguiente puerta.') + '</p>' +
        (c ? '<p class="suave">Cupón desbloqueado: <b>' + P.esc(c.titulo) + '</b><br><span class="mono">Código: ' + P.esc(c.codigo) + '</span></p>' : '') + '</div>',
      botones: [
        { texto: 'Ver cupones', clase: '', accion: function () { location.hash = '#/sobres'; } },
        { texto: todos ? 'Celebrar' : 'Siguiente acertijo', clase: 'primario' }
      ],
      alCerrar: function () {
        P.salas.acertijos();
        var sig = (P.datos.acertijos || []).filter(function (x) { return !P.estado.acertijos[x.id]; })[0];
        if (sig) { var n = P.$('#acertijo-' + sig.id); if (n) { n.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
      }
    });
    if (todos) { P.logro('acertijosTodos'); }
  }
})();
