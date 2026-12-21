/* ==========================================================================
   archivos.js · LISTA ÚNICA DE ARCHIVOS + VERSIÓN
   La usan la página (window) y el Service Worker (importScripts).
   [EDITA AQUÍ] Si cambias código o textos, sube PLANO_VERSION para que el
   celular de ella descargue la versión nueva.
   ========================================================================== */
(function (raiz) {
  'use strict';

  var PLANO_VERSION = 'v2.0.5';

  var NUCLEO = [
    './',
    './index.html',
    './soluciones.html',
    './manifest.json',
    './data/plano.json',
    './css/nucleo.css',
    './css/plano.css',
    './css/salas.css',
    './css/juegos.css',
    './js/archivos.js',
    './js/util.js',
    './js/estado.js',
    './js/arte.js',
    './js/entrada.js',
    './js/rockola.js',
    './js/acertijos.js',
    './js/boveda.js',
    './js/juegos.js',
    './js/sobres.js',
    './js/estudio.js',
    './js/offline.js',
    './js/recursos.js',
    './js/secretos.js',
    './js/luna-bitacora.js',
    './js/app.js',
    './assets/fuentes/cinzel.woff2',
    './assets/fuentes/cormorant.woff2',
    './assets/fuentes/cormorant-italic.woff2',
    './assets/fuentes/plexmono.woff2',
    './assets/fuentes/unifraktur.woff2',
    './assets/iconos/icono.svg',
    './assets/iconos/icono-maskable.svg',
    './assets/iconos/icono-192.png',
    './assets/iconos/icono-512.png',
    './assets/iconos/apple-touch-icon.png',
    './assets/imagenes/plano-fachada.svg',
    './assets/imagenes/plano-planta.svg',
    './assets/imagenes/elevacion-luna.svg'
  ];

  var MUSICA = [];
  for (var i = 1; i <= 8; i++) {
    MUSICA.push('./assets/musica/track' + (i < 10 ? '0' + i : i) + '.mp4');
  }

  raiz.PLANO_ARCHIVOS = {
    version: PLANO_VERSION,
    cacheNucleo: 'plano24-nucleo-' + PLANO_VERSION,
    cacheMedios: 'plano24-medios-v2',
    cacheClips: 'plano24-clips-v1',
    nucleo: NUCLEO,
    musica: MUSICA,
    limiteClipMB: 25,
    reservaLibreMB: 60
  };
})(typeof self !== 'undefined' ? self : window);