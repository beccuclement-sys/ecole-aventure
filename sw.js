/* Service worker École Aventure v4.3.0
   Stratégie « cache d'abord, mise à jour en arrière-plan » :
   - l'app s'ouvre tout de suite depuis la copie gardée sur l'appareil, même sans réseau
     ou avec une connexion faible (le fichier pèse 10 Mo : on ne l'attend jamais) ;
   - avec du réseau, la nouvelle version est téléchargée en arrière-plan
     et s'affiche à l'ouverture suivante. */
const CACHE = 'ecole-aventure-v4.3.0';
const ASSETS = ['./index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(ASSETS.map(u => fetch(u, { cache: 'no-store' }).then(r => { if (r.ok) return c.put(u, r); }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // synchro Firebase etc. : réseau direct
  const isPage = e.request.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname);
  const key = isPage ? './index.html' : e.request;
  e.respondWith(caches.open(CACHE).then(c =>
    c.match(key, { ignoreSearch: true }).then(hit => {
      // on demande au serveur si le fichier a changé : s'il est identique, la réponse ne pèse que quelques octets
      const h = {}, et = hit && hit.headers.get('ETag'), lm = hit && hit.headers.get('Last-Modified');
      if (et) h['If-None-Match'] = et; else if (lm) h['If-Modified-Since'] = lm;
      const fresh = fetch(isPage ? './index.html' : e.request.url, { cache: 'no-store', headers: h })
        .then(r => {
          if (r.status === 304) return null;
          if (r.ok) return c.put(key, r.clone()).then(() => r);
          return r;
        })
        .catch(() => null);
      if (hit) { e.waitUntil(fresh); return hit; }
      return fresh.then(r => r || new Response('Hors connexion', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
    })));
});
