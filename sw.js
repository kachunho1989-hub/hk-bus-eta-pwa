const CACHE_NAME = 'hk-bus-eta-v3';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './api.js',
  './mtr.js',
  './app.js',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never cache live ETA / MTR / Traffic News API requests in the app shell cache
  if (
    url.hostname.includes('data.etabus.gov.hk') ||
    url.hostname.includes('rt.data.gov.hk') ||
    url.hostname.includes('resource.data.one.gov.hk')
  ) {
    event.respondWith(fetch(request));
    return;
  }

  // App shell: stale-while-revalidate for fast iOS PWA cold starts
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
