/* ===== MyAstro 2027 – Il libro: lettura continua, indice, segnalibri, punto in cui eri rimasto =====
   Rotte: #/libro (copertina e indice) e #/libro/<capitolo>. I capitoli sono in js/data/libro1-3.js. */
(function(){
"use strict";
const MA=window.MA, U=MA.ui, V=MA.v27, $=U.$, esc=U.esc, L=MA.LIBRO; if(!L||!L.ch.length) return;
const KEY="ma27.libro";
let st={last:"",y:{},done:{},marks:{},fs:0}; try{ Object.assign(st,JSON.parse(localStorage.getItem(KEY)||"{}")); }catch(e){}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(st)); }catch(e){} };
const CH=L.ch, by=id=>CH.find(c=>c.id===id), idx=c=>CH.indexOf(c);
const words=c=>c.x.split(/\s+/).length, mins=c=>Math.max(2,Math.round(words(c)/190));
const TOT=CH.reduce((t,c)=>t+mins(c),0);
const img=c=>MA.IMG[c.img]||MA.IMG.sapere||MA.IMG.default;
const ROM=["I","II","III","IV","V","VI","VII","VIII","IX","X"];
const SP=MA.SAPERE, spCat=id=>SP&&SP.cats.find(c=>c.id===id), spArts=id=>SP?SP.arts.filter(a=>a.c===id):[];
/* letture del Sapere collegate a ogni parte del libro */
const MORE=[["simboli","leggende"],["storia","luna","esperti"],["miti"],["tarot","esoterismo","maestri"],["corpo","profumi","piante","sapori"],["rituali","feste","festemondo"],["meditazioni","respiri","stress"],["india","buddha","islam","antichi","popoli"],[]];
const spWords=SP?SP.arts.reduce((t,a)=>t+String(a.x||"").split(/\s+/).length,0):0;
const HOURS=Math.round((TOT+spWords/190)/60);
const nDone=()=>CH.filter(c=>st.done[c.id]).length;

MA.IMG=MA.IMG||{}; MA.IMG.libro=MA.IMG.libro||MA.IMG.biblioteca||MA.IMG.sapere;
const g=U.NAV.find(x=>x[1].some(y=>y[0]==="sapere"))||U.NAV[U.NAV.length-2]; if(g&&!g[1].some(x=>x[0]==="libro")) g[1].unshift(["libro","","Il libro di MyAstro"]);
MA.FEATX=MA.FEATX||{}; MA.FEATX.libro=["Riprendi a leggere|","Indice|","I tuoi segnalibri|"];

/* una nota personale in ogni capitolo, dal profilo di chi legge */
function forYou(c){ let p=null; try{ p=U.me(); }catch(e){} if(!p||!p.z) return ""; const z=p.z, n=esc(p.name||""); let S=null; try{ S=U.S(); }catch(e){}
  const pt=S&&S.partner&&S.partner.birth?U.person(S.partner):null; let t="";
  const cz=()=>{ const [y,m,d]=p.birth.split("-").map(Number); let yr=y; if(m<2||(m===2&&d<4)) yr--; return MA.chineseZodiac[((yr-4)%12+12)%12]; };
  try{ switch(c.id){
   case "perche": t=`Sei del segno ${z.name}, elemento ${z.element}. Tieni a mente questo mentre leggi: ogni capitolo ha qualcosa che parla proprio di te.`; break;
   case "astrologia": t=`Il tuo Sole è in ${z.name}. Ti guida ${z.ruler}, e il tuo giorno della settimana è ${String(z.day).toLowerCase()}.`; break;
   case "segni": t=`Per lo zodiaco delle stagioni sei ${z.name}: la tua nascita cade nel tempo dell'anno che questo segno racconta. ${z.star||""}`; break;
   case "pianeti": t=`Il pianeta che governa il tuo segno è ${z.ruler}. Tra i sette verbi, il suo è quello che ti viene più naturale.`; break;
   case "luna": { const m=U.moon(); t=`Stasera la Luna è ${m.name.toLowerCase()}, illuminata al ${m.ill}%. Il consiglio di questa fase: ${String(m.meaning).toLowerCase()}.`; break; }
   case "tema": t=p.time?`Hai inserito l'ora di nascita: il tuo tema è completo, con ascendente e case. Aprilo dopo aver letto questo capitolo.`:`Nel tuo profilo manca l'ora di nascita. Chiedila a chi c'era: con quella il tuo tema avrà anche ascendente e case.`; break;
   case "costellazioni": t=`La costellazione del tuo segno si chiama ${z.latin}. ${z.myth||""}`; break;
   case "numeri": t=`Il tuo numero del destino è ${p.lp}. ${MA.numbers&&MA.numbers[p.lp]?MA.numbers[p.lp].d||"":""}`; break;
   case "cristalli": t=`Le pietre che la tradizione lega a ${z.name}: ${String(z.stone).toLowerCase()}. Il tuo colore è il ${String(z.color).toLowerCase()}.`; break;
   case "mano": t=`Per ${z.name} la tradizione guarda prima di tutto a ${String(z.body).toLowerCase()}. Nella mano, cerca il monte di ${z.ruler}.`; break;
   case "coppia": t=pt?`${n} e ${esc(pt.name)}: ${z.name} e ${pt.z.name}, ${z.element} e ${pt.z.element}. La vostra sinastria completa vi aspetta nella sezione Coppia.`:`Il tuo segno, ${z.name}, per tradizione si intende al volo con ${z.compat.slice(0,3).join(", ")}. Aggiungi la persona che ami per leggere i vostri due cieli insieme.`; break;
   case "cina": { const a=cz(); t=`Nel calendario cinese il tuo anno è quello del segno ${a.a}. ${a.t}`; break; }
   case "india": { t=`Nello zodiaco siderale indiano il tuo Sole cade circa ventiquattro gradi prima: per molti nati in ${z.name} significa ritrovarsi nel segno precedente.`; break; }
   case "maya": { const k=MA.tzolkin?MA.tzolkin(p.birth):null; if(k&&k.sign){ const g=Array.isArray(k.sign)?k.sign:[k.sign.n||k.sign.name||String(k.sign)]; t=`Il tuo giorno di nascita nel conto maya è ${k.num} ${g[0]}${g[1]?" ("+g[1]+")":""}. ${g[2]||""}`; }; break; }
   case "sogni": t=`${z.name} è un segno di ${z.element}. Annota per una settimana i tuoi sogni e guarda quante volte torna il tuo elemento.`; break;
   case "usare": t=`${n}, questo spazio è tuo. Torna ogni giorno anche solo per un minuto: la carta, la Luna, una pagina.`; break;
  } }catch(e){ t=""; }
  t=V.clean?V.clean(t):t; return t?`<aside class="lb-me"><span>Per te${n?", "+n:""}</span><p>${esc(t.trim())}</p></aside>`:""; }
/* fotografie dentro il capitolo: una prima di un titolo sì e uno no, caricate solo quando servono */
const FC=new Set(MA.CNEW||[]);
function fig([k,cap]){ return `<figure class="ft-fig"><div><img src="img/c/l/${k}.webp" alt="${esc(cap)}" width="1024" height="683" loading="lazy" decoding="async"></div><figcaption>${esc(cap)}</figcaption></figure>`; }
function body(c){ let first=true, me=forYou(c), hs=0; const fs=((MA.LIBFOTO||{})[c.id]||[]).filter(f=>FC.has(f[0])); return c.x.split(/\n\s*\n/).map(p=>{ p=p.trim(); if(!p) return "";
  if(p.startsWith("## ")){ hs++; const f=hs%2===1&&fs.length?fig(fs.shift()):""; return `${f}<h2>${esc(p.slice(3))}</h2>`; }
  if(first){ first=false; const h=`<p class="lb-lead">${esc(p)}</p>`; return h; } const h=`<p>${esc(p)}</p>`; if(me){ const m=me; me=""; return h+m; } return h; }).join(""); }

function cover(){ const last=by(st.last), n=nDone(), marks=CH.filter(c=>st.marks[c.id]);
  const next=last&&st.done[last.id]?CH[idx(last)+1]||last:last;
  return `<div class="hero lb-cover"><div class="eyebrow">${CH.length} capitoli, ${SP?SP.arts.length+" letture":""} e circa ${HOURS} ore da leggere</div><h1>Il libro di MyAstro</h1>
   <p>Da dove vengono l'astrologia, i tarocchi, le rune, i sogni e tutto il resto. Perché esistono, a che cosa servono, come viverli ogni giorno. Storie vere, con le fonti, da leggere con calma e riaprire quando vuoi.</p>
   <div class="row lb-start">${next?`<a class="btn gold" href="#/libro/${next.id}">${st.done[next.id]?"Rileggi":"Riprendi"}: ${esc(next.t)}</a>`:`<a class="btn gold" href="#/libro/${CH[0].id}">Comincia a leggere</a>`}</div>
   ${n?`<div class="lb-prog" role="img" aria-label="Hai letto ${n} capitoli su ${CH.length}"><i style="--v:${(n/CH.length).toFixed(3)}"></i></div><p class="lb-prog-t">Hai letto ${n} ${n===1?"capitolo":"capitoli"} su ${CH.length}</p>`:""}</div>
  ${marks.length?`<div class="section"><h2>I tuoi segnalibri</h2><div class="lb-list">${marks.map(row).join("")}</div></div>`:""}
  <div class="section"><h2>Indice</h2>
  ${L.parts.map((p,i)=>{ const cs=CH.filter(c=>c.p===i); if(!cs.length) return ""; const more=(MORE[i]||[]).map(spCat).filter(Boolean);
    return `<section class="lb-part"><header><span class="lb-rom">${ROM[i]}</span><div><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p></div></header>
     <div class="lb-list">${cs.map(row).join("")}</div>
     ${more.length?`<div class="lb-more"><span>Per andare più a fondo</span>${more.map(c=>{ const a=spArts(c.id); return a.length?`<a class="chip" href="#/sapere/${a[0].id}">${esc(c.n)}, ${a.length} letture</a>`:""; }).join("")}</div>`:""}</section>`; }).join("")}</div>`; }
function row(c){ const d=st.done[c.id], y=st.y[c.id]||0;
  return `<a class="lb-ch${d?" done":""}" href="#/libro/${c.id}"><span class="lb-n">${idx(c)+1}</span><span class="lb-ct"><b>${esc(c.t)}</b><small>${esc(c.k)}</small></span><span class="lb-m">${d?"Letto":(y>.04?Math.round(y*100)+"%":mins(c)+" min")}</span></a>`; }

function chapter(c){ const i=idx(c), prev=CH[i-1], next=CH[i+1], part=L.parts[c.p];
  return `<article class="lb-art">
   <div class="hero lb-hero"><div class="eyebrow">Parte ${ROM[c.p]}, ${esc(part[0])}</div><h1>${esc(c.t)}</h1><p>${esc(c.k)}</p>
    <div class="lb-meta">Capitolo ${i+1} di ${CH.length}, ${mins(c)} minuti di lettura</div></div>
   <div class="lb-tools" role="toolbar" aria-label="Strumenti di lettura">
    <a class="btn small" href="#/libro">Indice</a>
    <button class="btn small" id="lb-mark" aria-pressed="${!!st.marks[c.id]}">${st.marks[c.id]?"Segnalibro messo":"Segnalibro"}</button>
    <span class="lb-fs"><button class="btn small" id="lb-fsm" aria-label="Testo più piccolo">A</button><button class="btn small" id="lb-fsp" aria-label="Testo più grande">A</button></span></div>
   <div class="lb-body">${body(c)}</div>
   <div class="lb-try"><div class="eyebrow">Provalo adesso</div><div class="row">${c.go.map(([h,l],k)=>`<a class="btn ${k?"":"gold"}" href="#/${h}">${esc(l)}</a>`).join("")}</div></div>
   <details class="lb-src"><summary>Le fonti di questo capitolo</summary><ul>${c.s.map(s=>`<li>${esc(s)}</li>`).join("")}</ul></details>
   <nav class="lb-nav" aria-label="Capitoli">
    ${next?`<a class="lb-next" href="#/libro/${next.id}" style="--img:url('${V.thumb?V.thumb(img(next)):img(next)}')"><span>Continua a leggere</span><b>${esc(next.t)}</b><small>${esc(next.k)}</small></a>`:`<a class="lb-next" href="#/libro" style="--img:url('${img(CH[0])}')"><span>Hai finito il libro</span><b>Torna all'indice</b><small>Le letture del Sapere continuano: ${SP?SP.arts.length:""} testi ti aspettano.</small></a>`}
    ${prev?`<a class="lb-prev" href="#/libro/${prev.id}">Capitolo precedente: ${esc(prev.t)}</a>`:""}</nav></article>`; }

U.P.libro=arg=>{ const c=arg&&by(arg); return c?chapter(c):cover(); };
let cur=null, raf=0, lastSave=0;
function fs(){ document.documentElement.style.setProperty("--lb-fs",[1,1.12,1.26][st.fs]||1); }
function track(){ raf=0; if(!cur) return; const b=$("#view .lb-body"); if(!b) return; const r=b.getBoundingClientRect(); const f=Math.max(0,Math.min(1,(innerHeight*.7-r.top)/Math.max(1,r.height)));
  if(f>(st.y[cur.id]||0)||f<.02) st.y[cur.id]=+f.toFixed(3); if(f>.93&&!st.done[cur.id]){ st.done[cur.id]=1; save(); } const now=Date.now(); if(now-lastSave>1500){ lastSave=now; save(); } }
addEventListener("scroll",()=>{ if(cur&&!raf) raf=requestAnimationFrame(track); },{passive:true});
U.A.libro=arg=>{ const c=arg&&by(arg); cur=c||null; fs(); if(!c) return; st.last=c.id; save();
  const m=$("#lb-mark"); if(m) m.onclick=()=>{ if(st.marks[c.id]) delete st.marks[c.id]; else st.marks[c.id]=1; save(); const on=!!st.marks[c.id]; m.setAttribute("aria-pressed",on); m.textContent=on?"Segnalibro messo":"Segnalibro"; U.toast&&U.toast(on?"Segnalibro messo. Lo ritrovi nell'indice del libro.":"Segnalibro tolto."); };
  const step=d=>{ st.fs=Math.max(0,Math.min(2,st.fs+d)); save(); fs(); }; const a=$("#lb-fsm"), b=$("#lb-fsp"); if(a) a.onclick=()=>step(-1); if(b) b.onclick=()=>step(1);
  /* riprendi dal punto in cui eri rimasto, se non hai finito */
  const y=st.y[c.id]||0; if(y>.08&&y<.9&&!st.done[c.id]) setTimeout(()=>{ const bd=$("#view .lb-body"); if(!bd||cur!==c) return; scrollTo({top:bd.getBoundingClientRect().top+scrollY+bd.offsetHeight*y-innerHeight*.7,behavior:"auto"}); U.toast&&U.toast("Riprendi da dove eri rimasto."); },420); };
if(MA.onLeave) MA.onLeave(()=>{ if(cur) save(); });

/* ---------- il libro dentro il resto dell'app ---------- */
const SEC={}; CH.forEach(c=>(c.sec||[]).forEach(s=>{ (SEC[s]=SEC[s]||[]).push(c); }));
function promo(page){ const v=$("#view"); if(!v||v.querySelector(".lb-promo")) return; const cs=SEC[page]; if(!cs||page==="home"||page==="libro") return;
  const c=cs.find(x=>!st.done[x.id])||cs[0]; const host=v.querySelector(".page")||v; const foot=host.querySelector(":scope > .footer");
  const h=`<div class="section lb-promo-w"><a class="lb-promo" href="#/libro/${c.id}" style="--img:url('${V.thumb?V.thumb(img(c)):img(c)}')"><span>Dal libro, ${mins(c)} minuti</span><b>${esc(c.t)}</b><small>${esc(c.k)}</small><em>${st.done[c.id]?"Rileggi il capitolo":"Leggi il capitolo"}</em></a></div>`;
  if(foot) foot.insertAdjacentHTML("beforebegin",h); else host.insertAdjacentHTML("beforeend",h); }
function homeTile(){ const s=$("#view .h27-strip"); if(!s||s.querySelector(".lb-tile")) return; const last=by(st.last); const c=last?(st.done[last.id]?CH[idx(last)+1]||CH[0]:last):CH[0];
  s.insertAdjacentHTML("afterbegin",`<a class="h27-t lb-tile" href="#/libro/${c.id}" style="--img:url('${img(c)}')"><span class="k">${last?"Riprendi a leggere":"Il libro di MyAstro, "+CH.length+" capitoli"}</span><h3>${esc(c.t)}</h3><p>${esc(c.k)}</p></a>`);
  const first=s.firstElementChild, card=s.querySelector(".card-day"); if(card&&first!==card) s.insertBefore(card,first); }
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a); if(p!=="libro") cur=null;
  if(p==="libro"){ const c=a&&by(a), h=$("#view .hero"); if(h) h.style.setProperty("--img",`url("${c?img(c):MA.IMG.libro}")`); }
  else if(p==="home") homeTile(); else promo(p); };
/* la ricerca trova anche i capitoli */
const s0=MA.search; if(s0){ const norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  MA.search=q=>{ const r=s0(q)||[]; const n=norm(q).trim(); if(n.length<2) return r; const hit=[];
    CH.forEach(c=>{ const t=norm(c.t+" "+c.k), x=norm(c.x); const it=t.includes(n), ix=!it&&x.includes(n); if(!it&&!ix) return; let sn=""; if(ix){ const k=x.indexOf(n); sn=esc(c.x.slice(Math.max(0,k-50),k+90).replace(/\s+/g," ").replace(/^#+ /,""))+"…"; }
      hit.push({e:{k:"sap",h:"#/libro/"+c.id,t:c.t,g:"Il libro, capitolo "+(idx(c)+1),j:""},sn,sc:it?9:3}); });
    return hit.sort((a,b)=>b.sc-a.sc).slice(0,5).concat(r); }; }
MA.libro={state:()=>st,chapters:CH};
})();
