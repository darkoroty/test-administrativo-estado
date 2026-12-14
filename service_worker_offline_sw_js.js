// Nombre y versión de la caché.
// IMPORTANTE: Cambia 'v1' a 'v2', 'v3', etc. cada vez que añadas nuevas preguntas a preguntas.js
const CACHE_NAME = 'test-age-cache-v1';

// Archivos esenciales que se guardarán en el dispositivo para funcionar sin internet
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './preguntas.js',
  './manifest.json'
];

// 1. Instalación: descarga y guarda los archivos en la caché del navegador
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// 2. Activación: elimina cachés antiguas cuando subes una nueva versión (ej. v2)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. Estrategia Network-First (Red primero, Caché como respaldo)
// Si tienes internet, descarga siempre las preguntas más recientes; si estás en el metro/avión sin cobertura, usa la copia guardada.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // Si la respuesta de red es válida, actualizamos la caché silenciosamente
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // Sin conexión a internet: servimos desde la caché local
        return caches.match(event.request);
      })
  );
});