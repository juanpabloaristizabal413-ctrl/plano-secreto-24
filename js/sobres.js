/* ==========================================================================
   sobres.js · Archivo de Sobres (cupones + cerradura de códigos),
   sobres "Ábreme cuando…" con voz, Apartado de Audios/Notas de Voz,
   Cuarto de Navidad y Archivo de Risas (Germán)
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P;

  var audioActivo = null;
  var uiActiva = null;

  function detenerAudioActivo() {
    if (audioActivo) {
      try { audioActivo.pause(); } catch (e) {}
      audioActivo = null;
    }
    if (uiActiva && uiActiva.btn) {
      uiActiva.btn.textContent = '▶ Escuchar';
      uiActiva.btn.setAttribute('aria-pressed', 'false');
    }
    uiActiva = null;
  }

  function formatearTiempo(seg) {
    if (!isFinite(seg) || seg < 0) { return '0:00'; }
    var total = Math.floor(seg);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function rutaAudioSobre(s, i) {
    if (s && s.audio) { return s.audio; }
    var idNum = (s && s.id) ? String(s.id).replace(/\D+/g, '') : '';
    var n = idNum || String(i + 1);
    return 'assets/voz/sobre-s' + n + '.mp3';
  }

  function crearReproductorVoz(opts) {
    var src = opts.src || '';
    var titulo = opts.titulo || 'Nota de voz';
    var compacto = !!opts.compacto;

    var wrap = P.el('div', { class: 'voz-box' + (compacto ? ' voz-compacto' : '') });
    var btn = P.el('button', {
      class: 'btn mini voz-play',
      type: 'button',
      'aria-pressed': 'false',
      text: '▶ Escuchar'
    });
    var barraWrap = P.el('div', { class: 'voz-barra-wrap' });
    var barra = P.el('div', { class: 'voz-barra' });
    var relleno = P.el('i', { class: 'voz-relleno', style: 'width:0%' });
    var tiempo = P.el('span', { class: 'mono voz-tiempo', text: '0:00 / 0:00' });
    var estado = P.el('span', { class: 'suave italica voz-estado', text: src ? '' : 'Sin audio asignado' });

    barra.appendChild(relleno);
    barraWrap.appendChild(barra);
    wrap.appendChild(btn);
    wrap.appendChild(barraWrap);
    wrap.appendChild(tiempo);
    wrap.appendChild(estado);

    if (!src) {
      btn.disabled = true;
      return wrap;
    }

    var audio = new Audio();
    audio.preload = 'auto';
    audio.src = src;

    var ui = { btn: btn, relleno: relleno, tiempo: tiempo, estado: estado };

    audio.addEventListener('loadedmetadata', function () {
      tiempo.textContent = '0:00 / ' + formatearTiempo(audio.duration);
    });

    audio.addEventListener('timeupdate', function () {
      if (!audio.duration) { return; }
      var pct = Math.min(100, (audio.currentTime / audio.duration) * 100);
      relleno.style.width = pct.toFixed(1) + '%';
      tiempo.textContent = formatearTiempo(audio.currentTime) + ' / ' + formatearTiempo(audio.duration);
    });

    audio.addEventListener('ended', function () {
      relleno.style.width = '0%';
      btn.textContent = '▶ Escuchar';
      btn.setAttribute('aria-pressed', 'false');
      if (audioActivo === audio) { audioActivo = null; uiActiva = null; }
    });

    audio.addEventListener('error', function () {
      var urlAbs = new URL(P.ruta(src), location.href).href;
      if ('caches' in window && !audio.dataset.reintentoCache) {
        audio.dataset.reintentoCache = '1';
        caches.match(urlAbs, { ignoreSearch: true }).then(function (resp) {
          if (resp) {
            return resp.blob().then(function (bl) {
              audio.src = URL.createObjectURL(bl);
              estado.textContent = '';
            });
          }
          btn.textContent = '▶ Escuchar';
          btn.setAttribute('aria-pressed', 'false');
          estado.textContent = 'Audio no disponible por ahora';
        }).catch(function () {
          btn.textContent = '▶ Escuchar';
          btn.setAttribute('aria-pressed', 'false');
          estado.textContent = 'Audio no disponible por ahora';
        });
      } else {
        btn.textContent = '▶ Escuchar';
        btn.setAttribute('aria-pressed', 'false');
        estado.textContent = 'Audio no disponible por ahora';
      }
      if (audioActivo === audio) { audioActivo = null; uiActiva = null; }
    });

    barra.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (!audio.duration) { return; }
      var rect = barra.getBoundingClientRect();
      var ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audio.duration;
    });

    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (audioActivo && audioActivo !== audio) {
        detenerAudioActivo();
      }
      if (!audio.paused) {
        audio.pause();
        btn.textContent = '▶ Escuchar';
        btn.setAttribute('aria-pressed', 'false');
        return;
      }
      estado.textContent = '';
      audioActivo = audio;
      uiActiva = ui;
      btn.textContent = '⏸ Pausar';
      btn.setAttribute('aria-pressed', 'true');
      audio.play().catch(function () {
        btn.textContent = '▶ Escuchar';
        btn.setAttribute('aria-pressed', 'false');
        estado.textContent = 'No se pudo reproducir (' + titulo + ')';
      });
    });

    return wrap;
  }

  function obtenerAudiosExtra() {
    if (Array.isArray(P.datos.audios) && P.datos.audios.length) {
      return P.datos.audios;
    }
    return [
      { id: 'a01', titulo: 'Nota de voz · Buenos días', categoria: 'voz', duracion: '0:25', archivo: 'assets/voz/nota01.mp3', nota: 'Pon aquí un saludo corto para cuando abra el plano.' },
      { id: 'a02', titulo: 'Nota de voz · Cuando dudes', categoria: 'voz', duracion: '0:40', archivo: 'assets/voz/nota02.mp3', nota: 'Un recordatorio de lo mucho que vale.' },
      { id: 'a03', titulo: 'Risa / Anécdota · Germán', categoria: 'german', duracion: '0:30', archivo: 'assets/voz/german-audio01.mp3', nota: 'Audio corto de risas o chiste interno.' },
      { id: 'a04', titulo: 'Dedicación · Noche del 24', categoria: 'navidad', duracion: '1:00', archivo: 'assets/voz/navidad-voz.mp3', nota: 'Tu mensaje especial para medianoche.' }
    ];
  }

  function seccionAudios() {
    var lista = obtenerAudiosExtra();
    var sec = P.el('section', { class: 'audios-seccion' });

    sec.appendChild(P.el('div', { class: 'seccion-titulo' }, [
      P.el('p', { class: 'cota izq', text: 'Archivo sonoro · ' + lista.length + ' pistas' }),
      P.el('h3', { text: 'Audios y notas de voz' }),
      P.el('p', { class: 'suave italica', text: 'Igual que la galería de clips, pero con tu voz y grabaciones guardadas en assets/voz/.' })
    ]));

    var filtros = P.el('div', { class: 'filtros' });
    var categorias = [
      { id: 'todos', label: 'Todos' },
      { id: 'voz', label: 'Mi voz' },
      { id: 'german', label: 'Germán' },
      { id: 'navidad', label: 'Navidad' }
    ];
    var grilla = P.el('div', { class: 'audios-grilla' });

    function pintarLista(cat) {
      grilla.innerHTML = '';
      var filtrados = lista.filter(function (item) {
        return cat === 'todos' || (item.categoria || 'voz') === cat;
      });
      filtrados.forEach(function (item) {
        var card = P.el('article', { class: 'audio-card lamina' }, [
          P.el('div', { class: 'audio-meta' }, [
            P.el('span', { class: 'mono acento', text: (item.categoria || 'voz').toUpperCase() }),
            P.el('span', { class: 'mono suave', text: item.duracion || 'MP3' })
          ]),
          P.el('h4', { text: item.titulo || item.id }),
          P.el('p', { class: 'suave italica', text: item.nota || '' }),
          P.el('p', { class: 'mono suave audio-ruta', text: item.archivo || '' }),
          crearReproductorVoz({ src: item.archivo, titulo: item.titulo })
        ]);
        grilla.appendChild(card);
      });
    }

    categorias.forEach(function (c, idx) {
      var b = P.el('button', {
        class: 'chip',
        type: 'button',
        'aria-pressed': String(idx === 0),
        text: c.label,
        onclick: function () {
          P.$$('.chip', filtros).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
          pintarLista(c.id);
        }
      });
      filtros.appendChild(b);
    });

    sec.appendChild(filtros);
    sec.appendChild(grilla);
    pintarLista('todos');
    return sec;
  }

  /* ======================== ARCHIVO DE SOBRES ======================== */
  P.salas.sobres = function () {
    detenerAudioActivo();
    var cont = P.$('#sobres');
    cont.innerHTML = '';
    var cupones = P.datos.cupones || [];
    var abiertos = cupones.filter(function (c) { return P.estado.cupones[c.id]; }).length;

    var campo = P.el('input', { class: 'campo mono', type: 'text', maxlength: '20', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'CÓDIGO', 'aria-label': 'Código secreto' });
    cont.appendChild(P.el('section', { class: 'cerradura lamina' }, [
      P.el('div', { class: 'cerradura-ico', html: P.arte.icono('candado') }),
      P.el('div', {}, [
        P.el('h3', { text: 'Cerradura de códigos' }),
        P.el('p', { class: 'suave italica', text: 'Los acertijos te dan códigos. También hay palabras secretas escondidas en el plano… y otras que tú ya conoces.' }),
        P.el('form', { class: 'fila', onsubmit: function (e) { e.preventDefault(); probarCodigo(campo.value); campo.value = ''; } }, [
          campo, P.el('button', { class: 'btn primario', type: 'submit', text: 'Abrir' })
        ])
      ])
    ]));

    cont.appendChild(P.el('div', { class: 'seccion-titulo' }, [
      P.el('p', { class: 'cota izq', text: 'Vales firmados · ' + abiertos + ' / ' + cupones.length + ' abiertos' }),
      P.el('h3', { text: 'Cupones' })
    ]));
    var grilla = P.el('div', { class: 'cupones' });
    cupones.forEach(function (c) { grilla.appendChild(cupon(c)); });
    cont.appendChild(grilla);

    cont.appendChild(P.el('div', { class: 'seccion-titulo' }, [
      P.el('p', { class: 'cota izq', text: '6 sobres lacrados' }),
      P.el('h3', { text: 'Ábreme cuando…' }),
      P.el('p', { class: 'suave italica', text: P.modoOffline() ? 'Estás sin señal: ya puedes abrirlos aquí o en la Cámara Oscura.' : 'Estos sobres solo se abren en la Cámara Oscura, cuando se va la señal. Pon el modo avión cuando quieras… sin afán.' })
    ]));
    var caja = P.el('div', {});
    P.sobresLacrados(caja, P.modoOffline() || P.estado.vistaPreviaOffline);
    cont.appendChild(caja);
  };

  P.salas.refrescarSobres = function () { if (P.salaActual === 'sobres') { P.salas.sobres(); } };

  function cupon(c) {
    var abierto = !!P.estado.cupones[c.id];
    var canjeado = P.estado.canjeados[c.id];
    var art = P.el('article', { class: 'cupon' + (abierto ? ' abierto' : '') + (canjeado ? ' canjeado' : '') });
    if (!abierto) {
      art.appendChild(P.el('div', { class: 'cupon-sello', html: P.arte.sello({ icono: 'candado', semilla: 'cerrado' + c.id, color: '#2a2a31', claro: '#4a4a55' }) }));
      art.appendChild(P.el('p', { class: 'mono', text: 'Vale sellado' }));
      art.appendChild(P.el('p', { class: 'suave italica', text: 'Se abre con un acertijo o con su código.' }));
      return art;
    }
    art.appendChild(P.el('div', { class: 'cupon-sello', html: P.arte.sello({ icono: c.sello || 'corazon', semilla: c.id }) }));
    art.appendChild(P.el('p', { class: 'mono', text: 'Vale Nº ' + c.id.replace('c', '0') + ' · código ' + c.codigo }));
    art.appendChild(P.el('h4', { text: c.titulo }));
    art.appendChild(P.el('p', { text: c.texto }));
    if (c.audio) {
      art.appendChild(crearReproductorVoz({ src: c.audio, titulo: c.titulo, compacto: true }));
    }
    if (canjeado) {
      art.appendChild(P.el('div', { class: 'cupon-canjeado gotica', text: 'Canjeado' }));
      art.appendChild(P.el('button', { class: 'btn mini fantasma', type: 'button', text: 'Deshacer', onclick: function () { delete P.estado.canjeados[c.id]; P.guardar(); P.salas.sobres(); } }));
    } else {
      art.appendChild(P.el('button', { class: 'btn mini', type: 'button', text: 'Canjear', onclick: function () {
        P.estado.canjeados[c.id] = new Date().toISOString().slice(0, 10);
        P.guardar();
        P.logro('cupon');
        P.toast('Muéstrame este vale cuando quieras: ya está firmado.', 'Vale canjeado');
        P.salas.sobres();
      } }));
    }
    return art;
  }

  function probarCodigo(valor) {
    var cod = P.compacto(valor).toUpperCase();
    if (!cod) { return; }
    var c = (P.datos.cupones || []).filter(function (x) { return P.compacto(x.codigo).toUpperCase() === cod; })[0];
    if (c) {
      if (P.estado.cupones[c.id]) { P.toast('Ese vale ya estaba abierto: ' + c.titulo, 'Cerradura'); return; }
      P.desbloquearCupon(c.id);
      P.logro('codigo');
      P.confeti(50);
      P.salas.sobres();
      return;
    }
    var s = (P.datos.codigosSecretos || []).filter(function (x) { return P.compacto(x.codigo).toUpperCase() === cod; })[0];
    if (s) {
      P.logro('codigo');
      P.modal({ cota: 'Código secreto', titulo: s.codigo, html: '<p>' + P.esc(s.mensaje) + '</p>' });
      if (cod === 'PAPASOTE') { P.logro('papasote'); }
      return;
    }
    if (P.secretos && P.secretos.palabra(cod.toLowerCase(), true)) { return; }
    P.toast('Ese código no abre nada… todavía.', 'Cerradura');
  }
  P.probarCodigo = probarCodigo;

  /* ======================== SOBRES "ÁBREME CUANDO…" ======================== */
  P.sobresLacrados = function (cont, sePuedenAbrir) {
    cont.innerHTML = '';
    var grilla = P.el('div', { class: 'sobres-grilla' });
    (P.datos.sobres || []).forEach(function (s, i) {
      var abierto = !!P.estado.sobres[s.id];
      var srcVoz = rutaAudioSobre(s, i);

      var card = P.el('div', { class: 'sobre-wrap' });
      var b = P.el('button', {
        class: 'sobre' + (abierto ? ' abierto' : '') + (sePuedenAbrir ? '' : ' cerrado'), type: 'button',
        'aria-label': s.cuando + (sePuedenAbrir ? '' : ' (se abre sin señal)')
      }, [
        P.el('span', { class: 'sobre-solapa' }),
        P.el('span', { class: 'sobre-lacre', html: P.arte.sello({ texto: String(i + 1), tamTexto: 90, yTexto: 130, semilla: s.id }) }),
        P.el('span', { class: 'sobre-texto', text: s.cuando }),
        P.el('span', { class: 'mono sobre-estado', text: abierto ? 'Abierto' : sePuedenAbrir ? 'Toca para abrir' : 'Solo sin señal' })
      ]);
      b.addEventListener('click', function () {
        if (!sePuedenAbrir) {
          b.classList.remove('temblor'); void b.offsetWidth; b.classList.add('temblor');
          P.toast('Este sobre se abre en la Cámara Oscura, cuando no haya señal. Sin apuros.', 'Sobre lacrado');
          return;
        }
        P.estado.sobres[s.id] = true;
        P.guardar();
        P.logro('sobre');
        if ((P.datos.sobres || []).every(function (x) { return P.estado.sobres[x.id]; })) { P.logro('sobres6'); }
        b.classList.add('abierto');
        b.querySelector('.sobre-estado').textContent = 'Abierto';
        var extraAudio = srcVoz ? '<div class="modal-voz"><audio controls preload="metadata" src="' + P.esc(srcVoz) + '"></audio></div>' : '';
        P.modal({
          cota: 'Sobre ' + (i + 1) + ' de 6',
          titulo: s.cuando,
          html: '<p class="capitular carta-texto">' + P.esc(s.texto) + '</p>' + extraAudio,
          clase: 'modal-carta'
        });
      });

      card.appendChild(b);
      if (sePuedenAbrir || abierto) {
        card.appendChild(crearReproductorVoz({ src: srcVoz, titulo: s.cuando, compacto: true }));
      }
      grilla.appendChild(card);
    });
    cont.appendChild(grilla);
  };

  /* ======================== CUARTO DE NAVIDAD ======================== */
  var intNavidad = null;
  P.salas.navidad = function () {
    detenerAudioActivo();
    var nav = P.datos.navidad || {};
    var cfg = P.datos.config || {};
    var cont = P.$('#navidad');
    cont.innerHTML = '';
    clearInterval(intNavidad);

    var escena = P.el('div', { class: 'navidad-escena lamina', html: P.arte.navidad() });
    var texto = P.el('div', { class: 'navidad-texto', 'aria-live': 'polite' });
    cont.appendChild(P.el('p', { class: 'suave italica centro', text: nav.subtitulo || '' }));
    cont.appendChild(escena);

    var chips = P.el('div', { class: 'filtros navidad-chips' });
    (nav.escenas || []).forEach(function (e, idx) {
      chips.appendChild(P.el('button', { class: 'chip', type: 'button', 'aria-pressed': String(idx === 0), dataset: { escena: e.id }, text: e.titulo, onclick: function () { mostrarEscena(e.id); } }));
    });
    cont.appendChild(chips);
    cont.appendChild(texto);

    function mostrarEscena(id) {
      var e = (nav.escenas || []).filter(function (x) { return x.id === id; })[0];
      if (!e) { return; }
      P.$$('.chip', chips).forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.escena === id)); });
      P.$$('.ventana', escena).forEach(function (v) { v.classList.toggle('destacada', v.dataset.escena === id); });
      texto.innerHTML = '';
      texto.appendChild(P.el('h3', { text: e.titulo }));
      texto.appendChild(P.el('p', { text: e.texto }));
      if (e.audio) {
        texto.appendChild(crearReproductorVoz({ src: e.audio, titulo: e.titulo, compacto: true }));
      }
    }
    P.$$('.ventana', escena).forEach(function (v) {
      v.addEventListener('click', function () { mostrarEscena(v.dataset.escena); });
      v.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { mostrarEscena(v.dataset.escena); } });
    });
    if (nav.escenas && nav.escenas[0]) { mostrarEscena(nav.escenas[0].id); }

    var medianoche = P.fecha(cfg.medianocheNavidad) || new Date(new Date().getFullYear(), 11, 25, 0, 0, 0);
    var caja = P.el('section', { class: 'medianoche lamina' });
    cont.appendChild(caja);

    function pintarSello(forzar) {
      caja.innerHTML = '';
      var abierto = Date.now() >= medianoche.getTime() || forzar;
      caja.appendChild(P.el('div', { class: 'medianoche-sello', html: P.arte.sello({ icono: abierto ? 'estrella' : 'reloj', semilla: 'navidad', leyenda: '· REGALO DE MEDIANOCHE · 24 DE DICIEMBRE ·' }) }));
      var der = P.el('div', {});
      if (abierto) {
        der.appendChild(P.el('p', { class: 'mono', text: forzar ? 'Vista previa (solo para probar)' : 'Doce campanadas' }));
        der.appendChild(P.el('h3', { text: 'Feliz Navidad, mi cielo' }));
        der.appendChild(P.el('p', { class: 'capitular', text: nav.regaloMedianoche || '' }));
        if (nav.audioMedianoche) {
          der.appendChild(crearReproductorVoz({ src: nav.audioMedianoche, titulo: 'Mensaje de medianoche' }));
        }
        if (!forzar) { P.logro('navidad'); P.confeti(100); }
      } else {
        var p = P.partesCuenta(medianoche.getTime());
        der.appendChild(P.el('p', { class: 'mono', text: 'Sello de medianoche' }));
        der.appendChild(P.el('h3', { text: 'Se abre a las doce' }));
        der.appendChild(P.el('p', { class: 'medianoche-cuenta gotica', text: (p.d ? p.d + 'd ' : '') + P.pad(p.h) + ':' + P.pad(p.m) + ':' + P.pad(p.s) }));
        der.appendChild(P.el('p', { class: 'suave italica', text: 'Como en tu Navidad soñada: todos reunidos, cartas o película, y esperar las doce para abrir regalos.' }));
      }
      if (P.taller()) {
        der.appendChild(P.el('button', { class: 'btn mini fantasma', type: 'button', text: forzar ? 'Cerrar vista previa' : 'Vista previa (probar antes del 24)', onclick: function () { pintarSello(!forzar); } }));
      }
      caja.appendChild(der);
    }
    pintarSello(false);
    if (Date.now() < medianoche.getTime()) {
      intNavidad = setInterval(function () {
        if (P.salaActual !== 'navidad') { clearInterval(intNavidad); return; }
        var cuenta = P.$('.medianoche-cuenta', caja);
        if (Date.now() >= medianoche.getTime()) { clearInterval(intNavidad); pintarSello(false); return; }
        if (cuenta) { var p = P.partesCuenta(medianoche.getTime()); cuenta.textContent = (p.d ? p.d + 'd ' : '') + P.pad(p.h) + ':' + P.pad(p.m) + ':' + P.pad(p.s); }
      }, 1000);
    }
  };

  /* ======================== ARCHIVO DE RISAS (GERMÁN) ======================== */
  P.salas.german = function () {
    detenerAudioActivo();
    var g = P.datos.german || {};
    var cont = P.$('#german');
    cont.innerHTML = '';
    if (!P.estado.secretos.german) {
      cont.appendChild(P.el('div', { class: 'lamina centro muro' }, [
        P.el('p', { class: 'mono', text: 'Muro sin puerta' }),
        P.el('p', { class: 'italica', text: 'Aquí hay algo escondido. Un acertijo cifrado (o una palabra en la piedra) lo abre.' })
      ]));
      return;
    }
    P.logro('german');
    cont.appendChild(P.el('div', { class: 'expediente lamina' }, [
      P.el('div', { class: 'expediente-sello', html: P.arte.sello({ icono: 'risa', semilla: 'german', leyenda: '· EXPEDIENTE G · CLASIFICADO · JAJAJA ·' }) }),
      P.el('h3', { text: g.titulo || 'Archivo de Risas' }),
      P.el('p', { class: 'italica', text: g.intro || '' })
    ]));
    var lista = P.el('div', { class: 'risas' });
    (g.fichas || []).forEach(function (f, i) {
      var hijos = [
        P.el('p', { class: 'mono acento', text: f.nivel }),
        P.el('div', { class: 'risa-medidor' }, [P.el('i', { style: 'width:' + Math.min(100, (i + 1) * 25) + '%' })]),
        P.el('p', { text: f.texto })
      ];
      if (f.audio) {
        hijos.push(crearReproductorVoz({ src: f.audio, titulo: f.nivel, compacto: true }));
      }
      lista.appendChild(P.el('article', { class: 'risa lamina' }, hijos));
    });
    cont.appendChild(lista);
    var boton = P.el('button', { class: 'btn', type: 'button', text: 'Registrar una risa nueva', onclick: function () {
      P.estado.risas = (P.estado.risas || 0) + 1; P.guardar();
      contador.textContent = P.estado.risas + ' risas registradas en el expediente';
      P.vibrar(10);
      var frases = ['Risa archivada con éxito.', 'Carcajada registrada. Nivel: legendario.', 'Expediente actualizado. Alison confirma.', 'Risa nivel 24 detectada.'];
      P.toast(frases[P.azar(0, frases.length - 1)], 'Expediente G');
    } });
    var contador = P.el('p', { class: 'mono suave', text: (P.estado.risas || 0) + ' risas registradas en el expediente' });
    cont.appendChild(P.el('div', { class: 'centro', style: 'margin-top:1.5rem' }, [boton, contador]));
    cont.appendChild(P.el('p', { class: 'suave italica centro', style: 'margin-top:1rem', text: g.nota || '' }));
  };
})();
```[cite: 13]

Cuando hagas commit de `js/sobres.js`, dime y te paso **`js/rockola.js`**.
