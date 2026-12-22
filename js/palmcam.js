/* ===== MyAstro – letture dalla foto: mano, polso, fondi di caffè =====
   Qui ci sono solo schermate e testi. Tutto ciò che si vede nella foto lo misura js/visione.js (MA.visione).
   Regola: ogni frase dipende da una cosa misurata. Se una linea non si vede, lo si dice; se la foto non basta, si rifà.
   Nessuna scelta a caso: la stessa foto dà sempre la stessa lettura. La foto non lascia mai il telefono. */
(function(){
const U=MA.ui, $=U.$, esc=U.esc, P=U.P, A=U.A, VI=MA.visione;
const abs=p=>new URL(p,location.href).href;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const sfx=t=>{ try{ MA.audio.sfx(t); }catch(e){} };
const LS="myastro.palm";
const tr=t=>MA.lingua?MA.lingua.t(t):t;
const leggi=()=>{ try{ return JSON.parse(localStorage.getItem(LS)||"{}")||{}; }catch(e){ return {}; } };

function loadImg(file){ return new Promise((ok,ko)=>{ const u=URL.createObjectURL(file), im=new Image(); im.onload=()=>{ ok(im); setTimeout(()=>URL.revokeObjectURL(u),3e4); }; im.onerror=ko; im.src=u; }); }

/* ---------- la mano: dalle misure alle parole ---------- */
const EL={
 Terra:{c:"palmo quadrato e dita corte",t:"È la mano di chi costruisce con pazienza e mantiene la parola."},
 Aria:{c:"palmo quadrato e dita lunghe",t:"È la mano di chi vive di idee, parole e persone nuove."},
 Fuoco:{c:"palmo lungo e dita corte",t:"È la mano di chi parte per primo e trascina gli altri."},
 Acqua:{c:"palmo lungo e dita lunghe",t:"È la mano di chi sente le persone prima ancora che parlino."}};
const LATO={
 destra:"La destra, per chi scrive con la destra, racconta ciò che stai costruendo: il presente e le tue scelte.",
 sinistra:"La sinistra, per chi scrive con la destra, racconta ciò che hai ricevuto: indole e doni di partenza."};
const NOME={cuore:"Linea del cuore",testa:"Linea della testa",vita:"Linea della vita",destino:"Linea del destino",sole:"Linea del sole",polso:"Il polso"};
const COL={cuore:"#ff6b8b",testa:"#7fd3ff",vita:"#7dffb2",destino:"#f5d27a",sole:"#ffb35c",polso:"#d9b8ff"};

const d3=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
/* le proporzioni si prendono dai punti nello spazio: non cambiano se la mano è un po' inclinata */
function forma(m){ const Q=m.m3, l=(...i)=>i.slice(1).reduce((t,b,k)=>t+d3(Q[i[k]],Q[b]),0), L=d3(Q[0],Q[9]);
  const palmo=L/d3(Q[5],Q[17]), dita=l(9,10,11,12)/L, anu=l(13,14,15,16), nome=(p,d)=>p?(d?"Acqua":"Fuoco"):(d?"Aria":"Terra");
  const el=nome(palmo>1.53,dita>.97), dp=Math.abs(palmo-1.53)/1.53, dd=Math.abs(dita-.97)/.97;
  const vicino=Math.min(dp,dd)<.035?(dp<dd?nome(palmo<=1.53,dita>.97):nome(palmo>1.53,dita<=.97)):"";
  return {palmo,dita,el,vicino,ia:l(5,6,7,8)/anu,ma:l(17,18,19,20)/anu}; }
function arco(l){ const p=l.pt, a=p[0], b=p[p.length-1], c=Math.hypot(b.x-a.x,b.y-a.y)||1; let s=0; p.forEach(q=>{ s=Math.max(s,Math.abs((b.x-a.x)*(q.y-a.y)-(b.y-a.y)*(q.x-a.x))/c); }); return {a,b,c,s:s/c}; }
const vicine=(l,k)=>{ let m=9; l.pt.forEach(p=>k.pt.forEach(q=>{ m=Math.min(m,Math.hypot(p.x-q.x,p.y-q.y)); })); return m; };
const segno=l=>l.forzaRel>6?"molto marcata":l.forzaRel>3.6?"ben visibile":"sottile";

/* ogni voce: {k, visto:[ciò che c'è nella foto], dice:[cosa significa]} */
function reading(m){ const L=m.linee, H=m.H, F=forma(m), secs=[], tr={}; const ok=k=>L[k]&&L[k].vista;
  const chiave=["cuore","testa","vita"].filter(ok).sort((a,b)=>L[b].forza-L[a].forza)[0];
  const nonVista=(k)=>secs.push({k,no:1,visto:["In questa foto non si distingue."],dice:["Non la interpreto. Con una luce di lato e la mano più vicina si può rileggere."]});
  if(ok("cuore")){ const l=L.cuore, g=arco(l), t=(H[9].x-g.b.x)/((H[9].x-H[5].x)||1), v=[], d=[]; tr.up=g.s>.065;
    v.push(`È ${segno(l)}.`);
    if(g.s>.075){ v.push("Sale in una curva piena."); d.push("Chi ha il cuore curvo mostra ciò che sente, con gesti e parole."); }
    else if(g.s>.05){ v.push("Sale con una curva leggera."); d.push("La curva leggera è di chi ama con calore e con misura."); }
    else { v.push("Corre quasi dritta."); d.push("Una linea dritta è di chi riflette prima di aprirsi, e poi resta."); }
    if(t>.5){ v.push("Finisce sotto l'indice."); d.push("Arriva al monte di Giove: ami con ideali alti e non ti accontenti."); }
    else if(t>.14){ v.push("Finisce tra il medio e l'indice."); d.push("È il punto più equilibrato: dai molto e sai anche chiedere."); }
    else if(t>-.4){ v.push("Finisce sotto il medio."); d.push("Arriva al monte di Saturno: in amore proteggi il tuo spazio e la tua libertà."); }
    else { v.push("Si ferma prima del medio."); d.push("Una linea corta è di chi dà il cuore a poche persone, scelte bene."); }
    if(l.rotture.length){ v.push("Si interrompe in un tratto."); d.push("L'interruzione è una svolta nei sentimenti che ti ha cambiato."); }
    secs.push({k:"cuore",visto:v,dice:d}); } else nonVista("cuore");
  if(ok("testa")){ const l=L.testa, g=arco(l), pend=(g.a.y-g.b.y)/Math.max(.05,g.b.x-g.a.x), fin=g.b.x/H[17].x, v=[], d=[]; tr.slope=pend>.76;
    v.push(`È ${segno(l)}.`);
    if(pend>.85){ v.push("Scende verso il monte della Luna."); d.push("La discesa è il segno dell'immaginazione: pensi per immagini e intuizioni."); }
    else if(pend>.66){ v.push("Scende appena."); d.push("Pratica e fantasia si tengono per mano: immagini, poi verifichi."); }
    else { v.push("Attraversa il palmo quasi dritta."); d.push("Una testa dritta è di chi ragiona con ordine e arriva al punto."); }
    if(fin>.58){ v.push("È lunga, supera l'anulare."); d.push("La lunghezza parla di una mente che vuole capire fino in fondo."); }
    else if(fin>.28) v.push("Arriva verso l'anulare.");
    else { v.push("Si ferma sotto il medio."); d.push("Una linea breve è di chi decide in fretta, senza perdersi nei dettagli."); }
    if(ok("vita")){ const u=vicine(l,L.vita); if(u<.08){ v.push("Nasce unita alla linea della vita."); d.push("Nascono insieme: sei prudente e pensi prima di muoverti."); } else if(u>.13){ v.push("Nasce staccata dalla linea della vita."); d.push("Nascono separate: sei indipendente e ti lanci presto."); } }
    if(l.rotture.length){ v.push("Si interrompe in un tratto."); d.push("L'interruzione è un cambio nel tuo modo di pensare."); }
    secs.push({k:"testa",visto:v,dice:d}); } else nonVista("testa");
  if(ok("vita")){ const l=L.vita, mx=Math.max(...l.pt.map(p=>p.x)), fondo=Math.min(...l.pt.map(p=>p.y)), v=[], d=[]; tr.wide=mx>-.015;
    v.push(`È ${segno(l)}.`);
    if(mx>.015){ v.push("Fa un arco ampio, oltre il centro del palmo."); d.push("L'arco ampio è energia, viaggi e voglia di fare esperienza."); }
    else if(mx>-.045){ v.push("Fa un arco regolare attorno al pollice."); d.push("L'arco regolare è di chi sa quando spendere le forze e quando raccoglierle."); }
    else { v.push("Resta vicina al pollice."); d.push("L'arco raccolto è di chi ama le radici, la casa e le persone vicine."); }
    if(fondo<.13){ v.push("Scende fin quasi al polso."); d.push("Arrivare in fondo al palmo è segno di costanza."); }
    else if(fondo>.32){ v.push("La seguo fino a metà palmo."); d.push("Una linea breve non parla di durata: indica un cambio di direzione, un nuovo inizio."); }
    if(l.rotture.length){ v.push("Si interrompe in un tratto."); d.push("L'interruzione è un cambiamento di strada: una casa, un lavoro, una scelta."); }
    d.push("La linea della vita dice come vivi, non quanto."); secs.push({k:"vita",visto:v,dice:d}); } else nonVista("vita");
  if(ok("destino")) secs.push({k:"destino",visto:[L.destino.quota>.8?"C'è, e sale lungo quasi tutto il palmo.":"C'è, in un tratto del palmo."],dice:[L.destino.quota>.8?"È di chi sente una direzione e la segue: una vocazione che guida.":"È di chi trova la propria strada in un preciso momento della vita."]});
  else secs.push({k:"destino",no:1,visto:["Non la vedo."],dice:["È normale: molte mani non ce l'hanno. La tradizione dice che chi non la porta sceglie da sé la propria strada."]});
  if(ok("sole")) secs.push({k:"sole",visto:["C'è, sotto l'anulare."],dice:["È la linea del talento che gli altri notano."]});
  /* dita: si parla solo di ciò che si scosta dal normale */
  { const v=[], d=[]; if(F.ia>1.06){ v.push("L'indice è più lungo dell'anulare."); d.push("Prevale Giove: guida e ambizione."); } else if(F.ia<.94){ v.push("L'anulare è più lungo dell'indice."); d.push("Prevale Apollo: creatività e gusto del rischio."); } else { v.push("Indice e anulare sono quasi pari."); d.push("Guida e creatività sono in equilibrio."); }
    if(F.ma>.86){ v.push("Il mignolo è lungo."); d.push("Mercurio lungo: sai parlare e convincere."); } else if(F.ma<.75){ v.push("Il mignolo è corto."); d.push("Mercurio corto: parli poco e dici cose vere."); }
    tr.ir=F.ia; secs.push({k:"dita",visto:v,dice:d}); }
  const w=m.polso; if(!w.visibile) secs.push({k:"polso",no:1,visto:["Non è nella foto."],dice:["Per contare le rascette includi anche il polso."]});
  else if(!w.n) secs.push({k:"polso",no:1,visto:["Si vede, ma senza pieghe nette."],dice:["Non conto rascette. Piegalo leggermente e fotografalo da vicino."]});
  else secs.push({k:"polso",visto:[RASN[w.n-1]],dice:[RASD[w.n-1]]});
  const viste=["cuore","testa","vita","destino","sole"].filter(ok);
  const DOM={cuore:"La linea più marcata è quella del cuore: nelle tue scelte i sentimenti contano più di tutto.",testa:"La linea più marcata è quella della testa: prima di scegliere, tu vuoi capire.",vita:"La linea più marcata è quella della vita: la tua forza è l'energia con cui affronti le cose."};
  return {F,el:F.el,secs,viste,chiave,tr,sint:[EL[F.el].t,F.vicino?`Le misure sono al confine con la mano di ${F.vicino}: ne hai anche i tratti.`:"",DOM[chiave]||""].filter(Boolean)}; }

const RASN=["Vedo una rascetta.","Vedo due rascette.","Vedo tre rascette.","Vedo quattro rascette."];
const RASD=["La tradizione la lega a una base serena.","La tradizione le lega a equilibrio e risorse che si sostengono.","È il segno classico di benessere, prosperità e saggezza.","È un segno raro: una vita piena di esperienze e incontri."];

/* ---------- quando la foto non basta: cosa non va e come rifarla ---------- */
const RIFAI={ mano:{
  nessuna:["Non trovo una mano","Apri il palmo davanti alla fotocamera, dita un po' aperte, su uno sfondo semplice."],
  dorso:["Questo è il dorso","Gira la mano: le linee sono sul palmo."],
  piccola:["La mano è troppo lontana","Avvicinati finché il palmo riempie quasi tutta la foto."],
  chiusa:["Le dita coprono il palmo","Apri bene la mano e distendi le dita."],
  lato:["La mano è di taglio","Metti il palmo dritto davanti alla fotocamera."],
  tagliata:["Il palmo è tagliato","Fai entrare nella foto tutta la mano, polso compreso."],
  buia:["C'è poca luce","Spostati vicino a una finestra o a una lampada e riprova."],
  bruciata:["C'è troppa luce","Togli il flash o la luce diretta: le linee spariscono."],
  linee:["Le linee non si vedono abbastanza","Tieni ferma la mano, metti a fuoco il palmo e usa una luce di lato."]},
 polso:{
  nopelle:["Non trovo un polso","Inquadra l'interno del polso al centro della foto."],
  dorso:["Questo è il dorso","Gira il braccio: le rascette sono sul lato interno."],
  piccola:["Il polso è troppo lontano","Avvicinati finché riempie quasi tutta la foto."],
  tagliato:["Il polso è tagliato","Fai vedere entrambi i bordi del polso e un tratto di braccio."],
  buia:["C'è poca luce","Spostati vicino a una finestra o a una lampada e riprova."],
  senzapieghe:["Non vedo pieghe nette","Piega leggermente il polso verso il palmo e usa una luce di lato."]},
 tazza:{
  notazza:["Non trovo il bordo della tazza","Fotografa dritto dall'alto, con tutto il bordo dentro la foto."],
  lontana:["La tazza è troppo lontana","Avvicinati finché la tazza riempie quasi tutta la foto."],
  buia:["C'è poca luce","Spostati vicino a una finestra o a una lampada e riprova."],
  pulita:["Non vedo fondi","L'interno è quasi pulito: non ci sono figure da leggere."],
  nofondi:["Non riconosco i fondi","Serve una tazza chiara all'interno, con i fondi scuri del caffè o del tè."],
  piena:["C'è ancora troppo caffè","Bevilo, copri con il piattino, capovolgi e aspetta qualche minuto. Poi fotografa le tracce rimaste."]}};

/* ---------- schermata di lettura ---------- */
function overlay(){ const ov=document.createElement("div"); ov.className="pc-ov";
  ov.innerHTML=`<button class="prat-x pc-x" aria-label="Chiudi">Chiudi</button><div class="pc-stage"><canvas></canvas><div class="pc-beam"></div></div>
   <div class="pc-log"><div class="eyebrow pc-step">Analisi</div><p class="pc-say"></p><div class="pc-bar"><i></i></div><div class="pc-ctl"></div></div>`;
  document.body.appendChild(ov); document.documentElement.classList.add("prat-open"); sfx("open");
  let dead=false, corri=false; const close=()=>{ if(dead) return; dead=true; ov.remove(); document.documentElement.classList.remove("prat-open"); };
  ov.querySelector(".pc-x").onclick=close; MA.onLeave&&MA.onLeave(close); ov.querySelector(".pc-stage").onclick=()=>{ corri=true; };
  const metti=(step,txt,p)=>{ if(dead) throw 0; ov.querySelector(".pc-step").textContent=tr(step); ov.querySelector(".pc-say").textContent=tr(txt); ov.querySelector(".pc-bar i").style.width=(p*100)+"%"; };
  const say=async(step,txt,p)=>{ metti(step,txt,p); for(let t=0;t<1500+txt.length*16&&!corri;t+=100){ await sleep(100); if(dead) throw 0; } };
  const anim=(dur,fn)=>{ const t0=performance.now(); return new Promise((ok,ko)=>{ const f=()=>{ if(dead) return ko(0); const k=corri?1:Math.min(1,(performance.now()-t0)/dur); fn(k); k<1?requestAnimationFrame(f):ok(); }; f(); }); };
  const tasti=(v)=>{ const c=ov.querySelector(".pc-ctl"); c.innerHTML=v.map(([t,,g])=>`<button class="btn${g?" gold":""}">${tr(t)}</button>`).join(""); c.querySelectorAll(".btn").forEach((b,i)=>b.onclick=v[i][1]); };
  return {ov,close,say,metti,anim,tasti,cv:ov.querySelector("canvas")}; }
function fitCanvas(cv,W){ const s=cv.parentElement, box=s.getBoundingClientRect(), cs=getComputedStyle(s), bw=box.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight), bh=box.height-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom), k=Math.min(bw/W.width,bh/W.height), dpr=Math.min(2,devicePixelRatio||1);
  cv.width=Math.round(W.width*k*dpr); cv.height=Math.round(W.height*k*dpr); cv.style.width=Math.round(W.width*k)+"px"; cv.style.height=Math.round(W.height*k)+"px"; const x=cv.getContext("2d"); x.setTransform(k*dpr,0,0,k*dpr,0,0); x.imageSmoothingQuality="high"; return x; }
function sfondo(x,W,dim){ x.clearRect(0,0,W.width,W.height); x.drawImage(W,0,0); if(dim){ x.fillStyle=`rgba(5,4,12,${dim})`; x.fillRect(0,0,W.width,W.height); } }
function tratto(x,pts,col,frac,wd){ const n=Math.max(2,Math.round(pts.length*frac)); x.save(); x.lineCap="round"; x.lineJoin="round"; x.strokeStyle=col;
  [[wd*3,.22],[wd,1]].forEach(([lw,a])=>{ x.globalAlpha=a; x.lineWidth=lw; x.beginPath(); pts.slice(0,n).forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y)); x.stroke(); }); x.restore(); }
/* l'immagine del risultato: la foto, ritagliata su ciò che è stato letto */
function scatto(W,disegna,box){ const k=Math.min(1,900/Math.max(box.w,box.h)), c=VI.tela(Math.round(box.w*k),Math.round(box.h*k)), x=c.getContext("2d"); x.imageSmoothingQuality="high"; x.setTransform(k,0,0,k,-box.x*k,-box.y*k); sfondo(x,W,.18); disegna(x); return c.toDataURL("image/jpeg",.86); }
function riquadro(W,pts,m){ let a=1e9,b=1e9,c=-1e9,d=-1e9; pts.forEach(p=>{ a=Math.min(a,p.x); b=Math.min(b,p.y); c=Math.max(c,p.x); d=Math.max(d,p.y); }); a=Math.max(0,a-m); b=Math.max(0,b-m); c=Math.min(W.width,c+m); d=Math.min(W.height,d+m); return {x:a,y:b,w:c-a,h:d-b}; }

function rifai(O,tipo,err,ancora){ const [t,c]=RIFAI[tipo][err]||["Non riesco a leggere questa foto","Riprova con più luce e più da vicino."]; O.ov.classList.remove("scan"); O.metti(t,c,1); sfx("drop");
  O.tasti([["Scatta di nuovo",()=>{ O.close(); pickPhoto(ancora,true); },1],["Dalla galleria",()=>{ O.close(); pickPhoto(ancora,false); }]]); }
/* apertura comune: carica la foto, tiene la schermata viva, gestisce gli errori veri */
async function sessione(file,tipo,ancora,fn){ const O=overlay(); try{
    O.ov.classList.add("scan"); O.metti("Apro la foto","Resta sul tuo telefono: non viene inviata a nessuno.",.05);
    let im; try{ im=await loadImg(file); }catch(e){ O.ov.classList.remove("scan"); O.metti("Non riesco ad aprire la foto","Il formato non è leggibile: scattane una nuova da qui.",1); O.tasti([["Scatta di nuovo",()=>{ O.close(); pickPhoto(ancora,true); },1]]); return; }
    const W=VI.foto(im), x=fitCanvas(O.cv,W); sfondo(x,W,.15); await sleep(60); await fn(O,W,x);
  }catch(e){ if(e===0) return; console.warn(e); try{ O.ov.classList.remove("scan"); O.metti("La lettura non è partita","Gli strumenti di lettura non si sono caricati. La prima volta serve internet: controlla la connessione e riprova.",1); O.tasti([["Riprova",()=>{ O.close(); TIPI[tipo](file); },1]]); }catch(z){} } }

const OSSA=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
function scanHand(file,who="me"){ return sessione(file,who==="p2"?"mano2":"mano",f=>scanHand(f,who),async(O,W,x)=>{
  let sc=0; const m=await VI.mano(W,(f,b)=>{ if(f==="mano"){ sc=.35; O.metti("Mano trovata",`È una mano ${b.lato}. Ora cerco le linee.`,.35); sfondo(x,W,.25); ossa(1); } else if(f==="rete") O.metti("Cerco le linee","Guardo le pieghe vere del palmo. La prima volta ci vuole un po' di più.",.55); else O.metti("Controllo","Tengo solo le linee che si vedono davvero.",.8);
    function ossa(k){ const p=b.P, w=Math.hypot(p[0].x-p[9].x,p[0].y-p[9].y)*.008+1; x.save(); x.globalAlpha=.6; x.strokeStyle="#fff0d2"; x.lineWidth=w; OSSA.forEach(([i,j])=>{ x.beginPath(); x.moveTo(p[i].x,p[i].y); x.lineTo(p[j].x,p[j].y); x.stroke(); }); x.restore(); } });
  if(m.errore) return rifai(O,"mano",m.errore,f=>scanHand(f,who));
  O.ov.classList.remove("scan"); sfx("sparkle"); const R=reading(m), lw=Math.max(2,m.A.L*.011), fatti=[];
  const tutti=(y,k)=>fatti.forEach((d,i)=>tratto(y,d.pts,d.col,i===fatti.length-1?k:1,lw));
  const elenco=R.secs.filter(s=>COL[s.k]&&!s.no); let p=.1;
  for(const s of elenco){ const col=COL[s.k], vie=s.k==="polso"?m.polso.buone.map(b=>b.pt.map(m.pal.da).map(m.A.a)):[m.linee[s.k].pt.map(m.A.a)];
    O.metti(NOME[s.k],s.visto.join(" "),p+=.9/elenco.length); sfx("whoosh");
    for(const v of vie){ fatti.push({pts:v,col}); await O.anim(vie.length>1?450:1000,k=>{ sfondo(x,W,.35); tutti(x,k); }); } await O.say(NOME[s.k],s.visto.join(" "),p); }
  const img=scatto(W,y=>fatti.forEach(d=>tratto(y,d.pts,d.col,1,lw*.8)),riquadro(W,m.P.concat(fatti.flatMap(d=>d.pts)),m.A.L*.12));
  sfx("gong"); O.close(); showHand(R,img,m.lato,who); }); }

const sezione=(s,nome,col)=>`<div class="pc-sec${s.no?" pc-no":""}"><h3>${col?`<i class="pc-dot" style="background:${col}"></i>`:""}<span>${nome}</span></h3><p class="pc-visto">${s.visto.map(t=>`<span>${esc(t)}</span>`).join(" ")}</p><p>${s.dice.map(t=>`<span>${esc(t)}</span>`).join(" ")}</p></div>`;

const PAIR={ "Terra-Terra":"Due mani di Terra: una coppia solida come una casa di pietra. Costruite insieme, giorno dopo giorno.",
 "Aria-Terra":"Aria e Terra: una porta le idee, l'altra le rende vere. Insieme trasformate i sogni in progetti.",
 "Fuoco-Terra":"Fuoco e Terra: uno accende, l'altro custodisce la fiamma perché duri.",
 "Acqua-Terra":"Acqua e Terra: il legame più fertile della tradizione. Sensibilità e stabilità, come un giardino che fiorisce.",
 "Aria-Aria":"Due mani d'Aria: complici di parole, risate e progetti.",
 "Aria-Fuoco":"Aria e Fuoco: l'aria alimenta il fuoco. Una coppia piena di slancio e di avventure.",
 "Acqua-Aria":"Acqua e Aria: la mente incontra l'intuito. Vi capite anche senza dirvi tutto.",
 "Fuoco-Fuoco":"Due mani di Fuoco: passione intensa e coraggio condiviso.",
 "Acqua-Fuoco":"Fuoco e Acqua: passione e profondità si cercano e si completano.",
 "Acqua-Acqua":"Due mani d'Acqua: un legame profondo, quasi telepatico." };
function pairText(a,b){ const o=[PAIR[[a.el,b.el].sort().join("-")]||"Due mani che si completano."], c=k=>a[k]!=null&&b[k]!=null;
  if(c("up")) o.push(a.up!==b.up?"Uno mostra i sentimenti, l'altro li custodisce: imparate l'uno dall'altro.":a.up?"Mostrate entrambi ciò che sentite: tra voi le cose si dicono.":"Amate entrambi con calma: tra voi contano i fatti.");
  if(c("slope")) o.push(a.slope!==b.slope?"Una mente pratica e una che immagina: sognate in grande e sapete come arrivarci.":a.slope?"Due menti che immaginano: scegliete insieme un sogno alla volta.":"Due menti pratiche: decidete in fretta e bene.");
  if(c("wide")) o.push(a.wide!==b.wide?"Uno cerca esperienze, l'altro radici: datevi tempo per tutte e due.":a.wide?"Avete la stessa voglia di partire.":"Amate entrambi la casa e chi vi sta vicino.");
  return o; }

function showHand(R,img,lato,who){ const box=$("#pc-res"); if(!box) return; const f={el:R.el,...R.tr,lato,t:Date.now()}, st=leggi(); let pair="";
  if(who==="p2"&&st.me){ st.p2=f; pair=`<div class="pc-sec pc-pair"><h3>Le vostre mani insieme</h3><p>${pairText(st.me,f).map(t=>`<span>${esc(t)}</span>`).join(" ")}</p></div>`; } else st.me=f;
  const salva=()=>{ try{ localStorage.setItem(LS,JSON.stringify(st)); }catch(e){} }; salva(); const p=U.S().partner;
  box.innerHTML=`<div class="result panel pc-result"><div class="pc-img"><img src="${img}" alt="La tua mano con le linee trovate"></div>
   <div class="pc-lato"><b></b><button class="btn" id="pc-altra">È l'altra</button></div><p class="pc-visto" id="pc-lt"></p>
   <h2>Mano di ${R.el}</h2><p class="pc-visto"><span>${EL[R.el].c.charAt(0).toUpperCase()+EL[R.el].c.slice(1)}</span></p><p class="pc-lead">${R.sint.map(t=>`<span>${esc(t)}</span>`).join(" ")}</p>
   ${pair}${R.secs.map(s=>sezione(s,NOME[s.k]||"Le dita",s.no?"":COL[s.k])).join("")}
   <p class="note">Ogni frase nasce da ciò che si vede in questa foto. La foto non viene salvata né inviata.</p>
   <div class="form-row"><button class="btn" id="pc-again">Nuova foto</button>${who!=="p2"?`<button class="btn gold" id="pc-p2">Confronta con la mano ${p&&p.name?"di "+esc(p.name):"del partner"}</button>`:""}</div></div>`;
  const mostra=()=>{ box.querySelector(".pc-lato b").textContent=lato==="destra"?"Mano destra":"Mano sinistra"; $("#pc-lt").textContent=LATO[lato]; };
  mostra(); $("#pc-altra").onclick=()=>{ lato=lato==="destra"?"sinistra":"destra"; f.lato=lato; salva(); mostra(); };
  arriva(box); $("#pc-again").onclick=()=>pickPhoto(f=>scanHand(f,who)); const b2=$("#pc-p2"); if(b2) b2.onclick=()=>pickPhoto(f=>scanHand(f,"p2")); try{ U.badge&&U.badge("mano"); }catch(e){} }
const arriva=box=>setTimeout(()=>box.scrollIntoView({behavior:"smooth",block:"start"}),60);

/* ---------- fotocamera o galleria ---------- */
function pickPhoto(cb,cam=true){ const i=document.createElement("input"); i.type="file"; i.accept="image/*"; if(cam) i.setAttribute("capture","environment"); i.style.display="none"; i.className="pc-file";
  i.onchange=()=>{ const f=i.files&&i.files[0]; i.remove(); if(f) cb(f); }; document.querySelectorAll(".pc-file").forEach(e=>e.remove()); document.body.appendChild(i); i.click(); }
function camPanel(id,title,txt,tips){ return `<div class="panel pc-panel" id="${id}"><div class="pc-glow"></div><h2>${title}</h2><p>${txt}</p>
  <ul class="pc-tips">${tips.map(t=>`<li>${t}</li>`).join("")}</ul><div class="form-row"><button class="btn gold" data-cam="1">Scatta una foto</button><button class="btn" data-cam="0">Scegli dalla galleria</button></div><div id="pc-res"></div></div>`; }

/* ---------- solo il polso ---------- */
const RASM=[["Prima rascetta","È la più vicina al palmo, legata alle energie di base."],["Seconda rascetta","È legata alla prosperità e alle risorse."],["Terza rascetta","È legata alla saggezza che viene dall'esperienza."],["Quarta rascetta","È la più rara, legata a una vita ricca di incontri."]];
function leggiPolso(m){ return m.buone.map((b,i)=>{ const v=[], d=[RASM[i][1]], y=b.pt.map(p=>p.y), n=y.length, med=a=>a.reduce((t,q)=>t+q,0)/a.length, su=(med([...y.slice(0,6),...y.slice(-6)])-med(y.slice((n>>1)-5,(n>>1)+6)))/m.pal.width;
    if(b.forzaRel>9){ v.push("È netta e profonda."); d.push("Così netta, la tradizione la legge come una promessa forte."); } else if(b.forzaRel>5){ v.push("È ben visibile."); d.push("Ben visibile: il suo dono c'è, e si sente."); } else { v.push("È sottile."); d.push("Sottile: il suo dono cresce con il tempo."); }
    if(b.continua<.85){ v.push("È a tratti."); d.push("A tratti: un cammino fatto di tappe."); } else v.push("È continua.");
    if(i===0&&su>.045){ v.push("Si inarca verso il palmo."); d.push("L'arco verso il palmo è un invito antico a prendersi cura di sé."); }
    return {visto:v,dice:d}; }); }
function scanWrist(file){ return sessione(file,"polso",scanWrist,async(O,W,x)=>{
  O.metti("Cerco il polso","Seguo le pieghe della pelle. La prima volta ci vuole un po' di più.",.3); const m=await VI.polso(W); if(m.errore) return rifai(O,"polso",m.errore,scanWrist);
  O.ov.classList.remove("scan"); sfx("sparkle"); const S=leggiPolso(m), lw=Math.max(2,m.A.L*.012), vie=m.buone.map(b=>b.pt.map(m.pal.da).map(m.A.a));
  for(let i=0;i<vie.length;i++){ sfx("whoosh"); O.metti(RASM[i][0],S[i].visto.join(" "),.4+.6*(i+1)/vie.length); await O.anim(900,k=>{ sfondo(x,W,.35); vie.slice(0,i+1).forEach((v,j)=>tratto(x,v,COL.polso,j===i?k:1,lw)); }); await O.say(RASM[i][0],S[i].visto.join(" "),.4+.6*(i+1)/vie.length); }
  const img=scatto(W,y=>vie.forEach(v=>tratto(y,v,COL.polso,1,lw*.8)),riquadro(W,vie.flat(),m.A.L*.4)); sfx("gong"); O.close(); const box=$("#pc-res"); if(!box) return; const n=vie.length;
  box.innerHTML=`<div class="result panel pc-result"><div class="pc-img"><img src="${img}" alt="Il tuo polso con le rascette trovate"></div><div class="eyebrow">Il tuo polso</div><h2>${["Una rascetta","Due rascette","Tre rascette","Quattro rascette"][n-1]}</h2><p class="pc-lead"><span>${RASD[n-1]}</span></p>
   ${S.map((s,i)=>sezione(s,RASM[i][0],COL.polso)).join("")}<p class="note">Conto solo le pieghe che si vedono in questa foto. La foto non viene salvata né inviata.</p><div class="form-row"><button class="btn gold" id="wr-again">Nuova foto del polso</button></div></div>`;
  arriva(box); $("#wr-again").onclick=()=>pickPhoto(scanWrist); }); }

const ar=MA.afterRoute; MA.afterRoute=(page,arg)=>{ ar&&ar(page,arg); if(page!=="mano") return; const h=document.querySelector("#view .hero"); if(!h||$("#pc-hand")) return;
  h.insertAdjacentHTML("afterend",camPanel("pc-hand","Leggi la mano dalla foto","Riconosco se è la destra o la sinistra, seguo le linee che si vedono e ti dico cosa significano.",["Palmo aperto, vicino alla fotocamera","Luce di lato, senza flash","Anche il polso dentro la foto"]));
  document.querySelectorAll("#pc-hand [data-cam]").forEach(b=>b.onclick=()=>pickPhoto(f=>scanHand(f,"me"),b.dataset.cam==="1"));
  const fr=document.querySelector("#pc-hand .form-row"); if(fr){ fr.insertAdjacentHTML("afterend",`<div class="pc-wr"><div><b>Solo il polso?</b><small>Fotografa l'interno, leggermente piegato: conto le rascette.</small></div><button class="btn" id="pc-wrist">Foto del polso</button></div>`); $("#pc-wrist").onclick=()=>pickPhoto(scanWrist); } };

/* ================= FONDI DI CAFFÈ E TÈ ================= */
/* un significato fisso per ogni sagoma di MA.visione.SAG */
const SIM={ cuore:["Il cuore","Un sentimento che nasce o si rafforza."],serpente:["Il serpente","Trasformazione: qualcosa di vecchio lascia spazio al nuovo."],uccello:["L'uccello","Notizie leggere e felici, forse da lontano."],pesce:["Il pesce","Abbondanza e buona sorte."],albero:["L'albero","Crescita, famiglia e radici solide."],montagna:["La montagna","Un obiettivo impegnativo, ma raggiungibile."],luna:["La luna","Intuizione e sogni da ascoltare."],stella:["La stella","Un desiderio che prende forma."],sole:["Il sole","Gioia, successo e calore."],anello:["L'anello","Un legame, una promessa, un'unione."],cerchio:["Il cerchio","Qualcosa si completa nel modo giusto."],chiave:["La chiave","Una soluzione, una porta che si apre."],ancora:["L'ancora","Stabilità: un punto fermo su cui contare."],croce:["La croce","Una scelta da fare con calma."],freccia:["La freccia","Una notizia che arriva veloce."],fiore:["Il fiore","Una gioia che sboccia."],farfalla:["La farfalla","Leggerezza e cambiamento."],casa:["La casa","Sicurezza e un nido tutto tuo."],barca:["La barca","Un viaggio o un aiuto che arriva."],foglia:["La foglia","Una stagione nuova che inizia."],goccia:["La goccia","Un'emozione che chiede ascolto."],nuvola:["La nuvola","Un dubbio passeggero."],corona:["La corona","Un riconoscimento che meriti."],strada:["La strada","Un cammino nuovo davanti a te."],mano:["La mano","Un aiuto, dato o ricevuto."],gatto:["Il gatto","Indipendenza: fidati del tuo istinto."] };
const FORME={ lunga:["Un segno lungo","Le tracce allungate sono strade: qualcosa si muove."],ramificata:["Un segno ramificato","Le tracce che si dividono sono incontri e possibilità."],tonda:["Un segno tondo","Le tracce raccolte sono cose che si compiono."],ampia:["Una macchia ampia","Le tracce larghe sono un tema importante, che prende spazio."] };
function leggiTazza(m){ return m.figure.map(f=>{ const s=f.simbolo&&SIM[f.simbolo], v=[], d=[]; d.push((s||FORME[f.tipo])[1]);
    v.push(s?(f.punteggio>=.74?"La forma è chiara.":"La forma la ricorda."):"Non somiglia a una figura precisa: ne leggo la forma.");
    if(f.dist>.62){ v.push("È vicino al bordo."); d.push("Vicino al bordo: riguarda i prossimi giorni."); } else if(f.dist>.3){ v.push("È a metà tazza."); d.push("A metà tazza: riguarda le prossime settimane."); } else { v.push("È sul fondo."); d.push("Sul fondo: ha bisogno di tempo."); }
    return {nome:(s||FORME[f.tipo])[0],visto:v,dice:d,f}; }); }
function macchia(m,f){ const [a,b,c,d]=f.bb, k=VI.tela(c-a+1,d-b+1), x=k.getContext("2d"), id=x.createImageData(k.width,k.height); f.px.forEach(j=>{ const o=(((j/m.w)|0)-b)*k.width+(j%m.w-a); id.data.set([255,196,110,130],o*4); }); x.putImageData(id,0,0); return k; }
function scanCup(file){ return sessione(file,"tazza",scanCup,async(O,W,x)=>{
  O.metti("Cerco la tazza","Trovo il bordo, poi le macchie lasciate dai fondi.",.2); const m=await VI.tazza(W); if(m.errore) return rifai(O,"tazza",m.errore,scanCup);
  O.ov.classList.remove("scan"); sfx("sparkle"); const S=leggiTazza(m), g=1/m.k, lw=Math.max(2,m.r*g*.012), im=S.map(s=>macchia(m,s.f));
  const segni=(y,n,k)=>{ y.save(); y.scale(g,g); y.strokeStyle="rgba(245,210,122,.55)"; y.lineWidth=lw/g; y.beginPath(); y.ellipse(m.x,m.y,m.r,m.r*m.e,0,0,6.283); y.stroke(); S.slice(0,n).forEach((s,i)=>{ y.globalAlpha=i===n-1?k:.75; y.drawImage(im[i],s.f.bb[0],s.f.bb[1]); }); y.restore();
    y.save(); y.fillStyle="#fff6e2"; y.strokeStyle="rgba(10,6,4,.8)"; y.lineWidth=lw*1.6; y.lineJoin="round"; y.font=`600 ${Math.round(m.r*g*.13)}px "Instrument Sans",sans-serif`; y.textAlign="center"; y.textBaseline="middle"; S.slice(0,n).forEach((s,i)=>{ y.strokeText(i+1,s.f.x*g,s.f.y*g); y.fillText(i+1,s.f.x*g,s.f.y*g); }); y.restore(); };
  for(let i=0;i<S.length;i++){ sfx("drop"); const p=.3+.7*(i+1)/S.length, t=`${i+1}. ${S[i].nome}`; O.metti(t,S[i].visto.join(" "),p); await O.anim(700,k=>{ sfondo(x,W,.35); segni(x,i+1,k); }); await O.say(t,S[i].visto.join(" "),p); }
  const r=m.r*g, img=scatto(W,y=>segni(y,S.length,.75),riquadro(W,[{x:m.x*g-r,y:m.y*g-r*m.e},{x:m.x*g+r,y:m.y*g+r*m.e}],r*.12));
  const bordo=S.filter(s=>s.f.dist>.62).length, fondo=S.filter(s=>s.f.dist<=.3).length, T=[S[0].f.simbolo?`Il segno più grande è ${S[0].nome.charAt(0).toLowerCase()+S[0].nome.slice(1)}: è il tema della tua tazza.`:"Il segno più grande non ha una figura precisa: il tema della tua tazza è ancora aperto."];
  if(S.length>1) T.push(bordo>fondo?"I segni stanno soprattutto vicino al bordo: le novità sono vicine.":fondo>bordo?"I segni stanno soprattutto sul fondo: ciò che si prepara ha bisogno di tempo.":S.every(s=>s.f.dist>.3&&s.f.dist<=.62)?"I segni stanno a metà tazza: guardano alle prossime settimane.":"I segni sono sparsi in tutta la tazza: un periodo in movimento.");
  if(m.punti>8) T.push("Ci sono anche tanti puntini: nella tradizione turca e greca sono piccole fortune."); if(m.tot>.35) T.push("I fondi coprono molta tazza: è un periodo pieno.");
  sfx("gong"); O.close(); const box=$("#pc-res"); if(!box) return;
  box.innerHTML=`<div class="result panel pc-result"><div class="pc-img"><img src="${img}" alt="La tua tazza con i segni trovati"></div><div class="eyebrow">La tua tazza</div><h2>Ciò che dicono i fondi</h2><p class="pc-lead">${T.map(t=>`<span>${esc(t)}</span>`).join(" ")}</p>
   ${S.map((s,i)=>sezione(s,`${i+1}. ${s.nome}`)).join("")}<p class="note">Leggo solo le macchie che si vedono in questa foto. La foto non viene salvata né inviata.</p><div class="form-row"><button class="btn gold" id="cu-again">Nuova tazza</button></div></div>`;
  arriva(box); $("#cu-again").onclick=()=>pickPhoto(scanCup); }); }
const TIPI={mano:f=>scanHand(f,"me"),mano2:f=>scanHand(f,"p2"),polso:scanWrist,tazza:scanCup};

P.fondi=()=>`${U.hero("Tasseografia","Fondi di caffè e tè","Un'arte popolare nata nel mondo ottomano e diffusa in Grecia, nel mondo arabo e in Europa: si beve il caffè alla turca o il tè sfuso, si gira la tazza e si leggono le figure lasciate dai fondi.")}
 ${camPanel("pc-cup","Leggi la tua tazza dalla foto","Trovo le macchie lasciate dai fondi, guardo a cosa somigliano e dove si trovano.",["Bevi, copri con il piattino e capovolgi","Aspetta qualche minuto, poi rigira la tazza","Fotografa dritto dall'alto, da vicino","Serve una tazza chiara all'interno"])}
 <div class="two"><div class="panel"><h2>Come si legge</h2><p>Il bordo è il presente e i prossimi giorni, la metà le prossime settimane, il fondo il futuro più lontano.</p></div>
 <div class="panel"><h2>Da dove viene</h2><p>La lettura del caffè (in turco <i>kahve falı</i>) è legata al caffè alla turca, patrimonio immateriale UNESCO dal 2013. Nel Regno Unito si diffuse la lettura delle foglie di tè dal XVIII secolo.</p></div></div>`;
A.fondi=()=>{ document.querySelectorAll("#pc-cup [data-cam]").forEach(b=>b.onclick=()=>pickPhoto(scanCup,b.dataset.cam==="1")); };

/* menu, immagine, musica */
try{ const g=U.NAV.find(g=>g[1].some(x=>x[0]==="mano")); if(g&&!g[1].some(x=>x[0]==="fondi")) g[1].splice(g[1].findIndex(x=>x[0]==="mano")+1,0,["fondi","☕","Fondi di caffè"]); }catch(e){}
if(MA.IMG){ MA.IMG.fondi=abs("img/w/fondi.jpg"); }
const mf=MA.audio.moodFor; MA.audio.moodFor=p=>p==="fondi"?"oriente":mf(p);
MA.palmScan=scanHand; MA.wristScan=scanWrist; MA.cupScan=scanCup; MA.foto27={reading,leggiPolso,leggiTazza,EL,SIM,FORME,RIFAI,RASM,RASN,RASD,PAIR,LATO};
})();
