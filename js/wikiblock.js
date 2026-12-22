/* ===== MyAstro · "Per capire": in fondo a ogni sezione origine, miti, scienza, curiosità e letture collegate ===== */
(function(){
const U=MA.ui, esc=U.esc, W=MA.WIKI||{};
const label=id=>{ let l=id; (U.NAV||[]).forEach(([g,it])=>it.forEach(([i,,t])=>{ if(i===id) l=String(t).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,"").trim(); })); return l; };
const PARTS=[["o","Origine e storia"],["m","Miti e cultura"],["s","Cosa dice la scienza"],["f","Lo sapevi?"]];
const REL={};
function related(id){ if(!MA.search) return []; if(REL[id]) return REL[id]; const seen=new Set(), out=[]; REL[id]=out; [label(id),id].forEach(q=>{ try{ MA.search(q).forEach(r=>{ if(r.e.k==="sap"&&!seen.has(r.e.h)&&out.length<6){ seen.add(r.e.h); out.push(r.e); } }); }catch(e){} }); return out; }
function block(id){ const w=W[id]; if(!w||!w.o) return "";
  const rel=related(id);
  return `<section class="wk" aria-label="Per capire">
   <div class="wk-h"><span class="wk-e">Per capire</span><h2>${esc(label(id))}: da dove viene, cosa significa</h2></div>
   <div class="wk-g">${PARTS.filter(([k])=>w[k]).map(([k,t],i)=>`<article class="wk-c wk-${k}" style="--d:${i*90}ms"><span class="wk-n">0${i+1}</span><h3>${t}</h3><p>${esc(w[k])}</p></article>`).join("")}</div>
   ${w.src?`<p class="wk-src"><b>Fonti</b> ${esc(w.src)}</p>`:""}
   ${rel.length?`<div class="wk-rel"><span class="wk-e">Approfondisci nel Sapere</span><div class="wk-rl">${rel.map(e=>`<a href="${e.h}">${esc(e.t)}</a>`).join("")}</div></div>`:""}
  </section>`; }
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a);
  try{ const v=document.getElementById("view"); if(!v||!W[p]||v.querySelector(".wk")) return;
    const host=v.querySelector(".page")||v; host.insertAdjacentHTML("beforeend",block(p));
    const s=v.querySelector(".wk"); if(s&&"IntersectionObserver" in window){ const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ s.classList.add("in"); io.disconnect(); } }),{rootMargin:"0px 0px -10% 0px"}); io.observe(s); } else if(s) s.classList.add("in");
  }catch(e){} };
MA.wikiText=id=>{ const w=W[id]; return w?[w.o,w.m,w.s,w.f].filter(Boolean).join(" "):""; };
})();
