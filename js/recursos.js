/* ==========================================================================
   recursos.js · Centro de Recursos y Enlaces (panel del taller)
   Enlaces limpios, verificador de archivos, guardado offline, vistas previas
   y el botón "Bloquear para regalo". Se desbloquea con pulsación larga
   sobre la firma del pie + PIN (config.pinTaller) o con ?taller=PIN.
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;

  var RECURSOS_BASE = [
    { grupo: 'Fotos dark / arquitectura', enlaces: [{ nombre: 'Pexels', url: 'https://www.pexels.com/' }, { nombre: 'Unsplash', url: 'https://unsplash.com/' }] },
    { grupo: 'Clips cortos y ligeros (opcionales)', enlaces: [{ nombre: 'Pexels Videos', url: 'https://www.pexels.com/videos/' }, { nombre: 'Mixkit', url: 'https://mixkit.co/' }] },
    { grupo: 'Música ambiental / efectos', enlaces: [{ nombre: 'Mixkit Free Stock Music', url: 'https://mixkit.co/free-stock-music/' }, { nombre: 'Freesound', url: 'https://freesound.org/' }] },
    { grupo: 'Íconos y sellos SVG', enlaces: [{ nombre: 'SVG Repo', url: 'https://svgrepo.com/' }] }
  ];

  P.iniciarRecursos = function () {
    var pin = String((P.datos.config || {}).pinTaller || '2424');
    var q = P.param('taller');
    if (q && q === pin && P.estado.modoRegalo) { P.estado.modoRegalo = false; P.guardar(); P.toast('Modo taller desbloqueado.', 'Taller'); }

    P.$('#pestana-recursos').addEventListener('click', function () { alternar(); });
    P.pulsacionLarga(P.$('#pie-firma'), 2200, function () {
      if (!P.estado.modoRegalo) { alternar(true); return; }
      var campo = P.el('input', { class: 'campo mono', type: 'password', inputmode: 'numeric', maxlength: '8', placeholder: 'PIN', 'aria-label': 'PIN del taller' });
      P.modal({
        cota: 'Acceso del arquitecto', titulo: 'Desbloquear el taller', html: campo,
        botones: [{ texto: 'Cancelar', clase: 'fantasma' }, { texto: 'Entrar', clase: 'primario', accion: function () {
          if (campo.value === pin) { P.estado.modoRegalo = false; P.guardar(); aplicarModo(); alternar(true); P.toast('Modo taller activo.', 'Taller'); return true; }
          P.toast('PIN incorrecto.', 'Taller'); return false;
        } }]
      });
      setTimeout(function () { campo.focus(); }, 60);
    });
    aplicarModo();
  };

  function aplicarModo() {
    var regalo = !!P.estado.modoRegalo;
    P.$('#pestana-recursos').hidden = regalo;
    if (regalo) { P.$('#panel-recursos').hidden = true; }
    document.documentElement.classList.toggle('modo-regalo', regalo);
    document.documentElement.classList.toggle('modo-taller', !regalo);
  }
  P.aplicarModo = aplicarModo;

  function alternar(forzarAbrir) {
    var panel = P.$('#panel-recursos');
    var abrir = forzarAbrir === true ? true : panel.hidden;
    if (abrir) { pintar(); }
    panel.hidden = !abrir;
    P.$('#pestana-recursos').setAttribute('aria-expanded', String(abrir));
    document.body.classList.toggle('panel-abierto', abrir);
  }

  function pintar() {
    var panel = P.$('#panel-recursos');
    panel.innerHTML = '';
    panel.appendChild(P.el('header', { class: 'recursos-cabeza' }, [
      P.el('div', {}, [P.el('p', { class: 'cota izq', text: 'Solo para ti, antes de entregarla' }), P.el('h2', { text: 'Centro de Recursos y Enlaces' })]),
      P.el('button', { class: 'cerrar', type: 'button', 'aria-label': 'Cerrar panel', html: P.arte.icono('cerrar'), onclick: function () { alternar(false); } })
    ]));

    /* Enlaces */
    var grupos = (P.datos.recursos && P.datos.recursos.length) ? P.datos.recursos : RECURSOS_BASE;
    var enl = P.el('section', { class: 'recursos-bloque' }, [P.el('h3', { text: 'Fuentes recomendadas' })]);
    grupos.forEach(function (g) {
      var ul = P.el('ul', { role: 'list', class: 'recursos-enlaces' });
      g.enlaces.forEach(function (e) {
        ul.appendChild(P.el('li', {}, [P.el('a', { href: e.url, target: '_blank', rel: 'noopener noreferrer' }, [P.el('b', { text: e.nombre }), P.el('span', { class: 'mono', text: e.url })])]));
      });
      enl.appendChild(P.el('div', {}, [P.el('p', { class: 'etiqueta', text: g.grupo }), ul]));
    });
    enl.appendChild(P.el('p', { class: 'recursos-nota', html:
      '<b>Nota clara:</b> las 8 canciones comerciales, las capturas personales y los clips específicos de anime o de creadores los colocas tú directo en las carpetas locales (<span class="mono">assets/musica/track01.mp3 … track08.mp3</span>, <span class="mono">assets/capturas/</span>, <span class="mono">assets/clips/</span>), sin depender de descargas automáticas. El plano nunca descarga nada de internet por su cuenta.' }));
    panel.appendChild(enl);

    /* Verificador de archivos */
    var ver = P.el('section', { class: 'recursos-bloque' }, [
      P.el('h3', { text: 'Verificador de archivos' }),
      P.el('p', { class: 'suave', text: 'Revisa qué slots ya tienen su archivo y cuáles muestran todavía el marcador.' })
    ]);
    var lista = P.el('ul', { class: 'verificador mono', role: 'list' });
    ver.appendChild(P.el('button', { class: 'btn mini', type: 'button', text: 'Revisar ahora', onclick: function () { verificar(lista); } }));
    ver.appendChild(lista);
    panel.appendChild(ver);

    /* Offline */
    var off = P.el('section', { class: 'recursos-bloque' }, [P.el('h3', { text: 'Modo offline' })]);
    var uso = P.el('p', { class: 'mono suave', text: 'Calculando espacio…' });
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then(function (e) { uso.textContent = 'Usado: ' + P.formatoBytes(e.usage) + ' de ' + P.formatoBytes(e.quota) + ' disponibles para el plano · versión ' + P.archivos().version; });
    } else { uso.textContent = 'Versión ' + P.archivos().version; }
    off.appendChild(uso);
    off.appendChild(P.el('div', { class: 'fila' }, [
      P.el('button', { class: 'btn mini', type: 'button', text: 'Guardar el plano', onclick: P.guardarTodo }),
      P.el('button', { class: 'btn mini', type: 'button', text: 'Vista previa sin señal', onclick: function () { P.activarVistaPreviaOffline(true); location.hash = '#/camara'; alternar(false); } }),
      P.el('button', { class: 'btn mini', type: 'button', text: 'Volver a ver la entrada', onclick: function () { alternar(false); P.verEntrada(); } }),
      P.el('button', { class: 'btn mini fantasma', type: 'button', text: 'Forzar actualización', onclick: forzarActualizacion })
    ]));
    off.appendChild(P.el('p', { class: 'suave', html: 'Atajos: <span class="mono">?modo=offline</span> fuerza la Cámara Oscura · <span class="mono">?modo=online</span> la vista normal · <span class="mono">?taller=PIN</span> desbloquea este panel.' }));
    panel.appendChild(off);

    /* Modo regalo */
    panel.appendChild(P.el('section', { class: 'recursos-bloque recursos-regalo' }, [
      P.el('h3', { text: 'Modo regalo' }),
      P.el('p', { class: 'suave', text: 'Oculta este panel, los botones de vista previa y el verificador. Para volver: mantén presionada 2 segundos la firma del pie e ingresa el PIN (config.pinTaller en data/plano.json).' }),
      P.el('button', { class: 'btn primario', type: 'button', html: P.arte.icono('candado') + ' Bloquear para regalo', onclick: function () {
        P.confirmar('¿Bloquear para regalo?', 'El Centro de Recursos y las vistas previas desaparecen. Tu progreso de prueba se queda: si quieres, reinícialo antes desde el pie.', 'Bloquear', function () {
          P.estado.modoRegalo = true; P.guardar();
          P.activarVistaPreviaOffline(false);
          alternar(false); aplicarModo();
          P.toast('Listo. El plano quedó en modo regalo.', 'Modo regalo');
          if (P.salaActual && P.salas[P.salaActual]) { P.salas[P.salaActual](); }
        });
      } })
    ]));
  }

  function verificar(lista) {
    lista.innerHTML = '';
    var d = P.datos, slots = [];
    (d.canciones || []).forEach(function (c) { slots.push(['Canción ' + P.pad(c.numero), c.archivo]); slots.push(['Portada ' + P.pad(c.numero) + ' (opcional)', c.portada]); });
    var b = d.boveda || {};
    (b.imagenes || []).forEach(function (x) { slots.push(['Imagen', x.archivo]); });
    (b.capturas || []).forEach(function (x) { slots.push(['Captura', x.archivo]); });
    (b.clips || []).forEach(function (x) { slots.push(['Clip', x.archivo]); slots.push(['Póster (opcional)', x.poster]); });
    var hechos = 0, ok = 0;
    var resumen = P.el('li', { class: 'verificador-resumen', text: 'Revisando ' + slots.length + ' slots…' });
    lista.appendChild(resumen);
    slots.forEach(function (s) {
      var li = P.el('li', {}, [P.el('span', { class: 'v-estado', text: '…' }), P.el('span', { text: s[0] }), P.el('span', { class: 'v-ruta', text: s[1] })]);
      lista.appendChild(li);
      P.existe(s[1]).then(function (existe) {
        hechos++; if (existe) { ok++; }
        li.classList.add(existe ? 'ok' : 'no');
        li.querySelector('.v-estado').textContent = existe ? '✓' : '✗';
        resumen.textContent = ok + ' de ' + slots.length + ' archivos presentes' + (hechos < slots.length ? '…' : '. Los ✗ muestran su marcador “PON TU … AQUÍ”.');
      });
    });
  }

  function forzarActualizacion() {
    P.confirmar('¿Forzar actualización?', 'Borra la copia del código (no las canciones ni imágenes guardadas) y recarga la última versión.', 'Actualizar', function () {
      var tareas = [];
      if ('caches' in window) {
        tareas.push(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('plano24-nucleo') === 0; }).map(function (k) { return caches.delete(k); })); }));
      }
      if (navigator.serviceWorker) {
        tareas.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.update().catch(function () {}); })); }));
      }
      Promise.all(tareas).finally(function () { location.reload(); });
    });
  }
})();
