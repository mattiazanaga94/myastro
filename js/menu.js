/* ===== MyAstro · menu a schermo intero con tutte le sezioni e funzioni ===== */
(function(){
const U=MA.ui, $=s=>document.querySelector(s), esc=U.esc;
const clean=s=>String(s).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{1F3FB}-\u{1F3FF}]/gu,"").trim();
const abs=u=>new URL(u,location.href).href;
/* funzioni dentro ogni sezione: "Etichetta|testo da cercare nella pagina" */
const FEAT={
 home:["Carta del giorno","La Luna di oggi|@a[href=\"#/luna\"]","Oggi per te","Prossimo evento"],
 mattino:["Promemoria del mattino","Widget sulla Home|schermata Home"],
 luna:["Prossimi 30 giorni","Diario lunare"],
 eventi:["Calendario degli eventi|Eventi astrali","Solstizi ed equinozi|Solstizio","Eclissi|Eclissi","Stelle cadenti|Perseidi"],
 notte:["Orione","Orsa Maggiore","Cassiopea","Pleiadi","Lira","Cigno","Scorpione","Andromeda"],
 profilo:["Badge","Carta tarocca personale","I tuoi dati"],
 anima:["Raccontati in 16 domande|16 domande"],
 coppia:["Sinastria e compatibilità|Il partner","Test d'intesa","Attività di coppia"],
 capsula:["Le vostre capsule"],
 live:["Test d'intesa|","Chi è più probabile|","Quanto mi conosci|","Test insieme|","Se fossi…|","Fiducia e amore|","Telepatia|","Tarocchi condivisi|","Ruota della fortuna|","Dadi e moneta|","Domande profonde|"],
 giochi:["Chi è più probabile","Quanto mi conosci","Ruota della fortuna","Il più fortunato oggi|più fortunato","Moneta del destino","Carta alta del destino","Dadi della sfida"],
 fortuna:["Palla di cristallo","Biscotto della fortuna","Numeri fortunati","Superstizioni"],
 gruppo:["Membri del gruppo|Membri","Giochi di gruppo"],
 oracoli:["Lenormand","Geomanzia","Ogham","Tzolk'in maya|Tzolk"],
 veggenza:["Carte Zener","Precognizione","Il pendolo","Scrying","Strumenti dei medium","Ricerca psichica"],
 futuro:["Linea del tempo","Altre dimensioni","Futuro di coppia"],
 sogni:["Diario dei sogni"],
 tarocchi:["Stese e letture|Stesa","Enciclopedia delle carte"],
 rune:["Le 24 rune"],
 zodiaco:["Ariete","Toro","Gemelli","Cancro","Leone","Vergine","Bilancia","Scorpione","Sagittario","Capricorno","Acquario","Pesci"],
 pianeti:["Sole","Luna","Venere","Marte","Saturno","Nodi lunari","Le 12 case","Gli aspetti"],
 elementi:["Fuoco","Terra","Aria","Acqua","Wu Xing cinese|Wu Xing","Zodiaco cinese"],
 mano:["Lettura guidata","I monti","Le rascette"],
 archetipi:["Enneagramma","I 12 archetipi","Animali guida"],
 cristalli:["Ametista","Quarzo rosa","Ossidiana","Rituali della fortuna"],
 mandala:["Il tuo mandala","Il tuo sigillo"],
 fengshui:["Colori fortunati","Numero Kua","Mappa Bagua"],
 olistica:["Il tuo dosha|dosha","Biorritmi"],
 suoni:["Frequenze solfeggio|396","Campane tibetane","Respiro 4-7-8|4-7-8"],
 tradizioni:["Jyotish indiano|Jyotish","Buddismo","Kabbalah","Taoismo","Maya e Aztechi","Antico Egitto","Celti e Norreni"],
 scienza:["Test di Carlson|Carlson","Effetto Barnum","Precessione","Perché ci crediamo"],
 biblioteca:["Classici dell'astrologia","Tarocchi e oracoli","Testi sacri"],
 crediti:["Immagini","Dati e calcoli"]};
const GIMG=["home","live","coppia","giochi","tarocchi","pianeti","tradizioni"];
const pageOf=()=>(location.hash.replace(/^#\/?/,"")||"home").split("/")[0];
const groupOf=id=>Math.max(0,U.NAV.findIndex(g=>g[1].some(x=>x[0]===id)));
let tab=0;
const m=$("#m2"); m.innerHTML=`<div class="mbg" id="mbg"></div><div class="mh"><div class="mwm">MyAstro</div><button class="mx" id="mx">Chiudi <i></i></button></div>
<div class="mwrap"><div class="mtop"><div class="eyebrow">Tutto MyAstro</div><h2>Dove vuoi andare?</h2><input class="mq" id="mq" placeholder="Cerca una sezione, un gioco, un test" autocomplete="off"></div>
<div class="mtabs" id="mtabs"></div><div class="mlist" id="mlist"></div></div>`;
const bg=$("#mbg"); bg.innerHTML=U.NAV.map((g,i)=>`<div data-i="${i}" style="background-image:url('${abs(MA.IMG[GIMG[i]]||MA.IMG.default)}')"></div>`).join("");
function feats(id){ const f=(FEAT[id]||(MA.FEATX&&MA.FEATX[id])||[]).map(s=>{ const [l,j]=s.split("|"); return {l,j:j||l,h:"#/"+id}; });
  if(id==="test"&&MA.TESTS) return MA.TESTS.map(t=>({l:clean(t.n).split(/ [–-] /)[0],h:"#/test/"+t.id})).concat(f);
  return f; }
function draw(q){ q=(q||"").trim().toLowerCase();
  $("#mtabs").innerHTML=U.NAV.map(([g],i)=>`<button data-t="${i}" class="${!q&&i===tab?"on":""}">${esc(g)}</button>`).join("");
  bg.querySelectorAll("div").forEach(d=>d.classList.toggle("on",+d.dataset.i===tab));
  const cur=pageOf(); let k=0;
  const groups=q?U.NAV:[U.NAV[tab]];
  const html=groups.flatMap(([g,it])=>it.map(([id,,lab])=>{ const L=clean(lab); let fs=feats(id);
    const hit=!q||L.toLowerCase().includes(q); if(q){ fs=fs.filter(f=>f.l.toLowerCase().includes(q)); if(!hit&&!fs.length) return ""; }
    const more=fs.length>6&&!q?fs.length-6:0; const show=more?fs.slice(0,6):fs;
    return `<div class="msec${id===cur?" here":""}" style="--img:url('${abs(MA.IMG[id]||MA.IMG.default)}');--d:${Math.min(k++,14)*45}ms">
      <a class="mt" href="#/${id}"><span class="mg">${esc(g)}</span><b>${esc(L)}</b><span class="mn">${fs.length?fs.length+(fs.length===1?" funzione":" funzioni"):"Apri"}</span><i class="ma"></i></a>
      ${show.length?`<div class="mfs">${show.map(f=>`<a href="${f.h}" data-j="${esc(f.j||"")}">${esc(f.l)}</a>`).join("")}${more?`<a href="#/${id}" class="mmore">+${more}</a>`:""}</div>`:""}</div>`; })).join("");
  $("#mlist").innerHTML=html||`<p class="mnone">Nessun risultato per “${esc(q)}”.</p>`; }
function open(){ tab=groupOf(pageOf()); $("#mq").value=""; draw(""); m.classList.add("on"); m.setAttribute("aria-hidden","false"); document.body.style.overflow="hidden"; MA.audio.sfx&&MA.audio.sfx("magic"); m.querySelector(".mwrap").scrollTop=0; }
function close(){ m.classList.remove("on"); m.setAttribute("aria-hidden","true"); document.body.style.overflow=""; }
MA.menu={open,close};
const mb=$("#mb"); if(mb) mb.onclick=open; $("#mx").onclick=close;
$("#mq").oninput=e=>draw(e.target.value);
$("#mtabs").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; tab=+b.dataset.t; $("#mq").value=""; draw(""); });
$("#mlist").addEventListener("click",e=>{ const a=e.target.closest("a"); if(!a) return; const j=a.dataset.j; if(j) sessionStorage.setItem("ma.jump",j); else sessionStorage.removeItem("ma.jump");
  close(); if(a.getAttribute("href")===location.hash&&j){ e.preventDefault(); MA.jump&&MA.jump(); } });
addEventListener("keydown",e=>{ if(e.key==="Escape"&&m.classList.contains("on")) close(); },true);
/* salta alla funzione scelta nella pagina */
MA.jump=()=>{ const j=sessionStorage.getItem("ma.jump"); if(!j) return; sessionStorage.removeItem("ma.jump"); const n=j.toLowerCase();
  setTimeout(()=>{ const el=j[0]==="@"?document.querySelector("#view "+j.slice(1)):[...document.querySelectorAll("#view h2,#view h3,#view h4")].find(h=>h.textContent.toLowerCase().includes(n))||[...document.querySelectorAll("#view .eyebrow,#view label")].find(h=>h.textContent.toLowerCase().includes(n)); if(!el) return;
    const box=el.closest(".panel,.card,.section")||el; box.querySelectorAll(".rv").forEach(x=>x.classList.add("in")); box.classList.add("in");
    const y=box.getBoundingClientRect().top+scrollY-84; scrollTo({top:y,behavior:"smooth"}); box.classList.add("flash"); setTimeout(()=>box.classList.remove("flash"),1800); },450); };
const ar=MA.afterRoute; MA.afterRoute=(page,arg)=>{ ar&&ar(page,arg); MA.jump(); };
})();
/* ===== tasto indietro unico, sempre nello stesso posto (in alto a sinistra) ===== */
(function(){
const tb=document.querySelector(".topbar"); if(!tb) return;
const b=document.createElement("button"); b.className="tb-back"; b.setAttribute("aria-label","Indietro"); b.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>Indietro</span>';
tb.insertBefore(b,tb.firstChild); let target=null, depth=0;
addEventListener("hashchange",()=>depth++);
b.onclick=()=>{ MA.audio.sfx&&MA.audio.sfx("click"); if(target){ location.hash=target; return; } if(depth>0&&history.length>1){ depth-=2; history.back(); } else location.hash="#/home"; };
const ar=MA.afterRoute; MA.afterRoute=(page,arg)=>{ ar&&ar(page,arg);
  const inl=document.querySelector("#view a.back"); target=inl?inl.getAttribute("href"):(arg?"#/"+page:null); if(inl) inl.style.display="none";
  document.body.classList.toggle("has-back",page!=="home"&&page!=="benvenuto"); };
})();
