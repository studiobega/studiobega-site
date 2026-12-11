// Ancienne adresse (avant le 11/12/2026 ; la carte vit dans l’app studio › Outils › Carte) : ce service worker
// se retire et recharge la page, qui suit la redirection vers /app/studio/?p=carte. Ne rien ajouter ici.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.registration.unregister()
  .then(() => self.clients.matchAll({ type: 'window' }))
  .then(cs => cs.forEach(c => c.navigate(c.url)))));
