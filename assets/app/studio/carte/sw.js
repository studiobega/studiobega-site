// Carte BEGA (studiobega.be/app/studio/carte/, ouverte dans l'app studio › Outils › Carte)
// L'app : réseau d'abord (les mises à jour arrivent seules), sinon ce qui est gardé.
// Les tuiles de carte (WalOnMap, OpenStreetMap, altitudes) : gardées dès qu'on les a vues → les zones déjà
// regardées restent disponibles sans réseau (les plus anciennes s'effacent au-delà de ~6000 tuiles).
const V = 'bega-carto-20261223a', T = 'bega-carto-tuiles-v1', MAX = 6000;
const SHELL = ['./', 'index.html', 'app.js', 'calcul.js', 'peintre.js', 'maplibre-gl.css', 'trames.js', 'tiroir.js', 'poppins-400.ttf', 'poppins-500.ttf'];
const TUILES = /^(geoservices\.wallonie\.be|sig\.digiteaux\.be|tiles\.openfreemap\.org|s3\.amazonaws\.com)$/;
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== T && /^bega-(relief|carto)-/.test(x)).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
let n = 0;
async function tuile(req) {
  const c = await caches.open(T), r = await c.match(req); if (r) return r;
  const res = await fetch(req);
  if (res.ok) { c.put(req, res.clone()); if (++n % 200 === 0) c.keys().then(k => { for (const x of k.slice(0, Math.max(0, k.length - MAX))) c.delete(x); }); }
  return res;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (TUILES.test(u.hostname)) { e.respondWith(tuile(e.request).catch(() => caches.match(e.request))); return; }
  if (u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => { const c = res.clone(); if (res.ok) caches.open(V).then(x => x.put(e.request, c)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
