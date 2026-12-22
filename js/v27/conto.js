/* ===== MyAstro · conto =====
   Una chiave personale nata sul telefono: da lei derivano il posto sul server, il permesso di scrivere
   e la cifratura. Il server riceve solo testo cifrato (AES-GCM) e non può leggere nulla.
   Qui: chiave, salvataggio online, ripristino su un altro telefono, copia di riserva, documenti condivisi, inviti. */
(function(){
const U=MA.ui, esc=U.esc, toast=s=>U.toast(MA.lingua&&MA.lingua.t?MA.lingua.t(s):s);
const $=(s,r=document)=>r.querySelector(s);
const CFG=MA.CONTO_CFG||{};
const LK="myastro.conto";                              // dati del conto su questo telefono: non viaggiano nel salvataggio
const FUORI=new Set([LK,"myastro.music","myastro.dev"]);
const A32="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const SUB=!!(self.crypto&&crypto.subtle);
const T=s=>MA.lingua&&MA.lingua.t?MA.lingua.t(s):s;

/* ---------- scrittura diretta, senza passare dal contatore delle modifiche ---------- */
const rawSet=Storage.prototype.setItem, rawDel=Storage.prototype.removeItem;
const put=(k,v)=>{ try{ rawSet.call(localStorage,k,v); }catch(e){} };
const del=k=>{ try{ rawDel.call(localStorage,k); }catch(e){} };

let C={}; try{ C=JSON.parse(localStorage.getItem(LK)||"{}")||{}; }catch(e){ C={}; }
C.mod=C.mod||{};
const tieni=()=>put(LK,JSON.stringify(C));
const nostra=k=>typeof k==="string"&&k.indexOf("myastro.")===0&&!FUORI.has(k);

/* ---------- ogni modifica ai dati dell'app viene annotata: serve a unire due telefoni e a salvare da soli ---------- */
let tk=0, ts=0, giri=0;
function segna(k){ C.mod[k]=Date.now(); C.sporco=true; giri++; clearTimeout(tk); tk=setTimeout(tieni,400); if(C.on){ clearTimeout(ts); ts=setTimeout(()=>spingi().catch(()=>{}),5000); } }
Storage.prototype.setItem=function(k,v){ rawSet.call(this,k,v); if(this===localStorage&&nostra(k)) segna(k); };
Storage.prototype.removeItem=function(k){ rawDel.call(this,k); if(this===localStorage&&nostra(k)) segna(k); };

/* ---------- piccoli attrezzi ---------- */
const enc=new TextEncoder(), dec=new TextDecoder();
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
function b32(b,n){ const u=new Uint8Array(b); let o="",bits=0,v=0; for(let i=0;i<u.length&&o.length<n;i++){ v=(v<<8)|u[i]; bits+=8; while(bits>=5&&o.length<n){ o+=A32[(v>>>(bits-5))&31]; bits-=5; } } return o; }
const b64=u=>{ let s=""; for(let i=0;i<u.length;i+=0x8000) s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000)); return btoa(s); };
const u64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const sha=s=>crypto.subtle.digest("SHA-256",enc.encode(s));
const pulisci=k=>String(k||"").toUpperCase().replace(/[^A-Z0-9]/g,"").replace(/0/g,"O").replace(/1/g,"I");
const valida=k=>k.length===20&&[...k].every(c=>A32.includes(c));
const bella=k=>(k||"").replace(/(.{5})(?=.)/g,"$1-");
function nuovaChiave(){ const r=new Uint8Array(20); crypto.getRandomValues(r); return Array.from(r,x=>A32[x&31]).join(""); }
async function identita(k,scopo){ const p=scopo||"conto"; const [r,a,q]=await Promise.all([sha("myastro:"+p+":riga:"+k),sha("myastro:"+p+":auth:"+k),sha("myastro:"+p+":pub:"+k)]); return {rid:hex(r).slice(0,32),auth:hex(a),pub:b32(q,10)}; }
async function aes(k,scopo){ return crypto.subtle.importKey("raw",await sha("myastro:"+(scopo||"conto")+":cifra:"+k),"AES-GCM",false,["encrypt","decrypt"]); }
async function comprimi(u){ if(!self.CompressionStream) return null; try{ return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer()); }catch(e){ return null; } }
async function espandi(u){ return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); }
/* busta: 1 byte (1 = compresso), 12 di sale, poi il testo cifrato */
async function chiudi(obj,key){ const chiaro=enc.encode(JSON.stringify(obj)); const z=await comprimi(chiaro); const corpo=z&&z.length<chiaro.length?z:chiaro; const iv=crypto.getRandomValues(new Uint8Array(12));
  const c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,corpo)); const out=new Uint8Array(13+c.length); out[0]=corpo===z?1:0; out.set(iv,1); out.set(c,13); return b64(out); }
async function apri(testo,key){ const u=u64(testo); let p=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:u.subarray(1,13)},key,u.subarray(13))); if(u[0]===1) p=await espandi(p); return JSON.parse(dec.decode(p)); }

/* ---------- il server ---------- */
const nuvola=()=>!!(CFG.url&&CFG.key&&SUB&&/^https?:$/.test(location.protocol));
async function rpc(fn,args,vivo){ const body=JSON.stringify(args);
  const r=await fetch(CFG.url+"/rest/v1/rpc/"+fn,{method:"POST",headers:{"Content-Type":"application/json",apikey:CFG.key},body,keepalive:!!vivo&&body.length<60000});
  if(!r.ok) throw new Error("rete"); return r.json(); }
MA.conto_rpc=rpc;

/* ---------- fotografia dei dati e unione di due fotografie ---------- */
function istantanea(){ const k={}; for(let i=0;i<localStorage.length;i++){ const n=localStorage.key(i); if(nostra(n)) k[n]=localStorage.getItem(n); } return {v:1,t:Date.now(),m:Object.assign({},C.mod),k}; }
const leggi=s=>{ try{ return JSON.parse(s); }catch(e){ return null; } };
const regole=()=>MA.CONTO_UNISCI||{};
function unisciStato(base,altro){ // base = il più recente; dall'altro si recupera ciò che non deve andare perso
  const R=regole();
  if(Array.isArray(base.badges)&&Array.isArray(altro.badges)) base.badges=[...new Set([...base.badges,...altro.badges])];
  if(base.streak&&altro.streak&&(altro.streak.last||"")>(base.streak.last||"")) base.streak=altro.streak;
  Object.keys(R).forEach(n=>{ if(n.indexOf("myastro.v1#")!==0) return; const f=n.slice(11); if(base[f]===undefined&&altro[f]===undefined) return; try{ const v=R[n](base[f],altro[f]); if(v!==undefined) base[f]=v; }catch(e){} });
  return base; }
function fondi(loc,rem){ const R=regole(), out={v:1,t:Date.now(),m:{},k:{}};
  new Set([...Object.keys(loc.k),...Object.keys(rem.k),...Object.keys(loc.m||{}),...Object.keys(rem.m||{})]).forEach(n=>{ if(!nostra(n)) return;
    const a=loc.k[n], b=rem.k[n], ta=(loc.m||{})[n]||0, tb=(rem.m||{})[n]||0; out.m[n]=Math.max(ta,tb);
    if(a===undefined&&b===undefined) return;                                   // tolto da tutti e due
    if(a===undefined){ if(ta<=tb) out.k[n]=b; return; }                         // tolto qui dopo: resta tolto
    if(b===undefined){ if(tb<=ta) out.k[n]=a; return; }
    if(a===b){ out.k[n]=a; return; }
    if(R[n]){ try{ const v=R[n](leggi(a),leggi(b)); if(v!==undefined){ out.k[n]=JSON.stringify(v); return; } }catch(e){} }
    if(n==="myastro.v1"){ const pa=leggi(a), pb=leggi(b); if(pa&&pb){ out.k[n]=JSON.stringify(ta>=tb?unisciStato(pa,pb):unisciStato(pb,pa)); return; } }
    out.k[n]=ta>=tb?a:b; });
  return out; }
/* porta una fotografia dentro l'app senza ricaricare: lo stato in memoria viene aggiornato sul posto */
function applica(snap,tutto){ const prima=istantanea(); let cambiato=false;
  Object.keys(snap.k).forEach(n=>{ if(nostra(n)&&prima.k[n]!==snap.k[n]){ put(n,snap.k[n]); cambiato=true; } });
  Object.keys(prima.k).forEach(n=>{ if(!(n in snap.k)&&(tutto||((snap.m||{})[n]||0)>=(C.mod[n]||0))){ del(n); cambiato=true; } });
  C.mod=Object.assign({},snap.m||{}); tieni();
  if(cambiato){ const S=U.S(), nuovo=leggi(localStorage.getItem("myastro.v1")); if(nuovo){ Object.keys(S).forEach(k=>delete S[k]); Object.assign(S,nuovo); }
    try{ dispatchEvent(new CustomEvent("ma:dati")); }catch(e){} }
  return cambiato; }

/* ---------- salvataggio online ---------- */
let occupato=null; const ascolto=new Set();
const avvisa=()=>ascolto.forEach(f=>{ try{ f(stato()); }catch(e){} });
function stato(){ return {pronto:!!C.k, attivo:!!C.on, disponibile:nuvola(), ultimo:C.t||0, errore:C.err||"", sporco:!!C.sporco, lavora:!!occupato}; }
const serie=f=>{ const p=(occupato||Promise.resolve()).catch(()=>{}).then(f); occupato=p; const fine=()=>{ if(occupato===p){ occupato=null; avvisa(); } }; p.then(fine,fine); avvisa(); return p; };
const ERR={auth:"La chiave non corrisponde a questo salvataggio",limite:"Troppe richieste da questa rete: riprova tra qualche ora",formato:"Il salvataggio è troppo grande",assente:"Nessun salvataggio trovato per questa chiave",rete:"Senza connessione: riprovo appena torna",tolto:"Il salvataggio online è stato eliminato da un altro telefono",chiave:"La chiave ha 20 caratteri: controlla di averla scritta tutta",file:"Questo file non è una copia di MyAstro"};
function esito(r){ if(!r.ok&&r.err!=="conflitto"){ const e=new Error(r.err||"rete"); e.codice=r.err; throw e; } return r; }

async function spingiOra(vivo){ if(!C.k||!C.on||!nuvola()) return false;
  const key=await aes(C.k);
  for(let giro=0;giro<4;giro++){ const g0=giri, snap=istantanea(), dati=await chiudi(snap,key);
    if(dati.length>200000){ C.err="formato"; tieni(); throw Object.assign(new Error("formato"),{codice:"formato"}); }
    const r=esito(await rpc("ma_salva",{p_id:C.rid,p_auth:C.auth,p_base:C.rev||null,p_dati:dati,p_pub:C.pub},vivo));
    if(r.ok){ C.rev=r.rev; C.t=Date.now(); C.err=""; if(giri===g0) C.sporco=false; tieni(); return true; }
    const rem=await apri(r.dati,key); applica(fondi(snap,rem)); C.rev=r.rev; tieni(); }
  return false; }
function spingi(vivo){ return serie(()=>spingiOra(vivo).catch(e=>{ C.err=e.codice||"rete"; tieni(); throw e; })); }

async function tiraOra(){ if(!C.k||!C.on||!nuvola()) return false;
  const r=await rpc("ma_carica",{p_id:C.rid,p_auth:C.auth});
  if(!r.ok){ if(r.err==="assente"){ if(C.rev){ C.on=false; C.rev=0; C.err="tolto"; tieni(); return false; }   // eliminato da un altro telefono: qui non si ricarica da solo
      return spingiOra(); } esito(r); }
  C.err=""; if(r.rev===C.rev){ tieni(); return C.sporco?spingiOra():false; }
  const key=await aes(C.k), rem=await apri(r.dati,key);
  const cambiato=C.sporco?applica(fondi(istantanea(),rem)):applica(rem,true);
  C.rev=r.rev; C.t=Date.now(); tieni(); if(C.sporco) await spingiOra();
  if(cambiato) ridisegna();
  return cambiato; }
function tira(){ return serie(()=>tiraOra().catch(e=>{ C.err=e.codice||"rete"; tieni(); throw e; })); }
/* dopo aver ricevuto novità: si ridisegna solo dove non si interrompe nulla */
function ridisegna(){ const pg=(location.hash.slice(2).split("/")[0])||"home"; if(!U.S().profile||["home","conto","profilo","mattino","privacy","collezione","vetrina"].includes(pg)) U.route(); else toast(T("Il tuo cielo è aggiornato con l'altro telefono")); }

async function attiva(){ if(!nuvola()) throw new Error("rete"); await pronta; C.on=true; C.sporco=true; tieni(); await tira(); avvisa(); return true; }
function spegni(){ C.on=false; tieni(); avvisa(); }
async function cancellaOnline(){ if(C.k&&nuvola()) esito(await rpc("ma_elimina",{p_id:C.rid,p_auth:C.auth})); C.on=false; C.rev=0; C.t=0; tieni(); avvisa(); }

/* guarda cosa c'è dietro una chiave, senza toccare nulla */
async function anteprima(k){ k=pulisci(k); if(!valida(k)) throw Object.assign(new Error("chiave"),{codice:"chiave"}); if(!nuvola()) throw Object.assign(new Error("rete"),{codice:"rete"});
  const id=await identita(k); let r; try{ r=await rpc("ma_carica",{p_id:id.rid,p_auth:id.auth}); }catch(e){ throw Object.assign(new Error("rete"),{codice:"rete"}); } esito(r);
  const snap=await apri(r.dati,await aes(k)); const st=leggi(snap.k["myastro.v1"])||{};
  return {k,id,rev:r.rev,snap,nome:(st.profile||{}).name||"",quando:r.aggiornato}; }
/* entra con una chiave: i dati di questo telefono vengono sostituiti da quelli salvati */
async function ripristina(a){ if(typeof a==="string") a=await anteprima(a);
  C.k=a.k; C.rid=a.id.rid; C.auth=a.id.auth; C.pub=a.id.pub; C.on=true; C.rev=a.rev; C.t=Date.now(); C.sporco=false; C.err=""; applica(a.snap,true); tieni(); avvisa(); return true; }

/* nuova chiave: i dati passano sotto la nuova e la vecchia smette di valere */
async function cambiaChiave(){ const vecchia={rid:C.rid,auth:C.auth,on:C.on}; const k=nuovaChiave(), id=await identita(k);
  C.k=k; C.rid=id.rid; C.auth=id.auth; C.pub=id.pub; C.rev=0; C.sporco=true; tieni();
  if(vecchia.on&&nuvola()){ await spingi(); try{ await rpc("ma_elimina",{p_id:vecchia.rid,p_auth:vecchia.auth}); }catch(e){} }
  avvisa(); return k; }

/* ---------- copia di riserva su file ---------- */
function esporta(){ const snap=istantanea(); const b=new Blob([JSON.stringify({myastro:1,creata:new Date().toISOString(),dati:snap},null,1)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download="myastro-copia-"+U.today()+".json"; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },800); }
async function importa(file){ const o=leggi(await file.text()); let snap=null;
  if(o&&o.myastro&&o.dati&&o.dati.k) snap=o.dati; else if(o&&(o.profile||o.mode)) snap={v:1,m:{},k:{"myastro.v1":JSON.stringify(o)}};   // anche il vecchio "Esporta (JSON)"
  if(!snap||!leggi(snap.k["myastro.v1"]||"")) throw new Error("file");
  const adesso=Date.now(); snap.m={}; Object.keys(snap.k).forEach(n=>snap.m[n]=adesso); applica(snap,true); C.sporco=true; tieni(); if(C.on) spingi().catch(()=>{}); return true; }

/* tutto via da questo telefono (e, se richiesto, dal server) */
async function eliminaTutto(ancheOnline){ if(ancheOnline&&C.on) await cancellaOnline();
  try{ if(MA.avviso&&MA.avviso.spegni) await MA.avviso.spegni(true); }catch(e){}
  const via=[]; for(let i=0;i<localStorage.length;i++){ const n=localStorage.key(i); if(n&&n.indexOf("myastro")===0) via.push(n); } via.forEach(del);
  try{ sessionStorage.clear(); }catch(e){}
  try{ if(self.caches) (await caches.keys()).filter(n=>n.indexOf("myastro")===0).forEach(n=>caches.delete(n)); }catch(e){}
  try{ indexedDB.deleteDatabase("myastro-avviso"); }catch(e){} }

/* ---------- documento condiviso tra telefoni che conoscono lo stesso segreto (es. il codice di coppia) ---------- */
function stanza(segreto){ const s=String(segreto||""); let id=null,key=null,rev=0;
  const su=async()=>{ if(!nuvola()) throw new Error("rete"); if(!id){ id=await identita(s,"stanza"); key=await aes(s,"stanza"); } };
  const leggiDoc=async()=>{ await su(); const r=await rpc("ma_carica",{p_id:id.rid,p_auth:id.auth}); if(!r.ok){ if(r.err==="assente"){ rev=0; return null; } esito(r); } rev=r.rev; return apri(r.dati,key); };
  const scrivi=async f=>{ await su(); let doc=await leggiDoc(); for(let g=0;g<5;g++){ const nuovo=f(doc); const r=esito(await rpc("ma_salva",{p_id:id.rid,p_auth:id.auth,p_base:rev||null,p_dati:await chiudi(nuovo,key)})); if(r.ok){ rev=r.rev; return nuovo; } rev=r.rev; doc=await apri(r.dati,key); } throw new Error("conflitto"); };
  return {leggi:leggiDoc,scrivi}; }

/* ---------- inviti (verificati dal server: servono due conti con salvataggio online attivo) ---------- */
const invito={ accetta:async codice=>{ if(!C.on) return {ok:false,err:"spento"}; if(!C.rev) await spingi(); return rpc("ma_invito",{p_id:C.rid,p_auth:C.auth,p_codice:pulisci(codice)}); },
  stato:async()=>C.on&&C.rev?rpc("ma_inviti",{p_id:C.rid,p_auth:C.auth}):{ok:false,err:"spento"} };

/* ---------- nascita della chiave ---------- */
const pronta=(async()=>{ if(C.k&&C.rid) return; if(!C.k) C.k=nuovaChiave();
  if(SUB){ const id=await identita(C.k); C.rid=id.rid; C.auth=id.auth; C.pub=id.pub; } else if(!C.pub){ C.pub=nuovaChiave().slice(0,10); }
  tieni(); })().catch(()=>{});

MA.conto={pronta,id:()=>C.pub||null,chiave:()=>C.k||"",stato,ascolta:f=>{ ascolto.add(f); return ()=>ascolto.delete(f); },attiva,spegni,salva:()=>spingi(),aggiorna:()=>tira(),anteprima,ripristina,cambiaChiave,
  cancellaOnline,eliminaTutto,esporta,importa,stanza,invito,bella,pulisci,valida,istantanea,_fondi:fondi,ERR};

/* ---------- quando salvare e quando guardare se ci sono novità ---------- */
let visto=Date.now();
pronta.then(()=>{ if(C.on&&nuvola()) setTimeout(()=>tira().catch(()=>{}),1200); });
document.addEventListener("visibilitychange",()=>{ if(!C.on) return;
  if(document.visibilityState==="hidden"){ if(C.sporco) spingi(true).catch(()=>{}); visto=Date.now(); }
  else if(Date.now()-visto>60000) tira().catch(()=>{}); });
addEventListener("online",()=>{ if(C.on) tira().catch(()=>{}); });
/* due schede aperte sullo stesso telefono: il conto resta uno solo */
addEventListener("storage",e=>{ if(e.key===LK&&e.newValue){ const n=leggi(e.newValue); if(n){ const mod=Object.assign({},n.mod,C.mod); C=n; C.mod=mod; avvisa(); } } });
})();

/* ===== fogli a comparsa (usati da conto, privacy e notifiche) ===== */
(function(){
const $=(s,r=document)=>r.querySelector(s);
MA.foglio=function(html,o){ o=o||{}; const prima=document.activeElement;
  const el=document.createElement("div"); el.className="ma-foglio"+(o.cls?" "+o.cls:""); el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true"); if(o.nome) el.setAttribute("aria-label",o.nome);
  el.innerHTML=`<div class="ma-foglio-in" tabindex="-1">${o.fisso?"":`<button class="ma-foglio-x" type="button" aria-label="Chiudi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`}<div class="ma-foglio-c">${html}</div></div>`;
  document.body.appendChild(el); document.documentElement.classList.add("ma-foglio-on");
  const chiudi=()=>{ if(!el.parentNode) return; el.classList.remove("on"); removeEventListener("keydown",tasto,true); setTimeout(()=>{ el.remove(); if(!$(".ma-foglio")) document.documentElement.classList.remove("ma-foglio-on"); },280); if(o.alChiudere) o.alChiudere(); if(prima&&prima.focus) try{ prima.focus({preventScroll:true}); }catch(e){} };
  function tasto(e){ if(e.key==="Escape"&&!o.fisso){ e.stopPropagation(); chiudi(); return; }
    if(e.key==="Tab"){ const f=[...el.querySelectorAll('button,[href],input,select,textarea,[tabindex="0"]')].filter(x=>x.offsetParent!==null&&!x.disabled); if(!f.length) return; const a=f[0], z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } } }
  addEventListener("keydown",tasto,true);
  const x=$(".ma-foglio-x",el); if(x) x.onclick=chiudi; if(!o.fisso) el.addEventListener("click",e=>{ if(e.target===el) chiudi(); });
  requestAnimationFrame(()=>{ el.classList.add("on"); $(".ma-foglio-in",el).focus({preventScroll:true}); });
  if(MA.lingua&&MA.lingua.walk) try{ MA.lingua.walk(el); }catch(e){}
  return {el,chiudi,q:s=>$(s,el)}; };
/* conferma in due tocchi, come nel resto dell'app */
MA.dueTocchi=function(b,fn,testo){ if(!b) return; b.addEventListener("click",()=>{ if(!b.dataset.ok){ b.dataset.ok="1"; b.dataset.t=b.textContent; b.textContent=testo||"Sicuro? Tocca ancora"; setTimeout(()=>{ if(b.dataset.ok){ delete b.dataset.ok; b.textContent=b.dataset.t; } },4000); return; } delete b.dataset.ok; b.textContent=b.dataset.t; fn(b); }); };
})();

/* ===== la pagina "Conto e salvataggio" ===== */
(function(){
const U=MA.ui, esc=U.esc, T=s=>MA.lingua&&MA.lingua.t?MA.lingua.t(s):s, toast=s=>U.toast(T(s)), K=MA.conto, P=U.P, A=U.A;
const LOC=()=>{ const l=MA.lingua&&MA.lingua.lang; return l==="en"?"en-GB":l==="de"?"de-DE":"it-IT"; };
const $=(s,r=document)=>r.querySelector(s);
const sfx=n=>{ try{ MA.audio.sfx&&MA.audio.sfx(n); }catch(e){} };
const errore=e=>K.ERR[(e&&e.codice)||(e&&e.message)]||K.ERR.rete;
const quando=t=>{ if(!t) return ""; const d=new Date(t), oggi=new Date(); const ora=d.toLocaleTimeString(LOC(),{hour:"2-digit",minute:"2-digit"});
  return d.toDateString()===oggi.toDateString()?T("oggi alle")+" "+ora:d.toLocaleDateString(LOC(),{day:"numeric",month:"long"})+" "+T("alle")+" "+ora; };
const collegamento=()=>location.origin+location.pathname+"#/c/"+K.chiave();

/* voce nel menu, foto, atmosfera */
const g=U.NAV.find(x=>x[1].some(i=>i[0]==="profilo"))||U.NAV[0];
if(!g[1].some(i=>i[0]==="conto")) g[1].splice(g[1].findIndex(i=>i[0]==="profilo")+1,0,["conto","","Conto e salvataggio"]);
MA.FEATX=Object.assign(MA.FEATX||{},{conto:["Salvataggio online","La tua chiave personale|chiave personale","Hai già un conto|già un conto","Copia di riserva"]});
if(MA.IMG&&!MA.IMG.conto) MA.IMG.conto=MA.IMG.capsula||MA.IMG.default;
const mf=MA.audio.moodFor; MA.audio.moodFor=p=>p==="conto"||p==="privacy"?"cosmo":mf(p);

/* ---------- ritrovare i dati con una chiave (pagina e foglio del benvenuto) ---------- */
function entraHTML(){ return `<div class="ct-entra"><label for="ct-in">La tua chiave</label>
  <div class="ct-campo"><input id="ct-in" inputmode="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX" maxlength="29" aria-describedby="ct-in-d"><button class="btn ghost" id="ct-incolla" type="button">Incolla</button></div>
  <p class="muted" id="ct-in-d">La trovi sull'altro telefono in Menu, Conto e salvataggio.</p>
  <button class="btn gold" id="ct-cerca" type="button">Cerca i miei dati</button><div id="ct-ante" aria-live="polite"></div></div>`; }
function entraLega(r,valore){ const inp=$("#ct-in",r), box=$("#ct-ante",r), cerca=$("#ct-cerca",r);
  inp.addEventListener("input",()=>{ const p=K.pulisci(inp.value).slice(0,20); inp.value=K.bella(p); });
  const inc=$("#ct-incolla",r); if(!(navigator.clipboard&&navigator.clipboard.readText)) inc.hidden=true;
  inc.onclick=async()=>{ try{ const t=await navigator.clipboard.readText(); const m=/#\/c\/([A-Za-z0-9-]+)/.exec(t); inp.value=K.bella(K.pulisci(m?m[1]:t).slice(0,20)); cerca.click(); }catch(e){ toast("Tieni premuto sul campo e scegli Incolla"); } };
  cerca.onclick=async()=>{ const k=K.pulisci(inp.value); if(!K.valida(k)){ box.innerHTML=`<p class="ct-err">${esc(T(K.ERR.chiave))}</p>`; inp.focus(); return; }
    cerca.disabled=true; box.innerHTML=`<p class="muted">${T("Cerco il tuo cielo…")}</p>`;
    try{ const a=await K.anteprima(k); const d=new Date(a.quando);
      box.innerHTML=`<div class="ct-trovato"><div class="eyebrow">${T("Trovato")}</div><h3>${a.nome?T("Il cielo di")+" "+esc(a.nome):T("Il tuo salvataggio")}</h3><p class="muted">${T("Salvato il")} ${d.toLocaleDateString(LOC(),{day:"numeric",month:"long",year:"numeric"})}.${U.S().profile?" "+T("Prende il posto dei dati che ora sono su questo telefono."):""}</p><button class="btn gold" id="ct-ok" type="button">${U.S().profile?T("Sostituisci e entra"):T("Entra")}</button></div>`;
      $("#ct-ok",box).onclick=async()=>{ await K.ripristina(a); sfx("win"); location.hash="#/home"; location.reload(); }; sfx("magic");
    }catch(e){ box.innerHTML=`<p class="ct-err">${esc(T(errore(e)))}</p>`; }
    cerca.disabled=false; };
  inp.addEventListener("keydown",e=>{ if(e.key==="Enter") cerca.click(); });
  if(valore){ inp.value=K.bella(K.pulisci(valore).slice(0,20)); cerca.click(); } }
K.apriEntra=function(valore){ const f=MA.foglio(`<div class="eyebrow">Hai già MyAstro su un altro telefono?</div><h2>Ritrova il tuo cielo</h2><p class="muted">Con la tua chiave personale tornano profilo, diario, risultati e collezione.</p>${entraHTML()}`,{nome:"Ritrova il tuo cielo"}); entraLega(f.el,valore); return f; };

/* collegamento ricevuto (#/c/CHIAVE): la chiave esce subito dall'indirizzo e si apre il foglio */
const mc=/^#\/c\/([A-Za-z0-9-]{20,29})$/.exec(location.hash);
if(mc){ try{ history.replaceState(null,"",location.pathname+location.search+"#/home"); }catch(e){ location.hash="#/home"; } setTimeout(()=>K.apriEntra(mc[1]),900); }

/* ---------- pagina ---------- */
function statoHTML(){ const s=K.stato();
  if(!s.disponibile) return `<h2>Salvataggio online</h2><p class="muted">Funziona quando apri MyAstro da internet. Su questo telefono puoi intanto usare la copia di riserva qui sotto.</p>`;
  if(!s.attivo) return `<h2>Salvataggio online</h2><div class="ct-luce"><i></i><b>Spento</b></div>
    <p class="muted">${s.errore==="tolto"?esc(T(K.ERR.tolto))+". ":""}${T("I tuoi dati vivono solo su questo telefono. Se lo perdi, lo cambi o il browser fa pulizia, non tornano più. Su iPhone, Safari può cancellare i dati dei siti che non apri da qualche settimana.")}</p>
    <button class="btn gold" id="ct-on" type="button">Attiva il salvataggio online</button>
    <p class="muted ct-fine">${T("Gratis. I dati vengono cifrati qui prima di partire: sul server arriva solo testo illeggibile.")} <a href="#/privacy">Come trattiamo i dati</a></p>`;
  return `<h2>Salvataggio online</h2><div class="ct-luce on"><i></i><b>${s.lavora?T("Sto salvando…"):T("Attivo")}</b></div>
    <p class="muted">${s.errore?esc(T(K.ERR[s.errore]||K.ERR.rete)):s.ultimo?T("Ultimo salvataggio")+" "+quando(s.ultimo)+". "+T("Ogni modifica parte da sola dopo pochi secondi."):T("Primo salvataggio in corso.")}</p>
    <div class="ct-row"><button class="btn ghost" id="ct-ora" type="button">Salva adesso</button><button class="btn ghost" id="ct-off" type="button">Spegni</button></div>`; }
P.conto=()=>`${U.hero("Il tuo conto","Il tuo cielo, al sicuro","Profilo, diario, risultati e collezione restano tuoi anche quando cambi telefono. Nessuna email, nessuna password: basta la tua chiave personale.")}
 <div class="panel ct-stato" id="ct-stato" aria-live="polite">${statoHTML()}</div>
 <div class="panel"><h2>La tua chiave personale</h2><p class="muted">È l'unica cosa che serve per ritrovare tutto su un altro telefono. Mettila dove la ritrovi: nelle note, in una foto, in un messaggio a te stesso.</p>
   <div class="ct-chiave" id="ct-chiave" data-vista="0" aria-label="Chiave personale nascosta">${"•••••-•••••-•••••-•••••"}</div>
   <div class="ct-row"><button class="btn ghost" id="ct-vedi" type="button" aria-pressed="false">Mostra</button><button class="btn ghost" id="ct-copia" type="button">Copia</button><button class="btn ghost" id="ct-qr" type="button">Codice QR</button><button class="btn ghost" id="ct-manda" type="button">Invia a me</button></div>
   <div class="ct-qr" id="ct-qrbox" hidden></div>
   <p class="note">Chi ha la chiave entra nel tuo conto: non pubblicarla. Se perdi sia il telefono sia la chiave, nessuno può recuperare i tuoi dati, nemmeno noi.</p></div>
 <div class="panel"><h2>Hai già un conto?</h2><p class="muted">Scrivi o incolla la chiave dell'altro telefono e ritrovi tutto qui.</p>${entraHTML()}</div>
 <div class="panel"><h2>Copia di riserva</h2><p class="muted">Un file con tutti i tuoi dati, da tenere dove vuoi. Funziona anche senza internet e serve anche per portarli altrove.</p>
   <div class="ct-row"><button class="btn ghost" id="ct-exp" type="button">Scarica la copia</button><label class="btn ghost ct-file">Carica una copia<input type="file" id="ct-imp" accept="application/json,.json"></label></div></div>
 <div class="panel"><h2>Scelte delicate</h2>
   <div class="ct-scelta"><div><b>Nuova chiave</b><p class="muted">Se pensi che qualcuno abbia visto la tua. La vecchia smette subito di valere.</p></div><button class="btn ghost" id="ct-nuova" type="button">Cambia chiave</button></div>
   <div class="ct-scelta"><div><b>Elimina tutto</b><p class="muted">Cancella i dati da questo telefono e dal salvataggio online. Non si torna indietro.</p></div><button class="btn ghost ct-rosso" id="ct-via" type="button">Elimina tutto</button></div>
   <p class="muted ct-fine">Il tuo codice amico, che puoi dare a chi vuoi: <b class="ct-pub">${esc(K.bella(K.id()||""))}</b></p></div>`;
A.conto=()=>{ const box=$("#ct-stato");
  const lega=()=>{ const on=$("#ct-on"), ora=$("#ct-ora"), off=$("#ct-off");
    if(on) on.onclick=async()=>{ on.disabled=true; on.textContent="Attivo il salvataggio…"; try{ await K.attiva(); sfx("win"); toast("Salvataggio online attivo"); }catch(e){ toast(errore(e)); } disegna(); };
    if(ora) ora.onclick=async()=>{ try{ await K.salva(); toast("Salvato"); }catch(e){ toast(errore(e)); } disegna(); };
    if(off) MA.dueTocchi(off,()=>{ K.spegni(); toast("Salvataggio online spento. La copia sul server resta finché non la elimini."); disegna(); },"Spegnere? Tocca ancora"); };
  const disegna=()=>{ if(!box.isConnected) return; box.innerHTML=statoHTML(); lega(); if(MA.lingua&&MA.lingua.walk) try{ MA.lingua.walk(box); }catch(e){} };
  lega(); const via=K.ascolta(()=>disegna()); MA.onLeave&&MA.onLeave(via);
  const ch=$("#ct-chiave"), vedi=$("#ct-vedi");
  vedi.onclick=()=>{ const v=ch.dataset.vista!=="1"; ch.dataset.vista=v?"1":"0"; ch.textContent=v?K.bella(K.chiave()):"•••••-•••••-•••••-•••••"; ch.setAttribute("aria-label",T(v?"Chiave personale":"Chiave personale nascosta")); vedi.textContent=T(v?"Nascondi":"Mostra"); vedi.setAttribute("aria-pressed",v); };
  $("#ct-copia").onclick=async()=>{ try{ await navigator.clipboard.writeText(K.bella(K.chiave())); toast("Chiave copiata"); }catch(e){ if(ch.dataset.vista!=="1") vedi.click(); toast("Copiala a mano: ora è visibile"); } };
  $("#ct-qr").onclick=async()=>{ const q=$("#ct-qrbox"); if(!q.hidden){ q.hidden=true; return; }
    try{ if(!window.qrcode) await new Promise((ok,ko)=>{ const s=document.createElement("script"); s.src="js/vendor/qrcode.js"; s.onload=ok; s.onerror=ko; document.head.appendChild(s); });
      const c=window.qrcode(0,"M"); c.addData(collegamento()); c.make(); q.innerHTML=c.createSvgTag({cellSize:4,margin:4,scalable:true})+`<p>Inquadralo con la fotocamera dell'altro telefono. Chi lo fotografa entra nel tuo conto.</p>`; q.hidden=false; q.scrollIntoView({block:"nearest",behavior:"smooth"}); }
    catch(e){ toast("Non riesco a disegnare il codice: usa Copia"); } };
  $("#ct-manda").onclick=async()=>{ const testo=T("La mia chiave di MyAstro (da non condividere):")+" "+K.bella(K.chiave());
    try{ if(navigator.share){ await navigator.share({title:T("La mia chiave MyAstro"),text:testo,url:collegamento()}); return; } }catch(e){ if(e&&e.name==="AbortError") return; }
    try{ await navigator.clipboard.writeText(testo+"\n"+collegamento()); toast("Copiata: incollala in un messaggio a te stesso"); }catch(e){ toast("Usa Mostra e copiala a mano"); } };
  entraLega($("#view"));
  $("#ct-exp").onclick=()=>{ K.esporta(); toast("Copia scaricata"); };
  $("#ct-imp").onchange=async e=>{ const f=e.target.files[0]; if(!f) return; try{ await K.importa(f); sfx("win"); toast("Copia caricata"); location.hash="#/home"; location.reload(); }catch(x){ toast(K.ERR.file); } e.target.value=""; };
  MA.dueTocchi($("#ct-nuova"),async b=>{ b.disabled=true; try{ await K.cambiaChiave(); toast("Nuova chiave pronta: conservala"); U.route(); }catch(e){ toast(errore(e)); b.disabled=false; } },T("Cambiare? Tocca ancora"));
  MA.dueTocchi($("#ct-via"),async b=>{ b.disabled=true; try{ await K.eliminaTutto(true); }catch(e){ toast(errore(e)); b.disabled=false; return; } location.hash="#/benvenuto"; location.reload(); },T("Eliminare tutto? Tocca ancora")); };

/* ---------- nel benvenuto: "Ho già un conto" ---------- */
const ab=A.benvenuto; A.benvenuto=function(a){ ab&&ab(a); const onb=$("#onb"); if(!onb||!K.stato().disponibile) return;
  const metti=()=>{ const st=$(".step",onb); if(!st||$("#ct-gia",st)||!$("#o-v[autocomplete='given-name']",st)) return; const p=document.createElement("p"); p.className="ct-gia-r"; p.innerHTML=`<button type="button" class="ct-gia" id="ct-gia">${T("Ho già un conto")}</button>`; st.appendChild(p); $("#ct-gia",st).onclick=()=>K.apriEntra(); };
  metti(); new MutationObserver(metti).observe(onb,{childList:true}); };

/* ---------- pannello "I tuoi dati" del profilo e riga in fondo alle pagine ---------- */
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a); const v=$("#view"); if(!v) return;
  if(p==="profilo"){ const h=$("#x-exp",v); const pn=h&&h.closest(".panel"); if(pn&&!$(".ct-prof",pn)){ const s=K.stato(); const m=$("p.muted",pn);
      if(m) m.textContent=T(s.attivo?"Salvati su questo telefono e, cifrati, nel tuo conto online.":"Salvati solo su questo telefono. Attiva il salvataggio online per non perderli.");
      const r=$(".form-row",pn); if(r){ const x=$("#x-exp",r), d=$("#x-del",r); if(x) x.remove(); if(d) d.remove(); r.insertAdjacentHTML("beforeend",`<a class="btn ${s.attivo?"ghost":"gold"} ct-prof" href="#/conto">${T("Conto e salvataggio")}</a><a class="btn ghost" href="#/privacy">${T("Privacy e dati")}</a>`); } } }
  const f=$(".footer",v); if(f&&!f.dataset.ct){ f.dataset.ct="1"; [...f.childNodes].forEach(x=>{ if(x.nodeType!==3) return; ["I tuoi dati restano solo su questo dispositivo.",T("I tuoi dati restano solo su questo dispositivo.")].forEach(q=>{ if(x.nodeValue.includes(q)) x.nodeValue=x.nodeValue.replace(q," "); }); });
    f.insertAdjacentHTML("beforeend",`<span class="ct-piede"><a href="#/privacy">${T("Privacy e dati")}</a> · <a href="#/conto">${T("Conto e salvataggio")}</a></span>`); } };
})();
