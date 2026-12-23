/* ==========================================================================
   offline.js · Service Worker, estado de red, "Guardar el plano" con barra
   real, limpieza total de caché/SW, instalación de la PWA y Cámara Oscura.
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;
  var eventoInstalar = null;

  P.archivos = function () {
    return window.PLANO_ARCHIVOS || {
      cacheNucleo: 'plano24-nucleo',
      cacheMedios: 'plano24-medios-v1',
      cacheClips: 'plano24-clips-v1',
      nucleo: [],
      musica: [],
      limiteClipMB: 25,
      reservaLibreMB: 60
    };
  };

  /* ---------- Sonda real de internet (detecta datos sin saldo/salida) ---------- */
  P.redRealOffline = false;
  var chequeandoRed = false;

  P.comprobarRedReal = function (silencioso) {
    if (location.protocol === 'file:' || !('fetch' in window)) { return Promise.resolve(false); }
    if (navigator.onLine === false) {
      P.redRealOffline = true;
      P.actualizarRed();
      return Promise.resolve(true);
    }
    if (chequeandoRed) { return Promise.resolve(P.redRealOffline); }
    chequeandoRed = true;

    var urlSonda = new URL('./manifest.json?_=' + Date.now(), location.href).href;
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) { ctrl.abort(); } }, 2800);

    return fetch(urlSonda, {
      method: 'GET',
      cache: 'no-store',
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      clearTimeout(timer);
      chequeandoRed = false;
      var sinSalida = !(r && r.ok);
      var cambio = P.redRealOffline !== sinSalida;
      P.redRealOffline = sinSalida;
      if (cambio || !silencioso) { P.actualizarRed(); }
      return sinSalida;
    }).catch(function () {
      clearTimeout(timer);
      chequeandoRed = false;
      var cambio = P.redRealOffline !== true;
      P.redRealOffline = true;
      if (cambio || !silencioso) { P.actualizarRed(); }
      return true;
    });
  };

  /* ---------- ¿Estamos en modo sin señal? ---------- */
  P.modoOffline = function () {
    var m = P.param('modo');
    if (m === 'offline') { return true; }
    if (m === 'online') { return false; }
    if (P.estado && P.estado.vistaPreviaOffline) { return true; }
    if (sessionStorage.getItem('plano24-vista-offline') === '1') { return true; }
    if (navigator.onLine === false) { return true; }
    return !!P.redRealOffline;
  };

  P.activarVistaPreviaOffline = function (si) {
    if (P.estado) {
      P.estado.vistaPreviaOffline = !!si;
      if (typeof P.guardar === 'function') { P.guardar(); }
    }
    try {
      if (si) { sessionStorage.setItem('plano24-vista-offline', '1'); }
      else { sessionStorage.removeItem('plano24-vista-offline'); }
    } catch (e) {}
    P.actualizarRed();
  };

  P.espacioLibre = function () {
    if (!navigator.storage || !navigator.storage.estimate) { return Promise.resolve(null); }
    return navigator.storage.estimate().then(function (e) { return (e.quota || 0) - (e.usage || 0); }).catch(function () { return null; });
  };

  /* ---------- Limpieza total de caché, estado y Service Worker ---------- */
  var limpiandoTodo = false;
  P.limpiarTodoCache = function () {
    if (limpiandoTodo) { return Promise.resolve(); }
    limpiandoTodo = true;

    try {
      var audio = P.$('#reproductor');
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
    } catch (e) {}

    try { localStorage.clear(); } catch (e) {}
    try { sessionStorage.clear(); } catch (e) {}

    var tareas = [];

    if ('caches' in window && caches.keys) {
      tareas.push(
        caches.keys().then(function (claves) {
          return Promise.all(claves.map(function (k) { return caches.delete(k); }));
        }).catch(function () {})
      );
    }

    if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
      tareas.push(
        navigator.serviceWorker.getRegistrations().then(function (regs) {
          return Promise.all(regs.map(function (r) { return r.unregister(); }));
        }).catch(function () {})
      );
    }

    if (indexedDB && indexedDB.databases) {
      tareas.push(
        indexedDB.databases().then(function (dbs) {
          return Promise.all((dbs || []).map(function (db) {
            if (!db || !db.name) { return Promise.resolve(); }
            return new Promise(function (resolve) {
              var req = indexedDB.deleteDatabase(db.name);
              req.onsuccess = req.onerror = req.onblocked = function () { resolve(); };
            });
          }));
        }).catch(function () {})
      );
    }

    return Promise.all(tareas).then(function () {
      var destino = location.origin + location.pathname + '?limpio=' + Date.now() + '#/planta';
      location.replace(destino);
    }).catch(function () {
      limpiandoTodo = false;
      location.reload();
    });
  };

  /* ---------- Registro del Service Worker ---------- */
  P.registrarSW = function () {
    if (location.protocol === 'file:') { return; }
    if (!('serviceWorker' in navigator)) { return; }
    var habiaControlador = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('./sw.js', { scope: './' }).then(function (reg) {
      if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () {}); }
      reg.addEventListener('updatefound', function () {
        var nuevo = reg.installing;
        if (!nuevo) { return; }
        nuevo.addEventListener('statechange', function () {
          if (nuevo.state === 'activated' && habiaControlador) {
            P.toast('Hay una versión nueva del plano. Recarga cuando quieras para verla.', 'Actualización');
          }
        });
      });
    }).catch(function (e) {
      console.warn('[Plano] No se registró el Service Worker:', e);
    });
  };

  /* ---------- Estado de red ---------- */
  var estabaOffline = null;
  P.actualizarRed = function () {
    var sim = !!(P.estado && P.estado.vistaPreviaOffline);
    var off = P.modoOffline();
    document.documentElement.classList.toggle('sin-senal', off);
    var pill = P.$('#estado-red');
    if (pill) {
      pill.textContent = sim ? '◐ Sin señal (prueba)' : (off ? '◐ Sin señal' : '● En línea');
      pill.classList.toggle('off', off);
      pill.classList.toggle('sim-offline', sim);
      pill.setAttribute('aria-pressed', String(sim));
    }
    var banner = P.$('#banner-offline');
    if (banner) { banner.hidden = !off || P.salaActual === 'camara'; }
    if (off && estabaOffline === false && !sim) {
      P.toast('Se fue la señal. Se abrió la Cámara Oscura para mi amada Sharay Nicole Valencia.', 'Cámara oscura');
    }
    if (off && !sim) { P.logro('offline'); }
    if (estabaOffline !== null && estabaOffline !== off) {
      if (P.salas.refrescarPlanta) { P.salas.refrescarPlanta(); }
      if (P.salaActual === 'camara') { P.salas.camara(); }
      if (P.salaActual === 'sobres') { P.salas.sobres(); }
    }
    estabaOffline = off;
  };

  /* ---------- Lista de archivos a guardar (sin clips) ---------- */
  function listaMedios() {
    var A = P.archivos(), d = P.datos || {};
    var set = {};
    function add(r) { if (r && !/^(data:|https?:)/.test(r)) { set[new URL(P.ruta(r), location.href).href] = true; } }
    (A.musica || []).forEach(add);
    (d.canciones || []).forEach(function (c) { add(c.archivo); add(c.portada); });
    var b = d.boveda || {};
    (b.imagenes || []).forEach(function (x) { add(x.archivo); });
    (b.capturas || []).forEach(function (x) { add(x.archivo); });
    (b.clips || []).forEach(function (x) { add(x.poster); });
    (d.acertijos || []).forEach(function (a) { add(a.imagen); });

    (d.sobres || []).forEach(function (s, i) {
      var idNum = (s && s.id) ? String(s.id).replace(/\D+/g, '') : '';
      add((s && s.audio) || ('assets/voz/sobre-s' + (idNum || (i + 1)) + '.mp3'));
    });
    (d.cupones || []).forEach(function (c) { add(c.audio); });
    (d.audios || []).forEach(function (a) { add(a.archivo); });
    var nav = d.navidad || {};
    add(nav.audioMedianoche);
    (nav.escenas || []).forEach(function (e) { add(e.audio); });
    ((d.german && d.german.fichas) || []).forEach(function (f) { add(f.audio); });

    return Object.keys(set);
  }

  /* ---------- Guardar el plano completo (barra real) ---------- */
  var guardando = false;
  P.guardarTodo = function () {
    if (guardando) { return; }
    if (!('caches' in window)) { P.toast('Este navegador no permite guardar para ver sin internet.', 'Aviso'); return; }
    if (location.protocol === 'file:') { P.toast('Ábrelo con Live Server o en tu hosting HTTPS para guardar offline.', 'Aviso'); return; }
    guardando = true;
    var A = P.archivos();
    var nucleo = (A.nucleo || []).map(function (r) { return { url: new URL(r, location.href).href, cache: A.cacheNucleo }; });
    var medios = listaMedios().map(function (u) { return { url: u, cache: A.cacheMedios }; });
    var todos = nucleo.concat(medios);
    var barra = P.$('#barra-progreso'), relleno = barra.querySelector('i');
    var boton = P.$('#btn-guardar');
    barra.hidden = false; relleno.style.width = '0%';
    boton.disabled = true;
    var hechos = 0, guardados = 0, bytes = 0, faltan = [];

    function siguiente(i) {
      if (i >= todos.length) { return Promise.resolve(); }
      var it = todos[i];
      return fetch(it.url, { cache: 'no-cache' }).then(function (r) {
        var tipo = (r.headers.get('content-type') || '').toLowerCase();
        var esHtmlFalso = tipo.indexOf('text/html') !== -1 && !/\/(index\.html)?$/.test(new URL(it.url).pathname);
        if (!r.ok || esHtmlFalso) { faltan.push(it.url.replace(location.origin, '')); return; }
        return r.clone().blob().then(function (bl) { bytes += bl.size; })
          .then(function () { return caches.open(it.cache); })
          .then(function (c) { return c.put(it.url, r); })
          .then(function () { guardados++; });
      }).catch(function () { faltan.push(it.url.replace(location.origin, '')); })
        .then(function () {
          hechos++;
          var pct = Math.round(hechos / todos.length * 100);
          relleno.style.width = pct + '%';
          boton.textContent = pct + '%';
          return siguiente(i + 1);
        });
    }

    siguiente(0).then(function () {
      guardando = false;
      boton.disabled = false;
      boton.textContent = 'Guardar';
      setTimeout(function () { barra.hidden = true; }, 1200);
      if (P.rockola) { P.rockola.refrescarCache(); }
      P.estado.guardadoEn = new Date().toISOString(); P.guardar();
      var faltanMedios = faltan.filter(function (f) { return f.indexOf('/assets/') !== -1; });
      var html = '<p><b>' + guardados + '</b> archivos guardados (' + P.formatoBytes(bytes) + '). El plano ya abre en modo avión.</p>' +
        '<p class="suave italica">Los clips se guardan aparte, uno por uno, desde la Bóveda (solo si hay espacio).</p>';
      if (faltanMedios.length && P.taller()) {
        html += '<details><summary class="mono">Archivos que todavía no pusiste (' + faltanMedios.length + ')</summary><ul class="lista-faltan mono">' +
          faltanMedios.map(function (f) { return '<li>' + P.esc(f) + '</li>'; }).join('') + '</ul></details>';
      }
      P.modal({ cota: 'Plano guardado', titulo: 'Listo para la cámara oscura', html: html });
    });
  };

  /* ---------- Instalar la PWA ---------- */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    eventoInstalar = e;
    var b = P.$('#btn-instalar'); if (b) { b.hidden = false; }
  });
  window.addEventListener('appinstalled', function () {
    var b = P.$('#btn-instalar'); if (b) { b.hidden = true; }
    P.toast('El plano quedó instalado como app.', 'Instalado');
  });
  P.instalar = function () {
    if (eventoInstalar) {
      eventoInstalar.prompt();
      eventoInstalar.userChoice.finally(function () { eventoInstalar = null; P.$('#btn-instalar').hidden = true; });
      return;
    }
    P.modal({
      cota: 'Instalar', titulo: 'Ponerlo en tu pantalla de inicio',
      html: '<p><b>iPhone (Safari):</b> toca el botón Compartir → “Agregar a inicio”.</p><p><b>Android (Chrome):</b> menú ⋮ → “Instalar app” o “Agregar a la pantalla principal”.</p>'
    });
  };

  /* ======================== CÁMARA OSCURA ======================== */
  P.salas.camara = function () {
    var cont = P.$('#camara');
    cont.innerHTML = '';
    var off = P.modoOffline();
    if (!off) {
      cont.appendChild(P.el('div', { class: 'camara-cerrada lamina centro' }, [
        P.el('div', { class: 'camara-sello', html: P.arte.sello({ icono: 'luna', semilla: 'camara', color: '#1c1c22', claro: '#3a3a44', leyenda: '· PARA MI AMADA SHARAY NICOLE VALENCIA · CÁMARA OSCURA ·' }) }),
        P.el('h3', { text: 'Esta cámara solo se revela sin señal' }),
        P.el('p', { class: 'italica', text: 'Cuando quieras (sin afán), pon el modo avión y vuelve aquí. Primero toca “Guardar” arriba para que todo quede listo.' }),
        P.taller() ? P.el('button', { class: 'btn', type: 'button', text: 'Vista previa (modo taller)', onclick: function () { P.activarVistaPreviaOffline(true); P.salas.camara(); } }) : null
      ]));
      return;
    }
    var co = P.datos.cartaOffline || {};
    if ((sessionStorage.getItem('plano24-vista-offline') === '1' || (P.estado && P.estado.vistaPreviaOffline)) && P.taller()) {
      cont.appendChild(P.el('p', { class: 'aviso-taller mono' }, [
        'Vista previa del modo sin señal · ',
        P.el('button', { class: 'btn mini fantasma', type: 'button', text: 'Salir', onclick: function () { P.activarVistaPreviaOffline(false); P.salas.camara(); } })
      ]));
    }

    cont.appendChild(P.el('p', { class: 'cota centro', text: 'Para mi amada · Sharay Nicole Valencia' }));

    var carta = P.el('article', { class: 'carta lamina carta-oscura' }, [
      P.el('p', { class: 'cota izq', text: 'Revelado en cuarto oscuro · Sharay Nicole Valencia' }),
      P.el('h3', { text: co.titulo || 'Carta revelada' })
    ]);
    (co.parrafos || []).forEach(function (p, i) { carta.appendChild(P.el('p', { class: i === 0 ? 'capitular' : '', text: p })); });
    carta.appendChild(P.el('p', { class: 'firma gotica', text: 'Para mi amada Sharay Nicole Valencia · Te amo · tu programador profesional' }));
    cont.appendChild(carta);

    cont.appendChild(P.el('div', { class: 'seccion-titulo' }, [P.el('p', { class: 'cota izq', text: 'Seis sobres lacrados' }), P.el('h3', { text: 'Ábreme cuando…' })]));
    var sobres = P.el('div', {});
    P.sobresLacrados(sobres, true);
    cont.appendChild(sobres);

    cont.appendChild(P.el('div', { class: 'seccion-titulo' }, [P.el('p', { class: 'cota izq', text: 'Rockola en caché' }), P.el('h3', { text: 'Canciones guardadas' })]));
    var lista = P.el('ul', { class: 'camara-canciones', role: 'list' });
    cont.appendChild(lista);
    (P.datos.canciones || []).forEach(function (c) {
      var li = P.el('li', {}, [
        P.el('span', { class: 'mono', text: P.pad(c.numero) }),
        P.el('div', {}, [P.el('b', { text: c.titulo }), P.el('span', { class: 'suave italica', text: c.frase })]),
        P.el('span', { class: 'insignia', text: '…' })
      ]);
      lista.appendChild(li);
      if (!('caches' in window)) { return; }
      caches.match(new URL(P.ruta(c.archivo), location.href).href, { ignoreSearch: true }).then(function (r) {
        var ins = li.querySelector('.insignia');
        if (r) {
          ins.replaceWith(P.el('button', { class: 'btn mini', type: 'button', html: P.arte.icono('play') + ' Oír', onclick: function () { P.rockola.reproducir(c.id); } }));
        } else {
          ins.textContent = 'Solo la ficha'; ins.title = 'La canción no se guardó; la ficha sí.';
          li.appendChild(P.el('a', { class: 'btn mini fantasma', href: '#/rockola', text: 'Ficha', onclick: function () { P.estado.ultimaCancion = c.id; } }));
        }
      });
    });

    cont.appendChild(P.el('div', { class: 'seccion-titulo' }, [P.el('p', { class: 'cota izq', text: 'Negativos revelados' }), P.el('h3', { text: 'Imágenes y capturas guardadas' })]));
    var galeria = P.el('div', { class: 'camara-galeria' });
    cont.appendChild(galeria);
    if ('caches' in window) {
      Promise.all([P.archivos().cacheMedios, P.archivos().cacheNucleo].map(function (n) {
        return caches.open(n).then(function (c) { return c.keys(); });
      })).then(function (grupos) {
        var vistos = {};
        var urls = [];
        grupos.forEach(function (g) {
          g.forEach(function (req) {
            var limpia = req.url.split('?')[0];
            if (/\/assets\/(imagenes|capturas)\/.+\.(jpe?g|png|webp|gif|svg|avif)$/i.test(limpia) && !vistos[limpia]) {
              vistos[limpia] = true;
              urls.push(limpia);
            }
          });
        });
        if (!urls.length) { galeria.appendChild(P.el('p', { class: 'suave italica', text: 'Todavía no hay imágenes guardadas. Con señal, toca “Guardar” arriba.' })); return; }
        urls.forEach(function (u) {
          var img = P.el('img', { src: u, alt: 'Recuerdo para Sharay Nicole Valencia', loading: 'lazy' });
          var fig = P.el('figure', { class: 'negativo', tabindex: '0' }, [img]);
          fig.addEventListener('click', function () { P.modal({ cota: 'Negativo revelado · Para mi amada Sharay', html: P.el('div', { class: 'visor-marco' }, [P.el('img', { src: u, alt: '' })]), clase: 'modal-ancho' }); });
          galeria.appendChild(fig);
        });
      }).catch(function () {});
    }

    cont.appendChild(P.el('div', { class: 'camara-accesos' }, [
      P.el('a', { class: 'btn', href: '#/acertijos', html: P.arte.icono('llave') + ' Jugar acertijos' }),
      P.el('a', { class: 'btn', href: '#/juegos', html: P.arte.icono('dado') + ' Taller de juegos' })
    ]));
    var caps = P.el('section', { class: 'bloque lamina' });
    cont.appendChild(caps);
    P.capsula(caps);
  };

  window.addEventListener('online', function () { P.comprobarRedReal(false); });
  window.addEventListener('offline', function () { P.redRealOffline = true; P.actualizarRed(); });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { P.comprobarRedReal(true); }
  });
  setInterval(function () {
    if (!document.hidden && !(P.estado && P.estado.vistaPreviaOffline)) {
      P.comprobarRedReal(true);
    }
  }, 25000);
})();
