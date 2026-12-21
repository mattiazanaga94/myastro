const C="myastro-v17", AC="myastro-assets";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==AC).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// rete prima, cache solo se offline: niente versioni vecchie mescolate alle nuove
self.addEventListener("fetch",e=>{ if(e.request.method!=="GET") return; const same=new URL(e.request.url).origin===location.origin;
  if(same&&/\/(img|js\/vendor|audio)\//.test(new URL(e.request.url).pathname)){ // immagini e librerie: subito dalla cache, aggiornate in silenzio
    e.respondWith(caches.open(AC).then(x=>x.match(e.request).then(hit=>{ const net=fetch(e.request).then(n=>{ if(n.ok) x.put(e.request,n.clone()); return n; }).catch(()=>hit); return hit||net; }))); return; }
  e.respondWith(fetch(e.request).then(n=>{ if(n.ok&&same){ const c=n.clone(); caches.open(C).then(x=>x.put(e.request,c)); } return n; }).catch(()=>caches.match(e.request))); });
self.addEventListener("notificationclick",e=>{ e.notification.close(); e.waitUntil(clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():clients.openWindow("./index.html#/mattino"))); });
