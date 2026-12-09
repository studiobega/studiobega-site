// App studio BEGA (studiobega.be/app/studio/) : la page est toujours redemandée au serveur (jamais le cache du navigateur), le cache ne sert que hors connexion.
const V="bega-studio-v5",SHELL=["./","index.html","manifest.webmanifest","icon-192.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&/^bega-studio-/.test(x)).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 const page=e.request.mode==="navigate"||/\/(index\.html)?$/.test(u.pathname);
 e.respondWith(fetch(page?u.href:e.request,page?{cache:"no-store",credentials:"same-origin"}:undefined).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
