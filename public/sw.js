/* Service worker minimal — permet l'installation de la PWA et un repli hors ligne
 * pour les fichiers de l'application (coque).
 *
 * IMPORTANT : ce service worker ne met en cache QUE les fichiers statiques de
 * l'application, sur la même origine. Quand de vraies données de santé seront
 * servies par une API, leurs réponses ne devront jamais être mises en cache ici
 * (voir docs/DECISIONS_TECHNIQUES.md). */
const CACHE = 'suivi-dt1-shell-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./'))),
  );
});
