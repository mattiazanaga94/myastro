/* ===== MyAstro · ricerca vera: ogni parola, ovunque (sezioni, funzioni, testi delle pagine, Sapere, carte, segni) ===== */
(function(){
const U=MA.ui, esc=U.esc, $=s=>document.querySelector(s);
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,"");
const strip=h=>String(h||"").replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n)).replace(/&amp;/g,"&").replace(/&[a-z]+;/g," ").replace(/\s+/g," ").trim();
/* parole che le persone usano davvero, anche se la sezione si chiama in un altro modo */
const SYN={mano:"mano mani palmo polso rascette braccialetti chiromanzia linee linea della vita linea del cuore linea della testa destino monti dita pollice leggere la mano lettura della mano foto",
 fondi:"caffe caffè te tè tazza fondi tasseografia foglie di te lettura del caffe turco",
 tarocchi:"tarocchi carte arcani stesa lettura delle carte mazzo",oroscopo:"oroscopo segno zodiacale previsioni oggi settimana",zodiaco:"segni zodiaco ariete toro gemelli cancro leone vergine bilancia scorpione sagittario capricorno acquario pesci",
 coppia:"coppia amore partner compatibilita affinita fidanzata fidanzato marito moglie sinastria",live:"multiplayer a distanza online stanza invita amici whatsapp giocare insieme",
 luna:"luna fasi lunari luna piena luna nuova calendario lunare",sogni:"sogni sognare interpretazione dei sogni incubi",numerologia:"numeri numerologia numero del destino kabbalah",
 chakra:"chakra energia kundalini",cristalli:"cristalli pietre gemme quarzo ametista",rune:"rune vichinghi norreni futhark",iching:"i ching esagrammi cina monete",
 notte:"buonanotte dormire storie costellazioni sonno",suoni:"suoni musica campane tibetane frequenze respiro rilassamento",veggenza:"medium sensitivo telepatia zener pendolo chiaroveggenza",
 sapere:"sapere enciclopedia miti storia cultura religioni meditazioni rituali feste piante cibi profumi",test:"test personalita big five talenti quiz",
 fengshui:"feng shui casa colori bagua",olistica:"ayurveda dosha biorritmi salute",archetipi:"archetipi enneagramma animale guida",mandala:"mandala sigillo disegno",
 intimita:"sesso intimita desiderio coppia 18",fiducia:"fiducia gelosia gottman",futuro:"futuro previsioni prossimi anni",vitepassate:"vite passate reincarnazione karma",
 sefossi:"se fossi animale divinita colore",giochi:"giochi dadi moneta ruota",fortuna:"fortuna biscotto numeri fortunati superstizioni"};
/* L'indice si prepara a piccoli passi nei momenti liberi dopo l'avvio: prima si costruiva tutto insieme alla prima
   pagina aperta e la bloccava per mezzo secondo. Se una ricerca arriva prima, i passi rimasti si fanno subito. */
let IDX=null, PEND=null;
function plan(){ const out=[], jobs=[], P=U.P, NAV=U.NAV||[]; const label={}; NAV.forEach(([g,it])=>it.forEach(([id,,l])=>label[id]=[String(l).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,"").trim(),g]));
  Object.keys(label).forEach(id=>jobs.push(()=>{ let txt=""; try{ if(P[id]&&id!=="live"&&id!=="benvenuto") txt=strip(P[id]()); }catch(e){} if(MA.wikiText) txt+=" "+MA.wikiText(id); out.push({k:"sez",id,h:"#/"+id,t:label[id][0],g:label[id][1],key:norm(label[id][0]+" "+id+" "+(SYN[id]||"")),txt,ntxt:norm(txt)}); }));
  jobs.push(()=>{
  [["mano","Leggi la mano dalla foto","mano palmo linee foto fotocamera scatta lettura della mano","Leggi la mano dalla foto"],["mano","Leggi il polso dalla foto (rascette)","polso rascette braccialetti foto fotocamera","@.pc-wr"],["fondi","Leggi i fondi di caffè dalla foto","caffe te tazza fondi foto","Leggi la tua tazza"],["mano","Lettura guidata della mano","mano guidata forma linee tavole","Guarda la tua mano"],["mano","I monti della mano","monti venere giove saturno apollo mercurio luna marte","I monti"]].forEach(([id,t,k,j])=>out.push({k:"sez",id,h:"#/"+id,t,g:"Funzione",key:norm(t+" "+k),txt:"",ntxt:"",j}));
  });
  const SP=MA.SAPERE; if(SP&&SP.arts) for(let i=0;i<SP.arts.length;i+=25) jobs.push(()=>SP.arts.slice(i,i+25).forEach(a=>{ const txt=[a.k,a.x,a.f,(a.st||[]).map(s=>s[0]).join(" "),(a.sel||[]).map(s=>Array.isArray(s)?s.join(" "):s).join(" ")].filter(Boolean).join(" "); out.push({k:"sap",h:"#/sapere/"+a.id,t:a.t,g:"Sapere",key:norm(a.t+" "+(a.k||"")),txt,ntxt:norm(txt)}); }));
  jobs.push(()=>{
  try{ (U.deck||[]).forEach(c=>out.push({k:"obj",h:"#/tarocchi",t:c.name,g:"Carta dei tarocchi",key:norm(c.name+" "+(c.up||"")),txt:c.up||"",ntxt:norm(c.up||"")})); }catch(e){}
  try{ (MA.zodiac||[]).forEach(z=>out.push({k:"obj",h:"#/zodiaco",t:z.name,g:"Segno zodiacale",key:norm(z.name+" "+z.element+" "+z.ruler),txt:z.traits||"",ntxt:norm(z.traits||""),j:z.name})); }catch(e){}
  try{ (MA.crystals||[]).forEach(c=>out.push({k:"obj",h:"#/cristalli",t:c[0],g:"Cristallo",key:norm(c[0]),txt:c[2]||"",ntxt:norm(c[2]||""),j:c[0]})); }catch(e){}
  });
  return {out,jobs}; }
function build(){ if(!PEND) PEND=plan(); while(PEND.jobs.length) PEND.jobs.shift()(); const o=PEND.out; PEND=null; return o; }
const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:4000}):setTimeout(f,300);
/* mai mentre si scorre o si tocca: l'indice aspetta che la pagina sia ferma da un po' */
let MOSSO=0; ["scroll","touchstart","pointerdown","wheel"].forEach(t=>addEventListener(t,()=>{ MOSSO=performance.now(); },{passive:true,capture:true}));
function warm(dl){ if(IDX) return; if(performance.now()-MOSSO<1500){ setTimeout(()=>idle(warm),1500); return; } if(!PEND) PEND=plan(); const t0=performance.now();
  while(PEND.jobs.length&&(dl&&dl.timeRemaining&&!dl.didTimeout?dl.timeRemaining()>3:performance.now()-t0<6)) PEND.jobs.shift()();
  if(PEND.jobs.length) idle(warm); else { IDX=PEND.out; PEND=null; } }
setTimeout(()=>idle(warm),3500);
function snip(txt,ntxt,q){ const m=new RegExp("(^|[^a-z0-9])"+q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).exec(ntxt); const i=m?m.index+m[1].length:-1; if(i<0) return ""; const a=Math.max(0,i-60), b=Math.min(txt.length,i+q.length+90);
  return (a?"…":"")+esc(txt.slice(a,i))+"<mark>"+esc(txt.slice(i,i+q.length))+"</mark>"+esc(txt.slice(i+q.length,b))+(b<txt.length?"…":""); }
function search(qr){ if(!IDX) IDX=build(); const q=norm(qr).trim(); if(q.length<2) return []; const words=q.split(/\s+/).filter(w=>w.length>1);
  const rx=w=>new RegExp("(^|[^a-z0-9])"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")); const R=rx(q), RW=words.map(rx); const has=(s,r)=>r.test(s);
  const res=[]; IDX.forEach(e=>{ let sc=0; const tn=norm(e.t);
    if(tn===q) sc+=100; else if(tn.startsWith(q)) sc+=60; else if(has(tn,R)) sc+=40;
    if(has(e.key,R)) sc+=(e.k==="sez"?55:30); else if(RW.every(r=>has(e.key,r))) sc+=20;
    const inTxt=has(e.ntxt,R); if(inTxt) sc+=10+Math.min(10,(e.ntxt.match(new RegExp(R.source,"g"))||[]).length); else if(words.length>1&&RW.every(r=>has(e.ntxt,r))) sc+=6;
    if(!sc) return; if(e.k==="sez") sc+=8; res.push({e,sc,sn:inTxt?snip(e.txt,e.ntxt,q):""}); });
  return res.sort((a,b)=>b.sc-a.sc).slice(0,40); }
MA.search=search;
function render(q){ const box=$("#mlist"); if(!box) return; const r=search(q);
  if(!r.length){ box.innerHTML=`<p class="mnone">Nessun risultato per “${esc(q)}”. Prova con un'altra parola: ad esempio mano, amore, luna, caffè, Shiva.</p>`; return; }
  const grp=[["sez","Sezioni e funzioni"],["sap","Nel Sapere"],["obj","Carte, segni e pietre"]];
  box.innerHTML=`<div class="srch">${grp.map(([k,n])=>{ const it=r.filter(x=>x.e.k===k); if(!it.length) return ""; return `<div class="srch-g"><div class="eyebrow">${n}</div>${it.slice(0,k==="sez"?12:14).map(x=>`<a class="srch-i" href="${x.e.h}" data-j="${esc(x.e.j||q)}"><b>${esc(x.e.t)}</b><small>${esc(x.e.g)}</small>${x.sn?`<p>${x.sn}</p>`:""}</a>`).join("")}</div>`; }).join("")}</div>`; }
function hook(){ const mq=$("#mq"); if(!mq||mq._srch) return false; mq._srch=1; const orig=mq.oninput; mq.placeholder="Cerca qualsiasi parola: mano, polso, Venere, caffè…";
  mq.oninput=e=>{ const v=e.target.value; if(norm(v).trim().length<2) return orig&&orig(e); render(v); }; return true; }
if(!hook()) addEventListener("load",hook);
/* il ricostruisce l'indice se cambiano i contenuti (es. dopo aggiornamenti delle pagine) */
addEventListener("hashchange",()=>{ if(IDX&&IDX.length<10) IDX=null; });
})();
