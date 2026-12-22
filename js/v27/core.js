/* ===== MyAstro 2027 · guscio dell'app =====
   Barra in alto, dock in basso, menu con ricerca, passaggi tra le pagine.
   Sostituisce pages5.js, menu.js e fx.js della versione precedente. */
(function(){
const U=MA.ui, esc=U.esc, root=document.documentElement;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const REDUCE=matchMedia("(prefers-reduced-motion: reduce)").matches;
const abs=u=>{ try{ return new URL(u,location.href).href; }catch(e){ return u; } };
const pageOf=h=>((h||location.hash).replace(/^[^#]*#\/?/,"")||"home").split("/")[0]||"home";
MA.v27={REDUCE,abs,pageOf};

/* ---------- foto di ogni sezione ---------- */
const BG2="album anima benvenuto capsula coppia default domande elementi eventi fengshui fiducia fortuna futuro giochi gruppo home iching intimita karma live luna mandala mattino notte oracoli oroscopo pianeti profilo rune sefossi sfide sogni suoni tarocchi tema test veggenza vitepassate".split(" ");
MA.IMG=MA.IMG||{}; BG2.forEach(k=>MA.IMG[k]="img/bg2/"+k+".jpg");
Object.entries({zodiaco:"zodiaco",numerologia:"numerologia",chakra:"chakra",mano:"mano",fondi:"mano",archetipi:"archetipi",cristalli:"cristalli",olistica:"olistica",tradizioni:"tradizioni",storia:"storia",scienza:"scienza",biblioteca:"storia",sapere:"storia",crediti:"default"}).forEach(([k,v])=>{ if(!MA.IMG[k]) MA.IMG[k]=BG2.includes(v)?"img/bg2/"+v+".jpg":"img/bg/"+v+".jpg"; });
Object.keys(MA.IMG).forEach(k=>MA.IMG[k]=abs(MA.IMG[k]));
const thumb=u=>/img\/(bg2|bg)\/[^/]+\.jpg$/.test(u||"")?u.replace(/\/([^/]+\.jpg)$/,"/s/$1"):u;
MA.v27.thumb=thumb;

/* ---------- niente emoji: restano solo i simboli astrologici ---------- */
const KEEP=/^[\u2648-\u2653\u2609\u263D\u263E\u263F\u2640\u2642-\u2647\u260A\u260B\u2726\u2727\u2605\u2606\u262F\u26CE]/;
const EMO=/(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[\u{1F3FB}-\u{1F3FF}])(?:\uFE0F|\uFE0E|\u20E3|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu;
const clean=t=>String(t).replace(/[\u{1F700}-\u{1F77F}]/gu,"").replace(EMO,m=>KEEP.test(m)?m[0]+"\uFE0E":"").replace(/\uFE0F/g,"");
const SKIP=new Set(["SCRIPT","STYLE","TEXTAREA","INPUT","CODE"]);
/* i pulsanti dicono solo l'azione: via stelline e frecce in coda */
function trim(n){ const p=n.parentElement, v=n.nodeValue; if(!p||!v||!/[\u2726\u2727\u2192]/.test(v)||!p.closest("button,.btn,a")) return; const c=v.replace(/\s*[\u2726\u2727\u2192]\uFE0E?\s*$/,"").replace(/^\s*[\u2726\u2727]\uFE0E?\s+/,""); if(c!==v&&c.trim()) n.nodeValue=c; }
function fix(n){ trim(n); const v=n.nodeValue; if(!v) return; EMO.lastIndex=0; if(!EMO.test(v)&&!/[\u{1F700}-\u{1F77F}]/u.test(v)) return; EMO.lastIndex=0; const c=clean(v); if(c===v) return; n.nodeValue=c; const p=n.parentElement;
  if(p&&!c.trim()&&!p.textContent.trim()&&!p.querySelector("img,svg,canvas,input,select,textarea")) p.classList.add("ma-empty"); }
function scrub(el){ if(!el) return; if(el.nodeType===3){ fix(el); return; } if(el.nodeType!==1||SKIP.has(el.tagName)) return;
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>SKIP.has(n.parentNode&&n.parentNode.tagName)?2:1}); const L=[]; while(w.nextNode()) L.push(w.currentNode); L.forEach(fix);
  el.querySelectorAll&&el.querySelectorAll("[placeholder],[title]").forEach(e=>["placeholder","title"].forEach(a=>{ const v=e.getAttribute(a); EMO.lastIndex=0; if(v&&EMO.test(v)) e.setAttribute(a,clean(v)); })); }
MA.scrub=scrub; MA.v27.clean=clean;
/* anche nei disegni (carta personale, stemma di coppia) i segni restano simboli, non emoji */
["fillText","strokeText"].forEach(k=>{ const f=CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k]=function(t,...r){ return f.call(this,typeof t==="string"?clean(t):t,...r); }; });
new MutationObserver(ms=>ms.forEach(m=>{ if(m.type==="characterData") fix(m.target); else m.addedNodes.forEach(scrub); })).observe(document.body,{childList:true,subtree:true,characterData:true});

/* ---------- i sette mondi: colore, atmosfera, foto ---------- */
const WORLDS=[
 {k:"cielo",hue:266,mode:1,img:"home",say:"Oroscopo, tema natale, Luna, eventi"},
 {k:"insieme",hue:212,mode:4,img:"live",say:"Fino a 6 telefoni in diretta"},
 {k:"coppia",hue:8,mode:3,img:"coppia",say:"Sinastria, sfide, album, intimità"},
 {k:"giochi",hue:62,mode:5,img:"giochi",say:"Test, giochi, fortuna, gruppo"},
 {k:"oracoli",hue:312,mode:0,img:"tarocchi",say:"Tarocchi, rune, I Ching, sogni"},
 {k:"conoscenza",hue:172,mode:2,img:"pianeti",say:"Zodiaco, pianeti, numeri, chakra"},
 {k:"mondo",hue:38,mode:6,img:"tradizioni",say:"Tradizioni, storia, scienza, libri"}];
const worldOf=id=>{ const i=U.NAV.findIndex(g=>g[1].some(x=>x[0]===id)); return i<0?0:Math.min(i,WORLDS.length-1); };
MA.v27.WORLDS=WORLDS; MA.v27.worldOf=worldOf;
const labelOf=id=>{ for(const g of U.NAV) for(const x of g[1]) if(x[0]===id) return clean(x[2]).trim(); return ""; };
MA.v27.labelOf=labelOf;

/* ---------- icone ---------- */
const IC={
 home:'<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M5.6 18.4l1.7-1.7M16.7 7.3l1.7-1.7"/>',
 card:'<rect x="6.5" y="3.5" width="11" height="17" rx="2"/><path d="M12 8.2l2.1 3.8-2.1 3.8L9.9 12z"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r=".9" fill="currentColor"/><circle cx="15" cy="15" r=".9" fill="currentColor"/><circle cx="15" cy="9" r=".9" fill="currentColor"/><circle cx="9" cy="15" r=".9" fill="currentColor"/>',
 live:'<circle cx="8.5" cy="9" r="2.8"/><circle cx="16" cy="10" r="2.3"/><path d="M3.2 19c.7-3 2.7-4.6 5.3-4.6s4.6 1.6 5.3 4.6M14.8 15c2.7-.5 4.9.9 5.9 4"/>',
 two:'<circle cx="9" cy="12" r="5.2"/><circle cx="15" cy="12" r="5.2"/>',
 back:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>',
 go:'<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
 sndOn:'<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>',
 sndOff:'<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M16 9.5l4.5 5M20.5 9.5l-4.5 5"/>'};
const svg=(k,c="")=>`<svg class="x-i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
MA.v27.svg=svg;

/* ---------- struttura: barra, dock, menu ---------- */
const DOCK=[["home","home","Oggi",0],["tarocchi","card","Oracoli",4],["giochi","dice","Giochi",3],["live","live","Insieme",1],["coppia","two","Coppia",2]];
document.body.insertAdjacentHTML("beforeend",`
<div class="x-veil" aria-hidden="true"></div>
<header class="x-top" id="x-top">
  <button class="x-btn x-back" id="x-back" aria-label="Indietro">${svg("back")}</button>
  <a class="x-wm" href="#/home" aria-label="MyAstro, vai a Oggi">MyAstro</a>
  <div class="x-title" id="x-title" aria-hidden="true"></div>
  <button class="x-btn" id="x-snd" aria-label="Musica" aria-pressed="false"></button>
  <button class="x-btn x-burger" id="x-menu" aria-label="Apri il menu" aria-haspopup="dialog" aria-expanded="false"><i></i><i></i></button>
</header>
<nav class="x-dock" id="x-dock" aria-label="Sezioni principali"><span class="x-dock-light" aria-hidden="true"></span>${DOCK.map(([id,ic,l])=>`<a href="#/${id}" data-t="${id}">${svg(ic)}<span>${l}</span></a>`).join("")}</nav>
<div class="x-uni" id="x-uni" role="dialog" aria-modal="true" aria-label="Tutto MyAstro" hidden>
  <div class="x-uni-head">
    <label class="x-q">${svg("search")}<input id="x-q" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Cerca: mano, amore, Luna, caffè" aria-label="Cerca in MyAstro"></label>
    <button class="x-btn" id="x-close" aria-label="Chiudi il menu">${svg("close")}</button>
  </div>
  <div class="x-tabs" id="x-tabs" role="tablist" aria-label="Mondi"></div>
  <div class="x-uni-body" id="x-uni-body"></div>
</div>`);
const top=$("#x-top"), dock=$("#x-dock"), uni=$("#x-uni"), body=$("#x-uni-body"), tabs=$("#x-tabs"), q=$("#x-q"), mbtn=$("#x-menu");

/* ---------- funzioni dentro ogni sezione: "Etichetta|testo da cercare nella pagina" ---------- */
const FEAT={
 home:["Carta del giorno","La Luna di oggi|@a[href=\"#/luna\"]","Oggi per te","Prossimo evento"],
 mattino:["Promemoria del mattino","Widget sulla Home|schermata Home"],
 luna:["Prossimi 30 giorni","Diario lunare"],
 eventi:["Calendario degli eventi|Eventi astrali","Solstizi ed equinozi|Solstizio","Eclissi|Eclissi","Stelle cadenti|Perseidi"],
 notte:["Orione","Orsa Maggiore","Cassiopea","Pleiadi","Lira","Cigno","Scorpione","Andromeda"],
 profilo:["Badge","Carta tarocca personale","I tuoi dati"],
 anima:["Raccontati in 16 domande|16 domande"],
 coppia:["Sinastria e compatibilità|Il partner","Test d'intesa","Attività di coppia"],
 capsula:["Le vostre capsule"],
 live:["Test d'intesa|","Chi è più probabile|","Quanto mi conosci|","Test insieme|","Se fossi…|","Fiducia e amore|","Telepatia|","Tarocchi condivisi|","Ruota della fortuna|","Dadi e moneta|","Domande profonde|"],
 giochi:["Chi è più probabile","Quanto mi conosci","Ruota della fortuna","Il più fortunato oggi|più fortunato","Moneta del destino","Carta alta del destino","Dadi della sfida"],
 fortuna:["Palla di cristallo","Biscotto della fortuna","Numeri fortunati","Superstizioni"],
 gruppo:["Membri del gruppo|Membri","Giochi di gruppo"],
 oracoli:["Lenormand","Geomanzia","Ogham","Tzolk'in maya|Tzolk"],
 veggenza:["Carte Zener","Precognizione","Il pendolo","Scrying","Strumenti dei medium","Ricerca psichica"],
 futuro:["Linea del tempo","Altre dimensioni","Futuro di coppia"],
 sogni:["Diario dei sogni"],
 tarocchi:["Stese e letture|Stesa","Enciclopedia delle carte"],
 rune:["Le 24 rune"],
 zodiaco:["Ariete","Toro","Gemelli","Cancro","Leone","Vergine","Bilancia","Scorpione","Sagittario","Capricorno","Acquario","Pesci"],
 pianeti:["Sole","Luna","Venere","Marte","Saturno","Nodi lunari","Le 12 case","Gli aspetti"],
 elementi:["Fuoco","Terra","Aria","Acqua","Wu Xing cinese|Wu Xing","Zodiaco cinese"],
 mano:["Lettura guidata","I monti","Le rascette"],
 archetipi:["Enneagramma","I 12 archetipi","Animali guida"],
 cristalli:["Ametista","Quarzo rosa","Ossidiana","Rituali della fortuna"],
 mandala:["Il tuo mandala","Il tuo sigillo"],
 fengshui:["Colori fortunati","Numero Kua","Mappa Bagua"],
 olistica:["Il tuo dosha|dosha","Biorritmi"],
 suoni:["Frequenze solfeggio|396","Campane tibetane","Respiro 4-7-8|4-7-8"],
 tradizioni:["Jyotish indiano|Jyotish","Buddismo","Kabbalah","Taoismo","Maya e Aztechi","Antico Egitto","Celti e Norreni"],
 scienza:["Test di Carlson|Carlson","Effetto Barnum","Precessione","Perché ci crediamo"],
 biblioteca:["Classici dell'astrologia","Tarocchi e oracoli","Testi sacri"],
 crediti:["Immagini","Dati e calcoli"]};
function feats(id){ const f=(FEAT[id]||(MA.FEATX&&MA.FEATX[id])||[]).map(s=>{ const [l,j]=s.split("|"); return {l,j:j||l,h:"#/"+id}; });
  if(id==="test"&&MA.TESTS) return MA.TESTS.map(t=>({l:clean(t.n).split(/ [–-] /)[0].trim(),h:"#/test/"+t.id,j:""})).concat(f);
  return f; }
MA.v27.feats=feats;

/* ---------- menu ---------- */
let built=false, lastFocus=null;
function build(){ built=true;
  tabs.innerHTML=U.NAV.map(([g],i)=>`<button role="tab" data-w="${i}" style="--hue:${WORLDS[Math.min(i,6)].hue}">${esc(clean(g))}</button>`).join("");
  body.innerHTML=`<div id="x-worlds">${U.NAV.map(([g,items],i)=>{ const W=WORLDS[Math.min(i,6)];
    return `<section class="x-world" data-w="${i}" style="--hue:${W.hue}" aria-label="${esc(clean(g))}">
      <header class="x-world-h" style="--img:url('${thumb(MA.IMG[W.img]||MA.IMG.default)}')"><h2>${esc(clean(g))}</h2><p>${esc(W.say)}</p></header>
      ${items.map(([id,,lab])=>{ const fs=feats(id), L=clean(lab).trim();
        return `<div class="x-item" data-id="${id}"><a class="x-row" href="#/${id}"><img src="${thumb(MA.IMG[id]||MA.IMG.default)}" alt="" loading="lazy" decoding="async" width="56" height="56"><span class="x-row-t"><b>${esc(L)}</b>${fs.length?`<small>${esc(fs.slice(0,3).map(f=>f.l).join(", "))}</small>`:""}</span>${svg("go","x-go")}</a>
        ${fs.length?`<div class="x-feats">${fs.map(f=>`<a href="${f.h}" data-j="${esc(f.j||"")}">${esc(f.l)}</a>`).join("")}</div>`:""}</div>`; }).join("")}
    </section>`; }).join("")}</div><div id="x-results" hidden></div>`;
  /* la linguetta del mondo che stai guardando */
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting) markTab(+e.target.dataset.w); }),{root:body,rootMargin:"-20% 0px -70% 0px"});
  $$(".x-world",body).forEach(s=>io.observe(s)); }
function markTab(i){ $$("button",tabs).forEach(b=>{ const on=+b.dataset.w===i; b.classList.toggle("on",on); b.setAttribute("aria-selected",on); if(on&&uni.classList.contains("on")) b.scrollIntoView({block:"nearest",inline:"center",behavior:REDUCE?"auto":"smooth"}); }); }
function showWorld(i,smooth){ const s=$(`.x-world[data-w="${i}"]`,body); if(!s) return; body.scrollTo({top:s.offsetTop-4,behavior:smooth&&!REDUCE?"smooth":"auto"}); markTab(i); }
function results(v){ const R=$("#x-results"), W=$("#x-worlds"); const on=v.trim().length>=2; R.hidden=!on; W.hidden=on; tabs.classList.toggle("off",on); if(!on) return;
  const r=MA.search?MA.search(v):[]; body.scrollTop=0;
  if(!r.length){ R.innerHTML=`<p class="x-none">Niente per «${esc(v)}». Prova con una parola sola: mano, amore, Luna, caffè, Shiva.</p>`; return; }
  const grp=[["sez","Sezioni"],["sap","Nel Sapere"],["obj","Carte, segni e pietre"]];
  R.innerHTML=grp.map(([k,n])=>{ const it=r.filter(x=>x.e.k===k); if(!it.length) return "";
    return `<section class="x-res"><h3>${n}</h3>${it.slice(0,k==="sez"?12:14).map(x=>`<a class="x-hit" href="${x.e.h}" data-j="${esc(x.e.j||v)}"><b>${esc(x.e.t)}</b><small>${esc(clean(x.e.g))}</small>${x.sn?`<p>${x.sn}</p>`:""}</a>`).join("")}</section>`; }).join(""); }
function open(w){ if(uni.classList.contains("on")) return; if(!built) build(); lastFocus=document.activeElement; q.value=""; results("");
  $$(".x-item.here",body).forEach(e=>e.classList.remove("here")); const cur=pageOf(), it=$(`.x-item[data-id="${cur}"]`,body); if(it) it.classList.add("here");
  uni.hidden=false; void uni.offsetWidth; uni.classList.add("on"); root.classList.add("x-lock"); mbtn.setAttribute("aria-expanded","true");
  showWorld(typeof w==="number"?w:worldOf(cur),false); try{ MA.audio.sfx&&MA.audio.sfx("open"); }catch(e){}
  setTimeout(()=>$("#x-close").focus({preventScroll:true}),60); }
function close(){ if(!uni.classList.contains("on")) return; uni.classList.remove("on"); root.classList.remove("x-lock"); mbtn.setAttribute("aria-expanded","false"); q.blur();
  setTimeout(()=>{ if(!uni.classList.contains("on")) uni.hidden=true; },REDUCE?0:420); if(lastFocus&&lastFocus.focus) try{ lastFocus.focus({preventScroll:true}); }catch(e){} }
MA.menu={open,close};
mbtn.onclick=()=>open(); $("#x-close").onclick=close;
q.addEventListener("input",()=>results(q.value));
tabs.addEventListener("click",e=>{ const b=e.target.closest("button"); if(b){ if(q.value){ q.value=""; results(""); } showWorld(+b.dataset.w,true); } });
body.addEventListener("click",e=>{ const a=e.target.closest("a[href]"); if(!a) return; const j=a.dataset.j; if(j) sessionStorage.setItem("ma.jump",j); else sessionStorage.removeItem("ma.jump");
  close(); if(a.getAttribute("href")===location.hash){ e.preventDefault(); if(j) MA.jump(); else scrollTo({top:0,behavior:REDUCE?"auto":"smooth"}); } });
addEventListener("keydown",e=>{ if(e.key==="Escape"&&uni.classList.contains("on")){ e.stopPropagation(); close(); return; }
  if(uni.classList.contains("on")&&e.key==="Tab"){ const f=$$('button,[href],input',uni).filter(x=>x.offsetParent!==null); if(!f.length) return; const a=f[0], z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } }
  if((e.key==="m"||e.key==="M"||e.key==="/")&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!e.metaKey&&!e.ctrlKey){ e.preventDefault(); open(); if(e.key==="/") setTimeout(()=>q.focus(),80); } },true);

/* salta alla funzione scelta dentro la pagina */
MA.jump=()=>{ const j=sessionStorage.getItem("ma.jump"); if(!j) return; sessionStorage.removeItem("ma.jump"); const n=j.toLowerCase();
  setTimeout(()=>{ let el=null; try{ el=j[0]==="@"?$("#view "+j.slice(1)):$$("#view h2,#view h3,#view h4").find(h=>h.textContent.toLowerCase().includes(n))||$$("#view .eyebrow,#view label,#view b").find(h=>h.textContent.toLowerCase().includes(n)); }catch(e){}
    if(!el) return; const box=el.closest(".panel,.card,.section")||el; const sc=box.closest(".grid");
    if(sc&&sc.scrollWidth>sc.clientWidth+8) sc.scrollTo({left:box.offsetLeft-sc.offsetLeft-16,behavior:"auto"});
    scrollTo({top:box.getBoundingClientRect().top+scrollY-(top.offsetHeight+16),behavior:REDUCE?"auto":"smooth"}); box.classList.add("x-flash"); setTimeout(()=>box.classList.remove("x-flash"),1800); },380); };

/* ---------- musica ---------- */
const snd=$("#x-snd");
const wantSnd=()=>MA.audio.on||sessionStorage.getItem("myastro.music")!=="0";
function drawSnd(){ const on=wantSnd(); snd.innerHTML=svg(on?"sndOn":"sndOff"); snd.setAttribute("aria-pressed",on); snd.setAttribute("aria-label",on?"Spegni la musica":"Accendi la musica"); }
snd.onclick=e=>{ e.stopPropagation(); if(MA.audio.on){ MA.audio.stop(); sessionStorage.setItem("myastro.music","0"); } else { sessionStorage.removeItem("myastro.music"); MA.audio.start(); } drawSnd(); const old=$("#mu"); if(old) old.classList.toggle("on",MA.audio.on); };
drawSnd(); addEventListener("pointerup",()=>setTimeout(drawSnd,60),{passive:true});
MA.v27.drawSnd=drawSnd;

/* ---------- indietro: un solo tasto, sempre nello stesso posto ---------- */
const back=$("#x-back"); let target=null; const trail=[location.hash||"#/home"]; let dir="fwd";
back.onclick=()=>{ try{ MA.audio.sfx&&MA.audio.sfx("click"); }catch(e){} if(target){ location.hash=target; return; } if(trail.length>1) history.back(); else location.hash="#/home"; };

/* ---------- passaggio tra le pagine ---------- */
/* La pagina nuova entra con una dissolvenza in CSS (base.css, #view>.page). Le view transition del browser
   fermavano lo schermo e i tocchi per tutta la durata e raddoppiavano il lavoro su Android: non si usano. */
const VT=false; let relay=false;
addEventListener("hashchange",e=>{
  if(!relay){ const h=location.hash||"#/home"; if(trail.length>1&&trail[trail.length-2]===h){ trail.pop(); dir="back"; } else { trail.push(h); if(trail.length>40) trail.shift(); const a=pageOf(e.oldURL), b=pageOf(e.newURL); dir=DOCK.some(d=>d[0]===b)&&DOCK.some(d=>d[0]===a)?"tab":"fwd"; } root.dataset.nav=dir; }
  if(relay||!VT||document.hidden) return;
  e.stopImmediatePropagation(); const ev=new HashChangeEvent("hashchange",{oldURL:e.oldURL,newURL:e.newURL});
  try{ document.startViewTransition(()=>{ relay=true; try{ dispatchEvent(ev); } finally{ relay=false; } }); }
  catch(x){ relay=true; try{ dispatchEvent(ev); } finally{ relay=false; } }
},true);

/* ---------- scorrimento: barra che si fa vetro, dock che lascia spazio alla lettura ---------- */
let lastY=0, tick=false, hidden=false;
/* l'altezza della pagina si legge una volta e si rilegge solo quando il contenuto cambia misura: mai a ogni fotogramma */
let pmax=-1; const pageMax=()=>{ if(pmax<0) pmax=root.scrollHeight-innerHeight; return pmax; };
if(window.ResizeObserver){ const v0=$("#view"); if(v0) new ResizeObserver(()=>{ pmax=-1; }).observe(v0); } addEventListener("resize",()=>{ pmax=-1; },{passive:true});
function onScroll(){ if(tick) return; tick=true; requestAnimationFrame(()=>{ tick=false; const y=Math.max(0,scrollY);
  top.classList.toggle("is-solid",y>18);
  const max=pageMax(); const down=y>lastY+6&&y>220&&y<max-80, up=y<lastY-6||y<=220||y>=max-80;
  if(down&&!hidden){ hidden=true; dock.classList.add("is-away"); } else if(up&&hidden){ hidden=false; dock.classList.remove("is-away"); }
  lastY=y; }); }
addEventListener("scroll",onScroll,{passive:true});
MA.v27.showDock=()=>{ hidden=false; dock.classList.remove("is-away"); };

/* il titolo sale nella barra quando quello grande esce dallo schermo */
let tio=null; const title=$("#x-title");
function watchTitle(page){ if(tio) tio.disconnect(); top.classList.remove("has-title"); const h=$("#view h1"); let tx=""; if(h){ const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT); while(w.nextNode()){ const n=w.currentNode; tx+=n.nodeType===3?n.nodeValue:(n.tagName==="BR"?" ":""); } } title.textContent=h?tx.replace(/\s+/g," ").trim():labelOf(page); if(!h||page==="home") return;
  tio=new IntersectionObserver(es=>es.forEach(e=>top.classList.toggle("has-title",!e.isIntersecting&&e.boundingClientRect.top<80)),{rootMargin:"-64px 0px 0px 0px"}); tio.observe(h); }

/* il segnalino luminoso del dock */
function dockLight(page){ const w=worldOf(page); let on=null; $$("a",dock).forEach((a,i)=>{ const is=a.dataset.t===page||(DOCK[i][3]===w&&!DOCK.some(d=>d[0]===page)); a.classList.toggle("on",is); if(is) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); if(is) on=a; });
  const l=$(".x-dock-light",dock); if(on){ const g=dockGeo(on); l.style.transform=`translateX(${g[0]}px)`; l.style.width=g[1]+"px"; l.style.opacity=1; } else l.style.opacity=0; }
/* le misure delle cinque voci non cambiano da una pagina all'altra: si leggono una volta, non a ogni cambio pagina */
let geo=null; function dockGeo(a){ if(!geo||!(geo.get(a)||[])[1]){ geo=new Map(); $$("a",dock).forEach(x=>geo.set(x,[x.offsetLeft,x.offsetWidth])); } return geo.get(a)||[a.offsetLeft,a.offsetWidth]; }
addEventListener("resize",()=>{ geo=null; dockLight(pageOf()); },{passive:true});

/* ---------- dopo ogni pagina ---------- */
function absImg(){ $$('#view [style*="--img"]').forEach(e=>{ const m=e.getAttribute("style").match(/--img:\s*url\(['"]?([^'")]+)['"]?\)/); if(m&&!/^(https?:|data:|file:|blob:)/.test(m[1])) e.style.setProperty("--img",`url("${abs(m[1])}")`); }); }
const ar=MA.afterRoute; MA.afterRoute=(page,arg)=>{ ar&&ar(page,arg);
  const w=worldOf(page), W=WORLDS[w]; root.dataset.pg=page; root.dataset.world=W.k; root.style.setProperty("--hue",W.hue);
  const inl=$("#view a.back"); target=inl?inl.getAttribute("href"):(arg?"#/"+page:null); if(inl) inl.hidden=true;
  document.body.classList.toggle("x-has-back",page!=="home"&&page!=="benvenuto");
  const h=$("#view .hero"); if(h){ const img=MA.IMG[page]||MA.IMG.default; h.style.setProperty("--img",`url("${img}")`); }
  absImg(); scrub($("#view")); dockLight(page); watchTitle(page); MA.v27.showDock(); lastY=0; top.classList.remove("is-solid");
  if(MA.aether) MA.aether.go(W,page);
  MA.jump(); };
})();
