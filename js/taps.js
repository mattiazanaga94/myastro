/* ===== MyAstro · meno scrittura: tutto a portata di tocco ===== */
(function(){
const U=MA.ui, esc=U.esc, $=s=>document.querySelector(s);
const fire=el=>{ el.dispatchEvent(new Event("input",{bubbles:true})); el.dispatchEvent(new Event("change",{bubbles:true})); };
/* suggerimenti sotto i campi di testo: un tocco e il campo si riempie */
const SUG=[
 [/sì\/no/i,"set",["Mi ama davvero?","Devo cambiare lavoro?","È il momento giusto?","Posso fidarmi?","Andrà bene il viaggio?","Tornerà?","Devo dire la verità?","Ce la farò?"]],
 [/domanda aperta|cosa devo sapere/i,"set",["Cosa devo sapere sul mio amore?","Cosa mi blocca adesso?","Qual è il mio prossimo passo?","Cosa devo lasciare andare?","Dove mi porta quest'anno?","Come trovo un po' di pace?","Cosa mi nasconde il futuro nel lavoro?"]],
 [/intenzione/i,"set",["Trovo pace","Amore che dura","Coraggio","Prosperità","Salute","Protezione","Nuovo inizio","Fortuna"]],
 [/come ti senti/i,"add",["Serenità","Stanchezza","Amore","Ansia","Ispirazione","Malinconia","Gratitudine","Agitazione","Energia","Nostalgia","Speranza","Rabbia"]],
 [/sogno appena sveglio/i,"add",["acqua","volare","cadere","casa","serpente","denti","esame","essere inseguiti","morte","bambino","mare","gatto","fuoco","viaggio","ex"]],
 [/primo bacio/i,"set",["Il nostro primo bacio","Il primo appuntamento","Il primo viaggio insieme","Il nostro anniversario","Una serata speciale","Il giorno in cui ci siamo conosciuti","La prima casa insieme"]],
 [/caro noi del futuro/i,"set",["Caro noi del futuro, spero che stiate ancora ridendo delle stesse cose.","Caro noi del futuro, oggi ci siamo promessi di restare curiosi l'uno dell'altra.","Caro noi del futuro, ricordatevi di questo giorno e di quanto eravate felici."]],
 [/cosa hai visto/i,"set",["Una luce","Un volto","Dell'acqua","Un simbolo","Un animale","Un luogo","Dei colori","Nulla di chiaro"]],
 [/parola che ti descrive/i,"set",["Curiosità","Sogno","Lealtà","Intensità","Libertà","Creatività","Protezione","Ironia","Romanticismo","Determinazione"]],
 [/un ricordo/i,"set",["Abbiamo riso tantissimo","Pioveva ed era perfetto","Non dimenticherò mai quel tramonto","Era tutto nuovo"]],
 [/^scrivi qui$/i,"set",inp=>duo(inp)],
 [/scrivi per te/i,"add",["Lo so già","Mi serve tempo","Mi fa paura","Mi dà forza","Riguarda una persona","Riguarda il lavoro","Riguarda me","Voglio provarci"]]];
/* la domanda a due: risposte pronte che stanno bene con la domanda del giorno */
const DUO=[[/parola che descrive/i,["Serenità","Amore","Stanchezza","Nostalgia","Speranza","Leggerezza"]],
 [/canzone|film/i,["Quella che cantiamo in macchina","La prima che abbiamo ascoltato insieme","Una che fa ballare","Una lenta, al buio"]],
 [/profumo|sapore/i,["Il caffè del mattino","Il mare","La pioggia","Il pane caldo","La tua pelle"]],
 [/stagione/i,["In primavera","In estate","In autunno","In inverno"]],
 [/tre parole|qualità|lato|sorpreso|capivi|bocca aperta|modo in cui/i,["La tua dolcezza","La tua forza","Il tuo modo di ascoltare","La tua ironia","La tua pazienza","Il tuo sguardo"]],
 [/paura|sonno|difficile/i,["Il lavoro","Il futuro","Restare senza di te","Deludere chi amo","I soldi","Niente: oggi ho il cuore leggero"]],
 [/impar|insegnat|capito di te|cambiat/i,["Ad avere pazienza","A fidarmi","A ridere di me","A chiedere aiuto","A dire quello che sento"]],
 [/ricord|rivivere|risata|foto|coraggiosa|decisione|momento in cui|prima volta|quale momento/i,["Il nostro primo incontro","Il primo viaggio insieme","Una sera qualunque, a casa","Quella volta che non smettevamo di ridere","Quando mi hai preso la mano"]],
 [/posto|partire|luogo|portarmi/i,["Il mare","Una casa in montagna","Una città che non conosciamo","Un'isola","Dove ci siamo conosciuti"]],
 [/momento della giornata|parte della tua giornata/i,["Appena mi sveglio","A pranzo","La sera, tornando a casa","Prima di dormire"]],
 [/posso fare|vorresti|piacerebbe|bisogno|provare|rimandato|sostenessi|chieder|traguardo|prossima|promessa|abitudine|sogno|desiderio|lusso|costruire|aspettando/i,["Una cena solo nostra","Un viaggio insieme","Più abbracci","Più tempo senza telefono","Dirci grazie più spesso","Un progetto tutto nostro"]],
 [/sorridere|felice|pace|sicuro|bene|grazie|aiuta|casa|giornata|gesto|affetto|commuove|orgoglio|libertà|ascoltando|amore|complimento/i,["Un tuo messaggio","Un abbraccio lungo","Il silenzio, vicini","Una passeggiata","Ridere insieme","Quando mi ascolti davvero"]]];
function duo(inp){ const h=inp.closest(".vv-q"), q=h&&h.querySelector("h2")?h.querySelector("h2").textContent:""; const r=DUO.find(([re])=>re.test(q)); return [...(r?r[1]:["C'entri tu","I nostri piccoli gesti","Quando siamo insieme senza fretta"]),"Te lo racconto a voce"]; }
/* il campo resta chiuso: si aprono prima le scelte pronte, e chi vuole scrive */
const parts=v=>v.split(",").map(x=>x.trim()).filter(Boolean);
function suggest(root){ root.querySelectorAll("input[placeholder],textarea[placeholder]").forEach(inp=>{ if(inp.dataset.sg||inp.type==="hidden") return; const row=SUG.find(([re])=>re.test(inp.placeholder)); if(!row) return; inp.dataset.sg=1;
  const mode=row[1], opts=typeof row[2]==="function"?row[2](inp):row[2]; const box=document.createElement("div"); box.className="sugg wrap"; box.innerHTML=opts.map(o=>`<button type="button" data-s aria-pressed="false">${esc(o)}</button>`).join("")+`<button type="button" class="sg-w" aria-expanded="false">Scrivi tu</button>`;
  const w=box.lastChild, open=on=>{ inp.classList.toggle("sg-off",!on); w.setAttribute("aria-expanded",String(on)); w.hidden=on; };
  const sync=()=>{ const v=inp.value.trim(), L=mode==="add"?parts(v).map(x=>x.toLowerCase()):[v.toLowerCase()]; box.querySelectorAll("[data-s]").forEach(b=>{ const on=!!v&&L.includes(b.textContent.toLowerCase()); b.classList.toggle("on",on); b.setAttribute("aria-pressed",String(on)); }); return box.querySelector(".on"); };
  box.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; e.preventDefault(); if(b===w){ open(true); inp.focus(); return; } const v=b.textContent, on=b.classList.contains("on");
    if(mode==="add"){ const L=parts(inp.value); inp.value=(on?L.filter(x=>x.toLowerCase()!==v.toLowerCase()):[...L,v]).join(", "); } else inp.value=on?"":v;
    fire(inp); MA.audio.sfx&&MA.audio.sfx("click"); });
  inp.addEventListener("input",sync); (inp.closest("label")||inp).insertAdjacentElement(inp.closest("label")?"afterend":"beforebegin",box);
  open(!!inp.value.trim()&&!sync()); }); }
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
