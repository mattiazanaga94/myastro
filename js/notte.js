/* ===== Modalità notte 2: costellazioni reali, testo sempre al centro, cielo che si disegna mentre scorri ===== */
(function(){
const U=MA.ui, {esc,P,A,hero,toast}=U, $=s=>document.querySelector(s);
const NC=MA.NIGHTC||{}, SP=MA.SAPERE||{arts:[]};
const abs=p=>new URL(p,location.href).href;
const IAU={orione:"Ori",orsa:"UMa",cassiopea:"Cas",pleiadi:"Tau",lira:"Lyr",cigno:"Cyg",scorpione:"Sco",gemelli:"Gem",corona:"CrB",andromeda:"And",perseo:"Per",aquila:"Aql",ercole:"Her",ofiuco:"Oph",centauro:"Cen",vergine:"Vir",fetonte:"Eri",argo:"Car",pegaso:"Peg",leone:"Leo",capricorno:"Cap",pesci:"Psc",cane:"CMa"};
const ART={orione:"orione",orsa:"orsa",pleiadi:"pleiadi",lira:"lira",cigno:"cigno",corona:"corona",gemelli:"gemelli",cassiopea:"perseo",andromeda:"perseo",scorpione:"orione"};
/* come trovarle davvero nel cielo (emisfero nord, Italia) */
const FIND={
 Ori:"Cercala nelle sere d'inverno, da dicembre a marzo, alta a sud. Tre stelle in fila e luminose sono la Cintura; sopra a sinistra brilla Betelgeuse, rossa, una supergigante che un giorno esploderà; sotto a destra Rigel, azzurra. Sotto la cintura, con un binocolo, vedi una macchia: è la Nebulosa di Orione, un luogo dove nascono stelle, a 1.344 anni luce.",
 UMa:"È visibile tutto l'anno, verso nord. Sette stelle formano il Grande Carro. Prolunga cinque volte la distanza tra le due stelle finali del carro, Merak e Dubhe, e arrivi alla Stella Polare. Nel timone, Mizar ha accanto una stellina, Alcor: gli Arabi la usavano come prova di vista.",
 Cas:"Sempre visibile verso nord, dall'altra parte della Polare rispetto al Grande Carro. Ha la forma di una W o di una M, a seconda dell'ora e della stagione. Si trova dentro la Via Lattea.",
 Tau:"Le Pleiadi sono nel Toro: da ottobre a marzo, un piccolo grappolo di stelle azzurre, a occhio nudo ne vedi sei o sette. Sono stelle giovani, circa 100 milioni di anni, a 444 anni luce. Vicino brilla Aldebaran, l'occhio rosso del Toro.",
 Lyr:"D'estate, quasi sopra la testa, brilla Vega, la quinta stella più luminosa del cielo. È uno dei tre vertici del Triangolo estivo con Deneb e Altair. Tra circa 12.000 anni, per la precessione, sarà lei la nostra stella polare.",
 Cyg:"D'estate e in autunno, alto nel cielo, una grande croce stesa sulla Via Lattea: è la Croce del Nord. In cima brilla Deneb, una supergigante lontana circa 2.600 anni luce, migliaia di volte più luminosa del Sole.",
 Sco:"D'estate, bassa a sud. Una lunga coda curva e al centro Antares, rossa come Marte: il suo nome significa «rivale di Marte». È così grande che, al posto del Sole, inghiottirebbe l'orbita di Marte.",
 Gem:"D'inverno, alta nel cielo, a sinistra di Orione: due stelle vicine e quasi uguali, Castore e Polluce. Polluce è un po' più luminosa e arancione. Da qui, a metà dicembre, sembra partire lo sciame di meteore delle Geminidi.",
 CrB:"Nelle sere di primavera e d'inizio estate, tra Boote ed Ercole: un piccolo semicerchio di stelle come un diadema. La più luminosa si chiama Gemma o Alphecca. Qui si trova T Coronae Borealis, una stella che esplode come nova circa ogni 80 anni.",
 And:"In autunno, alta nel cielo, collegata al quadrato di Pegaso. Al buio, accanto alla stella Mirach, vedi una macchia lattiginosa: è la Galassia di Andromeda, a 2,5 milioni di anni luce. È l'oggetto più lontano visibile a occhio nudo.",
 Per:"In autunno e in inverno, tra Cassiopea e le Pleiadi. Contiene Algol, la «stella del demone», che ogni 2 giorni e 21 ore si abbassa di luminosità per alcune ore: è una stella doppia in cui una passa davanti all'altra. Ad agosto, da qui sembrano partire le Perseidi, le «lacrime di San Lorenzo».",
 Aql:"D'estate, a sud, nella Via Lattea. La stella principale, Altair, ruota così veloce (una volta ogni 9 ore) che è schiacciata ai poli. Con Vega e Deneb forma il Triangolo estivo.",
 Her:"Nelle notti d'estate, alta. Il centro della costellazione è un trapezio chiamato Chiave di volta. Su un lato, con un binocolo, vedi M13, un ammasso di circa 300.000 stelle a 22.000 anni luce.",
 Oph:"D'estate, sopra lo Scorpione. Il Sole la attraversa dal 29 novembre al 18 dicembre: per questo viene chiamato il «tredicesimo segno», anche se l'astrologia tropicale usa 12 settori uguali.",
 Cen:"Dall'Italia si vede solo in parte, bassa all'orizzonte sud in primavera. Contiene Alpha Centauri, il sistema stellare più vicino al Sole, a 4,37 anni luce, visibile solo dall'emisfero sud.",
 Vir:"In primavera, a sud. Spica, la spiga di grano che la Vergine tiene in mano, è la stella più luminosa. Tra Vergine e Leone si trova un ammasso di oltre 1.300 galassie.",
 Eri:"In inverno, bassa a sud-ovest di Orione, si snoda come un fiume lunghissimo fino all'emisfero sud, dove finisce con la brillante Achernar, invisibile dall'Italia.",
 Car:"La Carena, parte dell'antica nave Argo, è nell'emisfero sud. Contiene Canopo, la seconda stella più luminosa del cielo, visibile solo dal sud Italia, raso all'orizzonte, d'inverno.",
 Peg:"In autunno, alto a sud: quattro stelle formano un grande quadrato, il Quadrato di Pegaso. Una delle quattro in realtà appartiene ad Andromeda.",
 Leo:"In primavera, alto a sud. Un punto interrogativo rovesciato, la Falce, forma la testa e la criniera, con Regolo alla base: il «piccolo re». A metà novembre da qui partono le Leonidi.",
 Cap:"In tarda estate, bassa a sud: un triangolo largo e poco luminoso. Contiene il punto in cui un tempo cadeva il solstizio d'inverno, per questo il Tropico del Capricorno porta il suo nome.",
 Psc:"In autunno, sotto Pegaso: due pesci legati da un nastro, stelle deboli. Oggi l'equinozio di primavera cade in questa costellazione, per la precessione.",
 CMa:"In inverno, bassa a sud-est di Orione. Sirio, la stella più luminosa del cielo notturno, a 8,6 anni luce: segui la cintura di Orione verso sinistra in basso e la trovi. Per gli Egizi il suo sorgere all'alba annunciava la piena del Nilo."
};
const PRE=["Mettiti comodo. Abbassa la luce dello schermo. Respira lentamente, tre volte.","Scorri piano: il cielo si disegnerà con te, una stella dopo l'altra."];
function entries(){ const L=[]; const seen=new Set();
  Object.entries(NC).forEach(([k,c])=>{ const iau=IAU[k]; if(!iau) return; const art=SP.arts.find(a=>a.id===ART[k]); L.push({k,iau,n:c[0],bed:c[4],myth:art?art.x.split("\n"):[],t:art?art.t:"",f:art&&art.f}); seen.add(k); });
  SP.arts.filter(a=>a.c==="miti"&&IAU[a.id]&&!seen.has(a.id)).forEach(a=>{ L.push({k:a.id,iau:IAU[a.id],n:(MA.CONSTL&&MA.CONSTL[IAU[a.id]]&&MA.CONSTL[IAU[a.id]].n)||a.t,bed:[],myth:a.x.split("\n"),t:a.t,f:a.f}); });
  return L; }
function scenes(e){ const s=[]; s.push({h:e.n,sub:"Una storia della buonanotte"}); PRE.forEach(t=>s.push({p:t,soft:1}));
  e.bed.forEach(t=>s.push({p:t})); if(e.myth.length){ s.push({eb:"La storia completa",h2:e.t}); e.myth.forEach(t=>s.push({p:t})); }
  if(FIND[e.iau]){ s.push({eb:"Stanotte, cercala nel cielo",p:FIND[e.iau]}); } if(e.f) s.push({eb:"Lo sapevi?",p:e.f});
  s.push({p:"Ora chiudi gli occhi. Le stelle restano accese anche quando non le guardi.",soft:1}); s.push({h:"Buonanotte",end:1}); return s; }
function screen(e){ const C=(MA.CONSTL||{})[e.iau]; const S=scenes(e);
  const el=document.createElement("div"); el.className="night2";
  el.innerHTML=`<canvas></canvas><div class="n2-ctl"><button class="btn ghost" id="n2-v">Leggi ad alta voce</button><select id="n2-t" aria-label="Timer"><option value="0">Timer</option><option value="15">15 min</option><option value="30">30 min</option><option value="60">60 min</option></select><button class="btn ghost" id="n2-x">Chiudi</button></div>
   <div class="n2-bar"><i></i></div><div class="n2-scroll">${S.map((s,i)=>`<section class="n2-sc${s.soft?" soft":""}${s.end?" end":""}">${s.eb?`<div class="eyebrow">${esc(s.eb)}</div>`:""}${s.h?`<h1>${esc(s.h)}</h1>`:""}${s.sub?`<p class="n2-sub">${esc(s.sub)}</p><p class="n2-hint">Scorri verso l'alto</p>`:""}${s.h2?`<h2>${esc(s.h2)}</h2>`:""}${s.p?`<p>${esc(s.p)}</p>`:""}</section>`).join("")}</div>`;
  document.body.appendChild(el); document.documentElement.classList.add("prat-open");
  try{ MA.audio.setMood("notte"); if(!MA.audio.on&&MA.audio.start) MA.audio.start(); MA.audio.sfx("open"); }catch(x){}
  const sc=el.querySelector(".n2-scroll"), cv=el.querySelector("canvas"), c=cv.getContext("2d"); let W,H,DPR,st,run=true,prog=0,sm=0;
  const rs=()=>{ DPR=Math.min(devicePixelRatio||1,1.5); W=innerWidth; H=innerHeight; cv.width=W*DPR; cv.height=H*DPR; c.setTransform(DPR,0,0,DPR,0,0); st=[...Array(Math.round(W*H/2600))].map(()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.1+.2,p:Math.random()*6,d:Math.random()})); }; rs(); addEventListener("resize",rs);
  const segs=C?C.l.flatMap(l=>l.slice(1).map((q,k)=>[l[k],q])):[];
  sc.addEventListener("scroll",()=>{ prog=sc.scrollTop/Math.max(1,sc.scrollHeight-sc.clientHeight); el.querySelector(".n2-bar i").style.width=(prog*100)+"%"; },{passive:true});
  (function f(now){ if(!run) return; const T=now/1000; sm+=(prog-sm)*.08; c.fillStyle="#02010a"; c.fillRect(0,0,W,H);
    const mw=c.createRadialGradient(W*.3,H*(.2+sm*.3),0,W*.3,H*(.2+sm*.3),Math.max(W,H)*.7); mw.addColorStop(0,"rgba(70,60,120,.18)"); mw.addColorStop(1,"rgba(2,1,10,0)"); c.fillStyle=mw; c.fillRect(0,0,W,H);
    st.forEach(s=>{ const y=(s.y-sm*H*.25*s.d+H)%H; c.fillStyle=`rgba(225,220,255,${.22+Math.sin(T*1.2+s.p)*.18})`; c.beginPath(); c.arc(s.x,y,s.r,0,6.283); c.fill(); });
    if(C){ const Sz=Math.min(W,H)*(W<700?.92:.7), ox=(W-Sz)/2, oy=(H-Sz)/2-sm*H*.08; const vis=.38+.62*Math.max(0,1-Math.abs(sm-.05)*1.2);
      const n=Math.min(segs.length,Math.floor(segs.length*Math.min(1,.15+sm*1.6))); const lastK=(segs.length*Math.min(1,.15+sm*1.6))%1;
      c.strokeStyle=`rgba(236,200,120,${.55*vis})`; c.lineWidth=1.3; c.shadowColor="rgba(236,200,120,.7)"; c.shadowBlur=12; c.beginPath();
      segs.slice(0,n).forEach(([a,b])=>{ c.moveTo(ox+a[0]*Sz,oy+a[1]*Sz); c.lineTo(ox+b[0]*Sz,oy+b[1]*Sz); });
      if(n<segs.length){ const [a,b]=segs[n]; c.moveTo(ox+a[0]*Sz,oy+a[1]*Sz); c.lineTo(ox+(a[0]+(b[0]-a[0])*lastK)*Sz,oy+(a[1]+(b[1]-a[1])*lastK)*Sz); } c.stroke(); c.shadowBlur=0;
      C.s.forEach(([x,y,m],i)=>{ const r=Math.max(.7,3.6-m*.55), px=ox+x*Sz, py=oy+y*Sz, a=(.75+Math.sin(T*1.6+i)*.25)*vis; if(m<3.2){ const g=c.createRadialGradient(px,py,0,px,py,r*6); g.addColorStop(0,`rgba(255,245,220,${a*.5})`); g.addColorStop(1,"rgba(255,245,220,0)"); c.fillStyle=g; c.beginPath(); c.arc(px,py,r*6,0,6.283); c.fill(); }
        c.fillStyle=`rgba(255,250,236,${a})`; c.beginPath(); c.arc(px,py,r,0,6.283); c.fill(); }); }
    requestAnimationFrame(f); })(performance.now());
  /* ogni scena entra al centro e sfuma quando esce */
  const io=new IntersectionObserver(es=>es.forEach(x=>x.target.classList.toggle("on",x.isIntersecting)),{root:sc,rootMargin:"-30% 0px -30% 0px"});
  el.querySelectorAll(".n2-sc").forEach(s=>io.observe(s)); el.querySelector(".n2-sc").classList.add("on");
  let tm, shut=false; const close=()=>{ if(shut) return; shut=true; run=false; io.disconnect(); try{ speechSynthesis.cancel(); }catch(x){} clearTimeout(tm); el.remove(); document.documentElement.classList.remove("prat-open"); try{ MA.audio.setMood(MA.audio.moodFor?MA.audio.moodFor("notte"):"cosmo"); }catch(x){} };
  el.querySelector("#n2-x").onclick=close; MA.onLeave&&MA.onLeave(close);
  el.querySelector("#n2-v").onclick=()=>{ if(!window.speechSynthesis){ toast("Lettura vocale non disponibile"); return; } speechSynthesis.cancel();
    const txt=S.map(s=>[s.h,s.h2,s.p].filter(Boolean).join(". ")).join(" ... "); const u=new SpeechSynthesisUtterance(txt); u.lang="it-IT"; u.rate=.8; u.pitch=.9; const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith("it")); if(v) u.voice=v;
    let i=0; const secs=[...el.querySelectorAll(".n2-sc")]; u.onboundary=ev=>{ const pos=ev.charIndex/txt.length; const k=Math.min(secs.length-1,Math.floor(pos*secs.length)); if(k!==i){ i=k; secs[k].scrollIntoView({behavior:"smooth",block:"center"}); } }; speechSynthesis.speak(u); };
  el.querySelector("#n2-t").onchange=ev=>{ clearTimeout(tm); const m=+ev.target.value; if(m){ toast(`Si spegne tra ${m} minuti`); tm=setTimeout(()=>{ try{MA.audio.stop();}catch(x){} close(); },m*60000); } }; }
P.notte=()=>{ const L=entries(); return `${hero("Per addormentarsi sotto le stelle","Modalità notte",`${L.length} costellazioni vere, disegnate stella per stella dal catalogo astronomico. Scegline una: mentre scorri la storia, il cielo si disegna con te. Puoi farti leggere la storia e impostare un timer.`)}
 <div class="grid n2-grid" style="--min:220px">${L.map(e=>`<a class="card ci n2-card" data-ci="1" style="--ci:url('${abs("img/const/s/"+e.iau+".jpg")}')" href="#/notte" data-n2="${e.k}"><div class="eyebrow">${e.bed.length?"Storia della buonanotte":"Mito delle stelle"}</div><h3>${esc(e.n)}</h3><p class="sap-tease">${esc((e.bed[0]||e.myth[0]||"").slice(0,110))}…</p><span class="sap-go">Apri il cielo</span></a>`).join("")}</div>`; };
A.notte=()=>{ const L=entries(); document.querySelectorAll("[data-n2]").forEach(c=>c.onclick=ev=>{ ev.preventDefault(); const e=L.find(x=>x.k===c.dataset.n2); if(e) screen(e); }); };
MA.nightOpen=k=>{ const e=entries().find(x=>x.k===k); if(e) screen(e); };
})();
