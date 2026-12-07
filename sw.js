// Funciona sin internet: guarda la app en caché.
const CACHE = 'mi-plan-v1';
const FILES = ['./', 'index.html', 'styles.css', 'data.js', 'app.js', 'icon.svg', 'manifest.webmanifest',
  'assets/fonts/montserrat-latin.woff2', 'assets/fonts/montserrat-latin-ext.woff2'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))));
// Primero la red (para recibir cambios), y si no hay internet, la copia guardada.
self.addEventListener('fetch', (e) => {
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request)));
});
