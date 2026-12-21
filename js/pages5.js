/* ===== MyAstro · NOIR: barra in alto, menu a schermo intero, barra in basso, foto reali, niente emoji, animazioni sobrie ===== */
(function(){
const U=MA.ui, {$,esc}=U;

/* ---------- foto reali (NASA, pubblico dominio) per ogni sezione ---------- */
const BG2="album anima benvenuto capsula coppia default domande elementi eventi fengshui fiducia fortuna futuro giochi gruppo home iching intimita karma live luna mandala mattino notte oracoli oroscopo pianeti profilo rune sefossi sfide sogni suoni tarocchi tema test veggenza vitepassate".split(" ");
MA.IMG=MA.IMG||{}; BG2.forEach(k=>MA.IMG[k]="img/bg2/"+k+".jpg");
Object.entries({zodiaco:"storia",numerologia:"scienza",chakra:"anima",mano:"mano",archetipi:"sefossi",cristalli:"cristalli",olistica:"olistica",tradizioni:"tradizioni",storia:"storia",scienza:"scienza",biblioteca:"storia",crediti:"default",gruppo:"gruppo",domande:"domande"}).forEach(([k,v])=>{ if(!BG2.includes(k)) MA.IMG[k]=BG2.includes(v)?"img/bg2/"+v+".jpg":"img/bg/"+v+".jpg"; });

/* ---------- niente emoji: restano solo i simboli astrologici veri ---------- */
const KEEP=/^[\u2648-\u2653\u2609\u263D\u263E\u263F\u2640\u2642-\u2647\u260A\u260B\u2726\u2727\u2605\u2606\u262F\u26CE]/;
const EMO=/(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[\u{1F3FB}-\u{1F3FF}])(?:\uFE0F|\uFE0E|\u20E3|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu;
const clean=t=>t.replace(/[\u{1F700}-\u{1F77F}]/gu,"").replace(EMO,m=>KEEP.test(m)?m[0]+"\uFE0E":"").replace(/\uFE0F/g,"");
const SKIP=new Set(["SCRIPT","STYLE","TEXTAREA","INPUT","CODE"]);
function scrub(root){ if(!root) return; if(root.nodeType===3){ fix(root); return; } if(root.nodeType!==1||SKIP.has(root.tagName)) return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>SKIP.has(n.parentNode&&n.parentNode.tagName)?2:1}); const L=[]; while(w.nextNode()) L.push(w.currentNode); L.forEach(fix);
  root.querySelectorAll&&root.querySelectorAll("[placeholder],[title]").forEach(e=>{ ["placeholder","title"].forEach(a=>{ const v=e.getAttribute(a); if(v&&EMO.test(v)) e.setAttribute(a,clean(v)); EMO.lastIndex=0; }); }); }
function fix(n){ const v=n.nodeValue; if(!v) return; EMO.lastIndex=0; if(!EMO.test(v)&&!/[\u{1F700}-\u{1F77F}]/u.test(v)) return; EMO.lastIndex=0; const c=clean(v); if(c===v) return; n.nodeValue=c; const p=n.parentElement;
  if(p&&!c.trim()&&!p.textContent.trim()&&!p.querySelector("img,svg,canvas,input,select,textarea")) p.classList.add("ma-empty"); }
MA.scrub=scrub;
new MutationObserver(ms=>ms.forEach(m=>{ if(m.type==="characterData") fix(m.target); else m.addedNodes.forEach(scrub); })).observe(document.body,{childList:true,subtree:true,characterData:true});

/* ---------- icone sottili (SVG) ---------- */
Object.keys(MA.IMG).forEach(k=>{ try{ MA.IMG[k]=new URL(MA.IMG[k],location.href).href; }catch(e){} });
const I={home:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',card:'<rect x="6" y="3" width="12" height="18" rx="1.5"/><path d="M12 8.5l2 3.5-2 3.5-2-3.5z"/>',menu:'<path d="M4 9h16M4 15h10"/>',moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',two:'<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>'};
const svg=k=>`<svg viewBox="0 0 24 24">${I[k]}</svg>`;

/* ---------- barra in alto, menu, barra in basso ---------- */
document.body.insertAdjacentHTML("beforeend",`<header class="topbar"><div class="wm" id="wm">MyAstro</div><button class="mb" id="mb" aria-label="Apri il menu">Menu <i></i></button></header>
<div id="m2" aria-hidden="true"></div>
<nav class="bbar"><a href="#/home" data-t="home">${svg("home")}Oggi</a><a href="#/tarocchi" data-t="tarocchi">${svg("card")}Oracoli</a><a href="#/giochi" data-t="giochi"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.1"/><circle cx="15" cy="15" r="1.1"/><circle cx="15" cy="9" r="1.1"/><circle cx="9" cy="15" r="1.1"/></svg>Giochi</a><a href="#/live" data-t="live"><svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 19c.8-3 2.7-4.5 5-4.5s4.2 1.5 5 4.5M11 19c.8-3 2.7-4.5 5-4.5s4.2 1.5 5 4.5"/></svg>Insieme</a><a href="#/coppia" data-t="coppia">${svg("two")}Coppia</a></nav>`);
const strip=s=>clean(s).trim();
let cur="home";
$("#wm").onclick=()=>{location.hash="#/home";};
addEventListener("keydown",e=>{ if((e.key==="m"||e.key==="M")&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&MA.menu) MA.menu.open(); });
const tb=$(".topbar"); const onScroll=()=>tb.classList.toggle("solid",scrollY>40); addEventListener("scroll",onScroll,{passive:true});

/* ---------- comparsa elegante allo scorrimento ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }),{rootMargin:"0px 0px -8% 0px"});
function reveal(){ document.querySelectorAll("#view .section,#view .panel,#view .grid>.card,#view .two>*").forEach((el,i)=>{ if(el.closest(".hero")||el.classList.contains("rv")) return; el.classList.add("rv"); el.style.transitionDelay=((i%4)*70)+"ms"; io.observe(el); }); }

/* ---------- dopo ogni pagina ---------- */
const GROUPS=[["Insieme a distanza","live","Fino a 6 telefoni in diretta: giochi, test, tarocchi"],["Il tuo cielo","oroscopo","Oroscopo, tema natale, luna, eventi"],["Coppia e amore","coppia","Sinastria, sfide, album, intimità"],["Gruppo, giochi e test","test","Talenti, personalità, fortuna"],["Oracoli e veggenza","tarocchi","Tarocchi, rune, I Ching, futuro"],["Conoscenza","zodiaco","Zodiaco, pianeti, numeri, chakra"],["Il mondo","tradizioni","Tradizioni, storia, scienza, biblioteca"]];
const ar=MA.afterRoute; MA.afterRoute=(page,arg)=>{ ar&&ar(page,arg); cur=page; onScroll();
  document.querySelectorAll(".bbar [data-t]").forEach(a=>a.classList.toggle("on",a.dataset.t===page));
  const h=document.querySelector("#view .hero"); if(h){ const img=MA.IMG[page]||MA.IMG.default; h.style.setProperty("--img",`url("${new URL(img,location.href).href}")`); if(page==="home"){ h.classList.add("home"); h.insertAdjacentHTML("beforeend",'<div class="scroll-cue"></div>'); } }
  if(page==="home"){ const secs=[...document.querySelectorAll("#view .section")]; const ex=secs.find(s=>/Esplora/.test(s.textContent.slice(0,40)));
    if(ex) ex.outerHTML=`<div class="section"><div class="eyebrow">Esplora</div><h2>Sette mondi da attraversare</h2><div class="grid" style="--min:300px">${GROUPS.map(([g,id,d])=>`<a class="card img-card" href="#/${id}" style="--img:url('${MA.IMG[id]||MA.IMG.default}');min-height:420px"><div class="eyebrow">${d}</div><h3>${g}</h3></a>`).join("")}</div></div>`; }
  scrub(document.getElementById("view")); reveal(); };

scrub(document.body); U.route();
})();
