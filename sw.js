/* Service worker École Aventure v2.1.0
   Stratégie "réseau d'abord, cache en secours" :
   - en ligne (wi-fi) : on sert la version fraîche → mises à jour automatiques ;
   - hors-ligne : on sert la copie en cache → l'app marche toujours. */
const CACHE = 'ecole-aventure-v2.1.0';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // sync Firebase etc. : réseau direct
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() =>
      caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match('./index.html'))
    )
  );
});
