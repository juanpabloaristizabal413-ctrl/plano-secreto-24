/* ==========================================================================
   arte.js · TODO el arte generado por código (SVG)
   Sellos de lacre, íconos de línea, planta interactiva, láminas CAD,
   portadas de canciones, respaldos 'PON TU IMAGEN AQUÍ', escena navideña,
   chigüiro, nutrias y emblemas de anime (motivos genéricos, sin personajes).
   Funciona en el navegador y también en Node (para exportar las láminas).
   ========================================================================== */
(function (raiz) {
  'use strict';
  var P = raiz.P = raiz.P || {};

  /* ---------- Paleta ---------- */
  var C = {
    negro: '#07070a', carbon: '#0f0f13', grafito: '#17171c', plata: '#c9c6bf',
    plata2: '#8f8b84', plata3: '#5d5a55', hueso: '#ebe6dc', vino: '#4a0f1b',
    granate: '#7a1e2c', rubi: '#a8293f', oro: '#b29a6c'
  };
  var SERIF = "Cinzel, 'Times New Roman', Georgia, serif";
  var MONO = "'IBM Plex Mono', ui-monospace, Consolas, monospace";
  var GOT = "UnifrakturMaguntia, 'Old English Text MT', Georgia, serif";

  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* Aleatorio determinista (mismo dibujo cada vez) */
  function semilla(s) {
    var h = 1779033703 ^ String(s).length;
    for (var i = 0; i < String(s).length; i++) { h = Math.imul(h ^ String(s).charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }
  function n(x) { return Math.round(x * 10) / 10; }

  /* ---------- Íconos de línea (viewBox 24) ---------- */
  var ICONOS = {
    planta: '<rect x="3" y="3" width="18" height="18"/><path d="M3 10h8M11 3v18M11 14h10M15 14a4 4 0 0 1 4 4"/>',
    nota: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    llave: '<circle cx="7" cy="12" r="4"/><path d="M11 12h10M17 12v3M20 12v2"/>',
    boveda: '<rect x="3" y="4" width="18" height="16"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/><path d="M12 7v2M12 15v2M7 12h2M15 12h2"/>',
    dado: '<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="8.5" cy="8.5" r="1"/><circle cx="15.5" cy="15.5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="15.5" cy="8.5" r="1"/><circle cx="8.5" cy="15.5" r="1"/>',
    sobre: '<rect x="3" y="6" width="18" height="13"/><path d="M3 6l9 7 9-7"/>',
    estrella: '<path d="M12 2.5l2.6 6.5 6.9.3-5.5 4.3 2 6.9-6-3.9-6 3.9 2-6.9-5.5-4.3 6.9-.3z"/>',
    pluma: '<path d="M20 4c-6 1-11 6-13 13l-2 3 3-2c7-2 12-7 12-14zM7 17l6-6"/>',
    risa: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1.2 2.2 6.8 2.2 8 0M7.5 10q1-1.6 2 0M14.5 10q1-1.6 2 0"/>',
    luna: '<path d="M15 3a9 9 0 1 0 6 13A7 7 0 0 1 15 3z"/>',
    carta: '<rect x="4" y="3" width="16" height="18"/><path d="M7 8h10M7 12h10M7 16h6"/>',
    mas: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    chiguiro: '<path d="M3.5 15.5c0-4 3-7 8-7h3.5c3 0 5 1.8 5 4v1.2l1 .8-1 1h-2c-1 1.8-3 2.8-6 2.8H8c-2.6 0-4.5-1-4.5-2.8z"/><path d="M7 18.3v2M16 18v2M15.5 8.6l.8-1.8"/><circle cx="17.3" cy="11.3" r=".6"/>',
    nutria: '<circle cx="12" cy="12.5" r="7"/><circle cx="6.6" cy="7" r="1.6"/><circle cx="17.4" cy="7" r="1.6"/><ellipse cx="12" cy="14" rx="1.6" ry="1"/><circle cx="9.5" cy="11" r=".5"/><circle cx="14.5" cy="11" r=".5"/><path d="M5.5 14.5h3M15.5 14.5h3"/>',
    cartas: '<rect x="3.5" y="6" width="10" height="14" rx="1" transform="rotate(-10 8.5 13)"/><rect x="10" y="4" width="10" height="14" rx="1" transform="rotate(8 15 11)"/><path d="M15 9.5c-.8-.9-2.2 0-1.4 1.1L15 12l1.4-1.4c.8-1.1-.6-2-1.4-1.1z"/>',
    compas: '<circle cx="12" cy="5" r="1.6"/><path d="M12 3V1.5M11.3 6.5L6 21M12.7 6.5L18 21M8 15.5h8"/>',
    corazon: '<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    pausa: '<path d="M7.5 5v14M16.5 5v14"/>',
    lupa: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
    candado: '<rect x="5" y="11" width="14" height="10"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    descarga: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    comparar: '<rect x="3" y="4" width="18" height="16"/><path d="M12 2v20M8 12l-2 2 2 2M16 12l2-2-2-2"/>',
    cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    copiar: '<rect x="8" y="8" width="12" height="12"/><path d="M4 16V4h12"/>',
    tetera: '<path d="M5 19h12l1.2-8H3.8z"/><path d="M8 11V9.5a3 3 0 0 1 6 0V11M18.2 12.5l2.8-2M4 13.5L2 12"/><path d="M11 2.5c-.8 1-.8 2 0 3"/>'
  };

  function icono(nombre, clase) {
    return '<svg class="ico ' + (clase || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONOS[nombre] || ICONOS.estrella) + '</svg>';
  }

  /* ---------- Sello de lacre ---------- */
  function bordeLacre(cx, cy, r, s) {
    var rnd = semilla(s || 'lacre');
    var pts = [], N = 30;
    for (var i = 0; i < N; i++) {
      var a = (i / N) * Math.PI * 2;
      var rr = r * (1 + (rnd() - .5) * .14);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    var d = '';
    for (var j = 0; j < N; j++) {
      var p0 = pts[j], p1 = pts[(j + 1) % N];
      var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
      d += (j === 0 ? 'M' + n(mx) + ' ' + n(my) : '') + ' Q' + n(p1[0]) + ' ' + n(p1[1]) + ' ' + n((p1[0] + pts[(j + 2) % N][0]) / 2) + ' ' + n((p1[1] + pts[(j + 2) % N][1]) / 2);
    }
    return d + 'Z';
  }

  var idSello = 0;
  function sello(opc) {
    opc = opc || {};
    var id = 'sl' + (idSello++);
    var col = opc.color || C.granate;
    var claro = opc.claro || C.rubi;
    var interior;
    if (opc.texto) {
      interior = '<text x="100" y="' + (opc.yTexto || 124) + '" text-anchor="middle" font-family="' + GOT + '" font-size="' + (opc.tamTexto || 78) + '" fill="url(#' + id + 'g2)" stroke="rgba(0,0,0,.35)" stroke-width="1">' + esc(opc.texto) + '</text>';
    } else {
      interior = '<g transform="translate(64 64) scale(3)" fill="none" stroke="url(#' + id + 'g2)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + (ICONOS[opc.icono] || ICONOS.corazon) + '</g>';
    }
    var leyenda = opc.leyenda ? '<path id="' + id + 'arc" d="M40 100a60 60 0 1 1 120 0a60 60 0 1 1-120 0" fill="none"/><text font-family="' + MONO + '" font-size="9.5" letter-spacing="3" fill="rgba(255,220,220,.55)"><textPath href="#' + id + 'arc" startOffset="2%">' + esc(opc.leyenda) + '</textPath></text>' : '';
    return '<svg class="sello ' + (opc.clase || '') + '" viewBox="0 0 200 200" role="img" aria-label="' + esc(opc.aria || 'Sello') + '">' +
      '<defs>' +
      '<radialGradient id="' + id + 'g" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="' + claro + '"/><stop offset=".55" stop-color="' + col + '"/><stop offset="1" stop-color="#1c050a"/></radialGradient>' +
      '<linearGradient id="' + id + 'g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9df" stop-opacity=".9"/><stop offset="1" stop-color="#5a0f1c" stop-opacity=".9"/></linearGradient>' +
      '<filter id="' + id + 'f" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".7"/></filter>' +
      '</defs>' +
      '<path d="' + bordeLacre(100, 100, 88, opc.semilla || id) + '" fill="url(#' + id + 'g)" filter="url(#' + id + 'f)"/>' +
      '<circle cx="100" cy="100" r="68" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="5"/>' +
      '<circle cx="100" cy="100" r="68" fill="none" stroke="rgba(255,200,205,.18)" stroke-width="1.2" transform="translate(-1 -1)"/>' +
      leyenda + interior +
      '<ellipse cx="72" cy="58" rx="26" ry="12" fill="#fff" opacity=".08" transform="rotate(-30 72 58)"/>' +
      '</svg>';
  }

  function selloMini(ic) { return sello({ icono: ic, clase: 'mini', semilla: 'mini' + ic }); }

  /* ---------- Cotas y cartela CAD reutilizables ---------- */
  function cotaH(x1, x2, y, texto, color) {
    color = color || C.plata3;
    return '<g stroke="' + color + '" stroke-width="1" fill="none">' +
      '<path d="M' + x1 + ' ' + (y - 6) + 'v12M' + x2 + ' ' + (y - 6) + 'v12M' + x1 + ' ' + y + 'H' + x2 + '"/>' +
      '<path d="M' + (x1 - 4) + ' ' + (y + 4) + 'l8 -8M' + (x2 - 4) + ' ' + (y + 4) + 'l8 -8"/></g>' +
      '<text x="' + ((x1 + x2) / 2) + '" y="' + (y - 6) + '" text-anchor="middle" font-family="' + MONO + '" font-size="11" fill="' + color + '">' + esc(texto) + '</text>';
  }
  function cotaV(y1, y2, x, texto, color) {
    color = color || C.plata3;
    return '<g stroke="' + color + '" stroke-width="1" fill="none">' +
      '<path d="M' + (x - 6) + ' ' + y1 + 'h12M' + (x - 6) + ' ' + y2 + 'h12M' + x + ' ' + y1 + 'V' + y2 + '"/>' +
      '<path d="M' + (x - 4) + ' ' + (y1 + 4) + 'l8 -8M' + (x - 4) + ' ' + (y2 + 4) + 'l8 -8"/></g>' +
      '<text x="' + (x - 8) + '" y="' + ((y1 + y2) / 2) + '" text-anchor="middle" font-family="' + MONO + '" font-size="11" fill="' + color + '" transform="rotate(-90 ' + (x - 8) + ' ' + ((y1 + y2) / 2) + ')">' + esc(texto) + '</text>';
  }
  function reticula(w, h, paso, color) {
    var d = '';
    for (var x = paso; x < w; x += paso) { d += 'M' + x + ' 0V' + h; }
    for (var y = paso; y < h; y += paso) { d += 'M0 ' + y + 'H' + w; }
    return '<path d="' + d + '" stroke="' + (color || 'rgba(201,198,191,.06)') + '" stroke-width="1" fill="none"/>';
  }
  function cartelaSvg(x, y, w, filas) {
    var h = 22 * filas.length + 10;
    var s = '<g font-family="' + MONO + '" font-size="10" fill="' + C.plata2 + '">' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="rgba(7,7,10,.85)" stroke="' + C.plata3 + '"/>';
    filas.forEach(function (f, i) {
      var yy = y + 18 + i * 22;
      if (i > 0) { s += '<path d="M' + x + ' ' + (yy - 15) + 'h' + w + '" stroke="' + C.plata3 + '" stroke-width=".6"/>'; }
      s += '<text x="' + (x + 8) + '" y="' + yy + '">' + esc(f[0]) + '</text><text x="' + (x + w - 8) + '" y="' + yy + '" text-anchor="end" fill="' + C.hueso + '">' + esc(f[1]) + '</text>';
    });
    return s + '</g>';
  }
  function marcoLamina(w, h) {
    return '<rect x="10" y="10" width="' + (w - 20) + '" height="' + (h - 20) + '" fill="none" stroke="' + C.plata3 + '" stroke-width="1"/>' +
      '<rect x="18" y="18" width="' + (w - 36) + '" height="' + (h - 36) + '" fill="none" stroke="' + C.plata3 + '" stroke-width=".5"/>' +
      '<path d="M10 40h8M10 ' + (h - 40) + 'h8M' + (w - 18) + ' 40h8M' + (w - 18) + ' ' + (h - 40) + 'h8M40 10v8M' + (w - 40) + ' 10v8M40 ' + (h - 18) + 'v8M' + (w - 40) + ' ' + (h - 18) + 'v8" stroke="' + C.plata2 + '"/>';
  }
  function norte(x, y, r) {
    return '<g transform="translate(' + x + ' ' + y + ')" stroke="' + C.plata2 + '" fill="none"><circle r="' + r + '"/><path d="M0 ' + (-r + 2) + 'L' + (r * .3) + ' ' + (r * .4) + 'L0 ' + (r * .15) + 'L' + (-r * .3) + ' ' + (r * .4) + 'Z" fill="' + C.rubi + '" stroke="none"/><text y="' + (-r - 6) + '" text-anchor="middle" font-family="' + MONO + '" font-size="11" fill="' + C.plata2 + '" stroke="none">N</text></g>';
  }
  function escalaGrafica(x, y) {
    var s = '<g transform="translate(' + x + ' ' + y + ')" font-family="' + MONO + '" font-size="9" fill="' + C.plata2 + '">';
    for (var i = 0; i < 4; i++) { s += '<rect x="' + (i * 24) + '" y="0" width="24" height="5" fill="' + (i % 2 ? 'none' : C.plata3) + '" stroke="' + C.plata3 + '"/>'; }
    return s + '<text x="0" y="17">0</text><text x="96" y="17" text-anchor="end">2.4 m</text><text x="48" y="-5" text-anchor="middle">ESC 1:24</text></g>';
  }
  function puerta(x, y, r, giro) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (giro || 0) + ')" stroke="' + C.plata2 + '" fill="none" stroke-width="1"><path d="M0 0h' + r + '"/><path d="M' + r + ' 0A' + r + ' ' + r + ' 0 0 1 0 ' + r + '" stroke-dasharray="3 3"/><path d="M0 0v' + r + '"/></g>';
  }

  /* ---------- PLANTA GENERAL interactiva (hub) ---------- */
  var CUARTOS = [
    { id: 'carta',     x: 40,  y: 40,  w: 260, h: 220, cod: 'A-01' },
    { id: 'rockola',   x: 300, y: 40,  w: 260, h: 220, cod: 'A-02' },
    { id: 'acertijos', x: 560, y: 40,  w: 400, h: 220, cod: 'A-03' },
    { id: 'boveda',    x: 40,  y: 260, w: 200, h: 200, cod: 'A-04' },
    { id: 'juegos',    x: 240, y: 260, w: 320, h: 200, cod: 'A-05' },
    { id: 'sobres',    x: 560, y: 260, w: 200, h: 200, cod: 'A-06' },
    { id: 'estudio',   x: 760, y: 260, w: 200, h: 200, cod: 'A-08' },
    { id: 'navidad',   x: 40,  y: 460, w: 360, h: 180, cod: 'A-07' },
    { id: 'german',    x: 400, y: 460, w: 160, h: 180, cod: 'G-24' },
    { id: 'camara',    x: 560, y: 460, w: 200, h: 180, cod: 'Ø' }
  ];

  function planta(salas, opc) {
    opc = opc || {};
    var info = {};
    (salas || []).forEach(function (s) { info[s.id] = s; });
    var W = 1000, H = 700;
    var s = '<svg class="planta-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Planta general del plano">' +
      '<defs>' +
      '<pattern id="ach" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v10" stroke="' + C.plata3 + '" stroke-width="1"/></pattern>' +
      '<pattern id="achRojo" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0v8" stroke="' + C.granate + '" stroke-width="1"/></pattern>' +
      '<radialGradient id="luzCuarto" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="' + C.rubi + '" stop-opacity=".28"/><stop offset="1" stop-color="' + C.rubi + '" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      reticula(W, H, 20, 'rgba(201,198,191,.04)') + reticula(W, H, 100, 'rgba(201,198,191,.07)');

    CUARTOS.forEach(function (q) {
      var meta = info[q.id] || { nombre: q.id, detalle: '' };
      var oculto = meta.oculto && !(opc.revelados || {})[q.id];
      var soloOff = meta.soloOffline && !opc.offline;
      var cls = 'cuarto' + (oculto ? ' oculto' : '') + (soloOff ? ' sellado' : '') + ((opc.visitadas || {})[q.id] ? ' visitado' : '');
      var cx = q.x + q.w / 2, cy = q.y + q.h / 2;
      s += '<g class="' + cls + '" data-sala="' + q.id + '" tabindex="' + (oculto ? -1 : 0) + '" role="link" aria-label="' + esc(oculto ? 'Muro sin puerta' : meta.nombre) + '">' +
        '<rect class="cuarto-fondo" x="' + (q.x + 3) + '" y="' + (q.y + 3) + '" width="' + (q.w - 6) + '" height="' + (q.h - 6) + '" fill="' + (oculto ? 'url(#ach)' : soloOff ? 'url(#achRojo)' : 'rgba(255,255,255,.01)') + '"/>' +
        '<rect class="cuarto-luz" x="' + (q.x + 3) + '" y="' + (q.y + 3) + '" width="' + (q.w - 6) + '" height="' + (q.h - 6) + '" fill="url(#luzCuarto)"/>';
      if (oculto) {
        s += '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-family="' + MONO + '" font-size="12" letter-spacing="3" fill="' + C.plata3 + '">MURO · ???</text>';
      } else {
        s += '<g transform="translate(' + (cx - 16) + ' ' + (cy - 44) + ') scale(1.33)" fill="none" stroke="' + (soloOff ? C.rubi : C.plata) + '" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" class="cuarto-ico">' + (ICONOS[meta.icono] || ICONOS.estrella) + '</g>' +
          '<text class="cuarto-nombre" x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" font-family="' + SERIF + '" font-size="' + (q.w < 200 ? 15 : 18) + '" letter-spacing="2.5" fill="' + C.hueso + '">' + esc(String(meta.nombre).toUpperCase()) + '</text>' +
          '<text x="' + cx + '" y="' + (cy + 34) + '" text-anchor="middle" font-family="' + MONO + '" font-size="10.5" letter-spacing="1" fill="' + C.plata2 + '">' + esc(soloOff ? 'Solo sin señal' : meta.detalle) + '</text>';
      }
      s += '<text x="' + (q.x + 12) + '" y="' + (q.y + 22) + '" font-family="' + MONO + '" font-size="10" fill="' + C.plata3 + '">' + q.cod + '</text>' +
        '<text x="' + (q.x + q.w - 12) + '" y="' + (q.y + q.h - 12) + '" text-anchor="end" font-family="' + MONO + '" font-size="9" fill="' + C.plata3 + '">' + (q.w * 1.2 / 100).toFixed(2) + '×' + (q.h * 1.2 / 100).toFixed(2) + '</text>';
      if ((opc.visitadas || {})[q.id]) {
        s += '<circle cx="' + (q.x + q.w - 18) + '" cy="' + (q.y + 18) + '" r="4" fill="' + C.rubi + '"/>';
      }
      s += '</g>';
    });

    /* Acceso / escalera */
    s += '<g class="acceso"><rect x="763" y="463" width="194" height="174" fill="none"/>';
    for (var e = 0; e < 9; e++) { s += '<path d="M' + (780 + e * 18) + ' 480v140" stroke="' + C.plata3 + '"/>'; }
    s += '<path d="M780 550h160M920 540l20 10-20 10" stroke="' + C.plata2 + '" fill="none"/>' +
      '<text x="860" y="600" text-anchor="middle" font-family="' + MONO + '" font-size="10" letter-spacing="2" fill="' + C.plata2 + '">ACCESO · N+0.24</text></g>';

    /* Muros: exteriores gruesos, interiores finos, con vanos de puerta */
    s += '<g stroke="' + C.plata + '" fill="none" stroke-linecap="square">' +
      '<path d="M40 40H960V640H40Z" stroke-width="7"/>' +
      '<path d="M300 40V120M300 170V260M560 40V110M560 160V260M40 260H120M170 260H380M430 260H660M710 260H860M910 260H960M240 260V330M240 380V460M560 260V330M560 380V460M760 260V320M760 370V460M40 460H140M190 460H470M520 460H640M690 460H960M400 460V530M400 580V640M560 460V520M560 570V640M760 460V640" stroke-width="3"/>' +
      '</g>';
    /* Puertas */
    s += puerta(300, 120, 50, 90) + puerta(560, 110, 50, 90) + puerta(120, 260, 50, 0) + puerta(380, 260, 50, 0) +
      puerta(660, 260, 50, 0) + puerta(860, 260, 50, 0) + puerta(240, 330, 50, 90) + puerta(560, 330, 50, 90) +
      puerta(760, 320, 50, 90) + puerta(140, 460, 50, 0) + puerta(470, 460, 50, 0) + puerta(640, 460, 50, 0) +
      puerta(400, 530, 50, 90) + puerta(560, 520, 50, 90);
    /* Cotas */
    s += cotaH(40, 300, 22, '3120') + cotaH(300, 560, 22, '3120') + cotaH(560, 960, 22, '4800') +
      cotaV(40, 260, 22, '2640') + cotaV(260, 460, 22, '2400') + cotaV(460, 640, 22, '2160') +
      norte(968, 672, 14) + escalaGrafica(60, 668) +
      '<text x="500" y="684" text-anchor="middle" font-family="' + MONO + '" font-size="10" letter-spacing="3" fill="' + C.plata3 + '">PLANTA GENERAL · EL PLANO SECRETO DEL 24</text>';
    return s + '</svg>';
  }

  /* ---------- Lámina: FACHADA GÓTICA ---------- */
  function fachada() {
    var W = 800, H = 1000;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '"><rect width="' + W + '" height="' + H + '" fill="' + C.negro + '"/>' +
      reticula(W, H, 25) + reticula(W, H, 125, 'rgba(201,198,191,.1)') + marcoLamina(W, H) +
      '<g stroke="' + C.plata + '" fill="none" stroke-width="1.6">' +
      /* torres */
      '<path d="M150 860V330L200 180L250 330V860"/><path d="M550 860V330L600 180L650 330V860"/>' +
      '<path d="M200 180V120M600 180V120M190 140h20M590 140h20"/>' +
      '<path d="M170 420h60M170 560h60M570 420h60M570 560h60"/>' +
      '<path d="M180 400V330a20 20 0 0 1 40 0V400M580 400V330a20 20 0 0 1 40 0V400"/>' +
      '<path d="M180 540V470a20 20 0 0 1 40 0V540M580 540V470a20 20 0 0 1 40 0V540"/>' +
      /* nave */
      '<path d="M250 860V420L400 250L550 420V860"/>' +
      /* rosetón */
      '<circle cx="400" cy="470" r="80"/><circle cx="400" cy="470" r="64"/><circle cx="400" cy="470" r="14"/>' +
      '</g>';
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      s += '<path d="M' + n(400 + Math.cos(a) * 14) + ' ' + n(470 + Math.sin(a) * 14) + 'L' + n(400 + Math.cos(a) * 64) + ' ' + n(470 + Math.sin(a) * 64) + '" stroke="' + C.plata2 + '"/>' +
        '<circle cx="' + n(400 + Math.cos(a + .26) * 46) + '" cy="' + n(470 + Math.sin(a + .26) * 46) + '" r="9" fill="none" stroke="' + C.plata3 + '"/>';
    }
    s += '<circle cx="400" cy="470" r="14" fill="' + C.granate + '" opacity=".8"/>' +
      /* portal ojival */
      '<g stroke="' + C.plata + '" fill="none" stroke-width="1.6"><path d="M320 860V680Q320 590 400 570Q480 590 480 680V860"/><path d="M340 860V690Q340 612 400 596Q460 612 460 690V860"/><path d="M360 860V700Q360 636 400 624Q440 636 440 700V860"/><path d="M400 624V860"/></g>' +
      '<path d="M360 860V700Q360 636 400 624Q440 636 440 700V860Z" fill="' + C.vino + '" opacity=".55"/>' +
      '<text x="400" y="760" text-anchor="middle" font-family="' + GOT + '" font-size="64" fill="' + C.rubi + '">24</text>' +
      '<path d="M100 860H700" stroke="' + C.plata + '" stroke-width="3"/>';
    for (var k = 0; k < 30; k++) { s += '<path d="M' + (100 + k * 20) + ' 860l-12 14" stroke="' + C.plata3 + '"/>'; }
    s += cotaH(150, 650, 920, '12 000') + cotaV(180, 860, 90, '16 320') + cotaV(250, 860, 710, '14 400') +
      cartelaSvg(470, 900, 300, [['LÁMINA', 'A-01'], ['FACHADA', 'PRINCIPAL'], ['ESCALA', '1:24']]) +
      '<text x="40" y="70" font-family="' + MONO + '" font-size="12" letter-spacing="4" fill="' + C.plata2 + '">ELEVACIÓN NORTE · PORTAL DEL 24</text></svg>';
    return s;
  }

  /* ---------- Lámina: PLANTA estática (archivo) ---------- */
  function plantaArchivo() {
    var salas = [
      { id: 'carta', nombre: 'Vestíbulo', detalle: 'La carta principal', icono: 'carta' },
      { id: 'rockola', nombre: 'Rockola', detalle: '8 canciones', icono: 'nota' },
      { id: 'acertijos', nombre: 'Sala de Acertijos', detalle: 'El motor del regalo', icono: 'llave' },
      { id: 'boveda', nombre: 'Bóveda', detalle: 'Archivos', icono: 'boveda' },
      { id: 'juegos', nombre: 'Taller de Juegos', detalle: 'Planos y sellos', icono: 'dado' },
      { id: 'sobres', nombre: 'Archivo', detalle: 'Cupones', icono: 'sobre' },
      { id: 'estudio', nombre: 'Estudio', detalle: 'Respuestas', icono: 'pluma' },
      { id: 'navidad', nombre: 'Navidad', detalle: 'Medianoche', icono: 'estrella' },
      { id: 'german', nombre: 'Risas', detalle: 'Expediente G', icono: 'risa' },
      { id: 'camara', nombre: 'Cámara Oscura', detalle: 'Sin señal', icono: 'luna' }
    ];
    var svg = planta(salas, { offline: true, revelados: { german: true } });
    return svg.replace('<svg class="planta-svg"', '<svg xmlns="http://www.w3.org/2000/svg"').replace('role="img" aria-label="Planta general del plano">', '><rect width="1000" height="700" fill="' + C.negro + '"/>');
  }

  /* ---------- Lámina: ELEVACIÓN LUNAR ---------- */
  function elevacionLuna() {
    var W = 800, H = 1000;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '"><rect width="' + W + '" height="' + H + '" fill="' + C.negro + '"/>' +
      reticula(W, H, 25) + marcoLamina(W, H);
    var rnd = semilla('estrellas');
    for (var i = 0; i < 70; i++) { s += '<circle cx="' + n(40 + rnd() * 720) + '" cy="' + n(40 + rnd() * 420) + '" r="' + n(.4 + rnd() * 1.3) + '" fill="' + C.hueso + '" opacity="' + n(.3 + rnd() * .6) + '"/>'; }
    s += '<path d="M560 110a110 110 0 1 0 80 190A90 90 0 0 1 560 110z" fill="' + C.hueso + '" opacity=".9"/>' +
      '<circle cx="520" cy="230" r="150" fill="none" stroke="' + C.plata3 + '" stroke-dasharray="4 6"/>' +
      '<g stroke="' + C.plata + '" fill="none" stroke-width="1.6">' +
      '<path d="M330 880V420L400 260L470 420V880"/><path d="M400 260V200"/><path d="M386 214h28"/>' +
      '<path d="M370 520V460a30 30 0 0 1 60 0V520Z"/><path d="M370 660V600a30 30 0 0 1 60 0V660Z"/><path d="M370 800V740a30 30 0 0 1 60 0V800Z"/>' +
      '<path d="M300 880V700h30M500 880V700h-30"/>' +
      '<path d="M240 880h320" stroke-width="3"/></g>' +
      '<path d="M370 520V460a30 30 0 0 1 60 0V520Z" fill="' + C.granate + '" opacity=".5"/>' +
      '<g transform="translate(400 380)"><path d="M-14 0a14 14 0 1 0 10 -13A11 11 0 0 1 -14 0z" fill="' + C.oro + '"/><path d="M8 -6l2 5 5 .3-4 3 1.4 5-4.4-2.8-4.4 2.8 1.4-5-4-3 5-.3z" fill="' + C.oro + '" transform="translate(4 2) scale(.7)"/></g>' +
      cotaV(200, 880, 260, '16 320') + cotaH(330, 470, 920, '3 360') +
      cartelaSvg(470, 900, 300, [['LÁMINA', 'A-03'], ['TORRE', 'MEDIA LUNA'], ['ESCALA', '1:24']]) +
      '<text x="40" y="70" font-family="' + MONO + '" font-size="12" letter-spacing="4" fill="' + C.plata2 + '">ELEVACIÓN · TORRE LUNAR</text></svg>';
    return s;
  }

  /* ---------- Lámina con roedor escondido (acertijo 2) ---------- */
  function laminaChiguiro() {
    var W = 900, H = 640;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '"><rect width="' + W + '" height="' + H + '" fill="#0b0b0f"/>' +
      reticula(W, H, 15, 'rgba(201,198,191,.05)') + reticula(W, H, 75, 'rgba(201,198,191,.1)') + marcoLamina(W, H) +
      '<g stroke="' + C.plata + '" fill="none" stroke-width="2.4"><path d="M80 80H820V560H80Z"/><path d="M80 300H400M460 300H820M400 80V250M400 330V560M620 300V560M620 80V200"/></g>';
    var rnd = semilla('cotas-chiguiro');
    var palabras = ['N+0.24', 'COTA 2.40', 'h=2.70', 'VANO 0.90', 'P-01', 'P-02', 'MURO e=0.15', 'EJE B', 'EJE 3', 'NPT ±0.00', 'V-03', 'DESAGÜE', 'PEND 2%', 'LUZ 4.80', 'ALT 1.10'];
    for (var i = 0; i < 46; i++) {
      var x = 95 + rnd() * 700, y = 95 + rnd() * 450;
      if (x > 640 && y > 320) { continue; }
      s += '<text x="' + n(x) + '" y="' + n(y) + '" font-family="' + MONO + '" font-size="' + n(6.5 + rnd() * 2) + '" fill="' + C.plata3 + '">' + palabras[i % palabras.length] + '</text>';
    }
    /* cuarto inferior derecho con cotas diminutas y la palabra escondida */
    s += '<text x="650" y="345" font-family="' + MONO + '" font-size="7" fill="' + C.plata3 + '">COTA 3.15 · e=0.12</text>' +
      '<text x="700" y="410" font-family="' + MONO + '" font-size="6.5" fill="' + C.plata3 + '">N+0.06</text>' +
      '<text x="652" y="470" font-family="' + MONO + '" font-size="7" fill="' + C.plata3 + '">VANO 1.20 · ALF.</text>' +
      '<text x="733" y="512" font-family="' + MONO + '" font-size="7.5" letter-spacing=".6" fill="' + C.plata2 + '">C H I G Ü I R O</text>' +
      '<text x="680" y="540" font-family="' + MONO + '" font-size="6.5" fill="' + C.plata3 + '">PEND 1% → RÍO</text>' +
      cotaH(80, 400, 60, '7 680') + cotaH(400, 820, 60, '10 080') + cotaV(80, 300, 60, '5 280') + cotaV(300, 560, 60, '6 240') +
      '<text x="240" y="200" text-anchor="middle" font-family="' + SERIF + '" font-size="16" letter-spacing="3" fill="' + C.plata2 + '">SALA</text>' +
      '<text x="610" y="160" text-anchor="middle" font-family="' + SERIF + '" font-size="16" letter-spacing="3" fill="' + C.plata2 + '">TALLER</text>' +
      '<text x="240" y="440" text-anchor="middle" font-family="' + SERIF + '" font-size="16" letter-spacing="3" fill="' + C.plata2 + '">ESTUDIO</text>' +
      '<text x="510" y="440" text-anchor="middle" font-family="' + SERIF + '" font-size="16" letter-spacing="3" fill="' + C.plata2 + '">PATIO</text>' +
      '<text x="720" y="440" text-anchor="middle" font-family="' + SERIF + '" font-size="11" letter-spacing="2" fill="' + C.plata3 + '">DEPÓSITO</text>' +
      cartelaSvg(40, 584, 320, [['LÁMINA', 'A-07 · BUSCA CON LUPA']]) + '</svg>';
    return s;
  }

  /* ---------- Lámina para el juego de rotación ---------- */
  function laminaRotacion() {
    var W = 600;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + W + '"><rect width="600" height="600" fill="#0c0c10"/>' +
      reticula(W, W, 20, 'rgba(201,198,191,.06)') +
      '<rect x="12" y="12" width="576" height="576" fill="none" stroke="' + C.plata3 + '"/>' +
      '<g stroke="' + C.plata + '" fill="none" stroke-width="3">' +
      '<path d="M120 540V260L300 80L480 260V540Z"/>' +
      '<path d="M200 540V430Q200 370 250 360H350Q400 370 400 430V540"/>' +
      '</g>' +
      '<circle cx="300" cy="250" r="70" fill="none" stroke="' + C.plata + '" stroke-width="2"/>' +
      '<circle cx="300" cy="250" r="20" fill="' + C.rubi + '"/>';
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      s += '<path d="M' + n(300 + Math.cos(a) * 20) + ' ' + n(250 + Math.sin(a) * 20) + 'L' + n(300 + Math.cos(a) * 70) + ' ' + n(250 + Math.sin(a) * 70) + '" stroke="' + C.plata2 + '" stroke-width="1.5"/>';
    }
    s += '<text x="300" y="520" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="120" fill="' + C.granate + '">24</text>' +
      '<path d="M40 40h80M40 40v80" stroke="' + C.rubi + '" stroke-width="5"/>' +
      '<path d="M560 560h-80M560 560v-80" stroke="' + C.oro + '" stroke-width="5"/>' +
      '<circle cx="520" cy="80" r="26" fill="none" stroke="' + C.oro + '" stroke-width="3"/><path d="M520 54v-14" stroke="' + C.oro + '" stroke-width="3"/>' +
      '<path d="M60 560l40-40" stroke="' + C.plata + '" stroke-width="2"/>' +
      '<text x="70" y="300" font-family="monospace" font-size="16" fill="' + C.plata2 + '" transform="rotate(-90 70 300)">ELEV. 24.00</text>' +
      '<text x="460" y="100" font-family="monospace" font-size="14" fill="' + C.plata2 + '">N</text></svg>';
    return s;
  }

  /* ---------- Respaldos 'PON TU … AQUÍ' ---------- */
  function respaldoMarco(o, ancho, alto, etiqueta) {
    var W = ancho || 800, H = alto || 600;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '"><rect width="' + W + '" height="' + H + '" fill="#0d0d11"/>' +
      reticula(W, H, 20, 'rgba(201,198,191,.05)') + marcoLamina(W, H) +
      '<path d="M' + (W / 2) + ' 60V' + (H - 60) + 'M60 ' + (H / 2) + 'H' + (W - 60) + '" stroke="' + C.plata3 + '" stroke-dasharray="6 8"/>' +
      '<circle cx="' + (W / 2) + '" cy="' + (H / 2) + '" r="70" fill="none" stroke="' + C.granate + '" stroke-width="2"/>' +
      '<circle cx="' + (W / 2) + '" cy="' + (H / 2) + '" r="6" fill="' + C.rubi + '"/>' +
      '<text x="' + (W / 2) + '" y="' + (H / 2 - 100) + '" text-anchor="middle" font-family="Georgia, serif" font-size="30" letter-spacing="4" fill="' + C.hueso + '">' + esc(o.marcador || etiqueta || 'PON TU IMAGEN AQUÍ') + '</text>' +
      '<text x="' + (W / 2) + '" y="' + (H / 2 + 115) + '" text-anchor="middle" font-family="monospace" font-size="15" fill="' + C.plata2 + '">' + esc(o.ruta || '') + '</text>' +
      '<text x="40" y="' + (H - 30) + '" font-family="monospace" font-size="12" fill="' + C.plata3 + '">RESPALDO GENERADO · EL PLANO SECRETO DEL 24</text></svg>';
    return s;
  }

  function respaldoChat(o) {
    var W = 600, H = 900;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '"><rect width="' + W + '" height="' + H + '" fill="#0d0d11"/>' + reticula(W, H, 20, 'rgba(201,198,191,.05)') +
      '<rect x="120" y="60" width="360" height="720" rx="44" fill="#121217" stroke="' + C.plata3 + '" stroke-width="2"/>' +
      '<rect x="230" y="78" width="140" height="18" rx="9" fill="#07070a"/>' +
      '<rect x="150" y="140" width="210" height="54" rx="18" fill="#1f1f26"/>' +
      '<rect x="240" y="214" width="210" height="70" rx="18" fill="' + C.granate + '"/>' +
      '<rect x="150" y="304" width="170" height="46" rx="18" fill="#1f1f26"/>' +
      '<rect x="270" y="370" width="180" height="46" rx="18" fill="' + C.granate + '"/>' +
      '<path d="M380 393c-4-5-12 0-7 6l7 6 7-6c5-6-3-11-7-6z" fill="' + C.hueso + '"/>' +
      '<rect x="150" y="436" width="230" height="70" rx="18" fill="#1f1f26"/>' +
      '<text x="300" y="600" text-anchor="middle" font-family="Georgia, serif" font-size="24" letter-spacing="3" fill="' + C.hueso + '">' + esc(o.marcador || 'PON TU CAPTURA AQUÍ') + '</text>' +
      '<text x="300" y="634" text-anchor="middle" font-family="monospace" font-size="13" fill="' + C.plata2 + '">' + esc(o.ruta || '') + '</text>' +
      '<text x="300" y="840" text-anchor="middle" font-family="monospace" font-size="12" fill="' + C.plata3 + '">SIN TERCEROS · SOLO MOMENTOS BONITOS</text></svg>';
    return s;
  }

  function respaldoClip(o) {
    var W = 960, H = 540;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '"><rect width="' + W + '" height="' + H + '" fill="#0b0b0e"/>' + reticula(W, H, 24, 'rgba(201,198,191,.05)');
    for (var i = 0; i < 16; i++) {
      s += '<rect x="' + (20 + i * 60) + '" y="18" width="34" height="22" rx="3" fill="#1a1a20"/><rect x="' + (20 + i * 60) + '" y="' + (H - 40) + '" width="34" height="22" rx="3" fill="#1a1a20"/>';
    }
    s += '<circle cx="480" cy="250" r="64" fill="' + C.granate + '" opacity=".9"/><path d="M458 214l62 36-62 36z" fill="' + C.hueso + '"/>' +
      '<text x="480" y="370" text-anchor="middle" font-family="Georgia, serif" font-size="30" letter-spacing="4" fill="' + C.hueso + '">' + esc(o.marcador || 'PON TU CLIP AQUÍ') + '</text>' +
      '<text x="480" y="402" text-anchor="middle" font-family="monospace" font-size="14" fill="' + C.plata2 + '">' + esc(o.ruta || '') + '</text></svg>';
    return s;
  }

  function portadaTrack(o) {
    var col = o.color || C.granate, num = o.numero || 1;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><radialGradient id="v" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#1a1a20"/><stop offset="1" stop-color="#050507"/></radialGradient>' +
      '<radialGradient id="l" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#c33b52"/><stop offset=".6" stop-color="' + col + '"/><stop offset="1" stop-color="#1c050a"/></radialGradient></defs>' +
      '<rect width="600" height="600" fill="#09090c"/>' + reticula(600, 600, 20, 'rgba(201,198,191,.05)') +
      '<circle cx="300" cy="300" r="250" fill="url(#v)"/>';
    for (var r = 110; r < 250; r += 7) { s += '<circle cx="300" cy="300" r="' + r + '" fill="none" stroke="rgba(255,255,255,' + (r % 21 === 0 ? .07 : .03) + ')"/>'; }
    s += '<path d="M120 170A220 220 0 0 1 300 80" stroke="rgba(255,255,255,.12)" stroke-width="18" fill="none" stroke-linecap="round"/>' +
      '<circle cx="300" cy="300" r="95" fill="url(#l)"/><circle cx="300" cy="300" r="7" fill="#050507"/>' +
      '<text x="300" y="285" text-anchor="middle" font-family="Georgia, serif" font-size="58" fill="#f3dfe2">' + (num < 10 ? '0' + num : num) + '</text>' +
      '<text x="300" y="330" text-anchor="middle" font-family="monospace" font-size="12" letter-spacing="3" fill="#f3dfe2" opacity=".7">LADO 24</text>' +
      '<path d="M300 20v40M300 540v40M20 300h40M540 300h40" stroke="' + C.plata3 + '"/>' +
      '<text x="30" y="40" font-family="monospace" font-size="13" fill="' + C.plata2 + '">TRACK ' + (num < 10 ? '0' + num : num) + '</text>' +
      '<text x="570" y="580" text-anchor="end" font-family="monospace" font-size="11" fill="' + C.plata3 + '">PON TU PORTADA AQUÍ (OPCIONAL)</text></svg>';
    return s;
  }

  function respaldo(tipo, o) {
    o = o || {};
    switch (tipo) {
      case 'fachada': return fachada();
      case 'planta': return plantaArchivo();
      case 'luna': return elevacionLuna();
      case 'lamina-chiguiro': return laminaChiguiro();
      case 'chat': return respaldoChat(o);
      case 'clip': return respaldoClip(o);
      case 'portada': return portadaTrack(o);
      default: return respaldoMarco(o);
    }
  }

  /* ---------- Escena de Navidad (inline, usa fuentes de la página) ---------- */
  function navidad(encendidas) {
    encendidas = encendidas || {};
    function ventana(id, x, y, w, h, interior) {
      var on = encendidas[id] !== false;
      return '<g class="ventana" data-escena="' + id + '" tabindex="0" role="button" aria-label="' + id + '">' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (on ? 'url(#calida)' : '#121217') + '" stroke="' + C.plata + '" stroke-width="2"/>' +
        interior +
        '<path d="M' + (x + w / 2) + ' ' + y + 'v' + h + 'M' + x + ' ' + (y + h / 2) + 'h' + w + '" stroke="' + C.plata + '" stroke-width="1.4" opacity=".7"/>' +
        '</g>';
    }
    var s = '<svg class="navidad-svg" viewBox="0 0 900 560" role="img" aria-label="Elevación de la casa en Navidad">' +
      '<defs><radialGradient id="calida" cx="50%" cy="60%" r="70%"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".9"/><stop offset=".6" stop-color="#b5652e" stop-opacity=".55"/><stop offset="1" stop-color="#3a1408" stop-opacity=".9"/></radialGradient>' +
      '<radialGradient id="halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".35"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient></defs>' +
      reticula(900, 560, 20, 'rgba(201,198,191,.04)');
    var rnd = semilla('nieve');
    for (var i = 0; i < 60; i++) { s += '<circle class="copo" cx="' + n(rnd() * 900) + '" cy="' + n(rnd() * 520) + '" r="' + n(.6 + rnd() * 1.8) + '" fill="' + C.hueso + '" opacity="' + n(.25 + rnd() * .5) + '" style="animation-delay:-' + n(rnd() * 10) + 's"/>'; }
    s += '<ellipse cx="450" cy="300" rx="380" ry="220" fill="url(#halo)"/>' +
      '<g stroke="' + C.plata + '" fill="#0f0f13" stroke-width="2.4">' +
      '<path d="M170 500V250L450 90L730 250V500Z"/>' +
      '<path d="M600 160V95h50v95" fill="#0f0f13"/>' +
      '</g>' +
      '<path d="M150 262L450 78L750 262" stroke="' + C.rubi + '" stroke-width="5" fill="none"/>';
    /* guirnalda */
    for (var g = 0; g < 18; g++) {
      var t = g / 17, gx = 170 + t * 560, gy = 252 + Math.sin(t * Math.PI * 4) * 6 - (t < .5 ? t : 1 - t) * 0;
      s += '<circle class="foco" cx="' + n(gx) + '" cy="' + n(gy + 10) + '" r="3.4" fill="' + ['#ffcf8a', C.rubi, C.hueso][g % 3] + '" style="animation-delay:' + (g * .15) + 's"/>';
    }
    s += ventana('familia', 220, 290, 150, 100,
      '<g fill="#2a1208" opacity=".85"><circle cx="255" cy="350" r="10"/><path d="M243 390v-22a12 12 0 0 1 24 0v22z"/><circle cx="295" cy="345" r="11"/><path d="M282 390v-25a13 13 0 0 1 26 0v25z"/><circle cx="335" cy="352" r="9"/><path d="M325 390v-20a10 10 0 0 1 20 0v20z"/></g>') +
      ventana('cartas', 530, 290, 150, 100,
      '<g><rect x="560" y="360" width="90" height="10" fill="#2a1208"/><rect x="572" y="336" width="18" height="24" fill="' + C.hueso + '" transform="rotate(-12 581 348)"/><rect x="592" y="334" width="18" height="24" fill="' + C.hueso + '"/><rect x="612" y="336" width="18" height="24" fill="' + C.hueso + '" transform="rotate(12 621 348)"/><path d="M601 342c-2-2-5 0-3 2l3 3 3-3c2-2-1-4-3-2z" fill="' + C.rubi + '"/></g>') +
      ventana('pelicula', 220, 410, 150, 80,
      '<g><rect x="250" y="425" width="90" height="52" rx="3" fill="#1a2b3a" stroke="#2a1208" stroke-width="3"/><path d="M285 440l18 11-18 11z" fill="' + C.hueso + '" opacity=".8"/></g>') +
      ventana('doce', 530, 410, 150, 80,
      '<g><circle cx="605" cy="450" r="28" fill="#f4e9d8" stroke="#2a1208" stroke-width="3"/><path d="M605 450V428M605 450V430" stroke="#2a1208" stroke-width="3" stroke-linecap="round"/><text x="605" y="436" text-anchor="middle" font-family="' + MONO + '" font-size="8" fill="#2a1208">XII</text></g>') +
      /* puerta y árbol */
      '<path d="M410 500V420Q410 395 450 390Q490 395 490 420V500Z" fill="' + C.vino + '" stroke="' + C.plata + '" stroke-width="2"/>' +
      '<circle cx="478" cy="452" r="3" fill="' + C.oro + '"/>' +
      '<g transform="translate(450 170)"><path d="M0 -40L28 10H12L36 50H-36L-12 10H-28Z" fill="#14301f" stroke="' + C.plata2 + '"/><path d="M0 -52l3.5 8 8.5.4-6.6 5.4 2.3 8.2L0 -34.6l-7.7 4.4 2.3-8.2-6.6-5.4 8.5-.4z" fill="' + C.oro + '" class="estrella-arbol"/><circle cx="-10" cy="20" r="3" fill="' + C.rubi + '"/><circle cx="12" cy="32" r="3" fill="' + C.oro + '"/><circle cx="4" cy="0" r="2.6" fill="' + C.hueso + '"/></g>' +
      '<path d="M60 500H840" stroke="' + C.plata + '" stroke-width="3"/>' +
      cotaH(170, 730, 530, '13 440 · CASA DE LA NAVIDAD SOÑADA') +
      '</svg>';
    return s;
  }

  /* ---------- Trazos animados de la entrada ---------- */
  function trazosEntrada() {
    var s = '<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="' + C.plata + '" stroke-width="1" opacity=".22" class="trazos">';
    s += '<path class="trazo" d="M500 60L500 940"/><path class="trazo" d="M60 500H940"/>';
    s += '<path class="trazo" d="M260 940V420L500 160L740 420V940"/>';
    s += '<path class="trazo" d="M330 940V600Q330 470 500 430Q670 470 670 600V940"/>';
    s += '<circle class="trazo" cx="500" cy="380" r="120"/><circle class="trazo" cx="500" cy="380" r="170"/>';
    s += '<path class="trazo" d="M120 940V300L170 200L220 300V940M780 940V300L830 200L880 300V940"/>';
    s += '<path class="trazo" d="M40 940H960"/>';
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      s += '<path class="trazo" d="M' + n(500 + Math.cos(a) * 30) + ' ' + n(380 + Math.sin(a) * 30) + 'L' + n(500 + Math.cos(a) * 120) + ' ' + n(380 + Math.sin(a) * 120) + '"/>';
    }
    s += '</g><g font-family="' + MONO + '" font-size="11" fill="' + C.plata2 + '" opacity=".4"><text x="60" y="50">LÁMINA 00 · PORTAL</text><text x="940" y="50" text-anchor="end">N+24.00</text><text x="60" y="980">ESC 1:24</text><text x="940" y="980" text-anchor="end">DIBUJÓ: TU PROGRAMADOR PROFESIONAL</text></g></svg>';
    return s;
  }

  /* ---------- Criaturas secretas ---------- */
  function chiguiro() {
    return '<svg viewBox="0 0 200 120" class="criatura-svg"><g fill="#7a5a3c" stroke="#2a1a0e" stroke-width="2">' +
      '<ellipse cx="95" cy="70" rx="70" ry="36"/><path d="M140 48c18-6 40 0 46 18 3 10-2 20-14 22l-26 2z"/>' +
      '<rect x="48" y="92" width="14" height="22" rx="5"/><rect x="118" y="92" width="14" height="22" rx="5"/><rect x="72" y="94" width="12" height="20" rx="5"/><rect x="140" y="88" width="12" height="22" rx="5"/>' +
      '<ellipse cx="156" cy="42" rx="7" ry="5"/></g><circle cx="168" cy="58" r="3" fill="#120a05"/><ellipse cx="184" cy="72" rx="3" ry="2" fill="#120a05"/>' +
      '<path d="M60 52c10-6 30-8 40-4" stroke="#5c4128" stroke-width="2" fill="none"/></svg>';
  }
  function nutria(espejo) {
    return '<g transform="' + (espejo ? 'translate(200 0) scale(-1 1)' : '') + '"><ellipse cx="70" cy="70" rx="52" ry="18" fill="#6b4a33" stroke="#24160c" stroke-width="2"/>' +
      '<circle cx="28" cy="60" r="18" fill="#6b4a33" stroke="#24160c" stroke-width="2"/><ellipse cx="24" cy="66" rx="10" ry="7" fill="#c9a888"/>' +
      '<circle cx="22" cy="56" r="2.2" fill="#120a05"/><circle cx="32" cy="55" r="2.2" fill="#120a05"/><ellipse cx="25" cy="63" rx="3" ry="2" fill="#120a05"/>' +
      '<path d="M100 62c8-10 6-20 6-20" stroke="#6b4a33" stroke-width="8" stroke-linecap="round" fill="none"/></g>';
  }
  function nutrias() {
    return '<svg viewBox="0 0 200 100" class="criatura-svg"><path d="M0 84q25-8 50 0t50 0 50 0 50 0" stroke="#3a5a6a" stroke-width="3" fill="none"/>' +
      '<g transform="translate(-10 0)">' + nutria(false) + '</g><g transform="translate(10 0)">' + nutria(true) + '</g>' +
      '<path d="M100 50c-4-5-12 0-7 6l7 6 7-6c5-6-3-11-7-6z" fill="' + C.rubi + '"/></svg>';
  }

  /* Emblemas de anime: motivos genéricos (no personajes) */
  function emblema(tipo) {
    if (tipo === 'ranma') {
      return '<svg viewBox="0 0 120 120" class="emblema"><circle cx="60" cy="60" r="54" fill="none" stroke="' + C.plata2 + '" stroke-width="1.5"/>' +
        '<path d="M60 6a54 54 0 0 1 0 108" fill="#1f4a63" opacity=".55"/><path d="M60 6a54 54 0 0 0 0 108" fill="' + C.granate + '" opacity=".55"/>' +
        '<path d="M36 84h48l4-26H32z" fill="none" stroke="' + C.hueso + '" stroke-width="2"/><path d="M46 58v-6a14 14 0 0 1 28 0v6M88 62l10-8M32 66l-9-5" fill="none" stroke="' + C.hueso + '" stroke-width="2"/>' +
        '<path d="M58 30c-4 5-4 9 0 12M66 28c-4 5-4 9 0 12" fill="none" stroke="' + C.hueso + '" stroke-width="1.6" opacity=".7"/>' +
        '<text x="60" y="78" text-anchor="middle" font-family="' + SERIF + '" font-size="20" fill="' + C.hueso + '">½</text></svg>';
    }
    return '<svg viewBox="0 0 120 120" class="emblema"><circle cx="60" cy="60" r="54" fill="none" stroke="' + C.oro + '" stroke-width="1.5"/><circle cx="60" cy="60" r="46" fill="none" stroke="' + C.oro + '" stroke-width=".8" stroke-dasharray="2 4"/>' +
      '<path d="M66 28a30 30 0 1 0 22 46A24 24 0 0 1 66 28z" fill="' + C.oro + '"/>' +
      '<path d="M78 40l2.6 6 6.4.3-5 4 1.8 6.2-5.8-3.6-5.8 3.6 1.8-6.2-5-4 6.4-.3z" fill="' + C.hueso + '"/>' +
      '<circle cx="34" cy="34" r="1.6" fill="' + C.hueso + '"/><circle cx="92" cy="86" r="1.2" fill="' + C.hueso + '"/><circle cx="28" cy="80" r="1" fill="' + C.hueso + '"/></svg>';
  }

  function codigo(id) { var q = CUARTOS.filter(function (x) { return x.id === id; })[0]; return q ? q.cod : ''; }

  P.arte = {
    C: C,
    codigo: codigo,
    icono: icono,
    ICONOS: ICONOS,
    sello: sello,
    selloMini: selloMini,
    planta: planta,
    fachada: fachada,
    plantaArchivo: plantaArchivo,
    elevacionLuna: elevacionLuna,
    laminaChiguiro: laminaChiguiro,
    laminaRotacion: laminaRotacion,
    respaldo: respaldo,
    portadaTrack: portadaTrack,
    navidad: navidad,
    trazosEntrada: trazosEntrada,
    chiguiro: chiguiro,
    nutrias: nutrias,
    emblema: emblema
  };
})(typeof window !== 'undefined' ? window : globalThis);
