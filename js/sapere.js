/* ===== Sapere: enciclopedia di miti, storia, maestri, simboli, feste e tecniche per esperti ===== */
(function(){
const U=MA.ui, {$,esc,P,A}=U, SP=MA.SAPERE, T=MA.SAP_T;
if(!SP) return;
const Z=MA.zodiac, n360=x=>((x%360)+360)%360;
const abs=p=>new URL(p,location.href).href;
const B2=k=>"img/bg2/"+k+".jpg", B1=k=>"img/bg/"+k+".jpg";
const CIMG={miti:[B2("notte"),B2("tema"),B2("oroscopo"),B2("benvenuto"),B2("home"),B2("eventi")],luna:[B2("luna"),B2("notte"),B2("mattino")],
 storia:[B1("storia"),B1("scienza"),B2("tema")],maestri:[B1("storia"),B1("tradizioni"),B1("archetipi"),B2("veggenza")],tarot:["img/tarot/M0.jpg","img/tarot/M1.jpg","img/tarot/M2.jpg","img/tarot/M17.jpg","img/tarot/M18.jpg"],
 esoterismo:[B1("tradizioni"),B2("mandala"),B1("numerologia"),B2("karma")],leggende:[B2("notte"),B2("sogni"),B2("karma"),B2("vitepassate"),B2("veggenza")],
 simboli:[B2("mandala"),B1("archetipi"),B1("tradizioni"),B2("anima")],feste:[B2("eventi"),B2("mattino"),B1("olistica"),B2("luna")],esperti:[B2("tema"),B2("pianeti"),B2("oroscopo"),"img/planets/saturno.jpg"]};
const OVR={"e-rune":B2("rune"),"e-iching":B2("iching"),"x-saturno":"img/planets/saturno.jpg","x-nakshatra":B2("luna"),"t-matto":"img/tarot/M0.jpg","t-visconti":"img/tarot/M21.jpg","t-goldendawn":"img/tarot/M1.jpg","t-marsiglia":"img/tarot/M10.jpg","t-origini":"img/tarot/M19.jpg","f-samhain":B2("vitepassate"),"x-ore":"img/planets/sole.jpg","x-stelle":B2("notte"),"m-jung":B2("sogni"),"e-alchimia":B1("cristalli"),"l-befana":B2("notte")};
const img=(a,i)=>OVR[a.id]||(CIMG[a.c]||CIMG.miti)[i%(CIMG[a.c]||CIMG.miti).length];
const byCat=c=>SP.arts.filter(a=>a.c===c);
const cat=id=>SP.cats.find(c=>c.id===id)||{n:""};
const ORDER=["miti","leggende","luna","maestri","storia","tarot","esoterismo","simboli","feste","esperti"];
const cats=()=>ORDER.map(cat).filter(c=>c.id).concat(SP.cats.filter(c=>!ORDER.includes(c.id)));
const card=(a,i)=>`<a class="card ci sap-c" data-ci="1" style="--ci:url('${abs(img(a,i))}')" href="#/sapere/${a.id}"><div class="eyebrow">${esc(a.k||cat(a.c).n)}</div><h3>${esc(a.t)}</h3><p class="sap-tease">${esc(a.x.split("\n")[0].slice(0,120))}…</p><span class="sap-go">Leggi${a.tool?" · calcolato su di te":""}</span></a>`;
const today=()=>{ const d=new Date(); return Math.floor((d-new Date(d.getFullYear(),0,0))/864e5); };
const fact=()=>{ const L=SP.arts.filter(a=>a.f); return L[(today()*7)%L.length]; };

/* ---------- cielo personale ---------- */
function natal(){ const S=U.S(), p=S&&S.profile; if(!p||!p.birth) return null;
  const city=(MA.cities||[]).find(c=>c[0].toLowerCase()===String(p.place||"").trim().toLowerCase())||["Milano",45.464,9.19];
  const hasTime=!!p.time; const dt=new Date(p.birth+"T"+(p.time||"12:00"));
  const ch=MA.chart(dt,hasTime?city[1]:null,hasTime?city[2]:null); return {p,ch,hasTime,city,dt}; }
const fmtL=lon=>{ const s=MA.signOf(lon); return `${s.deg}° ${s.z.name}`; };
const ruler=si=>Object.keys(T.dom).find(k=>T.dom[k].includes(si));
function dign(pl,lon){ const si=Math.floor(n360(lon)/30), out=[];
  if(T.dom[pl]&&T.dom[pl].includes(si)) out.push(["Domicilio","+5"]);
  if(T.esa[pl]===si) out.push(["Esaltazione","+4"]);
  if(T.dom[pl]&&T.dom[pl].some(d=>(d+6)%12===si)) out.push(["Esilio","−5"]);
  if(T.esa[pl]!==undefined&&(T.esa[pl]+6)%12===si) out.push(["Caduta","−4"]);
  if(T.facce[Math.floor(n360(lon)/10)]===pl) out.push(["Faccia (decano)","+1"]);
  return out; }
function sunTimes(date,lat,lon){ const R=Math.PI/180; const jd0=Math.floor(MA.jd(new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate(),12)))-.5)+.5;
  const n=Math.round(jd0-2451545+.0008); const Js=n-lon/360; const M=n360(357.5291+.98560028*Js); const C=1.9148*Math.sin(M*R)+.02*Math.sin(2*M*R)+.0003*Math.sin(3*M*R);
  const L=n360(M+C+180+102.9372); const Jt=2451545+Js+.0053*Math.sin(M*R)-.0069*Math.sin(2*L*R); const d=Math.asin(Math.sin(L*R)*Math.sin(23.44*R));
  const cw=(Math.sin(-.833*R)-Math.sin(lat*R)*Math.sin(d))/(Math.cos(lat*R)*Math.cos(d)); const w=Math.acos(Math.max(-1,Math.min(1,cw)))/R;
  const toD=j=>new Date((j-2440587.5)*864e5); return {rise:toD(Jt-w/360),set:toD(Jt+w/360)}; }
const DAYR=["sole","luna","marte","mercurio","giove","venere","saturno"];
function hours(lat,lon){ const now=new Date(); let base=new Date(now); let t=sunTimes(base,lat,lon);
  if(now<t.rise){ base=new Date(now.getTime()-864e5); t=sunTimes(base,lat,lon); }
  const next=sunTimes(new Date(base.getTime()+864e5),lat,lon);
  const dayLen=(t.set-t.rise)/12, nightLen=(next.rise-t.set)/12; const start=T.caldeo.indexOf(DAYR[base.getDay()]);
  const list=[]; for(let k=0;k<24;k++){ const a=k<12?new Date(+t.rise+k*dayLen):new Date(+t.set+(k-12)*nightLen); const b=k<12?new Date(+t.rise+(k+1)*dayLen):new Date(+t.set+(k-11)*nightLen); list.push({k,a,b,pl:T.caldeo[(start+k)%7]}); }
  return {list,cur:list.find(h=>now>=h.a&&now<h.b),t,day:DAYR[base.getDay()]}; }
const hm=d=>d.toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"});
function saturnReturns(n){ const nat=n.ch.pos.saturno, out=[];
  [[26,32],[55,62]].forEach(([a,b])=>{ let prev=null, got=false; for(let m=a*12;m<=b*12;m++){ const d=new Date(n.dt.getTime()+m*30.44*864e5); const s=MA.chart(d,null,null).pos.saturno; let diff=n360(s-nat); if(diff>180) diff-=360;
    if(!got&&prev!==null&&prev<0&&diff>=0&&Math.abs(diff)<20){ out.push(d); got=true; } prev=diff; } });
  return out; }

const TOOLS={
 dignita:n=>{ const rows=["sole","luna","mercurio","venere","marte","giove","saturno"].map(pl=>{ const lon=n.ch.pos[pl], d=dign(pl,lon); const sc=d.reduce((s,x)=>s+(+x[1].replace("−","-")),0);
   return `<tr><td>${T.pn[pl]}</td><td>${fmtL(lon)}${n.ch.retro[pl]?" ℞":""}</td><td>${d.length?d.map(x=>x[0]).join(", "):"Peregrino"}</td><td class="${sc>0?"pos":sc<0?"neg":""}">${sc>0?"+":""}${sc}</td></tr>`; }).join("");
   const best=["sole","luna","mercurio","venere","marte","giove","saturno"].map(pl=>[pl,dign(pl,n.ch.pos[pl]).reduce((s,x)=>s+(+x[1].replace("−","-")),0)]).sort((a,b)=>b[1]-a[1])[0];
   return `<table class="sap-t"><tr><th>Pianeta</th><th>Posizione</th><th>Dignità</th><th>Punti</th></tr>${rows}</table><p>Il pianeta più forte del tuo tema per dignità è <b>${T.pn[best[0]]}</b>.</p>`; },
 decano:n=>{ const lon=n.ch.pos.sole, i=Math.floor(lon/10), z=Z[Math.floor(lon/30)];
   return `<p class="sap-big">Il tuo Sole è nel <b>${i%3+1}° decano del ${esc(z.name)}</b>, governato da <b>${T.pn[T.facce[i]]}</b>.</p><table class="sap-t"><tr><th>Segno</th><th>1° decano</th><th>2°</th><th>3°</th></tr>${Z.map((z,k)=>`<tr${k===Math.floor(lon/30)?' class="me"':""}><td>${esc(z.name)}</td>${[0,1,2].map(j=>`<td${k*3+j===i?' class="me"':""}>${T.pn[T.facce[k*3+j]]}</td>`).join("")}</tr>`).join("")}</table>`; },
 nakshatra:n=>{ const sid=n360(n.ch.pos.luna-MA.ayanamsa(n.ch.jd)); const i=Math.floor(sid/(360/27)); const pada=Math.floor((sid%(360/27))/(360/108))+1; const k=T.nak[i];
   return `<p class="sap-big">La tua Luna di nascita è in <b>${k[0]}</b>, pada ${pada}.</p><p>Divinità: <b>${esc(k[1])}</b> · Simbolo: ${esc(k[2])} · Reggente: <b>${T.nakPl[k[3]]}</b>${MA.nakMeaning?` · ${esc(MA.nakMeaning[i]||"")}`:""}.</p>
   <p class="muted">Il tuo primo periodo planetario (daśā) nella vita è stato quello di ${T.nakPl[k[3]]}.</p>
   <table class="sap-t"><tr><th>#</th><th>Nakshatra</th><th>Divinità</th><th>Reggente</th></tr>${T.nak.map((x,j)=>`<tr${j===i?' class="me"':""}><td>${j+1}</td><td>${x[0]}</td><td>${esc(x[1])}</td><td>${T.nakPl[x[3]]}</td></tr>`).join("")}</table>`; },
 stelle:n=>{ const pts=Object.entries(n.ch.pos).filter(([k])=>T.pn[k]).map(([k,v])=>[T.pn[k],v]); if(n.ch.asc!=null) pts.push(["Ascendente",n.ch.asc]); if(n.ch.mc!=null) pts.push(["Medio Cielo",n.ch.mc]);
   const lonOf=s=>{ const m=s.match(/(\d+)° (\S+)/); return +m[1]+Z.findIndex(z=>z.name===m[2])*30; };
   const hits=[]; T.stelle.forEach(st=>{ const L=lonOf(st[2]); pts.forEach(([nm,v])=>{ let d=Math.abs(n360(v-L)); if(d>180) d=360-d; if(d<=2) hits.push(`<li><b>${nm}</b> congiunto a <b>${st[0]}</b> (${d.toFixed(1)}°): ${esc(st[5])}</li>`); }); });
   return `${hits.length?`<p class="sap-big">Stelle fisse attive nel tuo tema:</p><ul class="list">${hits.join("")}</ul>`:`<p class="sap-big">Nessuna stella beheniana è congiunta entro 2° ai tuoi pianeti${n.hasTime?" o angoli":""}.</p>`}
   <div class="sap-stars">${T.stelle.map(s=>`<div class="sap-st"><b>${s[0]}</b><small>${s[1]} · ${s[2]}</small><p>${esc(s[5])}</p><small>Natura: ${s[3]} · ${s[4]}</small></div>`).join("")}</div>`; },
 ore:n=>{ const h=hours(n.city[1],n.city[2]); const c=h.cur;
   return `<p class="sap-big">Adesso è l'<b>ora di ${T.pn[c.pl]}</b> (${hm(c.a)}–${hm(c.b)}), nel giorno di ${T.pn[h.day]}.</p><p class="muted">Calcolato per ${esc(n.city[0])}: alba ${hm(h.t.rise)}, tramonto ${hm(h.t.set)}.</p>
   <div class="sap-hours">${h.list.map(x=>`<div class="${x===c?"me":""}"><small>${hm(x.a)}</small><b>${T.pn[x.pl]}</b></div>`).join("")}</div>`; },
 setta:n=>{ if(!n.hasTime) return `<p>Per la setta serve l'ora di nascita: aggiungila nel <a href="#/profilo">profilo</a>.</p>`; const day=n360(n.ch.pos.sole-n.ch.asc)>180;
   return `<p class="sap-big">Sei nato <b>${day?"di giorno":"di notte"}</b>: setta ${day?"diurna":"notturna"}.</p><p>Il tuo luminare di setta è ${day?"il Sole":"la Luna"}; il benefico più forte è ${day?"Giove":"Venere"}, il malefico più gestibile è ${day?"Saturno":"Marte"}, quello più impegnativo ${day?"Marte":"Saturno"}.</p>`; },
 fortuna:n=>{ if(!n.hasTime) return `<p>Per la Parte di Fortuna serve l'ora di nascita: aggiungila nel <a href="#/profilo">profilo</a>.</p>`; const P=n.ch.pos, day=n360(P.sole-n.ch.asc)>180;
   const pf=n360(day?n.ch.asc+P.luna-P.sole:n.ch.asc+P.sole-P.luna), sp=n360(day?n.ch.asc+P.sole-P.luna:n.ch.asc+P.luna-P.sole); const h=Math.floor(n360(pf-n.ch.asc)/30)+1;
   return `<p class="sap-big">La tua Parte di Fortuna ⊗ è a <b>${fmtL(pf)}</b>, nella casa ${h} (segni interi), governata da ${T.pn[ruler(Math.floor(pf/30))]}.</p><p>La Parte dello Spirito è a <b>${fmtL(sp)}</b>.</p>`; },
 saturno:n=>{ const r=saturnReturns(n), f=d=>d.toLocaleDateString("it-IT",{month:"long",year:"numeric"});
   return `<p class="sap-big">Saturno alla tua nascita era a <b>${fmtL(n.ch.pos.saturno)}</b>.</p>${r.length?`<p>Il tuo primo ritorno di Saturno: <b>${f(r[0])}</b>${r[1]?`; il secondo: <b>${f(r[1])}</b>`:""}.</p>`:""}<p class="muted">Con il moto retrogrado Saturno può passare sul punto esatto fino a tre volte in pochi mesi.</p>`; },
 profezione:n=>{ const b=new Date(n.p.birth+"T12:00:00"), now=new Date(); let age=now.getFullYear()-b.getFullYear(); if(now<new Date(now.getFullYear(),b.getMonth(),b.getDate())) age--;
   const base=n.hasTime?Math.floor(n.ch.asc/30):Math.floor(n.ch.pos.sole/30); const si=(base+age)%12; const lord=ruler(si);
   const TH=["la persona, il corpo, l'identità","i soldi, le risorse, il valore di sé","fratelli, viaggi brevi, studi, comunicazione","casa, famiglia, radici","creatività, figli, piacere, amori","lavoro quotidiano, salute, routine","coppia, contratti, alleanze","trasformazioni, eredità, intimità","viaggi lunghi, fede, studi superiori","carriera, reputazione, obiettivi","amici, gruppi, speranze","ritiro, interiorità, ciò che è nascosto"];
   return `<p class="sap-big">Hai ${age} anni: quest'anno è attiva la <b>casa ${age%12+1}</b> (${esc(Z[si].name)}), tema: ${TH[age%12]}.</p><p>Signore dell'anno: <b>${T.pn[lord]}</b>. Segui i suoi transiti fino al prossimo compleanno.</p>${n.hasTime?"":`<p class="muted">Senza ora di nascita la calcolo dal segno solare: aggiungi l'ora nel <a href="#/profilo">profilo</a> per la versione dall'ascendente.</p>`}`; }
};

P.sapere=arg=>{ if(arg){ const a=SP.arts.find(x=>x.id===arg); if(a) return article(a); }
  const fc=fact();
  return `${U.hero("Miti, storie, maestri e segreti","Sapere",`${SP.arts.length} approfondimenti scritti con fonti verificabili, dai miti delle costellazioni alle tecniche dell'astrologia tradizionale. Tocca una storia per leggerla.`)}
  ${fc?`<a class="panel ci sap-fact" data-ci="1" style="--ci:url('${abs(img(fc,0))}')" href="#/sapere/${fc.id}"><div class="eyebrow">Lo sapevi? · oggi</div><p class="sap-big">${esc(fc.f)}</p><span class="sap-go">Da «${esc(fc.t)}»</span></a>`:""}
  ${cats().map(c=>`<div class="section sap-sec" id="sap-${c.id}"><h2>${esc(c.n)}</h2><p class="muted">${esc(c.d)} · ${byCat(c.id).length} storie</p><div class="grid" style="--min:250px">${byCat(c.id).map(card).join("")}</div></div>`).join("")}
  <p class="note">Le fonti sono indicate in fondo a ogni testo. Miti e leggende sono raccontati come tali; dove la storia vera è diversa dalla credenza popolare, lo diciamo.</p>`; };
function article(a){ const L=byCat(a.c), i=L.indexOf(a), prev=L[(i-1+L.length)%L.length], next=L[(i+1)%L.length];
  const n=a.tool?natal():null; let tool="";
  if(a.tool){ try{ tool=n?TOOLS[a.tool](n):`<p>Completa il <a href="#/profilo">profilo</a> con la data di nascita per vedere il calcolo.</p>`; }catch(e){ tool=`<p class="muted">Calcolo non disponibile.</p>`; } }
  const more=SP.arts.filter(x=>x.c!==a.c).sort((x,y)=>((x.id.length*7+today())%13)-((y.id.length*7+today())%13)).slice(0,6);
  return `<article class="sap-art">
   <div class="sap-hero" style="--ci:url('${abs(img(a,i))}')"><div class="eyebrow">${esc(cat(a.c).n)}</div><h1>${esc(a.t)}</h1><p class="sap-k">${esc(a.k||"")}</p></div>
   <div class="sap-body">${a.x.split("\n").map((p,k)=>`<p class="${k===0?"sap-lead":""}">${esc(p)}</p>`).join("")}
   ${a.tool?`<div class="panel sap-tool"><div class="eyebrow">Calcolato sul tuo cielo</div>${tool}</div>`:""}
   ${a.f?`<div class="sap-did"><div class="eyebrow">Lo sapevi?</div><p>${esc(a.f)}</p></div>`:""}
   <p class="sap-src">Fonti: ${esc(a.s||"")}</p>
   <div class="sap-nav"><a class="btn" href="#/sapere/${prev.id}">‹ ${esc(prev.t)}</a><a class="btn" href="#/sapere/${next.id}">${esc(next.t)} ›</a></div></div>
   <div class="section"><h2>Continua a esplorare</h2><div class="grid" style="--min:240px">${more.map(card).join("")}</div></div></article>`; }
A.sapere=arg=>{ MA.audio&&MA.audio.setMood&&MA.audio.setMood("meditazione"); if(arg) scrollTo(0,0); };

/* menu, immagini, home */
MA.IMG=MA.IMG||{}; MA.IMG.sapere=B2("notte");
const g=U.NAV.find(x=>x[0]==="Conoscenza"); if(g&&!g[1].some(x=>x[0]==="sapere")) g[1].unshift(["sapere","✦","Sapere: miti e segreti"]);
MA.FEATX=MA.FEATX||{}; MA.FEATX.sapere=cats().map(c=>c.n);
const ar=MA.afterRoute; MA.afterRoute=(page,arg)=>{ ar&&ar(page,arg);
  if(page==="home"){ const v=document.querySelector("#view .page")||document.querySelector("#view"); const h=v&&v.querySelector(".hero"); const fc=fact(); if(h&&fc&&!v.querySelector(".sap-fact")){
    const firstSec=v.querySelector(".section:last-of-type")||h; firstSec.insertAdjacentHTML("beforebegin",`<div class="section"><a class="panel ci sap-fact" data-ci="1" style="--ci:url('${abs(img(fc,0))}')" href="#/sapere/${fc.id}"><div class="eyebrow">Lo sapevi? · dal Sapere</div><p class="sap-big">${esc(fc.f)}</p><span class="sap-go">Leggi «${esc(fc.t)}» ›</span></a></div>`); } } };
})();
