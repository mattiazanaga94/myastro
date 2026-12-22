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
/* un riquadro svuotato dalle emoji torna visibile appena riceve un contenuto vero */
const wake=e=>{ if(e&&e.classList&&e.classList.contains("ma-empty")&&(e.textContent.trim()||e.querySelector("img,svg,canvas"))) e.classList.remove("ma-empty"); };
new MutationObserver(ms=>ms.forEach(m=>{ if(m.type==="characterData"){ fix(m.target); wake(m.target.parentElement); } else { m.addedNodes.forEach(scrub); if(m.addedNodes.length) wake(m.target); } })).observe(document.body,{childList:true,subtree:true,characterData:true});

/* ---------- i sette mondi: colore, atmosfera, foto ---------- */
const WORLDS=[
 {k:"cielo",hue:266,mode:1,img:"home",say:"Oroscopo, tema natale, Luna, eventi"},
 {k:"insieme",hue:212,mode:4,img:"live",say:"Fino a 6 telefoni in diretta"},
 {k:"coppia",hue:8,mode:3,img:"coppia",say:"Sinastria, sfide, album, intimità"},
 {k:"giochi",hue:62,mode:5,img:"giochi",say:"Test, giochi, fortuna, gruppo"},
 {k:"oracoli",hue:312,mode:0,img:"tarocchi",say:"Tarocchi, rune, I Ching, sogni"},
 {k:"conoscenza",hue:172,mode:2,img:"pianeti",say:"Zodiaco, pianeti, numeri, chakra"},
 {k:"mondo",hue:38,mode:6,img:"tradizioni",say:"Tradizioni, storia, scienza, libri"}];
const MONDI={oggi:0,futuro:4,chisei:5,giochi:3,coppia:2,impara:6,tu:0};
const worldOf=id=>{ if(id==="m") return MONDI[location.hash.split("/")[2]]||0; const i=U.NAV.findIndex(g=>g[1].some(x=>x[0]===id)); return i<0?0:Math.min(i,WORLDS.length-1); };
MA.v27.WORLDS=WORLDS; MA.v27.worldOf=worldOf;
const labelOf=id=>{ for(const g of U.NAV) for(const x of g[1]) if(x[0]===id) return clean(x[2]).trim(); return ""; };
MA.v27.labelOf=labelOf;

/* ---------- icone ---------- */
const IC={
 home:'<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M5.6 18.4l1.7-1.7M16.7 7.3l1.7-1.7"/>',
 card:'<rect x="6.5" y="3.5" width="11" height="17" rx="2"/><path d="M12 8.2l2.1 3.8-2.1 3.8L9.9 12z"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r=".9" fill="currentColor"/><circle cx="15" cy="15" r=".9" fill="currentColor"/><circle cx="15" cy="9" r=".9" fill="currentColor"/><circle cx="9" cy="15" r=".9" fill="currentColor"/>',
 live:'<circle cx="8.5" cy="9" r="2.8"/><circle cx="16" cy="10" r="2.3"/><path d="M3.2 19c.7-3 2.7-4.6 5.3-4.6s4.6 1.6 5.3 4.6M14.8 15c2.7-.5 4.9.9 5.9 4"/>',
 chi:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20c.7-4.300 3.400-6.200 7.200-6.200s6.500 1.900 7.200 6.200"/>',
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
/* le cinque voci in basso sono i gruppi di trova.js: stessi nomi e stesso contenuto del menu */
const DOCK=[["home","home","Oggi","oggi"],["m/futuro","card","Futuro","futuro"],["m/chisei","chi","Chi sei","chisei"],["m/giochi","dice","Giochi","giochi"],["m/coppia","two","Coppia","coppia"]];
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
    <button class="x-btn" id="x-uni-back" aria-label="Torna al menu" hidden>${svg("back")}</button>
    <label class="x-q">${svg("search")}<input id="x-q" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Cerca una parola" aria-label="Cerca in MyAstro"></label>
    <span class="x-uni-sp"></span>
    <button class="x-btn" id="x-cerca" aria-label="Cerca una parola">${svg("search")}</button>
    <button class="x-btn" id="x-close" aria-label="Chiudi il menu">${svg("close")}</button>
  </div>
  <div class="x-uni-body" id="x-uni-body"></div>
</div>`);
const top=$("#x-top"), dock=$("#x-dock"), uni=$("#x-uni");

/* il contenuto del menu, i gruppi e la ricerca stanno in trova.js */

/* salta alla funzione scelta dentro la pagina */
MA.jump=()=>{ const j=sessionStorage.getItem("ma.jump"); if(!j) return; sessionStorage.removeItem("ma.jump"); const n=j.toLowerCase(), n2=MA.lingua?MA.lingua.t(j).toLowerCase():n, ha=h=>{ const x=h.textContent.toLowerCase(); return x.includes(n)||x.includes(n2); };
  setTimeout(()=>{ let el=null; try{ el=j[0]==="@"?$("#view "+j.slice(1)):$$("#view h2,#view h3,#view h4").find(ha)||$$("#view .eyebrow,#view label,#view b").find(ha); }catch(e){}
    if(!el) return; const box=j[0]==="@"?el:el.closest(".panel,.card,.section")||el; const sc=box.closest(".grid");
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
function dockLight(page){ const h=page==="m"?location.hash.split("/")[2]:page==="home"?"oggi":MA.trova?MA.trova.gruppo(page):""; let on=null; $$("a",dock).forEach((a,i)=>{ const is=DOCK[i][3]===h; a.classList.toggle("on",is); if(is) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); if(is) on=a; });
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
