/* ==========================================================================
   boveda.js · Bóveda con filtros: Todo · Imágenes · Capturas · Clips
   · Germán · Anime (lupa, comparador y reproductor de clips)
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;
  var filtro = 'todo';

  function esGerman(it) {
    var txt = ((it.id || '') + ' ' + (it.archivo || '') + ' ' + (it.titulo || '')).toLowerCase();
    return txt.indexOf('german') !== -1 || txt.indexOf('risa') !== -1;
  }

  function esAnime(it) {
    var txt = ((it.id || '') + ' ' + (it.archivo || '') + ' ' + (it.titulo || '') + ' ' + (it.pie || '')).toLowerCase();
    return txt.indexOf('sailor') !== -1 || txt.indexOf('ranma') !== -1 || txt.indexOf('anime') !== -1;
  }

  P.salas.boveda = function () {
    var cont = P.$('#boveda');
    cont.innerHTML = '';
    var b = P.datos.boveda || {};
    var imgs = b.imagenes || [];
    var caps = b.capturas || [];
    var clips = b.clips || [];
    var clipsGerman = clips.filter(esGerman);
    var clipsAnime = clips.filter(esAnime);

    var filtros = [
      ['todo', 'Todo', 'boveda', imgs.length + caps.length + clips.length],
      ['imagenes', 'Imágenes', 'planta', imgs.length],
      ['capturas', 'Capturas', 'lupa', caps.length],
      ['clips', 'Clips', 'play', clips.length],
      ['german', 'Germán', 'risa', clipsGerman.length],
      ['anime', 'Anime', 'estrella', clipsAnime.length]
    ];

    var barra = P.el('div', { class: 'filtros', role: 'tablist', 'aria-label': 'Filtros de la bóveda' });
    filtros.forEach(function (f) {
      barra.appendChild(P.el('button', {
        class: 'chip',
        type: 'button',
        role: 'tab',
        'aria-pressed': String(filtro === f[0]),
        'aria-selected': String(filtro === f[0]),
        html: P.arte.icono(f[2]) + '<span>' + f[1] + '</span><small class="mono">' + f[3] + '</small>',
        onclick: function () {
          filtro = f[0];
          P.salas.boveda();
        }
      }));
    });
    cont.appendChild(barra);

    var grilla = P.el('div', { class: 'boveda-grilla' });
    if (filtro === 'todo' || filtro === 'imagenes') {
      imgs.forEach(function (it) { grilla.appendChild(tarjetaImagen(it, 'imagen')); });
    }
    if (filtro === 'todo' || filtro === 'capturas') {
      caps.forEach(function (it) { grilla.appendChild(tarjetaImagen(it, 'captura')); });
    }
    if (filtro === 'todo' || filtro === 'clips') {
      clips.forEach(function (it) { grilla.appendChild(tarjetaClip(it, 'Clip')); });
    }
    if (filtro === 'german') {
      clipsGerman.forEach(function (it) { grilla.appendChild(tarjetaClip(it, 'Germán')); });
      if (!clipsGerman.length) {
        grilla.appendChild(P.el('p', { class: 'mono suave', text: 'Agrega clips con "german" en su archivo o título dentro de data/plano.json → boveda.clips.' }));
      }
    }
    if (filtro === 'anime') {
      clipsAnime.forEach(function (it) { grilla.appendChild(tarjetaClip(it, 'Anime')); });
      if (!clipsAnime.length) {
        grilla.appendChild(P.el('p', { class: 'mono suave', text: 'Agrega clips con "sailor", "ranma" o "anime" en su archivo o título dentro de data/plano.json → boveda.clips.' }));
      }
    }

    cont.appendChild(grilla);
    cont.appendChild(P.el('p', {
      class: 'mono suave centro boveda-nota',
      text: 'Agrega más elementos en data/plano.json → "boveda". Los que falten muestran su marcador con la ruta exacta.'
    }));
  };

  function marcador(tipo) {
    return tipo === 'captura' ? 'PON TU CAPTURA AQUÍ' : 'PON TU IMAGEN AQUÍ';
  }

  function tarjetaImagen(it, tipo) {
    var img = P.imagen(it.archivo, { generada: it.generada, alt: it.titulo, marcador: marcador(tipo) });
    var fig = P.el('figure', { class: 'pieza pieza-' + tipo, tabindex: '0', role: 'button', 'aria-label': 'Abrir ' + it.titulo }, [
      P.el('div', { class: 'pieza-marco' }, [img, P.el('span', { class: 'pieza-tipo mono', text: tipo === 'captura' ? 'Captura' : 'Imagen' })]),
      P.el('figcaption', {}, [P.el('b', { text: it.titulo }), P.el('span', { class: 'suave', text: it.pie || '' })])
    ]);
    var abrir = function () { visor(it, tipo); };
    fig.addEventListener('click', abrir);
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        abrir();
      }
    });
    return fig;
  }

  /* ---------- Visor (lightbox) con lupa y comparador ---------- */
  function visor(it, tipo) {
    var cuerpo = P.el('div', { class: 'visor' });
    var marco = P.el('div', { class: 'visor-marco' });
    var img = P.imagen(it.archivo, { generada: it.generada, alt: it.titulo, marcador: marcador(tipo), perezosa: false });
    marco.appendChild(img);
    cuerpo.appendChild(marco);
    cuerpo.appendChild(P.el('p', { class: 'italica', text: it.pie || '' }));

    var acciones = P.el('div', { class: 'fila' });
    if (tipo === 'captura') {
      var lupaActiva = false;
      acciones.appendChild(P.el('button', {
        class: 'btn mini',
        type: 'button',
        html: P.arte.icono('lupa') + ' Lupa',
        onclick: function (e) {
          if (lupaActiva) { return; }
          lupaActiva = true;
          e.currentTarget.classList.add('activo');
          P.lupa(marco, img, 2.8);
          P.toast('Pasa el dedo o el mouse sobre la captura.', 'Lupa');
        }
      }));
      var par = it.comparar && (P.datos.boveda.capturas || []).filter(function (c) { return c.id === it.comparar; })[0];
      if (par) {
        acciones.appendChild(P.el('button', {
          class: 'btn mini',
          type: 'button',
          html: P.arte.icono('comparar') + ' Comparar con “' + P.esc(par.titulo.split('·')[0].trim()) + '”',
          onclick: function () { comparador(it, par); }
        }));
      }
    }
    cuerpo.appendChild(acciones);
    P.modal({ cota: tipo === 'captura' ? 'Captura' : 'Imagen', titulo: it.titulo, html: cuerpo, clase: 'modal-ancho' });
  }

  function comparador(a, b) {
    var caja = P.el('div', { class: 'comparador' });
    var base = P.imagen(a.archivo, { generada: a.generada, alt: a.titulo, marcador: 'PON TU CAPTURA AQUÍ', perezosa: false });
    var capa = P.el('div', { class: 'comparador-capa' }, [P.imagen(b.archivo, { generada: b.generada, alt: b.titulo, marcador: 'PON TU CAPTURA AQUÍ', perezosa: false })]);
    var linea = P.el('div', { class: 'comparador-linea' });
    var rango = P.el('input', { type: 'range', min: '0', max: '100', value: '50', class: 'rango comparador-rango', 'aria-label': 'Deslizar comparador' });
    caja.appendChild(base);
    caja.appendChild(capa);
    caja.appendChild(linea);
    function pintar() {
      capa.style.clipPath = 'inset(0 0 0 ' + rango.value + '%)';
      linea.style.left = rango.value + '%';
    }
    rango.addEventListener('input', pintar);
    pintar();
    var cuerpo = P.el('div', {}, [
      P.el('div', { class: 'fila comparador-etiquetas mono' }, [P.el('span', { text: '◀ ' + a.titulo }), P.el('span', { text: b.titulo + ' ▶' })]),
      caja,
      rango
    ]);
    P.modal({ cota: 'Comparador', titulo: 'Antes y ahora', html: cuerpo, clase: 'modal-ancho' });
  }

  /* ---------- Clips ---------- */
  function tarjetaClip(it, etiqueta) {
    var fig = P.el('figure', { class: 'pieza pieza-clip' });
    var marco = P.el('div', { class: 'pieza-marco clip-marco' });
    var posterImg = P.imagen(it.poster, { generada: 'clip', alt: it.titulo, marcador: 'PON TU CLIP AQUÍ', perezosa: true });
    posterImg.classList.add('clip-poster');
    marco.appendChild(posterImg);
    var aviso = P.el('div', { class: 'clip-aviso', hidden: true }, [
      P.el('b', { text: 'PON TU CLIP AQUÍ' }),
      P.el('span', { class: 'mono', text: it.archivo })
    ]);
    var boton = P.el('button', { class: 'clip-play', type: 'button', 'aria-label': 'Reproducir ' + it.titulo, html: P.arte.icono('play') });
    marco.appendChild(aviso);
    marco.appendChild(boton);
    marco.appendChild(P.el('span', { class: 'pieza-tipo mono', text: etiqueta || 'Clip' }));
    var estado = P.el('span', { class: 'insignia', text: 'Revisando…' });
    var guardar = P.el('button', { class: 'btn mini fantasma', type: 'button', html: P.arte.icono('descarga') + ' Offline', onclick: function () { guardarClip(it, estado); } });

    fig.appendChild(marco);
    fig.appendChild(P.el('figcaption', {}, [
      P.el('b', { text: it.titulo }),
      P.el('span', { class: 'suave', text: it.pie || '' }),
      P.el('div', { class: 'fila' }, [estado, guardar])
    ]));

    P.existe(it.archivo).then(function (ok) {
      if (!ok) {
        aviso.hidden = false;
        boton.hidden = true;
        guardar.hidden = true;
        estado.textContent = 'Falta el archivo';
        estado.className = 'insignia no';
        return;
      }
      estadoCacheClip(it, estado);
    });

    boton.addEventListener('click', function () {
      var video = P.el('video', { controls: true, playsinline: true, preload: 'metadata', class: 'clip-video' });
      if (posterImg.src && !posterImg.dataset.respaldo) { video.poster = posterImg.src; }
      video.src = P.ruta(it.archivo);
      video.addEventListener('error', function () {
        video.remove();
        posterImg.hidden = false;
        aviso.hidden = false;
        boton.hidden = true;
      });
      posterImg.hidden = true;
      boton.hidden = true;
      marco.insertBefore(video, marco.firstChild);
      var p = video.play();
      if (p && p.catch) { p.catch(function () {}); }
      setTimeout(function () { estadoCacheClip(it, estado); }, 4000);
    });
    return fig;
  }

  function estadoCacheClip(it, nodo) {
    if (!('caches' in window)) { nodo.textContent = 'Solo en línea'; return; }
    caches.match(new URL(P.ruta(it.archivo), location.href).href, { ignoreSearch: true }).then(function (r) {
      nodo.textContent = r ? 'Offline ✓' : 'Solo en línea';
      nodo.className = 'insignia ' + (r ? 'ok' : '');
    });
  }

  function guardarClip(it, nodo) {
    var A = P.archivos();
    var url = new URL(P.ruta(it.archivo), location.href).href;
    nodo.textContent = 'Midiendo…';
    fetch(url, { method: 'HEAD', cache: 'no-cache' }).then(function (h) {
      var largo = parseInt(h.headers.get('content-length') || '0', 10);
      if (largo > A.limiteClipMB * 1024 * 1024) {
        throw new Error('Pesa ' + P.formatoBytes(largo) + ': más de ' + A.limiteClipMB + ' MB. Comprímelo y vuelve a intentarlo.');
      }
      return P.espacioLibre().then(function (libre) {
        if (libre !== null && libre - largo < A.reservaLibreMB * 1024 * 1024) {
          throw new Error('No hay espacio suficiente en el celular para este clip.');
        }
        return fetch(url, { cache: 'no-cache' });
      });
    }).then(function (r) {
      if (!r.ok) { throw new Error('No encontré el archivo.'); }
      return caches.open(A.cacheClips).then(function (c) { return c.put(url, r); });
    }).then(function () {
      P.toast('Clip guardado para verlo sin internet.', 'Bóveda');
      estadoCacheClip(it, nodo);
    }).catch(function (e) {
      P.toast(e.message || 'No se pudo guardar el clip.', 'Clip');
      estadoCacheClip(it, nodo);
    });
  }
})();