/* ==========================================================================
   util.js · Ayudantes compartidos (namespace global P)
   ========================================================================== */
(function () {
  'use strict';
  var P = window.P = window.P || {};
  P.salas = P.salas || {};

  P.$ = function (sel, raiz) { return (raiz || document).querySelector(sel); };
  P.$$ = function (sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); };

  /* Escapar texto para insertarlo como HTML */
  P.esc = function (t) {
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };

  /* Crear elementos: P.el('div', {class:'x', onclick: fn}, [hijos | 'texto']) */
  P.el = function (tag, attrs, hijos) {
    var n = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) { return; }
      if (k === 'class') { n.className = v; }
      else if (k === 'html') { n.innerHTML = v; }
      else if (k === 'text') { n.textContent = v; }
      else if (k.indexOf('on') === 0 && typeof v === 'function') { n.addEventListener(k.slice(2), v); }
      else if (k === 'dataset') { Object.keys(v).forEach(function (d) { n.dataset[d] = v[d]; }); }
      else { n.setAttribute(k, v === true ? '' : v); }
    });
    (Array.isArray(hijos) ? hijos : hijos != null ? [hijos] : []).forEach(function (h) {
      if (h == null || h === false) { return; }
      n.appendChild(typeof h === 'string' ? document.createTextNode(h) : h);
    });
    return n;
  };

  /* Normalizar respuestas: minúsculas, sin tildes, sin espacios dobles */
  P.normalizar = function (t) {
    return String(t || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[¿?¡!.,;:"'()\-]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  };
  P.compacto = function (t) { return P.normalizar(t).replace(/\s/g, ''); };

  P.pad = function (n) { return (n < 10 ? '0' : '') + n; };

  P.formatoBytes = function (b) {
    if (!b) { return '0 KB'; }
    var u = ['B', 'KB', 'MB', 'GB'], i = 0;
    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
    return b.toFixed(i > 1 ? 1 : 0) + ' ' + u[i];
  };

  P.formatoTiempo = function (s) {
    if (!isFinite(s) || s < 0) { s = 0; }
    return Math.floor(s / 60) + ':' + P.pad(Math.floor(s % 60));
  };

  P.azar = function (min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; };
  P.mezclar = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };

  P.vibrar = function (ms) { try { if (navigator.vibrate) { navigator.vibrate(ms || 15); } } catch (e) {} };

  /* Ruta relativa segura (siempre ./) */
  P.ruta = function (r) {
    if (!r) { return ''; }
    if (/^(data:|blob:|https?:)/.test(r)) { return r; }
    return r.indexOf('./') === 0 ? r : './' + r.replace(/^\/+/, '');
  };

  /* SVG en texto → data URI utilizable en <img> y en background-image */
  P.svgUri = function (svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

  /* ---------- Toasts ---------- */
  P.toast = function (mensaje, titulo, ms) {
    var cont = P.$('#toasts');
    if (!cont) { return; }
    var t = P.el('div', { class: 'toast', role: 'status' }, [
      titulo ? P.el('span', { class: 'mono', text: titulo }) : null,
      P.el('span', { text: mensaje })
    ]);
    cont.appendChild(t);
    while (cont.children.length > 3) { cont.removeChild(cont.firstChild); }
    setTimeout(function () {
      t.classList.add('sale');
      setTimeout(function () { if (t.parentNode) { t.parentNode.removeChild(t); } }, 320);
    }, ms || 3600);
  };

  /* ---------- Modal ---------- */
  var modalAbierto = null;
  P.modal = function (opc) {
    P.cerrarModal();
    var fondo = P.el('div', { class: 'modal-fondo', role: 'dialog', 'aria-modal': 'true' });
    var caja = P.el('div', { class: 'modal ' + (opc.clase || '') });
    var cerrar = P.el('button', { class: 'cerrar', type: 'button', 'aria-label': 'Cerrar', text: '×', onclick: P.cerrarModal });
    caja.appendChild(cerrar);
    if (opc.cota) { caja.appendChild(P.el('p', { class: 'cota izq', text: opc.cota })); }
    if (opc.titulo) { caja.appendChild(P.el('h2', { text: opc.titulo })); }
    var cuerpo = P.el('div', { class: 'modal-cuerpo' });
    if (typeof opc.html === 'string') { cuerpo.innerHTML = opc.html; }
    else if (opc.html) { cuerpo.appendChild(opc.html); }
    caja.appendChild(cuerpo);
    if (opc.botones && opc.botones.length) {
      var acc = P.el('div', { class: 'acciones' });
      opc.botones.forEach(function (b) {
        acc.appendChild(P.el('button', {
          class: 'btn ' + (b.clase || ''), type: 'button', text: b.texto,
          onclick: function () { var r = b.accion ? b.accion() : null; if (r !== false) { P.cerrarModal(); } }
        }));
      });
      caja.appendChild(acc);
    }
    fondo.appendChild(caja);
    fondo.addEventListener('click', function (e) { if (e.target === fondo) { P.cerrarModal(); } });
    document.body.appendChild(fondo);
    modalAbierto = { fondo: fondo, alCerrar: opc.alCerrar };
    setTimeout(function () { cerrar.focus({ preventScroll: true }); }, 30);
    return caja;
  };
  P.cerrarModal = function () {
    if (!modalAbierto) { return; }
    var m = modalAbierto; modalAbierto = null;
    if (m.fondo.parentNode) { m.fondo.parentNode.removeChild(m.fondo); }
    if (m.alCerrar) { m.alCerrar(); }
  };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { P.cerrarModal(); } });

  P.confirmar = function (titulo, texto, siTexto, alConfirmar) {
    P.modal({
      titulo: titulo, html: '<p>' + P.esc(texto) + '</p>',
      botones: [
        { texto: 'Cancelar', clase: 'fantasma' },
        { texto: siTexto || 'Sí', clase: 'primario', accion: alConfirmar }
      ]
    });
  };

  /* ---------- Efectos: confeti de plata y vino ---------- */
  P.confeti = function (cantidad) {
    var capa = P.$('#capa-efectos');
    if (!capa || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    var colores = ['#c9c6bf', '#a8293f', '#7a1e2c', '#ebe6dc', '#b29a6c'];
    for (var i = 0; i < (cantidad || 60); i++) {
      var p = document.createElement('i');
      p.className = 'confeti';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = colores[i % colores.length];
      p.style.animationDelay = Math.random() * .6 + 's';
      p.style.animationDuration = 2.2 + Math.random() * 1.8 + 's';
      p.style.setProperty('--giro', (Math.random() * 720 - 360) + 'deg');
      p.style.setProperty('--deriva', (Math.random() * 30 - 15) + 'vw');
      capa.appendChild(p);
      (function (n) { setTimeout(function () { if (n.parentNode) { n.parentNode.removeChild(n); } }, 4800); })(p);
    }
  };

  /* ---------- ¿Existe un archivo? (HEAD con tiempo límite, cacheado) ---------- */
  var memoExiste = {};
  P.existe = function (url) {
    url = P.ruta(url);
    if (memoExiste[url]) { return memoExiste[url]; }
    var p = new Promise(function (resolver) {
      var listo = false;
      var t = setTimeout(function () { if (!listo) { listo = true; resolver(false); } }, 6000);
      fetch(url, { method: 'HEAD', cache: 'no-cache' }).then(function (r) {
        if (listo) { return; }
        listo = true; clearTimeout(t);
        var tipo = (r.headers.get('content-type') || '').toLowerCase();
        /* Algunos servidores devuelven index.html (200) para rutas inexistentes */
        resolver(r.ok && tipo.indexOf('text/html') === -1);
      }).catch(function () { if (!listo) { listo = true; clearTimeout(t); resolver(false); } });
    });
    memoExiste[url] = p;
    return p;
  };
  P.olvidarExiste = function () { memoExiste = {}; };

  /* ---------- Imagen con respaldo generado ----------
     Devuelve un <img>. Si el archivo falla, cambia a un SVG generado
     (marco CAD con 'PON TU IMAGEN AQUÍ' + ruta). */
  P.imagen = function (ruta, opc) {
    opc = opc || {};
    var img = P.el('img', { alt: opc.alt || '', loading: opc.perezosa === false ? 'eager' : 'lazy', decoding: 'async', class: opc.clase || '' });
    var respaldo = function () {
      if (img.dataset.respaldo) { return; }
      img.dataset.respaldo = '1';
      img.classList.add('es-respaldo');
      img.src = P.svgUri(P.arte.respaldo(opc.generada || 'marco', { ruta: ruta, titulo: opc.alt, marcador: opc.marcador, color: opc.color, numero: opc.numero }));
    };
    img.addEventListener('error', respaldo);
    if (ruta) { img.src = P.ruta(ruta); } else { respaldo(); }
    return img;
  };

  /* ---------- Copiar texto (con respaldo para navegadores viejos) ---------- */
  P.copiar = function (texto) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texto).then(function () { return true; }, function () { return copiaVieja(texto); });
    }
    return Promise.resolve(copiaVieja(texto));
  };
  function copiaVieja(texto) {
    var ta = P.el('textarea', { style: 'position:fixed;top:-1000px;opacity:0' });
    ta.value = texto;
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }

  /* ---------- Fechas ---------- */
  P.fecha = function (iso) { var d = new Date(iso); return isNaN(d) ? null : d; };
  P.mesesDesde = function (iso) {
    var a = P.fecha(iso); if (!a) { return 0; }
    var h = new Date();
    var m = (h.getFullYear() - a.getFullYear()) * 12 + (h.getMonth() - a.getMonth());
    if (h.getDate() < a.getDate()) { m--; }
    return Math.max(0, m);
  };
  P.diasDesde = function (iso) {
    var a = P.fecha(iso); if (!a) { return 0; }
    return Math.max(0, Math.floor((Date.now() - a.getTime()) / 86400000));
  };
  P.partesCuenta = function (destino) {
    var ms = Math.max(0, destino - Date.now());
    return {
      ms: ms,
      d: Math.floor(ms / 86400000),
      h: Math.floor(ms / 3600000) % 24,
      m: Math.floor(ms / 60000) % 60,
      s: Math.floor(ms / 1000) % 60
    };
  };

  /* Parámetros de URL */
  P.param = function (nombre) {
    try { return new URLSearchParams(location.search).get(nombre); } catch (e) { return null; }
  };

  /* Pulsación larga (para accesos ocultos) */
  P.pulsacionLarga = function (elemento, ms, accion) {
    var t = null;
    var iniciar = function () { t = setTimeout(function () { t = null; accion(); }, ms); };
    var cancelar = function () { if (t) { clearTimeout(t); t = null; } };
    elemento.addEventListener('pointerdown', iniciar);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { elemento.addEventListener(ev, cancelar); });
  };

  /* Contador de toques seguidos (secretos) */
  P.toques = function (elemento, cantidad, accion, ventanaMs) {
    var n = 0, ultimo = 0;
    elemento.addEventListener('click', function () {
      var ahora = Date.now();
      n = (ahora - ultimo < (ventanaMs || 700)) ? n + 1 : 1;
      ultimo = ahora;
      if (n >= cantidad) { n = 0; accion(); }
    });
  };
})();
