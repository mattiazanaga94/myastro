const C="myastro-v31", AC="myastro-assets";
/* L'app parte dalla memoria del telefono, non dalla rete.
   All'installazione di ogni versione si scaricano in blocco index.html e tutti i file che nomina (script, stili, caratteri):
   l'elenco si legge da index.html, quindi un file nuovo aggiunto lì entra da solo. Se anche un solo file manca, la
   versione nuova non si installa e resta la precedente: mai versioni mescolate.
   REGOLA: a ogni pubblicazione il numero qui sopra sale di uno, altrimenti i telefoni restano alla versione vecchia. */
const SHELL=/\/(js|css|fonts)\//, HOME=new URL("./index.html",self.location).href;
const elenco=html=>{ const s=new Set(["manifest.json"]); let m;
  const a=/(?:src|href)="((?:js|css|fonts)\/[^"#?]+)"/g, b=/@import url\("([^"]+)"\)/g;
  while((m=a.exec(html))) s.add(m[1]); while((m=b.exec(html))) s.add(m[1]); return [...s]; };
async function scorta(nome){ const r=await fetch(HOME,{cache:"no-store"}); if(!r.ok) throw new Error("index "+r.status);
  const html=await r.clone().text(), c=await caches.open(nome);
  await Promise.all(elenco(html).map(u=>fetch(u,{cache:"no-store"}).then(n=>{ if(!n.ok) throw new Error(u+" "+n.status); return c.put(new URL(u,self.location).href,n); })));
  await c.put(HOME,r); }   /* index per ultimo: c'è solo se c'è tutto il resto */
self.addEventListener("install",e=>e.waitUntil(scorta(C).then(()=>self.skipWaiting(),x=>caches.delete(C).then(()=>{ throw x; }))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==AC).map(x=>caches.delete(x)))).then(()=>clients.claim())));
/* se index.html in rete è cambiato senza che il numero sia salito, la scorta si rifà in silenzio per l'avvio dopo */
let visto=0; async function confronta(){ if(Date.now()-visto<60000) return; visto=Date.now();
  try{ const c=await caches.open(C), [old,net]=await Promise.all([c.match(HOME),fetch(HOME,{cache:"no-store"})]); if(!old||!net.ok) return;
    if(await old.text()!==await net.text()) await scorta(C); }catch(x){} }
self.addEventListener("fetch",e=>{ const q=e.request; if(q.method!=="GET") return; const u=new URL(q.url), same=u.origin===location.origin; if(!same) return;
  if(/\/(img|js\/vendor|audio)\//.test(u.pathname)){ // immagini e librerie: subito dalla cache, aggiornate in silenzio
    e.respondWith(caches.open(AC).then(x=>x.match(q).then(hit=>{ const net=fetch(q).then(n=>{ if(n.ok) x.put(q,n.clone()); return n; }).catch(()=>hit); return hit||net; }))); return; }
  const casa=q.mode==="navigate"&&/\/(index\.html)?$/.test(u.pathname);
  if(casa||SHELL.test(u.pathname)||/\/manifest\.json$/.test(u.pathname)){ // l'app: dalla scorta di questa versione; in rete solo ciò che manca
    if(casa) e.waitUntil(confronta());
    e.respondWith(caches.open(C).then(c=>c.match(casa?HOME:u.origin+u.pathname).then(hit=>hit||fetch(q).then(n=>{ if(n.ok&&!casa) c.put(u.origin+u.pathname,n.clone()); return n; })))); return; }
  // tutto il resto (altre pagine, file sciolti): rete, e cache solo se manca la linea
  e.respondWith(fetch(q).then(n=>{ if(n.ok){ const k=n.clone(); caches.open(C).then(x=>x.put(q,k)); } return n; }).catch(()=>caches.match(q))); });
self.addEventListener("notificationclick",e=>{ e.notification.close(); e.waitUntil(clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():clients.openWindow("./index.html#/mattino"))); });

// notifica del giorno: il richiamo arriva vuoto, il testo è quello che il telefono ha preparato
function avvisoCtx(){ return new Promise(ok=>{ try{ const r=indexedDB.open("myastro-avviso",1); r.onupgradeneeded=()=>r.result.createObjectStore("kv");
  r.onsuccess=()=>{ try{ const q=r.result.transaction("kv").objectStore("kv").get("ctx"); q.onsuccess=()=>{ r.result.close(); ok(q.result||null); }; q.onerror=()=>ok(null); }catch(e){ ok(null); } }; r.onerror=()=>ok(null); }catch(e){ ok(null); } }); }
const AVVISO_GEN={it:["Il tuo cielo di oggi","Luna, carta e oroscopo del giorno ti aspettano."],en:["Your sky today","Moon, card and horoscope of the day are waiting for you."],de:["Dein Himmel heute","Mond, Karte und Tageshoroskop warten auf dich."]};
self.addEventListener("push",e=>e.waitUntil(avvisoCtx().then(c=>{ const d=new Date(), g=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const l=(c&&c.lingua)||String(self.navigator.language||"it").slice(0,2), gen=(c&&c.gen)||AVVISO_GEN[l]||AVVISO_GEN.it, x=c&&c.giorni&&c.giorni[g];
  return self.registration.showNotification(x?x.t:gen[0],{body:x?x.b:gen[1],icon:"img/icon-192.png",badge:"img/icon-192.png",tag:"myastro-giorno",lang:l}); })));
