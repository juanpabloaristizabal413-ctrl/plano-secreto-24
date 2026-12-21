/* =====================================================================
   lista-archivos.js  ·  FUENTE ÚNICA DE VERDAD PARA LA CACHÉ OFFLINE
   ---------------------------------------------------------------------
   Este archivo es un script "clásico" (no módulo) a propósito:
   - sw.js lo carga con importScripts('./js/lista-archivos.js')
   - index.html lo carga con <script src="./js/lista-archivos.js">
   Así la página y el Service Worker usan EXACTAMENTE la misma lista.

   👉 Si agregas un CSS o JS nuevo: ponlo aquí y sube PMP_VERSION
      (por ejemplo de 'v1.0.0' a 'v1.0.1') para que el celular de ella
      reciba la actualización.
   👉 Las FOTOS y la MÚSICA NO van aquí: se guardan aparte con el botón
      "Guardar todo para ver sin internet" (así, si una foto aún no
      existe, el Service Worker NUNCA se bloquea).
   ===================================================================== */
self.PMP_VERSION = 'v1.0.0';

self.PMP_ARCHIVOS_BASE = [
  './',
  './index.html',
  './manifest.json',

  './css/base.css',
  './css/temas.css',
  './css/animaciones.css',
  './css/componentes.css',
  './css/polaroid.css',
  './css/juegos.css',
  './css/responsive.css',

  './js/lista-archivos.js',
  './js/utilidades.js',
  './js/estado.js',
  './js/red.js',
  './js/galeria.js',
  './js/sorpresas.js',
  './js/juegos.js',
  './js/app.js',

  './data/recuerdos.json',

  './assets/iconos/icono.svg',
  './assets/iconos/icono-maskable.svg',
  './assets/iconos/icono-192.png',
  './assets/iconos/icono-512.png',
  './assets/iconos/apple-touch-icon.png'
];

/* Nombres de las cachés (se comparten entre página y SW) */
self.PMP_CACHE_BASE = 'pmp-base-' + self.PMP_VERSION;
self.PMP_CACHE_RUNTIME = 'pmp-runtime-' + self.PMP_VERSION;
/* Esta NO lleva versión: así las fotos guardadas sobreviven a las actualizaciones */
self.PMP_CACHE_RECUERDOS = 'pmp-recuerdos';
