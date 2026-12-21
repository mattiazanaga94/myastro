/* ===== MyAstro · Chiromanzia curata: tavole illustrate, scelte a tocco, niente menu a tendina ===== */
(function(){
const U=MA.ui, $=U.$, esc=U.esc, P=U.P, A=U.A, PM=MA.palm;
const COL={vita:"#7dffb2",testa:"#7fd3ff",cuore:"#ff6b8b",destino:"#f5d27a",sole:"#ffb35c"};
const LP={vita:"M64 132 Q46 182 82 232",testa:"M64 132 Q104 134 156 160",cuore:"M162 124 Q124 102 80 116",destino:"M112 232 Q108 182 106 116",sole:"M136 214 Q132 168 132 116"};
const MT={Venere:[76,196],Giove:[78,104],Saturno:[104,98],Apollo:[130,100],Mercurio:[154,110],Luna:[150,200],Marte:[112,158]};
/* mano stilizzata: palmo, dita, pollice */
function hand(o={}){ const pw=o.pw||1, fl=o.fl||1, hi=o.hi||[], mt=o.mt, ras=o.ras;
  const fing=[[70,120,15,62],[98,114,15,72],[126,116,15,66],[152,124,13,50]].map(([x,y,w,h])=>`<rect x="${x-w/2}" y="${y-h*fl-6}" width="${w}" height="${h*fl+14}" rx="${w/2}"/>`).join("");
  const lines=Object.keys(LP).map(k=>{ const on=hi.includes(k); return `<path d="${LP[k]}" stroke="${on?COL[k]:"rgba(255,240,220,.28)"}" stroke-width="${on?4:1.6}" fill="none" stroke-linecap="round" ${on?`class="hl-line" style="filter:drop-shadow(0 0 6px ${COL[k]})"`:""}/>`; }).join("");
  const mts=mt?Object.entries(MT).map(([n,[x,y]])=>`<g class="${mt===n?"mt-on":""}"><circle cx="${x}" cy="${y}" r="${mt===n?13:6}" fill="${mt===n?"rgba(245,210,122,.35)":"rgba(245,210,122,.18)"}" stroke="#f5d27a" stroke-width="${mt===n?1.5:.6}"/></g>`).join(""):"";
  const rs=ras?[0,1,2].map(i=>`<path d="M80 ${250+i*7} Q112 ${254+i*7} 144 ${250+i*7}" stroke="#d9b8ff" stroke-width="${i<ras?2.4:1}" opacity="${i<ras?1:.3}" fill="none" stroke-linecap="round"/>`).join(""):"";
  const W=58*pw;
  return `<svg class="hand-svg" viewBox="0 ${ras?0:20} 220 ${ras?280:250}" aria-hidden="true"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,236,210,.16)"/><stop offset="1" stop-color="rgba(255,236,210,.05)"/></linearGradient></defs>
   <g fill="url(#hg)" stroke="rgba(255,236,210,.45)" stroke-width="1.2">${fing}<path d="M${112-W} 118 Q${112-W-6} 190 ${92-W*.2} 240 L${132+W*.2} 240 Q${112+W+8} 190 ${112+W} 118 Z"/><rect x="${100-W}" y="118" width="26" height="86" rx="13" transform="rotate(-38 ${113-W} 204)"/></g>
   ${lines}${mts}${rs}</svg>`; }
const shapeIc=i=>hand({pw:[1,1,.78,.78][i],fl:[.75,1.15,.75,1.15][i]});
const KEY={"Linea della Vita":"vita","Linea della Testa":"testa","Linea del Cuore":"cuore","Linea del Destino":"destino"};

P.mano=()=>`${U.hero("Chiromanzia","Leggi la tua mano",PM.info)}
 <div class="panel mh-guide"><div class="eyebrow">Lettura guidata · solo tocchi</div><h2>Guarda la tua mano e scegli</h2><p class="muted">Usa la mano dominante. Ogni tavola ti mostra dove guardare.</p>
  <div class="mh-q" data-q="shape"><div class="mh-fig">${hand({hi:[]})}</div><div><h3>Forma della mano</h3><p class="muted">Confronta palmo e dita con queste quattro forme.</p>
   <div class="mh-opts mh-shapes">${PM.shapes.map((s,i)=>`<button class="mh-o" data-v="${i}">${shapeIc(i)}<b>${esc(s.n)}</b><small>${esc(s.d)}</small></button>`).join("")}</div></div></div>
  ${PM.lines.map((l,i)=>`<div class="mh-q" data-q="${i}"><div class="mh-fig">${hand({hi:[KEY[l.n]]})}</div><div><h3 style="color:${COL[KEY[l.n]]}">${esc(l.n)}</h3><p class="muted">${esc(l.q)}</p>
   <div class="mh-opts">${l.o.map((o,j)=>`<button class="mh-o" data-v="${j}"><b>${esc(o[0])}</b></button>`).join("")}</div></div></div>`).join("")}
  <div class="mh-q" data-q="ras"><div class="mh-fig">${hand({ras:3})}</div><div><h3 style="color:#d9b8ff">Il polso</h3><p class="muted">Quante pieghe nette vedi sul polso, sotto il palmo?</p>
   <div class="mh-opts">${["Una","Due","Tre","Quattro"].map((t,j)=>`<button class="mh-o" data-v="${j}"><b>${t}</b></button>`).join("")}</div></div></div>
  <div class="form-row"><button class="btn gold" id="pm-go" disabled>Rispondi a tutte le tavole</button></div><div id="pm-out"></div></div>
 <div class="panel"><div class="eyebrow">Mappa</div><h2>I monti della mano</h2><p class="muted">Tocca un monte per vederlo sulla mano.</p>
  <div class="mh-mounts"><div class="mh-fig mh-big" id="mt-fig">${hand({mt:"Venere"})}</div><div class="mh-mlist">${PM.mounts.map((m,i)=>`<button class="mh-m${i?"":" on"}" data-m="${esc(m[0])}"><b>${esc(m[0])}</b><small>${esc(m[1])}</small><span>${esc(m[2])}</span></button>`).join("")}</div></div></div>
 <div class="panel mh-wrist"><div class="mh-fig">${hand({ras:3})}</div><div><div class="eyebrow">Il polso</div><h2>Le rascette</h2><p>${esc(PM.wrist)}</p></div></div>`;

const RAS=["Una rascetta netta: serenità e salute di base.","Due rascette: buon equilibrio tra corpo e mente.","Tre rascette: la tradizione le legge come salute, ricchezza e saggezza.","Quattro rascette: un segno raro, letto come vita lunga e piena di esperienze."];
A.mano=()=>{ const ans={}; const total=PM.lines.length+2; const go=$("#pm-go");
  document.querySelectorAll(".mh-q").forEach(q=>q.querySelectorAll(".mh-o").forEach(b=>b.onclick=()=>{ q.querySelectorAll(".mh-o").forEach(x=>x.classList.toggle("on",x===b)); ans[q.dataset.q]=+b.dataset.v; q.classList.add("done"); MA.audio.sfx&&MA.audio.sfx("click");
    const n=Object.keys(ans).length; go.disabled=n<total; go.textContent=n<total?`Rispondi a tutte le tavole (${n}/${total})`:"Leggi la mia mano";
    const nx=q.nextElementSibling; if(nx&&nx.classList.contains("mh-q")&&!nx.classList.contains("done")) setTimeout(()=>nx.scrollIntoView({behavior:"smooth",block:"center"}),280); }));
  go.onclick=()=>{ const s=PM.shapes[ans.shape]; MA.audio.sfx&&MA.audio.sfx("magic");
    $("#pm-out").innerHTML=`<div class="result panel pc-result"><div class="mh-res-fig">${hand({hi:Object.values(KEY),ras:ans.ras+1})}</div><div class="eyebrow">La tua lettura</div><h2>${esc(s.n)}</h2><p class="pc-lead">${esc(s.r)}</p>
     ${PM.lines.map((l,i)=>{ const o=l.o[ans[i]]; return `<div class="pc-sec"><h3 style="color:${COL[KEY[l.n]]}">${esc(l.n)} · ${esc(o[0])}</h3><p>${esc(o[1])}</p></div>`; }).join("")}
     <div class="pc-sec"><h3 style="color:#d9b8ff">Il polso</h3><p>${RAS[ans.ras]}</p></div><p class="note">Tradizione simbolica, non predittiva. Per una lettura più precisa usa la foto qui sopra.</p></div>`;
    $("#pm-out").scrollIntoView({behavior:"smooth",block:"start"}); };
  document.querySelectorAll(".mh-m").forEach(b=>b.onclick=()=>{ document.querySelectorAll(".mh-m").forEach(x=>x.classList.toggle("on",x===b)); $("#mt-fig").innerHTML=hand({mt:b.dataset.m}); MA.audio.sfx&&MA.audio.sfx("click"); }); };

/* ---------- ovunque: i menu a tendina diventano scelte a tocco ---------- */
function chipify(root){ root.querySelectorAll("select").forEach(sel=>{ if(sel.dataset.chip||sel.closest(".pc-ov,.night2,.n2-ctl,.night")||sel.options.length>14||sel.multiple) return; sel.dataset.chip=1;
  const box=document.createElement("div"); box.className="tapsel"; box.setAttribute("role","radiogroup");
  const draw=()=>{ box.innerHTML=[...sel.options].map((o,i)=>`<button type="button" role="radio" aria-checked="${i===sel.selectedIndex}" class="${i===sel.selectedIndex?"on":""}" data-i="${i}">${esc(o.textContent)}</button>`).join(""); };
  draw(); box.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; sel.selectedIndex=+b.dataset.i; sel.dispatchEvent(new Event("input",{bubbles:true})); sel.dispatchEvent(new Event("change",{bubbles:true})); draw(); };
  sel.addEventListener("change",draw); sel.classList.add("tapsel-src"); sel.after(box); }); }
MA.chipify=chipify;
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a); const v=document.getElementById("view"); if(v){ chipify(v); if(!v._chipObs){ let q=0; v._chipObs=new MutationObserver(()=>{ if(q) return; q=requestAnimationFrame(()=>{ q=0; if(v.getElementsByTagName("select").length) chipify(v); }); }); v._chipObs.observe(v,{childList:true,subtree:true}); } } };
})();
