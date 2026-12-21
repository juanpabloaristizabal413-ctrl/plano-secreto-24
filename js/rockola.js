/* ==========================================================================
   rockola.js · Rockola con apartado individual para cada canción
   Dedicatoria, ánimo, momento ideal, acertijo, frase, reproductor local
   con respaldo silencioso y estado de caché offline.
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;
  var audio, actual = null, lista, ficha;

  P.salas.rockola = function () {
    audio = P.$('#reproductor');
    var cont = P.$('#rockola');
    cont.innerHTML = '';
    lista = P.el('ol', { class: 'rockola-lista', role: 'list', 'aria-label': 'Canciones' });
    ficha = P.el('div', { class: 'rockola-ficha lamina', 'aria-live': 'polite' });
    cont.appendChild(lista);
    cont.appendChild(ficha);

    (P.datos.canciones || []).forEach(function (c) {
      var li = P.el('li', {}, [
        P.el('button', {
          class: 'disco', type: 'button', dataset: { id: c.id },
          onclick: function () { mostrar(c.id, true); }
        }, [
          P.el('span', { class: 'disco-num', text: P.pad(c.numero) }),
          P.el('span', { class: 'disco-txt' }, [
            P.el('b', { text: c.titulo }),
            P.el('span', { class: 'suave', text: c.artista || c.animo })
          ]),
          P.el('span', { class: 'disco-cache', title: 'Estado offline', dataset: { cache: c.id } })
        ])
      ]);
      lista.appendChild(li);
    });

    configurarAudio();
    mostrar(P.estado.ultimaCancion || '——', false);
    P.rockola.refrescarCache();
  };

  function mostrar(id, desdeUsuario) {
    var c = P.cancion(id) || (P.datos.canciones || [])[0];
    if (!c) { return; }
    P.estado.ultimaCancion = c.id;
    P.estado.fichasVistas = P.estado.fichasVistas || {};
    P.estado.fichasVistas[c.id] = true;
    P.guardar();
    if (Object.keys(P.estado.fichasVistas).length >= (P.datos.canciones || []).length) { P.logro('rockola8'); }

    P.$$('.disco', lista).forEach(function (b) { b.setAttribute('aria-current', b.dataset.id === c.id ? 'true' : 'false'); });

    ficha.innerHTML = '';
    ficha.style.setProperty('--color-track', c.color || '#7a1e2c');

    var portada = P.el('figure', { class: 'ficha-portada' }, [
      P.imagen(c.portada, { generada: 'portada', alt: 'Portada de ' + c.titulo, numero: c.numero, color: c.color, perezosa: false }),
      P.el('figcaption', { class: 'mono', text: 'Track ' + P.pad(c.numero) + ' · Lado 24' })
    ]);

    var reproductor = P.el('div', { class: 'ficha-reproductor' }, [
      P.el('button', { class: 'btn-play', type: 'button', 'aria-label': 'Reproducir', html: P.arte.icono('play'), onclick: function () { alternar(c); } }),
      P.el('div', { class: 'ficha-barra' }, [
        P.el('input', { type: 'range', min: '0', max: '1000', value: '0', 'aria-label': 'Posición', class: 'rango', oninput: function (e) { buscar(c, e.target.value); } }),
        P.el('div', { class: 'ficha-tiempos mono' }, [P.el('span', { class: 't-actual', text: '0:00' }), P.el('span', { class: 't-total', text: '—:——' })])
      ])
    ]);

    var estadoArchivo = P.el('p', { class: 'ficha-archivo mono', text: 'Revisando archivo…' });
    var cache = P.el('div', { class: 'ficha-cache' }, [
      P.el('span', { class: 'insignia', dataset: { cacheFicha: c.id }, text: 'Offline: revisando…' }),
      P.el('button', { class: 'btn mini', type: 'button', html: P.arte.icono('descarga') + ' Guardar esta canción', onclick: function () { guardarCancion(c); } })
    ]);

    var acertijo = P.el('div', { class: 'ficha-acertijo' }, [
      P.el('p', { class: 'mono', text: 'Acertijo de la ficha' }),
      P.el('p', { class: 'italica', text: c.acertijo || '' }),
      P.el('button', { class: 'btn mini fantasma', type: 'button', text: 'Revelar solución', onclick: function (e) {
        var sol = e.target.nextElementSibling; sol.hidden = false; e.target.hidden = true;
      } }),
      P.el('p', { class: 'ficha-solucion', hidden: true, text: c.solucion || '' })
    ]);

    ficha.appendChild(P.el('div', { class: 'ficha-grid' }, [
      P.el('div', { class: 'ficha-izq' }, [portada, reproductor, estadoArchivo, cache]),
      P.el('div', { class: 'ficha-der' }, [
        P.el('p', { class: 'cota izq', text: 'Ficha ' + P.pad(c.numero) + ' / ' + P.pad((P.datos.canciones || []).length) }),
        P.el('h3', { class: 'ficha-titulo', text: c.titulo }),
        c.artista ? P.el('p', { class: 'ficha-artista italica', text: c.artista }) : null,
        P.el('dl', { class: 'ficha-datos' }, [
          P.el('div', {}, [P.el('dt', { class: 'mono', text: 'Estado de ánimo' }), P.el('dd', { text: c.animo || '' })]),
          P.el('div', {}, [P.el('dt', { class: 'mono', text: 'Momento ideal' }), P.el('dd', { text: c.momento || '' })])
        ]),
        P.el('p', { class: 'ficha-dedicatoria capitular', text: c.dedicatoria || '' }),
        P.el('blockquote', { class: 'ficha-frase' }, [P.el('p', { text: '“' + (c.frase || '') + '”' })]),
        acertijo
      ])
    ]));

    P.existe(c.archivo).then(function (ok) {
      estadoArchivo.textContent = ok ? 'Archivo listo · ' + c.archivo : 'PON TU CANCIÓN AQUÍ · ' + c.archivo;
      estadoArchivo.classList.toggle('falta', !ok);
    });
    P.rockola.refrescarCache();
    sincronizarBoton();
    if (desdeUsuario && window.innerWidth < 860) { ficha.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }

  /* ---------- Audio compartido ---------- */
  function configurarAudio() {
    if (audio.dataset.listo) { return; }
    audio.dataset.listo = '1';
    audio.addEventListener('timeupdate', actualizarTiempo);
    audio.addEventListener('loadedmetadata', actualizarTiempo);
    audio.addEventListener('play', sincronizarBoton);
    audio.addEventListener('pause', sincronizarBoton);
    audio.addEventListener('ended', function () {
      var cs = P.datos.canciones || [];
      var i = cs.findIndex(function (c) { return actual && c.id === actual.id; });
      sincronizarBoton();
      if (i >= 0 && i < cs.length - 1) { var sig = cs[i + 1]; P.existe(sig.archivo).then(function (ok) { if (ok) { cargar(sig, true); } }); }
    });
    audio.addEventListener('error', function () {
      if (!actual) { return; }
      var nota = P.$('.ficha-archivo');
      if (nota && P.estado.ultimaCancion === actual.id) {
        nota.textContent = 'PON TU CANCIÓN AQUÍ · ' + actual.archivo + ' (mientras tanto, lee la dedicatoria)';
        nota.classList.add('falta');
      }
      sincronizarBoton();
      P.rockola.mini();
    });
  }

  function cargar(c, reproducir) {
    actual = c;
    var url = new URL(P.ruta(c.archivo), location.href).href;
    audio.preload = 'auto';

    function iniciarSrc(srcFinal) {
      if (audio.src !== srcFinal) {
        audio.src = srcFinal;
        audio.load();
      }
      if (reproducir) {
        var p = audio.play();
        if (p && p.catch) { p.catch(function () { sincronizarBoton(); }); }
      }
      P.rockola.mini();
    }

    if ('caches' in window) {
      caches.match(url, { ignoreSearch: true }).then(function (resp) {
        if (resp) {
          return resp.blob().then(function (bl) { iniciarSrc(URL.createObjectURL(bl)); });
        }
        iniciarSrc(url);
      }).catch(function () { iniciarSrc(url); });
    } else {
      iniciarSrc(url);
    }
  }

  function alternar(c) {
    P.logro('rockola');
    if (!actual || actual.id !== c.id) { cargar(c, true); return; }
    if (audio.paused) {
      var p = audio.play();
      if (p && p.catch) { p.catch(function () {}); }
    } else { audio.pause(); }
  }

  function buscar(c, valor) {
    if (!actual || actual.id !== c.id || !isFinite(audio.duration)) { return; }
    audio.currentTime = (valor / 1000) * audio.duration;
  }

  function actualizarTiempo() {
    if (!actual || P.estado.ultimaCancion !== actual.id) { return; }
    var r = P.$('.ficha-reproductor .rango');
    if (!r) { return; }
    if (isFinite(audio.duration) && audio.duration > 0) {
      r.value = Math.round((audio.currentTime / audio.duration) * 1000);
      P.$('.t-total').textContent = P.formatoTiempo(audio.duration);
    }
    P.$('.t-actual').textContent = P.formatoTiempo(audio.currentTime);
    var mini = P.$('#mini-reproductor .mini-barra i');
    if (mini && isFinite(audio.duration)) { mini.style.width = (audio.currentTime / audio.duration * 100) + '%'; }
  }

  function sincronizarBoton() {
    var sonando = actual && !audio.paused && !audio.ended;
    var b = P.$('.btn-play');
    if (b) {
      var esEsta = actual && P.estado.ultimaCancion === actual.id && sonando;
      b.innerHTML = P.arte.icono(esEsta ? 'pausa' : 'play');
      b.setAttribute('aria-label', esEsta ? 'Pausar' : 'Reproducir');
      b.classList.toggle('sonando', !!esEsta);
    }
    P.$$('.disco').forEach(function (d) { d.classList.toggle('sonando', !!(sonando && actual && d.dataset.id === actual.id)); });
    P.$('#btn-musica').classList.toggle('sonando', !!sonando);
    P.rockola.mini();
  }

  /* ---------- Guardar una canción para offline ---------- */
  function guardarCancion(c) {
    if (!('caches' in window)) { P.toast('Este navegador no permite guardar archivos offline.'); return; }
    var url = new URL(P.ruta(c.archivo), location.href).href;
    P.toast('Guardando “' + c.titulo + '”…', 'Rockola');
    fetch(url, { cache: 'no-cache' }).then(function (r) {
      var tipo = (r.headers.get('content-type') || '');
      if (!r.ok || tipo.indexOf('text/html') !== -1) { throw new Error('falta'); }
      return caches.open(P.archivos().cacheMedios).then(function (cache) { return cache.put(url, r); });
    }).then(function () {
      P.toast('“' + c.titulo + '” ya suena sin internet.', 'Guardada');
      P.rockola.refrescarCache();
    }).catch(function () {
      P.toast('Todavía no está el archivo ' + c.archivo + '. Cópialo en la carpeta y vuelve a intentarlo.', 'Falta la canción');
    });
  }

  P.rockola = {
    refrescarCache: function () {
      if (!('caches' in window)) { return; }
      (P.datos.canciones || []).forEach(function (c) {
        var url = new URL(P.ruta(c.archivo), location.href).href;
        caches.match(url, { ignoreSearch: true }).then(function (r) {
          var ok = !!r;
          P.$$('[data-cache="' + c.id + '"]').forEach(function (n) { n.classList.toggle('ok', ok); n.title = ok ? 'Guardada offline' : 'No guardada'; });
          P.$$('[data-cache-ficha="' + c.id + '"]').forEach(function (n) {
            n.textContent = ok ? 'Offline ✓ guardada' : 'Offline · no guardada';
            n.className = 'insignia ' + (ok ? 'ok' : '');
          });
        }).catch(function () {});
      });
    },
    mini: function () {
      var m = P.$('#mini-reproductor');
      if (!m) { return; }
      if (!actual) { m.hidden = true; return; }
      var sonando = !audio.paused && !audio.ended;
      m.hidden = false;
      m.innerHTML = '';
      m.appendChild(P.el('button', { class: 'mini-play', type: 'button', 'aria-label': sonando ? 'Pausar' : 'Reproducir', html: P.arte.icono(sonando ? 'pausa' : 'play'), onclick: function () { alternar(actual); } }));
      m.appendChild(P.el('a', { class: 'mini-txt', href: '#/rockola', onclick: function () { mostrar(actual.id); } }, [
        P.el('span', { class: 'mono', text: 'Track ' + P.pad(actual.numero) }),
        P.el('b', { text: actual.titulo })
      ]));
      m.appendChild(P.el('button', { class: 'mini-cerrar', type: 'button', 'aria-label': 'Cerrar reproductor', text: '×', onclick: function () { audio.pause(); m.hidden = true; } }));
      m.appendChild(P.el('div', { class: 'mini-barra' }, [P.el('i')]));
    },
    alternarActual: function () {
      if (actual) { alternar(actual); return; }
      var c = P.cancion(P.estado.ultimaCancion) || (P.datos.canciones || [])[0];
      if (c) { alternar(c); }
    },
    reproducir: function (id) { var c = P.cancion(id); if (c) { mostrar(c.id); alternar(c); } }
  };
})();
```[cite: 13]

Cuando hagas commit de `js/rockola.js`, avísame y te paso el último: **`js/app.js`**.
