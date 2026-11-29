// Cartographie BEGA (studiobega.be/app/cartographie/) : tout reste sur l'appareil pour marcher sans réseau.
// Code et liste des territoires : réseau d'abord (pour les mises à jour), cache si hors ligne.
// Données des territoires (.bin, lourdes) : cache d'abord ; leur nom change quand elles changent.
const V = 'bega-carto-v1';
const SHELL = ['./', 'index.html', 'app.js', 'worker.js', 'manifest.webmanifest', 'poppins-400.ttf', 'poppins-500.ttf', 'icon-180.png', 'icon-512.png', 'data/territoires.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && /^bega-(relief|carto)-/.test(x)).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('.bin')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); if (res.ok) caches.open(V).then(x => x.put(e.request, c)); return res; })));
    return;
  }
  e.respondWith(fetch(e.request).then(res => { const c = res.clone(); if (res.ok) caches.open(V).then(x => x.put(e.request, c)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
// à la première ouverture, on met aussi les territoires en cache pour le hors-réseau
self.addEventListener('message', e => { if (e.data === 'tout-garder') e.waitUntil(caches.open(V).then(async c => {
  const l = await (await fetch('data/territoires.json')).json(); for (const t of l) { const u = 'data/' + t.id + '.bin'; if (!(await c.match(u))) await c.add(u); } })); });
