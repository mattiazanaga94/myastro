/* ===== MyAstro – Ottocento 2027: veste ogni pagina con fregi, cornici e rosoni =====
   I disegni li genera js/v27/fregi.js; qui si decide dove vanno e quando si scrivono da soli.
   Un solo osservatore per la comparsa, nessun lavoro durante lo scorrimento. */
(function(){
"use strict";
const MA=window.MA, U=MA.ui, V=MA.v27, $=U.$, F=MA.fregi; if(!F) return;
const root=document.documentElement; root.classList.add("arte");
const MOTION=root.classList.contains("lx-on");

/* oro: una sfumatura sola, condivisa da tutti i fregi della pagina */
document.body.insertAdjacentHTML("beforeend",`<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="ar-oro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9ecc8"/><stop offset=".5" stop-color="#e6c486"/><stop offset="1" stop-color="#b98f52"/></linearGradient></defs></svg>`);

/* tavola di fondo: cerchi e raggi da planisfero */
function carta(){ const S=600, c=300; let d=""; for(let i=1;i<=6;i++) d+=`<circle cx="${c}" cy="${c}" r="${i*46}"/>`; let l=""; for(let i=0;i<24;i++){ const a=i*Math.PI/12; l+=`M${(c+Math.cos(a)*46).toFixed(1)} ${(c+Math.sin(a)*46).toFixed(1)}L${(c+Math.cos(a)*276).toFixed(1)} ${(c+Math.sin(a)*276).toFixed(1)}`; }
  let t=""; for(let i=0;i<180;i++){ const a=i*Math.PI/90, r2=i%5?281:286; t+=`M${(c+Math.cos(a)*276).toFixed(1)} ${(c+Math.sin(a)*276).toFixed(1)}L${(c+Math.cos(a)*r2).toFixed(1)} ${(c+Math.sin(a)*r2).toFixed(1)}`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}"><g fill="none" stroke="#e6c486"><g stroke-width=".5" stroke-opacity=".2" stroke-dasharray="1 3">${d}</g><path d="${l}" stroke-width=".5" stroke-opacity=".13"/><path d="${t}" stroke-width=".6" stroke-opacity=".3"/><circle cx="${c}" cy="${c}" r="276" stroke-width=".7" stroke-opacity=".3"/><circle cx="${c}" cy="${c}" r="290" stroke-width=".5" stroke-opacity=".22"/></g></svg>`; }

const st=root.style;
st.setProperty("--ar-cornice",F.uri(F.cornice()));
st.setProperty("--ar-cornice-2",F.uri(F.cornice({fill:"#f1d79e",alpha:1})));
st.setProperty("--ar-rosone",F.uri(F.rosone({plain:true,s:480,n:12,m:5,rings:8,amp:.15,in:.6})));
st.setProperty("--ar-rosone-2",F.uri(F.rosone({plain:true,s:360,n:16,m:7,rings:10,amp:.12,in:.52,ticks:0})));
st.setProperty("--ar-capo",F.uri(F.rosone({plain:true,s:120,n:8,m:3,rings:6,amp:.2,in:.5,ticks:0,sw:.8,op:.7})));
st.setProperty("--ar-fregio",F.uri(F.fregio({plain:true})));
st.setProperty("--ar-carta",F.uri(carta()));

/* ---------- comparsa: il fregio si scrive quando arriva sullo schermo ---------- */
let mosso=-1e9; addEventListener("scroll",()=>{ mosso=performance.now(); },{passive:true});
const io=("IntersectionObserver" in window&&MOTION)?new IntersectionObserver(es=>{ es.forEach(e=>{ if(!e.isIntersecting) return; io.unobserve(e.target); /* a pagina ferma il fregio si scrive a penna; mentre si scorre compare con una dissolvenza che non costa nulla */ if(performance.now()-mosso<200||(V.luce&&V.luce.fast&&V.luce.fast())) e.target.classList.add("fg-now","fg-soft"); e.target.classList.add("fg-go"); }); },{rootMargin:"0px 0px -8% 0px",threshold:.2}):null;
function watch(box){ box.querySelectorAll("svg.fregio").forEach(s=>{ if(io) io.observe(s); else s.classList.add("fg-go"); }); }
function box(html,cls){ const d=document.createElement("div"); d.className="fg-box"+(cls?" "+cls:""); d.setAttribute("aria-hidden","true"); d.innerHTML=html; watch(d); return d; }
const once=(el,k)=>{ if(!el||el.dataset[k]) return false; el.dataset[k]=1; return true; };

/* ---------- vestire una pagina ---------- */
function dress(r){ if(!r||!r.querySelectorAll) return;
  r.querySelectorAll(".section>h2,.h27-h h2,.x-set h2").forEach(h=>{ if(!once(h,"fg")||h.closest(".runner,.tcard")) return; h.insertAdjacentElement("afterend",box(F.fregio({w:h.closest(".x-set")?190:230}),"ar-sotto")); });
  r.querySelectorAll(".lb-body h2").forEach(h=>{ if(!once(h,"fg")) return; h.insertAdjacentElement("afterend",box(F.fregio({w:180}),"ar-sotto")); });
  r.querySelectorAll(".hero").forEach(h=>{ if(!once(h,"fg")) return; const t=h.querySelector("h1"); if(!t) return; const first=h.querySelector(".eyebrow")||t;
    first.insertAdjacentElement("beforebegin",box(F.testata({w:250}),"ar-testa")); const ro=document.createElement("i"); ro.className="ar-ros"; ro.setAttribute("aria-hidden","true"); h.insertBefore(ro,h.firstChild); });
  r.querySelectorAll(".h27-t,.h27-w,.card.img-card,.lb-promo,.lb-prev").forEach(c=>{ if(!once(c,"crn")) return; const i=document.createElement("i"); i.className="crn"+(c.classList.contains("h27-t")?" g":""); i.setAttribute("aria-hidden","true"); c.appendChild(i); });
  r.querySelectorAll(".result,.reveal").forEach(b=>{ if(!once(b,"fg")||b.closest(".runner .q")) return; b.insertBefore(box(F.testata({w:190}),"ar-testa"),b.firstChild); });
  r.querySelectorAll(".lb-body").forEach(b=>{ if(!once(b,"fg")) return; b.appendChild(box(F.finalino({w:170}),"ar-fine")); });
  r.querySelectorAll(".footer").forEach(f=>{ if(!once(f,"fg")) return; f.insertBefore(box(F.finalino({w:150}),"ar-fine"),f.firstChild); });
  r.querySelectorAll(".x-world-h").forEach(c=>{ if(!once(c,"crn")) return; const i=document.createElement("i"); i.className="crn"; i.setAttribute("aria-hidden","true"); c.appendChild(i); });
  r.querySelectorAll(".onb").forEach(o=>{ if(once(o,"crn")){ const i=document.createElement("i"); i.className="crn g"; i.setAttribute("aria-hidden","true"); o.appendChild(i); }
    const s=o.querySelector(".step"), e=s&&(s.querySelector(".eyebrow")||s.querySelector("h1")); if(s&&e&&once(s,"fg")) e.insertAdjacentElement("beforebegin",box(F.testata({w:210}),"ar-testa")); });
  const sky=r.querySelector(".h27-sky"); if(sky&&once(sky,"ros")){ sky.insertAdjacentHTML("afterbegin",`<i class="ar-ros" aria-hidden="true"></i><i class="ar-ros r2" aria-hidden="true"></i>`); }
  const say=r.querySelector(".h27-say"); if(say&&once(say,"fg")){ say.insertAdjacentElement("beforebegin",box(F.testata({w:230}),"ar-testa")); }
}

const t=x=>MA.lingua?MA.lingua.t(x):x;
/* ---------- impaginazione: le card stanno in colonna o in griglia, mai in strisce che scorrono di lato ---------- */
if(MA.lingua) MA.lingua.add({"Mostra tutte":["Show all","Alle zeigen"]});
function impagina(r){ if(!r||!r.querySelectorAll) return; r.querySelectorAll(".grid").forEach(g=>{ const k=[]; for(const c of g.children) if(c.classList.contains("card")) k.push(c); if(!k.length) return;
  if(g.dataset.gi){ /* la lista è stata riscritta (ricerca, schede): si mostra tutta */ if(+g.dataset.gi!==k.length){ g.dataset.gi=k.length; g.classList.remove("g-chiusa"); if(g._tutte){ g._tutte.remove(); g._tutte=null; } } return; }
  g.dataset.gi=k.length; let n=0; k.forEach(c=>{ n+=c.textContent.trim().length; }); const ris=g.classList.contains("result")||!!g.closest(".result,.reveal,.runner"), L=n/k.length, cols=ris?(L<60?2:1):L<28?3:L<110?2:1; g.classList.add("g"+cols);
  if(ris) return;
  const sap=k[0].classList.contains("sap-c"), show=cols===1?(sap?3:4):cols===2?8:12, min=cols===1?(sap?5:7):cols===2?13:19; if(k.length<min) return;
  g.classList.add("g-chiusa","k"+show); const b=document.createElement("button"); b.type="button"; b.className="btn g-tutte"; b.textContent=t("Mostra tutte")+" · "+k.length;
  b.onclick=()=>{ g.classList.remove("g-chiusa"); b.remove(); g._tutte=null; }; g._tutte=b; g.insertAdjacentElement("afterend",b); }); }

/* ---------- tavole d'epoca: le carte celesti di Urania's Mirror (Londra, 1824), una per segno ---------- */
const TAV=(MA.TAVOLE&&MA.TAVOLE.ids)||[]; const ALTE=(MA.TAVOLE&&MA.TAVOLE.alte)||{}; const tavSrc=id=>new URL("img/tavole/"+id+".jpg",location.href.split("#")[0]).href;
if(MA.lingua) MA.lingua.add({"La tua tavola celeste":["Your celestial plate","Deine Himmelstafel"],"Incisa a Londra nel 1824 per le carte celesti di Urania's Mirror.":["Engraved in London in 1824 for the star cards of Urania's Mirror.","1824 in London für die Sternkarten von Urania's Mirror gestochen."],"Urania's Mirror, Londra 1824":["Urania's Mirror, London 1824","Urania's Mirror, London 1824"]});
function tavole(p){ let me=null; try{ me=U.me(); }catch(e){} if(!me||!me.z||TAV.indexOf(me.z.id)<0) return; const z=me.z;
  if(p==="home"){ const strip=$("#view .h27-strip"); if(strip&&!strip.querySelector(".tav-t")){ strip.insertAdjacentHTML("afterbegin",`<a class="h27-t tav-t" href="#/oroscopo" style="--img:url('${tavSrc(z.id)}')"><span class="k">La tua tavola celeste</span><h3>${U.esc(z.name)}</h3><p>Incisa a Londra nel 1824 per le carte celesti di Urania's Mirror.</p></a>`); requestAnimationFrame(()=>{ if(strip.isConnected&&strip.scrollLeft) strip.scrollLeft=0; }); } }
  if(p==="oroscopo"){ const h=$("#view .hero"); if(h&&!$("#view .tav")) h.insertAdjacentHTML("afterend",`<figure class="tav${ALTE[z.id]?" alta":""}"><div class="tav-in"><img src="${tavSrc(z.id)}" alt="${U.esc(z.name)}: ${U.esc(t("Urania's Mirror, Londra 1824"))}" width="960" height="${ALTE[z.id]||671}" loading="lazy" decoding="async"></div><figcaption>${U.esc(z.name)}<small>Urania's Mirror, Londra 1824</small></figcaption></figure>`); }
  if(p==="crediti"){ const c=$("#view .x-cred"); if(c&&!c.querySelector(".ar-cred")) c.insertAdjacentHTML("beforeend",`<p class="ar-cred">Le tavole dei segni sono incisioni di Sidney Hall per le carte celesti Urania's Mirror (Londra, 1824), di pubblico dominio, nella versione restaurata da Adam Cuerden su Wikimedia Commons. Fregi, cornici e rosoni sono disegnati dall'app. </p>`); } }

/* frontespizio d'ingresso: cornice a tutto schermo, rosone, testata */
function front(el){ if(!once(el,"fg")) return; const inn=el.querySelector(".x-intro-in"); if(inn) inn.insertBefore(box(F.testata({w:260}),"ar-testa"),inn.firstChild);
  el.insertAdjacentHTML("afterbegin",`<i class="ar-ros" aria-hidden="true"></i><i class="crn g" aria-hidden="true"></i>`); }
new MutationObserver(ms=>{ ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.nodeType===1&&n.classList.contains("x-intro")) front(n); })); }).observe(document.body,{childList:true});

/* cielo di fondo */
const sky=$(".x-aether"); if(sky){ const c=document.createElement("i"); c.className="ar-carta"; c.setAttribute("aria-hidden","true"); sky.appendChild(c); }

const view=$("#view");
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a); try{ tavole(p); }catch(e){} dress(view); impagina(view); };
let tm=0; if(view) new MutationObserver(()=>{ clearTimeout(tm); tm=setTimeout(()=>{ dress(view); impagina(view); },140); }).observe(view,{childList:true,subtree:true});
const uni=$("#x-uni"); if(uni) new MutationObserver(()=>{ if(!uni.hidden) setTimeout(()=>dress(uni),60); }).observe(uni,{attributes:true,attributeFilter:["hidden","class"]});
MA.arte={dress,impagina};
})();
