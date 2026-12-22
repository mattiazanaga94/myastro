/* ===== MyAstro · Vivo: la base =====
   Tiene il conto di ciò che fai davvero (letture, pratiche, carte, giochi, diario) e lo offre
   alla guida, alle missioni di stagione, alla domanda a due e al riepilogo dell'anno.
   Tutto resta nello stato dell'app (campo "vv"), sul dispositivo. Nessun file storico viene toccato. */
(function(){
const U=MA.ui, esc=U.esc, X=MA.v27||{};
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const V=MA.vivo={};
const pad=n=>String(n).padStart(2,"0");
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const day=()=>iso(new Date());
const addDays=(d,n)=>{ const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const noon=d=>{ const x=new Date(d); x.setHours(12,0,0,0); return x; };
const parse=s=>{ const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d,12); };
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const rng=seed=>MA.rng(String(seed));
V.iso=iso; V.day=day; V.addDays=addDays; V.parse=parse; V.cap=cap; V.rng=rng; V.$=$; V.$$=$$;
V.DI={ariete:"dell'Ariete",toro:"del Toro",gemelli:"dei Gemelli",cancro:"del Cancro",leone:"del Leone",vergine:"della Vergine",bilancia:"della Bilancia",scorpione:"dello Scorpione",sagittario:"del Sagittario",capricorno:"del Capricorno",acquario:"dell'Acquario",pesci:"dei Pesci"};
V.fmt=(d,o)=>(typeof d==="string"?parse(d):d).toLocaleDateString("it-IT",o||{day:"numeric",month:"long"});

/* ---------- stato ---------- */
function st(){ const S=U.S(); const v=S.vv||(S.vv={});
  if(typeof v.xp!=="number") v.xp=0; v.st=v.st||{}; v.duo=v.duo||{d:{}}; v.duo.d=v.duo.d||{}; v.y=v.y||{};
  if(!v.day||v.day.k!==day()) v.day={k:day(),n:{},xp:{}};
  return v; }
/* più scritture nello stesso istante diventano una sola; se la pagina si chiude, si scrive subito */
let saveT=0; const flush=()=>{ if(!saveT) return; clearTimeout(saveT); saveT=0; try{ U.save(); }catch(e){} };
const save=()=>{ if(!saveT) saveT=setTimeout(flush,60); };
addEventListener("pagehide",flush); document.addEventListener("visibilitychange",()=>{ if(document.hidden) flush(); });
V.st=st; V.save=save; V.flush=flush;

/* ---------- chi ascolta ---------- */
const subs={};
V.on=(t,fn)=>{ (subs[t]=subs[t]||[]).push(fn); return fn; };
const emit=(t,d)=>(subs[t]||[]).forEach(f=>{ try{ f(d); }catch(e){} });
V.emit=emit;

/* ---------- la stagione vera: dove si trova il Sole ---------- */
const sunIdx=d=>{ const l=((MA.chart(d).pos.sole%360)+360)%360; return Math.floor(l/30); };
const seasonCache={};
V.season=function(date){ const d0=noon(date||new Date()), k=iso(d0); if(seasonCache[k]) return seasonCache[k];
  const i=sunIdx(d0); let s=d0, e=d0, g=0;
  while(g++<34&&sunIdx(addDays(s,-1))===i) s=addDays(s,-1); g=0;
  while(g++<34&&sunIdx(addDays(e,1))===i) e=addDays(e,1);
  const z=MA.zodiac[i], tot=Math.round((e-s)/864e5)+1, n=Math.round((d0-s)/864e5)+1;
  return seasonCache[k]={i,z,start:s,end:e,key:s.getFullYear()+"-"+z.id,total:tot,n,left:tot-n}; };
V.seasonState=function(key){ const v=st(); key=key||V.season().key; return v.st[key]||(v.st[key]={n:{},d:{},ch:[],done:{}}); };

/* ---------- livelli ---------- */
const need=L=>15*(L-1)*L;                       /* esperienza totale per arrivare al livello L */
V.level=xp=>{ let L=1; while(need(L+1)<=xp) L++; return L; };
V.levelInfo=function(xp){ xp=xp==null?st().xp:xp; const L=V.level(xp), a=need(L), b=need(L+1); return {L,xp,from:a,to:b,pct:Math.max(0,Math.min(1,(xp-a)/(b-a))),left:b-xp}; };

/* ---------- cosa conta, quanto vale, quanto al massimo in un giorno ---------- */
const K={
 visita:{xp:5,cap:5,l:"Sei qui"},
 saluto:{xp:3,cap:3,l:"L'hai salutata"},
 segno:{xp:3,cap:3,l:"Hai chiesto un segno"},
 lettura:{xp:3,cap:45,l:"Lettura",u:"min"},
 meditazione:{xp:4,cap:40,l:"Meditazione",u:"min"},
 carta:{xp:6,cap:18,l:"Carte"},
 cartag:{xp:2,cap:2,l:"Carta del giorno"},
 oracolo:{xp:5,cap:15,l:"Oracoli"},
 oroscopo:{xp:4,cap:4,l:"Oroscopo"},
 gioco:{xp:6,cap:24,l:"Giochi"},
 test:{xp:12,cap:24,l:"Test"},
 luna:{xp:8,cap:8,l:"Diario lunare"},
 sogno:{xp:8,cap:8,l:"Sogni"},
 ricordo:{xp:6,cap:12,l:"Ricordi"},
 sfida:{xp:10,cap:10,l:"Sfida di coppia"},
 duo:{xp:12,cap:12,l:"Domanda a due"},
 duo2:{xp:8,cap:8,l:"Risposta dell'altro"},
 live:{xp:10,cap:10,l:"Insieme a distanza"},
 baule:{xp:3,cap:9,l:"Bauli"},
 capitolo:{xp:6,cap:24,l:"Storia della stagione"},
 missione:{xp:1,cap:400,l:"Missioni"}
};
V.KINDS=K;

/* registra un'attività: n volte (o minuti), con dati facoltativi (es. la carta uscita) */
V.log=function(kind,n,data){ const k=K[kind]; if(!k) return 0; n=n==null?1:n; if(!(n>0)) return 0;
  const v=st(), today=day(), yr=today.slice(0,4), md=today.slice(5);
  v.day.n[kind]=(v.day.n[kind]||0)+n;
  const Y=v.y[yr]||(v.y[yr]={d:{},n:{},c:{}}); Y.d[md]=1; Y.n[kind]=(Y.n[kind]||0)+n;
  if(data&&data.card){ Y.c[data.card]=(Y.c[data.card]||0)+1; }
  if(data&&data.art){ Y.a=Y.a||[]; if(!Y.a.includes(data.art)&&Y.a.length<400) Y.a.push(data.art); }
  const sea=V.season(), ss=V.seasonState(sea.key); ss.n[kind]=(ss.n[kind]||0)+n; ss.d[today]=1;
  /* esperienza, con il tetto del giorno */
  const got=v.day.xp[kind]||0, gain=Math.max(0,Math.min(k.cap-got,(data&&data.xp!=null?data.xp:k.xp*n)));
  const before=V.level(v.xp);
  if(gain){ v.day.xp[kind]=got+gain; v.xp+=gain; }
  const after=V.level(v.xp);
  save();
  emit("log",{kind,n,data,gain});
  if(gain) emit("xp",{kind,gain,total:v.xp,level:after});
  if(after>before){ v.up=after; save(); emit("livello",{level:after,from:before}); }
  return gain; };
V.today=k=>st().day.n[k]||0;
V.todayXp=()=>Object.values(st().day.xp).reduce((a,b)=>a+b,0);
V.stats=()=>{ const v=st(); return {xp:v.xp,level:V.level(v.xp),guida:v.g||null,oggi:v.day,stagione:V.season().key,anno:v.y}; };

/* ---------- premi che passano dai bauli, se ci sono ---------- */
V.tz=()=>MA.tz||null;
/* i sigilli delle stagioni entrano nella collezione: si registrano una volta sola, quando i bauli sono caricati */
let tzReady=false;
V.tzInit=function(){ const t=MA.tz; if(tzReady||!t||!t.addSet||!t.addItems) return; tzReady=true;
  try{ t.addSet({id:"stagioni",n:"Sigilli delle stagioni",say:"Uno per ogni segno che attraversi insieme al Sole.",hue:38,link:"#/stagione",special:true});
    t.addItems(MA.zodiac.map(z=>({id:"sta-"+z.id,set:"stagioni",r:2,n:"Sigillo "+V.DI[z.id],el:z.element,segni:[z.id],d:"Si conquista vivendo fino in fondo la stagione "+V.DI[z.id]+": le sue missioni, la sua storia, il suo rito.",u:"Resta per sempre nella tua collezione e nella ruota delle stagioni.",link:"#/stagione/"+z.id,glyph:z.glyph,special:true})));
    (st().st?Object.keys(st().st):[]).forEach(k=>{ if(st().st[k].seal&&t.give&&t.has&&!t.has("sta-"+k.split("-")[1])) t.give("sta-"+k.split("-")[1]); });
  }catch(e){ console.warn("vivo tz",e); } };
V.reward=function(dust,chest,why,extra){ const t=MA.tz; if(!t) return false; V.tzInit(); let ok=false;
  try{ if(dust&&t.addDust){ t.addDust(dust,why||"MyAstro"); ok=true; } }catch(e){}
  try{ if(chest&&t.grantChest){ t.grantChest(chest,why||"",extra); ok=true; } }catch(e){}
  return ok; };

/* ---------- il conto dei giorni di fila ---------- */
V.streakOf=function(map,graceToday){ /* map: {data:qualcosa}; conta i giorni consecutivi fino a oggi (o ieri) */
  let d=new Date(), n=0; if(!map[iso(d)]){ if(!graceToday) return 0; d=addDays(d,-1); }
  while(map[iso(d)]){ n++; d=addDays(d,-1); } return n; };
V.bestRun=function(keys){ const s=[...keys].sort(); let best=0, run=0, prev=null;
  s.forEach(k=>{ const d=parse(k); run=(prev&&Math.round((d-prev)/864e5)===1)?run+1:1; if(run>best) best=run; prev=d; }); return best; };

/* ---------- tempo passato davvero su una pagina ---------- */
const READ=new Set("sapere libro zodiaco pianeti elementi numerologia chakra cristalli tradizioni storia scienza biblioteca archetipi eventi tema fengshui olistica mano stagione".split(" "));
const MED=new Set(["suoni","notte"]);
const GAME=new Set("giochi test sefossi fiducia intimita domande gruppo veggenza karma".split(" "));
const ORA=new Set("rune iching oracoli fondi futuro vitepassate fortuna sogni".split(" "));
let cur={page:null,arg:null,sec:0,min:0,flag:false}, lastTouch=Date.now(), medSec=0;
["pointerdown","keydown","wheel","touchmove","scroll"].forEach(ev=>addEventListener(ev,()=>{ lastTouch=Date.now(); },{passive:true,capture:true}));
const practiceOpen=()=>document.documentElement.classList.contains("prat-open")&&(cur.page==="sapere"||cur.page==="notte");
function tick(){ if(document.hidden||!U.S().profile) return; const awake=Date.now()-lastTouch<75000;
  if(practiceOpen()||(MED.has(cur.page)&&MA.audio&&MA.audio.on)){ medSec+=5; if(medSec>=60){ medSec-=60; V.log("meditazione",1); } return; }
  if(!awake) return; cur.sec+=5;
  if(READ.has(cur.page)&&(cur.arg||cur.page!=="sapere")){ const m=Math.floor(cur.sec/60); if(m>cur.min&&m<=20){ cur.min=m; V.log("lettura",1,cur.page==="sapere"&&cur.arg?{art:cur.arg}:null); } }
  else if(GAME.has(cur.page)&&!cur.flag&&cur.sec>=40){ cur.flag=true; V.log("gioco",1); }
  else if(ORA.has(cur.page)&&!cur.flag&&cur.sec>=30){ cur.flag=true; V.log("oracolo",1); }
  if(cur.page==="live"&&!cur.flag&&MA.live&&MA.live.st&&MA.live.st.game){ cur.flag=true; V.log("live",1); }
  diff(); }
setInterval(tick,5000);

/* ---------- ciò che le pagine storiche salvano: lo leggo per differenza ---------- */
const count=()=>{ const S=U.S(); return {luna:(S.diary||[]).length,sogno:(S.dreams||[]).length,sfida:Object.keys(S.sfide||{}).length,test:Object.keys(S.results||{}).length,ricordo:(Array.isArray(S.album)?S.album.length:Object.keys(S.album||{}).length)+(Array.isArray(S.capsule)?S.capsule.length:Object.keys(S.capsule||{}).length)}; };
let snap=null;
function diff(){ if(!U.S().profile) return; const c=count(); if(!snap){ snap=c; return; }
  Object.keys(c).forEach(k=>{ if(c[k]>snap[k]) V.log(k,c[k]-snap[k]); }); snap=c; }

/* le carte girate, ovunque si trovino */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest(".tcard"); if(!t||t.dataset.vv) return;
  setTimeout(()=>{ if(!t.classList.contains("flipped")||t.dataset.vv) return; t.dataset.vv=1; const im=t.querySelector("img[src*='img/tarot/']"); const m=im&&im.getAttribute("src").match(/tarot\/([^/.]+)\./);
    V.log("carta",1,m?{card:m[1]}:null); },80); },true);

/* ---------- menu, immagini, musica delle mie pagine ---------- */
const NAVADD=[["Il tuo cielo",1,[["guida","","La tua guida"],["stagione","","Stagione del segno"],["anno","","Il tuo anno"]]],["Coppia e amore",1,[["duo","","Domanda a due"]]]];
NAVADD.forEach(([g,at,items])=>{ const grp=U.NAV.find(x=>x[0]===g)||U.NAV[0]; items.forEach((it,i)=>{ if(!grp[1].some(x=>x[0]===it[0])) grp[1].splice(at+i,0,it); }); });
const abs=X.abs||(u=>u);
MA.IMG=MA.IMG||{};
Object.entries({guida:"img/bg/archetipi.jpg",stagione:"img/bg/zodiaco.jpg",duo:"img/bg2/coppia.jpg",anno:"img/bg2/mattino.jpg"}).forEach(([k,u])=>MA.IMG[k]=abs(u));
MA.FEATX=Object.assign(MA.FEATX||{},{
 guida:["Respira con lei|Respira","Chiedile un segno|segno","I suoi insegnamenti|insegnamenti","Le sue vesti|vesti"],
 stagione:["Le missioni|Missioni","La storia del segno|storia","La ruota dell'anno|ruota"],
 duo:["La domanda di oggi|domanda","Il vostro diario|diario"],
 anno:["Rivivi il tuo anno|anno"]});
if(MA.audio&&MA.audio.moodFor){ const mf=MA.audio.moodFor; MA.audio.moodFor=p=>({guida:"natura",stagione:"cosmo",duo:"amore",anno:"festa"})[p]||mf(p); }
/* un invito a due che arriva prima del profilo: ci torniamo appena fatto l'accesso */
try{ if(/^#\/duo\//.test(location.hash)&&!U.S().profile) sessionStorage.setItem("myastro.after",location.hash); }catch(e){}

/* ---------- dopo ogni pagina ---------- */
const ar=MA.afterRoute;
MA.afterRoute=function(page,arg){ ar&&ar(page,arg);
  try{ if(!U.S().profile) return;
    diff(); cur={page,arg,sec:0,min:0,flag:false}; medSec=0;
    if(!V.today("visita")) V.log("visita",1);
    if(page==="oroscopo"&&!V.today("oroscopo")) V.log("oroscopo",1);
    if(page==="home"){ if(!V.today("cartag")){ const p=U.me(), r=MA.rng(p.name+U.today()), c=U.deck[Math.floor(r()*78)]; V.log("cartag",1,{card:c.id}); } home(); }
    if(page==="sfide"||page==="coppia") bridge(page);
    if(page==="guida"||page==="stagione"||page==="duo"||page==="anno"){ const h=$("#view .page .hero"); if(h&&!arte()&&!$("#view .page>.vv-fregio")) h.insertAdjacentHTML("afterend",V.fregio()); V.vesti($("#view")); }
    if(page==="crediti"){ const v=$("#view"); if(v&&!$(".vv-cred",v)){ const d=document.createElement("div"); d.className="section panel vv-cred"; d.innerHTML=`<h2>Guide, stagioni e ornamenti</h2><p>Le sagome degli spiriti guida vengono da <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a> (Lorc, Delapouite e altri autori), con licenza Creative Commons BY 3.0, e sono state ridisegnate come costellazioni. Le date delle stagioni sono calcolate dalla posizione reale del Sole. Fregi e cantonali sono disegnati per MyAstro.</p>`; const f=$(".footer",v); f?f.before(d):v.appendChild(d); } }
    V.tzInit();
    emit("pagina",{page,arg});
  }catch(e){ console.warn("vivo",e); } };

/* ---------- la Home: la guida, la stagione, la domanda a due, l'anno ---------- */
function home(){ const host=$("#view .h27"); if(!host||$(".vv-home",host)) return; const anchor=$(".h27-dopo",host); if(!anchor) return;
  const v=st(), sea=V.season(), ss=V.seasonState(sea.key), p=U.me();
  const mis=V.missions?V.missions(sea):null, md=mis?mis.day.filter(m=>m.ok).length:0, mt=mis?mis.day.length:3;
  const duo=V.duoToday?V.duoToday():null, mo=new Date().getMonth(), yearOn=(mo===11||mo===0);
  const g=v.g, li=V.levelInfo();
  const guide=g&&V.creature
    ?`<a class="vv-h-guide" href="#/guida" style="--h:${V.creatureHue(g)}"><span class="vv-h-av">${V.creature({sp:g.sp,level:li.L,eq:g.eq,veste:g.ve,mini:true})}</span><span class="vv-h-tx"><small>${esc(g.name)} · livello ${li.L}</small><b>${esc(V.whisper?V.whisper(0,true):"Ti aspetta.")}</b><i class="vv-bar"><i style="--p:${li.pct}"></i></i></span></a>`
    :`<a class="vv-h-guide new" href="#/guida"><span class="vv-h-av"><span class="vv-spark"></span></span><span class="vv-h-tx"><small>La tua guida</small><b>C'è uno spirito che cammina con te. Lasciati riconoscere.</b></span></a>`;
  const pills=[
   `<a class="vv-h-pill" href="#/stagione" style="--hue:${(sea.i*30+20)%360}"><i>${sea.z.glyph}\uFE0E</i><span><small>Stagione ${esc(V.DI[sea.z.id])}</small><b>${md} di ${mt} missioni oggi</b></span></a>`,
   duo?`<a class="vv-h-pill" href="#/duo" style="--hue:8"><i>${duo.run||"∞"}</i><span><small>${duo.other?"Con "+esc(duo.other):"Domanda a due"}</small><b>${esc(duo.label)}</b></span></a>`:"",
   yearOn?`<a class="vv-h-pill" href="#/anno" style="--hue:38"><i>${new Date().getMonth()===0?new Date().getFullYear()-1:new Date().getFullYear()}</i><span><small>Il tuo anno</small><b>Rivivilo e condividilo</b></span></a>`:""].join("");
  anchor.insertAdjacentHTML("beforebegin",`<div class="vv-home">${guide}<div class="vv-h-pills">${pills}</div></div>`);
  V.mountCreatures&&V.mountCreatures(host); MA.scrub&&MA.scrub($(".vv-home",host)); }
V.home=home;

/* dalla sfida storica e dalla pagina coppia: un passaggio verso la domanda a due */
function bridge(page){ const pg=$("#view .page"); if(!pg||$(".vv-bridge",pg)) return; const d=V.duoToday?V.duoToday():null; if(!d) return;
  const html=`<a class="vv-bridge" href="#/duo"><small>Anche da lontano</small><b>La domanda di oggi, per voi due</b><span>${esc(d.label)}</span></a>`;
  const ref=page==="sfide"?$(".reveal",pg):$(".hero",pg); if(ref) ref.insertAdjacentHTML("afterend",html); }

/* ---------- ornamenti: fregi a penna e cantonali incisi, come nei frontespizi dell'Ottocento ---------- */
const FR=[["M170 22c14 0 20-12 34-12 10 0 16 6 16 12 0 6-5 10-10 9-5-1-6-7-2-9", 1.1], ["M176 24c12 8 30 10 46 6 16-4 30-8 44-8 10 0 20 2 30 0", 0.8], ["M232 20c6-8 16-10 24-6", 0.8], ["M262 30c6 4 14 4 20 0", 0.8]], CA=[["M2 78V26C2 12 12 2 26 2h52", 1.1], ["M8 78V30C8 17 17 8 30 8h48", 0.6], ["M14 46c0-18 14-32 32-32", 0.8], ["M20 20c8-3 15 3 13 10-2 6-10 7-13 2-2-4 1-8 5-7", 1.1], ["M14 46c4 2 8 0 9-4M46 14c2 4 0 8-4 9", 0.8]];
V.ORN={fregio:FR,canto:CA};
const arte=()=>!!(MA.fregi&&MA.fregi.fregio&&document.documentElement.classList.contains("arte"));
V.arte=arte;
const fgGo=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll(".vv-fg svg.fregio:not(.fg-go)").forEach(s=>s.classList.add("fg-go"))));
V.cornice=function(el,big){ if(!el||!arte()||el.querySelector(":scope>.crn")) return; const i=document.createElement("i"); i.className="crn"+(big?" g":""); i.setAttribute("aria-hidden","true"); el.appendChild(i); };
V.vesti=function(root){ if(!arte()||!root) return; root.querySelectorAll(".vv-sec>h2").forEach(h=>{ if(h.dataset.vvfg) return; h.dataset.vvfg=1; h.insertAdjacentHTML("afterend",V.fregio("sx")); });
  root.querySelectorAll(".vv-q,.vv-rito").forEach(c=>V.cornice(c)); fgGo(); };
V.fregio=function(cls){ if(arte()){ try{ const h=`<div class="fg-box vv-fg ${cls||""}" aria-hidden="true">${MA.fregi.fregio({w:cls==="pic"?180:230})}</div>`; fgGo(); return h; }catch(e){} }
  const half=FR.map(([d,w],i)=>`<path pathLength="1" d="${d}" stroke-width="${w}" style="--i:${i}"/>`).join("")+`<circle class="f" cx="300" cy="22" r="1.6"/><circle class="f" cx="312" cy="22" r=".9"/>`;
  return `<svg class="vv-fregio ${cls||""}" viewBox="0 0 320 44" aria-hidden="true"><g>${half}</g><g transform="translate(320 0) scale(-1 1)">${half}</g><path pathLength="1" d="M160 10l7 12-7 12-7-12z" stroke-width="1"/><path class="f" d="M160 16l3.5 6-3.5 6-3.5-6z"/></svg>`; };

/* ---------- account: come si uniscono i progressi di due telefoni dello stesso conto ---------- */
const mx=(a,b)=>{ const o=Object.assign({},a||{}); Object.keys(b||{}).forEach(k=>{ o[k]=Math.max(+o[k]||0,+b[k]||0); }); return o; };
const un=(a,b)=>Object.assign({},b||{},a||{});
V.merge=function(a,b){ if(!a||typeof a!=="object") return b; if(!b||typeof b!=="object") return a;
  const hi=(+b.xp||0)>(+a.xp||0)?b:a, o=JSON.parse(JSON.stringify(hi)); o.xp=Math.max(+a.xp||0,+b.xp||0);
  const ga=a.g, gb=b.g; o.g=ga&&gb?(String(ga.born||"9")<=String(gb.born||"9")?ga:gb):(ga||gb||null);
  o.st={}; new Set([...Object.keys(a.st||{}),...Object.keys(b.st||{})]).forEach(k=>{ const x=(a.st||{})[k]||{}, y=(b.st||{})[k]||{};
    o.st[k]={n:mx(x.n,y.n),d:un(x.d,y.d),ch:[...new Set([...(x.ch||[]),...(y.ch||[])])],done:un(x.done,y.done)}; const s=[x.seal,y.seal].filter(Boolean).sort()[0]; if(s) o.st[k].seal=s; });
  o.y={}; new Set([...Object.keys(a.y||{}),...Object.keys(b.y||{})]).forEach(k=>{ const x=(a.y||{})[k]||{}, y=(b.y||{})[k]||{}; o.y[k]={d:un(x.d,y.d),n:mx(x.n,y.n),c:mx(x.c,y.c)}; const ar=[...new Set([...(x.a||[]),...(y.a||[])])]; if(ar.length) o.y[k].a=ar.slice(0,400); });
  const da=a.duo||{d:{}}, db=b.duo||{d:{}}; if(da.cid&&db.cid&&da.cid!==db.cid) o.duo=JSON.parse(JSON.stringify(a.duo));
  else{ const dd={}; new Set([...Object.keys(da.d||{}),...Object.keys(db.d||{})]).forEach(k=>{ const x=(da.d||{})[k]||{}, y=(db.d||{})[k]||{}, e={}; ["a","b","ta","tb"].forEach(f=>{ const v=x[f]!==undefined&&x[f]!==""?x[f]:y[f]; if(v!==undefined) e[f]=v; }); dd[k]=e; });
    o.duo=Object.assign({},db,da,{d:dd,best:Math.max(+da.best||0,+db.best||0),mil:Math.max(+da.mil||0,+db.mil||0)}); const mie=[...new Set([da.me,db.me,...(da.mie||[]),...(db.mie||[])].filter(Boolean))].sort(); if(mie.length){ o.duo.me=mie[0]; o.duo.mie=mie; } }
  const ya=a.day||{}, yb=b.day||{}; if(ya.k===yb.k) o.day=Object.assign({},yb,ya,{n:mx(ya.n,yb.n),xp:mx(ya.xp,yb.xp),done:un(ya.done,yb.done),full:ya.full||yb.full}); else o.day=String(ya.k||"")>String(yb.k||"")?ya:yb;
  o.up=null; return o; };
(MA.CONTO_UNISCI=MA.CONTO_UNISCI||{})["myastro.v1#vv"]=V.merge;
window.addEventListener("ma:dati",()=>{ try{ const pg=(location.hash.split("/")[1]||""); if(["guida","stagione","duo","anno"].includes(pg)&&!document.documentElement.classList.contains("prat-open")) U.route(); }catch(e){} });
/* una riga per la notifica del giorno: solo quando c'è qualcosa di tuo da dire, e non tutti i giorni */
(MA.AVVISO_RIGHE=MA.AVVISO_RIGHE||[]).push(function(data,ctx){ try{ if(ctx&&ctx.lingua&&String(ctx.lingua).slice(0,2)!=="it") return ""; const v=st(), dt=new Date(data||Date.now()), n=Math.floor((isNaN(dt)?Date.now():+dt)/864e5);
    const r=V.duoRun?V.duoRun():null; if(r&&r.run>0&&v.duo.other&&n%2===0) return `Serie a due di ${r.run} ${r.run===1?"giorno":"giorni"}: oggi c'è una domanda nuova per te e ${v.duo.other}.`;
    if(v.g&&v.g.name&&n%3===0) return `${v.g.name} ti aspetta sotto il cielo di oggi.`; }catch(e){} return ""; });

/* ---------- piccoli aiuti condivisi dalle mie pagine ---------- */
V.sfx=n=>{ try{ MA.audio&&MA.audio.sfx&&MA.audio.sfx(n); }catch(e){} };
V.buzz=n=>{ try{ navigator.vibrate&&navigator.vibrate(n||8); }catch(e){} };
V.share=async function({title,text,url,file}){ /* condivisione del telefono, poi WhatsApp, poi copia */
  try{ if(file&&navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file],title,text:text+(url?" "+url:"")}); return "ok"; } }catch(e){ if(e&&e.name==="AbortError") return "no"; }
  try{ if(navigator.share&&!file){ await navigator.share({title,text,url}); return "ok"; } }catch(e){ if(e&&e.name==="AbortError") return "no"; }
  return "fallback"; };
V.wa=(text,url)=>"https://wa.me/?text="+encodeURIComponent(text+(url?" "+url:""));
V.copy=async t=>{ try{ await navigator.clipboard.writeText(t); return true; }catch(e){ try{ const a=document.createElement("textarea"); a.value=t; a.style.position="fixed"; a.style.opacity=0; document.body.appendChild(a); a.select(); const ok=document.execCommand("copy"); a.remove(); return ok; }catch(x){ return false; } } };
V.burst=function(el){ const b=document.createElement("span"); b.className="vv-burst"; (el||document.body).appendChild(b); setTimeout(()=>b.remove(),1400); };
})();
