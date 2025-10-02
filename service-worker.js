const CACHE = 'cucas-pwa-v1';
const ASSETS = [
  './',
  './index.html',
  './main.css',
  './main.js',
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (ASSETS.includes(url.pathname.replace(self.location.origin, ''))) {
    e.respondWith(caches.match(e.request).then(res => res || fetch(e.request)));
    return;
  }
  e.respondWith(fetch(e.request).catch(() => caches.match('./index.html')));
});
