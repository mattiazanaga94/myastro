const C="myastro-v26", AC="myastro-assets";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==AC).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// rete prima, cache solo se offline: niente versioni vecchie mescolate alle nuove
self.addEventListener("fetch",e=>{ if(e.request.method!=="GET") return; const same=new URL(e.request.url).origin===location.origin;
  if(same&&/\/(img|js\/vendor|audio)\//.test(new URL(e.request.url).pathname)){ // immagini e librerie: subito dalla cache, aggiornate in silenzio
    e.respondWith(caches.open(AC).then(x=>x.match(e.request).then(hit=>{ const net=fetch(e.request).then(n=>{ if(n.ok) x.put(e.request,n.clone()); return n; }).catch(()=>hit); return hit||net; }))); return; }
  e.respondWith(fetch(e.request).then(n=>{ if(n.ok&&same){ const c=n.clone(); caches.open(C).then(x=>x.put(e.request,c)); } return n; }).catch(()=>caches.match(e.request))); });
self.addEventListener("notificationclick",e=>{ e.notification.close(); e.waitUntil(clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():clients.openWindow("./index.html#/mattino"))); });

// notifica del giorno: il richiamo arriva vuoto, il testo è quello che il telefono ha preparato
function avvisoCtx(){ return new Promise(ok=>{ try{ const r=indexedDB.open("myastro-avviso",1); r.onupgradeneeded=()=>r.result.createObjectStore("kv");
  r.onsuccess=()=>{ try{ const q=r.result.transaction("kv").objectStore("kv").get("ctx"); q.onsuccess=()=>{ r.result.close(); ok(q.result||null); }; q.onerror=()=>ok(null); }catch(e){ ok(null); } }; r.onerror=()=>ok(null); }catch(e){ ok(null); } }); }
const AVVISO_GEN={it:["Il tuo cielo di oggi","Luna, carta e oroscopo del giorno ti aspettano."],en:["Your sky today","Moon, card and horoscope of the day are waiting for you."],de:["Dein Himmel heute","Mond, Karte und Tageshoroskop warten auf dich."]};
self.addEventListener("push",e=>e.waitUntil(avvisoCtx().then(c=>{ const d=new Date(), g=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const l=(c&&c.lingua)||String(self.navigator.language||"it").slice(0,2), gen=(c&&c.gen)||AVVISO_GEN[l]||AVVISO_GEN.it, x=c&&c.giorni&&c.giorni[g];
  return self.registration.showNotification(x?x.t:gen[0],{body:x?x.b:gen[1],icon:"img/icon-192.png",badge:"img/icon-192.png",tag:"myastro-giorno",lang:l}); })));
