const C="myastro-v2";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{ if(e.request.method!=="GET") return;
  e.respondWith(caches.open(C).then(c=>c.match(e.request).then(r=>{ const f=fetch(e.request).then(n=>{ if(n.ok&&new URL(e.request.url).origin===location.origin) c.put(e.request,n.clone()); return n; }).catch(()=>r); return r||f; }))); });
self.addEventListener("notificationclick",e=>{ e.notification.close(); e.waitUntil(clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():clients.openWindow("./index.html#/mattino"))); });
