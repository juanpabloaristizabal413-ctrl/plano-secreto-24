/* ==========================================================================
   sw.js · SERVICE WORKER BLINDADO · El Plano Secreto del 24
   - Precachea el núcleo SIN romperse si falta algún archivo.
   - Imágenes, capturas, música y voz: caché primero.
   - Clips: bajo demanda, solo si pesan menos del límite y hay cuota libre.
   - Responde peticiones Range (audio/video) desde la caché: el reproductor
     funciona en modo avión, también en iPhone.
   - Navegación: red primero con tiempo límite, y si no hay red, index.html.
   ========================================================================== */
'use strict';

try {
  importScripts('./js/archivos.js');
} catch (e) {
  self.PLANO_ARCHIVOS = {
    version: 'respaldo',
    cacheNucleo: 'plano24-nucleo-respaldo',
    cacheMedios: 'plano24-medios-v1',
    cacheClips: 'plano24-clips-v1',
    nucleo: ['./', './index.html'],
    musica: [],
    limiteClipMB: 25,
    reservaLibreMB: 60
  };
}

var A = self.PLANO_ARCHIVOS;
var TIEMPO_RED_MS = 3500;

function urlAbsoluta(relativa) {
  return new URL(relativa, self.registration.scope).href;
}

function conTiempoLimite(promesa, ms) {
  return new Promise(function (resolver, rechazar) {
    var t = setTimeout(function () { rechazar(new Error('tiempo')); }, ms);
    promesa.then(function (r) { clearTimeout(t); resolver(r); },
                 function (e) { clearTimeout(t); rechazar(e); });
  });
}

function respuestaVacia(estado) {
  return new Response('', { status: estado || 504, statusText: 'Sin conexión' });
}

function esCacheable(resp) {
  return resp && resp.ok && resp.status === 200 && resp.type !== 'opaque';
}

function hayEspacio(bytesExtra) {
  if (!self.navigator || !navigator.storage || !navigator.storage.estimate) {
    return Promise.resolve(true);
  }
  return navigator.storage.estimate().then(function (est) {
    var libre = (est.quota || 0) - (est.usage || 0);
    return libre - (bytesExtra || 0) > A.reservaLibreMB * 1024 * 1024;
  }).catch(function () { return true; });
}

function buscarEnCache(peticion) {
  return caches.match(peticion, { ignoreSearch: true, ignoreVary: true, ignoreMethod: true });
}

self.addEventListener('install', function (evento) {
  evento.waitUntil(
    caches.open(A.cacheNucleo).then(function (cache) {
      return Promise.all(A.nucleo.map(function (ruta) {
        var url = urlAbsoluta(ruta);
        return fetch(new Request(url, { cache: 'reload' }))
          .then(function (resp) {
            if (esCacheable(resp)) { return cache.put(url, resp); }
          })
          .catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
      .catch(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (evento) {
  evento.waitUntil(
    caches.keys().then(function (llaves) {
      return Promise.all(llaves.map(function (llave) {
        var viejaNucleo = llave.indexOf('plano24-nucleo-') === 0 && llave !== A.cacheNucleo;
        var appAnterior = llave.indexOf('pmp-') === 0;
        if (viejaNucleo || appAnterior) { return caches.delete(llave); }
      }));
    }).then(function () { return self.clients.claim(); })
      .catch(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (evento) {
  var datos = evento.data || {};
  if (datos.tipo === 'saltar-espera') { self.skipWaiting(); }
  if (datos.tipo === 'version' && evento.source) {
    evento.source.postMessage({ tipo: 'version', version: A.version });
  }
});

function responderRango(peticion, respuestaCompleta) {
  var rango = peticion.headers.get('range');
  return respuestaCompleta.arrayBuffer().then(function (buf) {
    var total = buf.byteLength;
    var m = /bytes=(\d*)-(\d*)/.exec(rango || '');
    var inicio = 0, fin = total - 1;
    if (m) {
      if (m[1] !== '') { inicio = parseInt(m[1], 10); }
      if (m[2] !== '') { fin = parseInt(m[2], 10); }
      if (m[1] === '' && m[2] !== '') { inicio = Math.max(0, total - parseInt(m[2], 10)); fin = total - 1; }
    }
    if (inicio >= total || inicio > fin) {
      return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + total } });
    }
    fin = Math.min(fin, total - 1);
    var trozo = buf.slice(inicio, fin + 1);
    var tipo = respuestaCompleta.headers.get('content-type') || 'application/octet-stream';
    return new Response(trozo, {
      status: 206,
      statusText: 'Partial Content',
      headers: {
        'Content-Type': tipo,
        'Content-Length': String(trozo.byteLength),
        'Content-Range': 'bytes ' + inicio + '-' + fin + '/' + total,
        'Accept-Ranges': 'bytes'
      }
    });
  });
}

function guardarCompletoEnFondo(url, nombreCache, esClip) {
  return fetch(url, { cache: 'no-store' }).then(function (resp) {
    if (!esCacheable(resp)) { return; }
    var largo = parseInt(resp.headers.get('content-length') || '0', 10);
    if (esClip && largo > A.limiteClipMB * 1024 * 1024) { return; }
    return hayEspacio(largo).then(function (ok) {
      if (!ok) { return; }
      return caches.open(nombreCache).then(function (c) { return c.put(url, resp); });
    });
  }).catch(function () {});
}

self.addEventListener('fetch', function (evento) {
  var peticion = evento.request;
  var metodo = peticion.method;
  if (metodo !== 'GET' && metodo !== 'HEAD') { return; }

  var url = new URL(peticion.url);
  if (url.origin !== self.location.origin) { return; }

  var ruta = url.pathname;
  var esClip = ruta.indexOf('/assets/clips/') !== -1;
  var esMedio = /\/assets\/(imagenes|capturas|musica|voz|audios)\//.test(ruta);
  var esAudio = /\/assets\/(musica|voz|audios)\//.test(ruta);
  var esDatos = /\/data\/[^/]+\.json$/.test(ruta);

  if (metodo === 'HEAD') {
    evento.respondWith(
      buscarEnCache(peticion).then(function (r) {
        if (r) { return new Response(null, { status: 200, headers: r.headers }); }
        return fetch(peticion).catch(function () { return respuestaVacia(504); });
      })
    );
    return;
  }

  if (peticion.mode === 'navigate') {
    evento.respondWith(
      conTiempoLimite(fetch(peticion), TIEMPO_RED_MS).then(function (resp) {
        if (esCacheable(resp) && /\/(index\.html)?$/.test(ruta)) {
          var copia = resp.clone();
          caches.open(A.cacheNucleo).then(function (c) { c.put(urlAbsoluta('./index.html'), copia); });
        }
        return resp;
      }).catch(function () {
        return buscarEnCache(urlAbsoluta('./index.html')).then(function (r) {
          return r || buscarEnCache(urlAbsoluta('./')).then(function (r2) {
            return r2 || new Response(
              '<!DOCTYPE html><meta charset="utf-8"><title>Sin señal</title>' +
              '<body style="background:#07070a;color:#d8d4cc;font-family:Georgia,serif;display:grid;place-items:center;min-height:100vh;text-align:center;padding:2rem">' +
              '<div><h1>Cámara oscura sin señal</h1><p>El plano todavía no alcanzó a guardarse. Ábrelo una vez con internet y toca “Guardar el plano”.</p></div>',
              { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
          });
        });
      })
    );
    return;
  }

  if (peticion.headers.has('range') && (esMedio || esClip)) {
    evento.respondWith(
      buscarEnCache(peticion).then(function (enCache) {
        if (enCache) { return responderRango(peticion, enCache); }
        if (esAudio) { evento.waitUntil(guardarCompletoEnFondo(peticion.url.split('?')[0], A.cacheMedios, false)); }
        if (esClip) { evento.waitUntil(guardarCompletoEnFondo(peticion.url.split('?')[0], A.cacheClips, true)); }
        return fetch(peticion).catch(function () { return respuestaVacia(504); });
      })
    );
    return;
  }

  if (esClip) {
    evento.respondWith(
      buscarEnCache(peticion).then(function (enCache) {
        if (enCache) { return enCache; }
        return fetch(peticion).then(function (resp) {
          if (esCacheable(resp)) {
            var largo = parseInt(resp.headers.get('content-length') || '0', 10);
            if (largo && largo <= A.limiteClipMB * 1024 * 1024) {
              var copia = resp.clone();
              evento.waitUntil(hayEspacio(largo).then(function (ok) {
                if (ok) { return caches.open(A.cacheClips).then(function (c) { return c.put(peticion.url.split('?')[0], copia); }); }
              }).catch(function () {}));
            }
          }
          return resp;
        }).catch(function () { return respuestaVacia(504); });
      })
    );
    return;
  }

  if (esMedio) {
    evento.respondWith(
      buscarEnCache(peticion).then(function (enCache) {
        if (enCache) { return enCache; }
        return fetch(peticion).then(function (resp) {
          if (esCacheable(resp)) {
            var copia = resp.clone();
            evento.waitUntil(caches.open(A.cacheMedios).then(function (c) {
              return c.put(peticion.url.split('?')[0], copia);
            }).catch(function () {}));
          }
          return resp;
        }).catch(function () { return respuestaVacia(504); });
      })
    );
    return;
  }

  if (esDatos) {
    evento.respondWith(
      conTiempoLimite(fetch(peticion, { cache: 'no-store' }), TIEMPO_RED_MS).then(function (resp) {
        if (esCacheable(resp)) {
          var copia = resp.clone();
          caches.open(A.cacheNucleo).then(function (c) { c.put(peticion.url.split('?')[0], copia); });
        }
        return resp;
      }).catch(function () {
        return buscarEnCache(peticion).then(function (r) { return r || respuestaVacia(504); });
      })
    );
    return;
  }

  evento.respondWith(
    buscarEnCache(peticion).then(function (enCache) {
      var deRed = fetch(peticion).then(function (resp) {
        if (esCacheable(resp)) {
          var copia = resp.clone();
          caches.open(A.cacheNucleo).then(function (c) { c.put(peticion.url.split('?')[0], copia); });
        }
        return resp;
      }).catch(function () { return null; });
      if (enCache) {
        evento.waitUntil(deRed);
        return enCache;
      }
      return deRed.then(function (r) { return r || respuestaVacia(504); });
    })
  );
});