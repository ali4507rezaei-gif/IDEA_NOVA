
/* IDEA NOVA Service Worker — GitHub Pages Ready */

const CACHE_NAME = 'idea-nova-cache-v2';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json'
];

// Install
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Fetch
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {

      // For non-navigation requests, use cache first
      if (cached && event.request.mode !== 'navigate') {
        return cached;
      }

      // For pages, try network first
      return fetch(event.request)
        .then((response) => {
          if (
            response &&
            response.status === 200 &&
            response.type === 'basic'
          ) {
            const copy = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => cache.put(event.request, copy));
          }

          return response;
        })
        .catch(() => {
          return cached || caches.match('./index.html');
        });

    })
  );
});
