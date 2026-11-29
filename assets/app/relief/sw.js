// Ancienne adresse (avant le 29/11/2026) : ce service worker se retire et recharge la page,
// qui suit alors la redirection vers /app/clients/ ou /app/cartographie/. Ne rien ajouter ici.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.registration.unregister()
  .then(() => self.clients.matchAll({ type: 'window' }))
  .then(cs => cs.forEach(c => c.navigate(c.url)))));
