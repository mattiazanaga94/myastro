/* ===== MyAstro · effetti cinematografici ===== */
(function(){
const FINE=matchMedia("(pointer:fine)").matches&&innerWidth>900, REDUCE=matchMedia("(prefers-reduced-motion: reduce)").matches;
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
/* sipario + progress */
const cu=document.createElement("div"); cu.className="curtain"; document.body.appendChild(cu);
const pr=document.createElement("div"); pr.className="progress"; document.body.appendChild(pr);
let last=location.hash;
addEventListener("hashchange",()=>{ const a=last.split("/")[1]||"", b=location.hash.split("/")[1]||""; last=location.hash; if(a!==b&&!REDUCE){ cu.classList.remove("go"); void cu.offsetWidth; cu.classList.add("go"); } });
/* scroll: progress + parallasse hero */
let tick=false; const onS=()=>{ if(tick) return; tick=true; requestAnimationFrame(()=>{ tick=false; const h=document.documentElement.scrollHeight-innerHeight; pr.style.setProperty("--p",h>0?(scrollY/h).toFixed(4):0);
  const hero=document.querySelector("#view .hero"); if(hero&&scrollY<innerHeight*1.2) hero.style.setProperty("--py",(scrollY*.35).toFixed(1)+"px"); }); };
addEventListener("scroll",onS,{passive:true});
/* titolo spezzato in parole */
function split(h){ if(!h||h.dataset.sp) return; h.dataset.sp=1; let i=0;
  const walk=n=>{ [...n.childNodes].forEach(c=>{ if(c.nodeType===3){ const f=document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t=>{ if(!t) return; if(/^\s+$/.test(t)){ f.appendChild(document.createTextNode(t)); return; } const w=document.createElement("span"); w.className="w"; const k=document.createElement("i"); k.style.setProperty("--i",i++); k.textContent=t; w.appendChild(k); f.appendChild(w); }); n.replaceChild(f,c); } else if(c.nodeType===1&&!/^(svg|img)$/i.test(c.tagName)) walk(c); }); };
  walk(h); }
/* rivelazioni varie */
const VAR=["","rv-scale","rv-left","rv-fade"];
function vary(){ $$("#view .img-card, #view .zcard").forEach(e=>{ if(e.classList.contains("rv")&&!e.classList.contains("in")) e.classList.add("rv-clip"); });
  $$("#view .section").forEach((s,k)=>{ const v=VAR[k%VAR.length]; if(v&&s.classList.contains("rv")&&!s.classList.contains("in")) s.classList.add(v); }); }
/* tilt */
function tilt(){ if(!FINE||REDUCE) return; $$("#view .card, #view .img-card").forEach(c=>{ if(c.dataset.tl) return; c.dataset.tl=1; c.classList.add("tilt"); if(getComputedStyle(c).position==="static") c.style.position="relative"; const g=document.createElement("span"); g.className="glare"; c.appendChild(g);
  c.addEventListener("pointermove",e=>{ const r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height; const k=r.width>500?3:6; c.style.transform=`perspective(900px) rotateX(${((.5-y)*k).toFixed(2)}deg) rotateY(${((x-.5)*k).toFixed(2)}deg)`; c.style.setProperty("--gx",(x*100).toFixed(1)+"%"); c.style.setProperty("--gy",(y*100).toFixed(1)+"%"); });
  c.addEventListener("pointerleave",()=>{ c.style.transform=""; }); }); }
/* bottoni magnetici */
function magnet(){ if(!FINE||REDUCE) return; $$("#view .btn, .topbar button").forEach(b=>{ if(b.dataset.mg) return; b.dataset.mg=1;
  b.addEventListener("pointermove",e=>{ const r=b.getBoundingClientRect(); b.style.transform=`translate(${((e.clientX-r.left-r.width/2)*.25).toFixed(1)}px,${((e.clientY-r.top-r.height/2)*.35).toFixed(1)}px)`; });
  b.addEventListener("pointerleave",()=>{ b.style.transform=""; }); }); }
/* cursore */
if(FINE&&!REDUCE){ const d=document.createElement("div"), r=document.createElement("div"); d.className="cur"; r.className="cur-r"; document.body.append(d,r); document.documentElement.classList.add("has-cur");
  let x=innerWidth/2,y=innerHeight/2,rx=x,ry=y; addEventListener("pointermove",e=>{ x=e.clientX; y=e.clientY; d.style.transform=`translate(${x}px,${y}px)`; },{passive:true});
  addEventListener("pointerover",e=>{ r.classList.toggle("big",!!(e.target.closest&&e.target.closest("a,button,.card,input,select,textarea,label"))); });
  (function lp(){ rx+=(x-rx)*.16; ry+=(y-ry)*.16; r.style.transform=`translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px)`; requestAnimationFrame(lp); })(); }
/* dopo ogni pagina */
function absImg(){ $$('#view [style*="--img"]').forEach(e=>{ const m=e.getAttribute('style').match(/--img:\s*url\(['"]?([^'")]+)['"]?\)/); if(m&&!/^(https?:|data:|file:)/.test(m[1])) e.style.setProperty('--img',`url("${new URL(m[1],location.href).href}")`); }); }
function apply(page){ absImg(); const hero=document.querySelector("#view .hero"); if(hero){ hero.classList.remove("split-in"); split(hero.querySelector("h1")); requestAnimationFrame(()=>requestAnimationFrame(()=>hero.classList.add("split-in"))); }
  vary(); tilt(); magnet(); onS(); if(MA.space&&MA.space.go) MA.space.go(page); }
const ar=MA.afterRoute; MA.afterRoute=(page,arg)=>{ ar&&ar(page,arg); apply(page); };
apply((location.hash.replace(/^#\/?/,"")||"home").split("/")[0]);
})();
