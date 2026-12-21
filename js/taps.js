/* ===== MyAstro · meno scrittura: tutto a portata di tocco ===== */
(function(){
const U=MA.ui, esc=U.esc, $=s=>document.querySelector(s);
const fire=el=>{ el.dispatchEvent(new Event("input",{bubbles:true})); el.dispatchEvent(new Event("change",{bubbles:true})); };
/* suggerimenti sotto i campi di testo: un tocco e il campo si riempie */
const SUG=[
 [/sì\/no/i,"set",["Mi ama davvero?","Devo cambiare lavoro?","È il momento giusto?","Posso fidarmi?","Andrà bene il viaggio?","Tornerà?","Devo dire la verità?","Ce la farò?"]],
 [/domanda aperta|cosa devo sapere/i,"set",["Cosa devo sapere sul mio amore?","Cosa mi blocca adesso?","Qual è il mio prossimo passo?","Cosa devo lasciare andare?","Dove mi porta quest'anno?","Come posso essere più sereno?","Cosa mi nasconde il futuro nel lavoro?"]],
 [/intenzione/i,"set",["Trovo pace","Amore che dura","Coraggio","Prosperità","Salute","Protezione","Nuovo inizio","Fortuna"]],
 [/come ti senti/i,"add",["Sereno","Stanco","Innamorato","Ansioso","Ispirato","Malinconico","Grato","Agitato","Pieno di energia"]],
 [/sogno appena sveglio/i,"add",["acqua","volare","cadere","casa","serpente","denti","esame","essere inseguiti","morte","bambino","mare","gatto","fuoco","viaggio","ex"]],
 [/primo bacio/i,"set",["Il nostro primo bacio","Il primo appuntamento","Il primo viaggio insieme","Il nostro anniversario","Una serata speciale","Il giorno in cui ci siamo conosciuti","La prima casa insieme"]],
 [/caro noi del futuro/i,"set",["Caro noi del futuro, spero che stiate ancora ridendo delle stesse cose.","Caro noi del futuro, oggi ci siamo promessi di restare curiosi l'uno dell'altra.","Caro noi del futuro, ricordatevi di questo giorno e di quanto eravate felici."]],
 [/cosa hai visto/i,"set",["Una luce","Un volto","Dell'acqua","Un simbolo","Un animale","Un luogo","Dei colori","Nulla di chiaro"]],
 [/parola che ti descrive/i,"set",["Curioso","Sognatore","Leale","Intenso","Libero","Creativo","Protettivo","Ironico","Romantico","Determinato"]],
 [/un ricordo/i,"set",["Abbiamo riso tantissimo","Pioveva ma era perfetto","Non dimenticherò mai quel tramonto","Era tutto nuovo"]]];
function suggest(root){ root.querySelectorAll("input[placeholder],textarea[placeholder]").forEach(inp=>{ if(inp.dataset.sg) return; const row=SUG.find(([re])=>re.test(inp.placeholder)); if(!row) return; inp.dataset.sg=1;
  const [,mode,opts]=row; const box=document.createElement("div"); box.className="sugg"; box.innerHTML=opts.map(o=>`<button type="button">${esc(o)}</button>`).join("");
  box.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; const v=b.textContent;
    if(mode==="add"){ const cur=inp.value.trim(); if(!cur.toLowerCase().includes(v.toLowerCase())) inp.value=cur?cur+", "+v:v; b.classList.toggle("on",true); } else { inp.value=v; box.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); }
    fire(inp); MA.audio.sfx&&MA.audio.sfx("click"); });
  inp.insertAdjacentElement("afterend",box); }); }
/* tarocchi: galleria per famiglie al posto della ricerca */
function tarot(){ const s=$("#t-s"), g=$("#t-enc"); if(!s||!g||s.dataset.tp) return; s.dataset.tp=1; s.style.display="none";
  const deck=U.deck, F=[["major","Arcani maggiori"],["coppe","Coppe"],["bastoni","Bastoni"],["spade","Spade"],["denari","Denari"]];
  const tabs=document.createElement("div"); tabs.className="chips-tabs"; tabs.innerHTML=F.map(([k,l],i)=>`<button type="button" data-k="${k}" class="${i?"":"on"}">${l} <small>${deck.filter(c=>k==="major"?c.major:c.suit===k).length}</small></button>`).join("");
  s.insertAdjacentElement("afterend",tabs);
  const det=document.createElement("div"); det.className="tdet"; g.insertAdjacentElement("afterend",det);
  const draw=k=>{ const L=deck.filter(c=>k==="major"?c.major:c.suit===k);
    g.innerHTML=L.map(c=>`<button type="button" class="card tpick" data-id="${c.id}"><img class="tthumb" src="img/tarot/${c.id}.jpg" alt="" loading="lazy" onerror="this.remove()"><div class="eyebrow">${c.major?"Arcano "+c.roman:esc(c.astro)}</div><h3>${esc(c.name)}</h3><p>${esc(c.up)}</p></button>`).join(""); det.innerHTML=""; g.scrollLeft=0; };
  tabs.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; tabs.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); draw(b.dataset.k); });
  g.addEventListener("click",e=>{ const b=e.target.closest(".tpick"); if(!b) return; const c=deck.find(x=>x.id===b.dataset.id); g.querySelectorAll(".tpick").forEach(x=>x.classList.toggle("on",x===b));
    det.innerHTML=`<div class="panel tdet-in"><img src="img/tarot/${c.id}.jpg" alt="" onerror="this.remove()"><div><div class="eyebrow">${c.major?"Arcano maggiore "+c.roman:"Arcano minore"} · ${esc(c.astro)}</div><h2>${esc(c.name)}</h2><p><b>Dritta.</b> ${esc(c.up)}</p><p class="muted"><b>Rovesciata.</b> ${esc(c.rev)}</p></div></div>`;
    det.scrollIntoView({behavior:"smooth",block:"nearest"}); MA.audio.sfx&&MA.audio.sfx("flip"); });
  draw("major"); }
/* sogni: simboli per lettera, niente ricerca da scrivere */
function dreams(){ const q=$("#s-q"), g=$("#s-list"); if(!q||!g||q.dataset.tp) return; q.dataset.tp=1; q.style.display="none";
  const D=MA.dreams||[]; const letters=[...new Set(D.map(d=>d[0][0].toUpperCase()))].sort();
  const tabs=document.createElement("div"); tabs.className="chips-tabs"; tabs.innerHTML=`<button type="button" data-l="" class="on">Tutti <small>${D.length}</small></button>`+letters.map(l=>`<button type="button" data-l="${l}">${l}</button>`).join("");
  q.insertAdjacentElement("afterend",tabs);
  const draw=l=>{ g.innerHTML=D.filter(d=>!l||d[0][0].toUpperCase()===l).map(d=>`<div class="card"><h3>${esc(d[0])}</h3><p>${esc(d[1])}</p></div>`).join(""); g.scrollLeft=0; };
  tabs.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; tabs.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); draw(b.dataset.l); }); draw(""); }
const ar=MA.afterRoute; MA.afterRoute=(page,arg)=>{ ar&&ar(page,arg); const v=document.getElementById("view"); if(page==="tarocchi") tarot(); if(page==="sogni") dreams(); suggest(v); };
const v=document.getElementById("view"); if(v){ tarot(); dreams(); suggest(v); }
/* campi che compaiono dopo (risultati, giochi): osserva e aggiungi i suggerimenti */
new MutationObserver(()=>{ clearTimeout(window.__sgT); window.__sgT=setTimeout(()=>suggest(document.getElementById("view")),120); }).observe(document.getElementById("view"),{childList:true,subtree:true});
})();
