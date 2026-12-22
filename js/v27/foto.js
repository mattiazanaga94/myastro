/* ===== MyAstro · foto caricate solo quando servono =====
   Lo stile (css/foto.css) tiene spente le foto di sfondo delle card finché non ricevono .ft-on.
   Un solo osservatore, niente ascolto dello scorrimento: la foto parte quando la card è a circa uno schermo. */
(function(){
"use strict";
const MA=window.MA, SEL=".card,.panel.ci,.h27-t,.h27-w,.lb-promo,.lb-next,.fl-card", root=document.documentElement;
if(!("IntersectionObserver" in window)){ return; }
root.classList.add("ft");
const cb=es=>{ es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("ft-on"); io.unobserve(e.target); } }); };
let io; try{ io=new IntersectionObserver(cb,{rootMargin:"90% 0px",scrollMargin:"0px 320px"}); }catch(e){ io=new IntersectionObserver(cb,{rootMargin:"90% 0px"}); }
const seen=new WeakSet();
MA.fotoVista=v=>{ (v||document).querySelectorAll(SEL).forEach(c=>{ if(!seen.has(c)){ seen.add(c); io.observe(c); } }); };
/* le card cambiano a ogni pagina e quando arrivano contenuti nuovi */
const view=document.getElementById("view"); let raf=0;
if(view){ new MutationObserver(()=>{ if(!raf) raf=requestAnimationFrame(()=>{ raf=0; MA.fotoVista(view); }); }).observe(view,{childList:true,subtree:true}); MA.fotoVista(view); }
MA.lingua&&MA.lingua.add&&MA.lingua.add({"Autori delle fotografie":["Photo credits","Bildnachweise"],"Fotografie con licenza libera, ritagliate e ridimensionate.":["Freely licensed photographs, cropped and resized.","Frei lizenzierte Fotografien, zugeschnitten und verkleinert."]});
/* autori e licenze delle fotografie, nella pagina Crediti */
const ar=MA.afterRoute, U=MA.ui;
MA.afterRoute=(p,a)=>{ ar&&ar(p,a); MA.fotoVista(view); if(p!=="crediti"||!view||view.querySelector(".ft-cred")) return;
  const d=document.createElement("details"); d.className="section panel ft-cred"; d.innerHTML="<summary>Autori delle fotografie</summary><p>Fotografie con licenza libera, ritagliate e ridimensionate.</p>";
  d.addEventListener("toggle",()=>{ if(!d.open||d.dataset.ok) return; d.dataset.ok=1; fetch("img/c/crediti.json").then(r=>r.json()).then(L=>{ const ul=document.createElement("ul"); ul.className="list";
    ul.innerHTML=L.map(x=>`<li><a href="${U.esc(x[2])}" target="_blank" rel="noopener">${U.esc(x[0])}</a>, ${U.esc(x[1])}, ${x[4]?`<a href="${U.esc(x[4])}" target="_blank" rel="license noopener">${U.esc(x[3])}</a>`:U.esc(x[3])}</li>`).join(""); d.appendChild(ul); }).catch(()=>{ delete d.dataset.ok; }); });
  const f=view.querySelector(".footer"); f?f.before(d):view.appendChild(d); };
})();
