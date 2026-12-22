/* ===== MyAstro 2027 – Luce: movimento e luce ovunque, senza pesare sullo scorrimento =====
   Solo opacità e spostamenti (li compone la scheda grafica), un osservatore per tutta la pagina,
   nessun calcolo durante lo scorrimento. Con "riduci movimento" non parte nulla. */
(function(){
"use strict";
const MA=window.MA, U=MA.ui, V=MA.v27, $=U.$;
if(V.REDUCE||localStorage.getItem("ma27.motion")==="0"||!("IntersectionObserver" in window)){ V.luce={arm(){}} ; return; }
document.documentElement.classList.add("lx-on");
const view=$("#view");

/* ---------- comparsa: ogni blocco entra quando arriva sullo schermo ---------- */
const SEL=".panel,.card,.wk-c,.wk-h,.note,.quote,.h27-t,.h27-w,.h27-say,.h27-sign,.sap-c,.section>h2,.lb-ch,.lb-part,.footer";
function count(el){ el.querySelectorAll(".big-num").forEach(n=>{ if(n.dataset.lxn||n.children.length) return; const m=n.textContent.trim().match(/^(\d{1,3})(\s?%)?$/); if(!m) return; n.dataset.lxn=1;
  const to=+m[1], suf=m[2]||"", t0=performance.now(), D=1100; (function step(now){ const k=Math.min(1,(now-t0)/D), e=1-Math.pow(1-k,3); n.textContent=Math.round(to*e)+suf; if(k<1) requestAnimationFrame(step); })(t0); }); }
const io=new IntersectionObserver(es=>{ es.forEach(e=>{ if(!e.isIntersecting) return; const el=e.target; io.unobserve(el); el.classList.add("lx-in"); count(el);
  setTimeout(()=>{ el.classList.remove("lx","lx-in"); el.style.removeProperty("--d"); },1700); }); },{rootMargin:"0px 0px -6% 0px",threshold:.05});
function arm(root){ if(!root) return; const L=[]; root.querySelectorAll(SEL).forEach(el=>{ if(el.dataset.lx||el.closest(".tcard,.runner,.x-intro")) return; L.push(el); });
  L.forEach(el=>{ el.dataset.lx=1; const p=el.parentElement; let i=0; if(p){ i=Array.prototype.indexOf.call(p.children,el); } el.style.setProperty("--d",(Math.min(i,5)*70)+"ms"); el.classList.add("lx"); io.observe(el); }); }

/* ---------- titoli: le parole salgono una alla volta ---------- */
function words(h){ if(!h||h.dataset.lw) return; h.dataset.lw=1; let i=0; const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT); const T=[]; while(w.nextNode()) T.push(w.currentNode);
  T.forEach(n=>{ const parts=n.nodeValue.split(/(\s+)/); if(parts.length<2&&!n.nodeValue.trim()) return; const f=document.createDocumentFragment();
    parts.forEach(s=>{ if(!s) return; if(/^\s+$/.test(s)){ f.appendChild(document.createTextNode(" ")); return; } const sp=document.createElement("span"); sp.className="lw"; sp.style.setProperty("--i",i++); sp.textContent=s; f.appendChild(sp); });
    n.parentNode.replaceChild(f,n); }); }

/* ---------- luce al tocco: un bagliore sotto il dito e nel cielo dietro ---------- */
const tap=document.createElement("i"); tap.className="lx-tap"; tap.setAttribute("aria-hidden","true"); document.body.appendChild(tap);
addEventListener("pointerdown",e=>{ if(e.pointerType==="mouse"&&e.button!==0) return; tap.style.left=e.clientX+"px"; tap.style.top=e.clientY+"px"; tap.classList.remove("go"); void tap.offsetWidth; tap.classList.add("go");
  MA.aether&&MA.aether.pulse&&MA.aether.pulse(e.clientX,e.clientY,.8);
  const b=e.target.closest&&e.target.closest("button,.btn,a.card,.card.click,.chip,.x-row,.h27-t,.h27-w"); if(b&&navigator.vibrate&&e.pointerType==="touch"){ try{ navigator.vibrate(6); }catch(x){} } },{passive:true});

/* ---------- con il mouse: una luce segue il puntatore dentro card e pannelli ---------- */
if(matchMedia("(hover:hover) and (pointer:fine)").matches){ let pend=null, raf=0;
  addEventListener("pointermove",e=>{ pend=e; if(raf) return; raf=requestAnimationFrame(()=>{ raf=0; const t=pend.target.closest&&pend.target.closest(".card,.panel,.h27-t,.h27-w,.x-row"); if(!t) return; const r=t.getBoundingClientRect(); t.style.setProperty("--mx",(pend.clientX-r.left)+"px"); t.style.setProperty("--my",(pend.clientY-r.top)+"px"); }); },{passive:true}); }

/* ---------- stelle che brillano e una luce d'alba che respira dietro a tutto ---------- */
const sky=$(".x-aether"); if(sky){ const f=document.createDocumentFragment(); for(let i=0;i<26;i++){ const s=document.createElement("i"); s.className="lx-tw"+(i%9===0?" big":""); s.style.cssText=`left:${(Math.random()*100).toFixed(2)}%;top:${(Math.random()*100).toFixed(2)}%;animation-delay:${(-Math.random()*8).toFixed(2)}s;animation-duration:${(3.5+Math.random()*5).toFixed(2)}s`; f.appendChild(s); }
  const glow=document.createElement("i"); glow.className="lx-dawn"; f.appendChild(glow); sky.appendChild(f); }

/* ---------- linea di luce: quanto hai letto della pagina ---------- */
const bar=document.createElement("i"); bar.className="lx-read"; bar.setAttribute("aria-hidden","true"); const topbar=$("#x-top"); if(topbar) topbar.appendChild(bar);
let tick=0; function read(){ tick=0; const max=document.documentElement.scrollHeight-innerHeight; bar.style.transform=`scaleX(${max>200?Math.min(1,scrollY/max).toFixed(4):0})`; }
addEventListener("scroll",()=>{ if(!tick) tick=requestAnimationFrame(read); },{passive:true});

/* ---------- risultati: quando compare una risposta, il cielo si accende ---------- */
function burst(n){ if(n.nodeType!==1) return; const r=n.matches&&n.matches(".result,.reveal")?n:n.querySelector&&n.querySelector(".result,.reveal"); if(!r||r.dataset.lxb) return; r.dataset.lxb=1; const b=r.getBoundingClientRect(); MA.aether&&MA.aether.pulse&&MA.aether.pulse(b.left+b.width/2,Math.max(80,Math.min(innerHeight-80,b.top+80)),1); }

/* ---------- dopo ogni pagina e a ogni contenuto nuovo ---------- */
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a); words($("#view .hero h1")); words($("#view .h27-say")); arm(view); read(); };
let tm=0; if(view) new MutationObserver(ms=>{ ms.forEach(m=>m.addedNodes.forEach(burst)); clearTimeout(tm); tm=setTimeout(()=>arm(view),120); }).observe(view,{childList:true,subtree:true});
V.luce={arm,words};
})();
