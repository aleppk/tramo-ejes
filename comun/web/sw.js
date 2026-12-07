/* Service worker de TRAMO Ejes (solo en la versión web/PWA): guarda la app para usarla sin conexión. */
const VERSION = 'tramo-ejes-1.0.1';
const ARCHIVOS = ['./', 'index.html', 'css/app.css', 'js/datos.js', 'js/radar.js', 'js/app.js', 'manifest.webmanifest',
  'fonts/fraunces-latin-wght-normal.woff2', 'fonts/public-sans-latin-wght-normal.woff2',
  'img/isotipo.svg', 'img/icono.svg', 'img/icono-192.png', 'img/icono-512.png', 'img/icono-maskable-512.png', 'favicon.ico'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
