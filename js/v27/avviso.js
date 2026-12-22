/* ===== MyAstro · la notifica del giorno =====
   All'ora scelta arriva un richiamo senza contenuto (Web Push); il testo lo scrive il telefono
   con i dati che ha già: dove si trova la Luna, la sua fase, il segno di chi legge.
   Se il push non è disponibile la notifica parte quando l'app è aperta. */
(function(){
const U=MA.ui, esc=U.esc, toast=U.toast, A=U.A, CFG=MA.CONTO_CFG||{};
const $=(s,r=document)=>r.querySelector(s);
const T=s=>MA.lingua&&MA.lingua.t?MA.lingua.t(s):s;
const LANG=()=>{ const l=MA.lingua&&MA.lingua.lang; return l==="en"||l==="de"?l:"it"; };
const DK="myastro.dev", DB="myastro-avviso", ORE=[6,7,8,9,10,12,18,21];
const dev=()=>{ try{ return JSON.parse(localStorage.getItem(DK)||"null")||{}; }catch(e){ return {}; } };
const imp=()=>dev().avviso||{on:false,ora:8};
function metti(o){ const d=dev(); d.avviso=o; localStorage.setItem(DK,JSON.stringify(d)); senti.forEach(f=>{ try{ f(); }catch(e){} }); }
const senti=new Set();
const giorno=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");

/* ---------- le parole, nelle tre lingue (servono anche ad app chiusa) ---------- */
const SEGNI={ariete:["Ariete","Aries","Widder"],toro:["Toro","Taurus","Stier"],gemelli:["Gemelli","Gemini","Zwillinge"],cancro:["Cancro","Cancer","Krebs"],leone:["Leone","Leo","Löwe"],vergine:["Vergine","Virgo","Jungfrau"],bilancia:["Bilancia","Libra","Waage"],scorpione:["Scorpione","Scorpio","Skorpion"],sagittario:["Sagittario","Sagittarius","Schütze"],capricorno:["Capricorno","Capricorn","Steinbock"],acquario:["Acquario","Aquarius","Wassermann"],pesci:["Pesci","Pisces","Fische"]};
const TXT={
 it:{entra:s=>`La Luna entra in ${s}`,sta:s=>`Luna in ${s}`,nuova:s=>`Luna nuova in ${s}`,piena:s=>`Luna piena in ${s}`,
  el:{fuoco:"Giornata di slancio: comincia ciò che rimandi.",terra:"Giornata concreta: cura una cosa alla volta.",aria:"Giornata di parole e incontri: scrivi a chi stai pensando.",acqua:"Giornata di sentimenti profondi: ascolta ciò che senti."},
  nuovaB:"È il momento di seminare un'intenzione.",pienaB:"Guarda che cosa è giunto a compimento.",tua:n=>`${n}, la Luna è nel tuo segno: oggi il cielo parla di te.`,
  fine:"Il tuo cielo di oggi ti aspetta.",gen:["Il tuo cielo di oggi","Luna, carta e oroscopo del giorno ti aspettano."]},
 en:{entra:s=>`The Moon enters ${s}`,sta:s=>`Moon in ${s}`,nuova:s=>`New Moon in ${s}`,piena:s=>`Full Moon in ${s}`,
  el:{fuoco:"A day of drive: start what you keep putting off.",terra:"A grounded day: tend to one thing at a time.",aria:"A day of words and encounters: write to the one on your mind.",acqua:"A day of deep feeling: listen to what you sense."},
  nuovaB:"Time to plant an intention.",pienaB:"See what has come to fullness.",tua:n=>`${n}, the Moon is in your sign: today the sky speaks of you.`,
  fine:"Your sky for today is waiting.",gen:["Your sky today","Moon, card and horoscope of the day are waiting for you."]},
 de:{entra:s=>`Der Mond wechselt ins Zeichen ${s}`,sta:s=>`Mond im Zeichen ${s}`,nuova:s=>`Neumond im Zeichen ${s}`,piena:s=>`Vollmond im Zeichen ${s}`,
  el:{fuoco:"Ein Tag voller Schwung: Beginne, was du aufschiebst.",terra:"Ein bodenständiger Tag: Widme dich einer Sache nach der anderen.",aria:"Ein Tag der Worte und Begegnungen: Schreib dem Menschen, an den du denkst.",acqua:"Ein Tag tiefer Gefühle: Höre auf das, was du spürst."},
  nuovaB:"Zeit, eine Absicht zu säen.",pienaB:"Schau, was sich erfüllt hat.",tua:n=>`${n}, der Mond steht in deinem Zeichen: Heute spricht der Himmel von dir.`,
  fine:"Dein Himmel von heute wartet auf dich.",gen:["Dein Himmel heute","Mond, Karte und Tageshoroskop warten auf dich."]}};
const nomeSegno=(id,l)=>(SEGNI[id]||[id])[l==="en"?1:l==="de"?2:0]||id;

/* ---------- il cielo di un giorno ---------- */
function cielo(d){ const a=new Date(d.getFullYear(),d.getMonth(),d.getDate()), b=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);
  const ca=MA.chart(a).pos, cb=MA.chart(b).pos, n=x=>((x%360)+360)%360, sa=MA.signOf(ca.luna).z, sb=MA.signOf(cb.luna).z;
  const ea=n(ca.luna-ca.sole), eb=n(cb.luna-cb.sole);
  return {segno:sb, entra:sa.id!==sb.id, nuova:ea>300&&eb<60, piena:ea<180&&eb>=180}; }
function testo(d,lingua){ d=d||new Date(); const l=lingua||LANG(), X=TXT[l], c=cielo(d), s=nomeSegno(c.segno.id,l), p=U.S().profile, io=p&&p.birth?U.me():null;
  const t=c.nuova?X.nuova(s):c.piena?X.piena(s):c.entra?X.entra(s):X.sta(s);
  let b=c.nuova?X.nuovaB:c.piena?X.pienaB:io&&io.z.id===c.segno.id?X.tua(p.name):X.el[c.segno.element]||"";
  const righe=[]; (MA.AVVISO_RIGHE||[]).forEach(f=>{ try{ const r=f(d,{lingua:l,luna:c.segno.id,entra:c.entra,nuova:c.nuova,piena:c.piena}); if(r&&typeof r==="string") righe.push(T(r)); }catch(e){} });
  b=(b+" "+(righe[0]||X.fine)).trim(); if(b.length>170) b=b.slice(0,168).replace(/\s+\S*$/,"")+"…";
  return {t,b}; }

/* ---------- quello che serve ad app chiusa: i testi dei prossimi giorni, in una piccola memoria a parte ---------- */
function db(){ return new Promise((ok,no)=>{ const r=indexedDB.open(DB,1); r.onupgradeneeded=()=>r.result.createObjectStore("kv"); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); }); }
async function scriviDb(k,v){ try{ const d=await db(); await new Promise((ok,no)=>{ const t=d.transaction("kv","readwrite"); v===undefined?t.objectStore("kv").delete(k):t.objectStore("kv").put(v,k); t.oncomplete=ok; t.onerror=()=>no(t.error); }); d.close(); }catch(e){} }
const vuoto=()=>{ const l=LANG(); return {lingua:l,giorni:{},gen:TXT[l].gen,fatto:Date.now()}; };
async function aggiorna(){ const s=imp(); if(!s.on||!U.S().profile){ await scriviDb("ctx",vuoto()); return; }
  const l=LANG(), giorni={}, o=new Date(); for(let i=0;i<21;i++){ const d=new Date(o.getFullYear(),o.getMonth(),o.getDate()+i); try{ giorni[giorno(d)]=testo(d,l); }catch(e){} }
  await scriviDb("ctx",{lingua:l,giorni,gen:TXT[l].gen,fatto:Date.now()}); }

/* ---------- attivare, spegnere, provare ---------- */
const haNotifiche=()=>"Notification" in window;
const haPush=()=>haNotifiche()&&"serviceWorker" in navigator&&"PushManager" in window&&!!CFG.vapid&&window.isSecureContext===true;
const iPhone=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const installata=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const b64=s=>{ s=s.replace(/-/g,"+").replace(/_/g,"/"); const r=atob(s+"=".repeat((4-s.length%4)%4)); return Uint8Array.from(r,c=>c.charCodeAt(0)); };
const entro=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("tempo")),ms))]);
const fuso=()=>{ try{ return Intl.DateTimeFormat().resolvedOptions().timeZone||"Europe/Rome"; }catch(e){ return "Europe/Rome"; } };
async function iscrivi(ora){ if(!haPush()) return null; const reg=await entro(navigator.serviceWorker.ready,6000); const opz={userVisibleOnly:true,applicationServerKey:b64(CFG.vapid)};
  let sub=await reg.pushManager.getSubscription();
  if(!sub){ try{ sub=await reg.pushManager.subscribe(opz); }catch(e){ const v=await reg.pushManager.getSubscription(); if(v){ await v.unsubscribe(); sub=await reg.pushManager.subscribe(opz); } else throw e; } }
  const r=await MA.conto_rpc("ma_push_iscrivi",{p_endpoint:sub.endpoint,p_lingua:LANG(),p_ora:ora,p_fuso:fuso()});
  if(!r||!r.ok) throw new Error((r&&r.err)||"rete"); return sub.endpoint; }
function err(c){ const e=new Error(c); e.codice=c; return e; }
async function accendi(ora){ ora=Math.max(0,Math.min(23,ora==null?imp().ora:+ora));
  if(!haNotifiche()) throw err("supporto");
  const p=Notification.permission==="granted"?"granted":await Notification.requestPermission(); if(p!=="granted") throw err("permesso");
  let ep=null; try{ ep=await iscrivi(ora); }catch(e){ ep=null; }
  metti({on:true,ora,ep,sinc:giorno(new Date()),ult:imp().ult||null}); await aggiorna(); return {push:!!ep}; }
async function spegni(silenzioso){ const s=imp();
  try{ if(s.ep) await MA.conto_rpc("ma_push_togli",{p_endpoint:s.ep}); }catch(e){}
  try{ if("serviceWorker" in navigator){ const reg=await entro(navigator.serviceWorker.ready,3000), sub=await reg.pushManager.getSubscription(); if(sub) await sub.unsubscribe(); } }catch(e){}
  metti({on:false,ora:s.ora||8}); await scriviDb("ctx",vuoto()); if(!silenzioso) toast(T("Notifica spenta")); }
async function mostra(x){ const o={body:x.b,icon:"img/icon-192.png",badge:"img/icon-192.png",tag:"myastro-giorno",lang:LANG()};
  try{ if("serviceWorker" in navigator){ const reg=await entro(navigator.serviceWorker.ready,3000); await reg.showNotification(x.t,o); return; } }catch(e){}
  new Notification(x.t,o); }
async function prova(){ if(!haNotifiche()) throw err("supporto"); if(Notification.permission!=="granted"){ const p=await Notification.requestPermission(); if(p!=="granted") throw err("permesso"); }
  const s=imp(); await aggiorna();
  if(s.on&&s.ep){ try{ const r=await fetch(CFG.url+"/functions/v1/ma-avviso",{method:"POST",headers:{"Content-Type":"application/json",apikey:CFG.key},body:JSON.stringify({prova:s.ep})}); const j=await r.json(); if(j&&j.ok) return {push:true}; }catch(e){} }
  await mostra(testo()); return {push:false}; }

/* ad app aperta: se il push non c'è, la notifica parte da qui, una volta al giorno */
async function giro(){ const s=imp(); if(!s.on||!U.S().profile||!haNotifiche()||Notification.permission!=="granted") return; const o=new Date(), g=giorno(o);
  if(s.ep&&s.sinc!==g&&navigator.onLine){ let ep=null; try{ ep=await iscrivi(s.ora); }catch(e){ ep=s.ep; } metti({...imp(),ep,sinc:g}); aggiorna(); }
  if(!imp().ep&&o.getHours()>=s.ora&&s.ult!==g){ metti({...imp(),ult:g}); try{ await mostra(testo(o)); }catch(e){} } }
setInterval(giro,60000); setTimeout(giro,5000); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) giro(); });
/* chi aveva il vecchio promemoria lo ritrova acceso alla stessa ora */
setTimeout(()=>{ const st=U.S(), n=st&&st.notif; if(n){ const ora=parseInt(String(n.time||"8").slice(0,2),10)||8; st.notif=null; U.save(); if(!imp().on){ metti({on:true,ora,ep:null}); if(haNotifiche()&&Notification.permission==="granted") accendi(ora).catch(()=>{}); } } aggiorna(); },2500);
addEventListener("ma:dati",()=>aggiorna());

/* ---------- il pannello nella pagina "Il mio mattino" ---------- */
const MSG={supporto:"Questo browser non mostra notifiche. Su iPhone aggiungi prima MyAstro alla schermata Home.",permesso:"Le notifiche sono bloccate: riattivale dalle impostazioni del telefono per MyAstro."};
function pannello(){ const s=imp(), x=testo(), ios=iPhone()&&!installata(), bloccate=haNotifiche()&&Notification.permission==="denied";
  return `<h2>${T("Notifica del giorno")}</h2><p class="muted">${T("Ogni giorno, all'ora che scegli, il cielo ti scrive: dove si trova la Luna e che cosa ti aspetta.")}</p>
   <div class="av-ant" aria-label="${esc(T("Anteprima della notifica di oggi"))}"><img src="img/icon-192.png" alt="" width="40" height="40"><b>${esc(x.t)}</b><span>${esc(x.b)}</span></div>
   <div class="av-stato" role="status">${s.on?`${T("Attiva alle")} ${s.ora}:00 · ${s.ep?T("arriva anche ad app chiusa"):T("arriva quando MyAstro è aperta")}`:T("Spenta")}</div>
   <div class="av-ore" role="group" aria-label="${esc(T("A che ora"))}">${ORE.map(o=>`<button class="btn ghost" type="button" data-ora="${o}" aria-pressed="${o===s.ora}">${o}:00</button>`).join("")}</div>
   <div class="ct-row"><button class="btn gold" id="av-on" type="button">${s.on?T("Aggiorna l'ora"):T("Attiva la notifica")}</button><button class="btn ghost" id="av-prova" type="button">${T("Prova ora")}</button>${s.on?`<button class="btn ghost" id="av-off" type="button">${T("Spegni")}</button>`:""}</div>
   ${bloccate?`<p class="lg-manca">${T(MSG.permesso)}</p>`:""}
   ${ios?`<p class="muted" style="margin-top:14px">${T("Su iPhone le notifiche arrivano solo se MyAstro è sulla schermata Home:")}</p><ol class="av-passi"><li>${T("In Safari tocca")} <b>${T("Condividi")}</b></li><li>${T("Scegli")} <b>${T("Aggiungi alla schermata Home")}</b></li><li>${T("Apri MyAstro dalla nuova icona e attiva qui la notifica")}</li></ol>`:""}
   <p class="muted ct-fine">${T("Per farla arrivare conserviamo solo l'indirizzo di consegna del tuo browser, l'ora, il fuso e la lingua. Il testo lo scrive il tuo telefono.")}</p>`; }
function lega(box){ let ora=imp().ora; const disegna=()=>{ if(!box.isConnected) return; box.innerHTML=pannello(); lega(box); if(MA.lingua&&MA.lingua.walk) MA.lingua.walk(box); };
  box.querySelectorAll("[data-ora]").forEach(b=>b.onclick=()=>{ ora=+b.dataset.ora; box.querySelectorAll("[data-ora]").forEach(x=>x.setAttribute("aria-pressed",x===b)); });
  const on=$("#av-on",box), pr=$("#av-prova",box), off=$("#av-off",box);
  on.onclick=async()=>{ on.disabled=true; try{ const r=await accendi(ora); toast(r.push?T("Notifica attiva: arriva anche ad app chiusa"):T("Notifica attiva quando MyAstro è aperta")); }catch(e){ toast(T(MSG[e.codice]||MSG.supporto)); } disegna(); };
  pr.onclick=async()=>{ pr.disabled=true; try{ const r=await prova(); toast(r.push?T("In arrivo tra qualche secondo"):T("Eccola")); }catch(e){ toast(T(MSG[e.codice]||MSG.supporto)); } pr.disabled=false; };
  if(off) off.onclick=async()=>{ off.disabled=true; await spegni(); disegna(); }; }
const am=A.mattino; A.mattino=function(a){ am&&am(a); const v=$("#nt-on"); const box=v&&v.closest(".panel"); if(!box) return; box.classList.add("av-pan"); box.innerHTML=pannello(); lega(box); };

MA.avviso={stato:()=>{ const s=imp(); return {on:!!s.on,ora:s.ora,push:!!s.ep,supporto:haNotifiche(),permesso:haNotifiche()?Notification.permission:"no"}; },accendi,spegni,prova,testo,aggiorna,ascolta:f=>{ senti.add(f); return ()=>senti.delete(f); }};
})();
