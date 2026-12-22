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
/* immagini: ogni testo ha la sua, mai ripetuta. Priorità: foto propria (img/w) > costellazione reale > immagine a tema non ancora usata */
const MITI={perseo:"Per",orione:"Ori",orsa:"UMa",pleiadi:"Tau",lira:"Lyr",cigno:"Cyg",corona:"CrB",aquila:"Aql",ercole:"Her",ofiuco:"Oph",centauro:"Cen",vergine:"Vir",fetonte:"Eri",argo:"Car",gemelli:"Gem",pegaso:"Peg",leone:"Leo",capricorno:"Cap",pesci:"Psc",cane:"CMa"};
const WSET=new Set(MA.WIMG||[]);
const POOLX={meditazioni:["anima","mattino","sogni","benvenuto","home"],respiri:["mattino","anima","elementi"],rituali:["luna","notte","karma","mandala"],corpo:["elementi","mattino","fortuna"],stress:["sogni","notte","mattino"],sapori:["fengshui","mattino"],profumi:["mandala","anima"],festemondo:["eventi","fortuna"],popoli:["veggenza","vitepassate"],piante:["karma","sogni"]};
const CSET=new Set(MA.CNEW||[]), SF=MA.SAPFOTO||{};
const IMGMAP=(()=>{ const m={}, used=new Set();
  SP.arts.forEach(a=>{ let u=OVR[a.id]; if(!u&&WSET.has(a.id)) u="img/w/"+a.id+".jpg"; if(!u&&CSET.has(SF[a.id])) u="img/c/l/"+SF[a.id]+".webp"; if(!u&&MITI[a.id]) u="img/const/"+MITI[a.id]+".jpg"; if(u){ m[a.id]=u; used.add(u); } });
  const pool=[].concat(...Object.values(CIMG)).concat(Object.values(POOLX).flat().map(B2)).concat(Object.values(MITI).length?[]:[]);
  const constAll=Object.values(MA.CONSTN||{}).filter((v,i,l)=>l.indexOf(v)===i).map(c=>"img/const/"+c+".jpg");
  SP.arts.forEach(a=>{ if(m[a.id]) return; const pref=(CIMG[a.c]||[]).concat((POOLX[a.c]||[]).map(B2));
    const sky=/^(miti|luna|esperti|storia)$/.test(a.c); const cnt=k=>[...Object.values(m)].filter(v=>v===k).length;
    let u=pref.find(x=>!used.has(x))||(sky?constAll.find(x=>!used.has(x)):null)||pref.slice().sort((x,y)=>cnt(x)-cnt(y))[0]||pool.find(x=>!used.has(x))||B2("notte"); m[a.id]=u; used.add(u); });
  return m; })();
const img=a=>IMGMAP[a.id]||B2("notte");
const small=u=>/img\/c\/l\//.test(u)?u.replace("/c/l/","/c/"):/img\/(w|bg2|bg|const)\/[^/]+\.jpg$/.test(u)?u.replace(/\/([^/]+\.jpg)$/,"/s/$1"):u;
const byCat=c=>SP.arts.filter(a=>a.c===c);
const cat=id=>SP.cats.find(c=>c.id===id)||{n:""};
const WORLDS=[["Cielo e stelle","Miti delle costellazioni, Luna, storia e tecniche dell'astrologia",["miti","luna","storia","esperti"]],
 ["Spiritualità del mondo","India, Buddha, Islam, civiltà antiche, popoli e sciamani",["india","buddha","islam","antichi","popoli"]],
 ["Magia e mistero","Maestri, esoterismo, tarocchi, simboli e leggende",["maestri","esoterismo","tarot","simboli","leggende"]],
 ["Pratiche guidate","Meditazioni, respiri, corpo e anti-stress con timer e campana",["meditazioni","respiri","corpo","stress"]],
 ["Feste e riti","Le feste dell'anno, le feste del mondo, rituali e preghiere",["feste","festemondo","rituali"]],
 ["Sapori, profumi e piante","Cibi sacri, bevande, spezie, incensi, oggetti e piante sacre",["sapori","profumi","piante"]]];
const ORDER=WORLDS.flatMap(w=>w[2]);
const cats=()=>ORDER.map(cat).filter(c=>c.id).concat(SP.cats.filter(c=>!ORDER.includes(c.id)));
const dur=a=>a.st?Math.max(1,Math.round(a.st.reduce((t,x)=>t+x[1],0)/60)):0;
const card=(a,i)=>`<a class="card ci sap-c" data-ci="1" style="--ci:url('${abs(small(img(a)))}')" href="#/sapere/${a.id}"><div class="eyebrow">${esc(a.k||cat(a.c).n)}</div><h3>${esc(a.t)}</h3><p class="sap-tease">${esc(a.x.split("\n")[0].slice(0,120))}…</p><span class="sap-go">${a.st?`Pratica guidata · ${dur(a)} min`:a.sel?`Leggi · selezione di ${a.sel.length}`:"Leggi"}${a.tool?" · calcolato su di te":""}</span></a>`;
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
  return `${U.hero("Miti, storie, maestri e segreti","Sapere",`${SP.arts.length} testi con fonti verificabili e ${SP.arts.filter(a=>a.st).length} pratiche guidate con timer, divisi in ${WORLDS.length} mondi. Tocca un mondo per entrarci.`)}
  ${fc?`<a class="panel ci sap-fact" data-ci="1" style="--ci:url('${abs(small(img(fc)))}')" href="#/sapere/${fc.id}"><div class="eyebrow">Lo sapevi? · oggi</div><p class="sap-big">${esc(fc.f)}</p><span class="sap-go">Da «${esc(fc.t)}»</span></a>`:""}
  <div class="chips sap-worlds">${WORLDS.map((w,k)=>`<a class="chip" href="#/sapere" data-w="${k}">${esc(w[0])}</a>`).join("")}</div>
  ${WORLDS.map((w,k)=>`<div class="sap-world" id="sapw-${k}"><div class="sap-wh"><div class="eyebrow">Mondo ${k+1} di ${WORLDS.length}</div><h2>${esc(w[0])}</h2><p class="muted">${esc(w[1])}</p></div>
   ${w[2].map(cat).filter(c=>c.id).map(c=>`<div class="section sap-sec" id="sap-${c.id}"><h3 class="sap-ch">${esc(c.n)}</h3><p class="muted">${esc(c.d)} · ${byCat(c.id).length} ${/meditazioni|respiri|corpo|stress|rituali/.test(c.id)?"pratiche":"storie"}</p><div class="grid" style="--min:250px">${byCat(c.id).map(card).join("")}</div></div>`).join("")}</div>`).join("")}
  ${SP.cats.filter(c=>!ORDER.includes(c.id)).map(c=>`<div class="section sap-sec" id="sap-${c.id}"><h2>${esc(c.n)}</h2><p class="muted">${esc(c.d)}</p><div class="grid" style="--min:250px">${byCat(c.id).map(card).join("")}</div></div>`).join("")}
  <p class="note">Le fonti sono indicate in fondo a ogni testo. Miti e leggende sono raccontati come tali; dove la storia vera è diversa dalla credenza popolare, lo diciamo.</p>`; };
function article(a){ const L=byCat(a.c), i=L.indexOf(a), prev=L[(i-1+L.length)%L.length], next=L[(i+1)%L.length];
  const n=a.tool?natal():null; let tool="";
  if(a.tool){ try{ tool=n?TOOLS[a.tool](n):`<p>Completa il <a href="#/profilo">profilo</a> con la data di nascita per vedere il calcolo.</p>`; }catch(e){ tool=`<p class="muted">Calcolo non disponibile.</p>`; } }
  const more=SP.arts.filter(x=>x.c!==a.c).sort((x,y)=>((x.id.length*7+today())%13)-((y.id.length*7+today())%13)).slice(0,6);
  return `<article class="sap-art">
   <div class="sap-hero" style="--ci:url('${abs(img(a))}')"><div class="eyebrow">${esc(cat(a.c).n)}</div><h1>${esc(a.t)}</h1><p class="sap-k">${esc(a.k||"")}</p></div>
   <div class="sap-body">${a.x.split("\n").map((p,k)=>`<p class="${k===0?"sap-lead":""}">${esc(p)}</p>`).join("")}
   ${a.sel?`<div class="sap-sel"><div class="eyebrow">Selezione · ${a.sel.length}</div>${a.sel.map((x,k)=>`<div class="sap-si"><span class="sap-sn">${String(k+1).padStart(2,"0")}</span><div><b>${esc(x[0])}</b><p>${esc(x[1])}</p></div></div>`).join("")}</div>`:""}
   ${a.st?`<div class="panel sap-prat"><div class="eyebrow">Pratica guidata · ${a.st.length} passi · ${dur(a)} min</div><ol class="sap-steps">${a.st.map(x=>`<li><span>${esc(x[0])}</span><small>${x[1]>=60?Math.round(x[1]/60)+" min":x[1]+" s"}</small></li>`).join("")}</ol><div class="row"><button class="btn gold" id="prat-go">Inizia la pratica guidata</button><label class="sap-voice"><input type="checkbox" id="prat-voice" checked> Voce guida</label></div><p class="muted">Ti guido passo per passo con un cerchio che respira, il tempo e una campana tra un passo e l'altro.</p></div>`:""}
   ${a.tool?`<div class="panel sap-tool"><div class="eyebrow">Calcolato sul tuo cielo</div>${tool}</div>`:""}
   ${a.f?`<div class="sap-did"><div class="eyebrow">Lo sapevi?</div><p>${esc(a.f)}</p></div>`:""}
   <p class="sap-src">Fonti: ${esc(a.s||"")}</p>
   <div class="sap-nav"><a class="btn" href="#/sapere/${prev.id}">‹ ${esc(prev.t)}</a><a class="btn" href="#/sapere/${next.id}">${esc(next.t)} ›</a></div></div>
   <div class="section"><h2>Continua a esplorare</h2><div class="grid" style="--min:240px">${more.map(card).join("")}</div></div></article>`; }
/* ---------- guida passo passo: cerchio che respira, timer, campana, voce ---------- */
let BAC; function bell(){ try{ if(!BAC){ BAC=new (window.AudioContext||window.webkitAudioContext)(); MA.audio&&MA.audio.reg&&MA.audio.reg(BAC); } const t=BAC.currentTime, g=BAC.createGain(); g.connect(BAC.destination);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.28,t+.02); g.gain.exponentialRampToValueAtTime(.0008,t+5.5);
  [[432,1],[432*2.76,.35],[432*5.4,.12],[436,.6]].forEach(([f,v])=>{ const o=BAC.createOscillator(), og=BAC.createGain(); o.frequency.value=f; og.gain.value=v; o.connect(og); og.connect(g); o.start(t); o.stop(t+6); }); }catch(e){} }
function say(txt,on){ if(!on||!window.speechSynthesis) return; try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(txt); u.lang="it-IT"; u.rate=.86; u.pitch=.95;
  const v=speechSynthesis.getVoices().find(v=>/^it/i.test(v.lang)); if(v) u.voice=v; speechSynthesis.speak(u); }catch(e){} }
function breathMode(txt){ const t=txt.toLowerCase(); if(/inspira|espira|respir|trattieni/.test(t)) return "breath"; if(/luce|sole|fiamma|candela/.test(t)) return "glow"; return "calm"; }
function player(a){ const voice=$("#prat-voice")?$("#prat-voice").checked:true; let i=0, left=a.st[0][1], paused=false, tm=null;
  const ov=document.createElement("div"); ov.className="prat-ov"; ov.style.setProperty("--ci",`url('${abs(img(a))}')`);
  ov.innerHTML=`<button class="prat-x" aria-label="Chiudi">Chiudi</button><div class="prat-top"><div class="eyebrow">${esc(a.t)}</div><div class="prat-bar"><i></i></div></div>
   <div class="prat-orb"><div class="prat-ring"></div><div class="prat-core"><b class="prat-t"></b><small class="prat-n"></small></div></div>
   <p class="prat-txt"></p><div class="prat-ctl"><button class="btn" data-k="prev">Indietro</button><button class="btn gold" data-k="pause">Pausa</button><button class="btn" data-k="next">Avanti</button></div>`;
  document.body.appendChild(ov); document.documentElement.classList.add("prat-open"); MA.audio&&MA.audio.setMood&&MA.audio.setMood("meditazione"); MA.audio.sfx&&MA.audio.sfx("gong");
  const total=a.st.reduce((t,x)=>t+x[1],0), done=()=>a.st.slice(0,i).reduce((t,x)=>t+x[1],0)+(a.st[i]?a.st[i][1]-left:0);
  const fmt=x=>x>=60?`${Math.floor(x/60)}:${String(x%60).padStart(2,"0")}`:String(x);
  const show=()=>{ const st=a.st[i]; ov.querySelector(".prat-txt").textContent=st[0]; ov.querySelector(".prat-n").textContent=`passo ${i+1} di ${a.st.length}`;
    ov.dataset.mode=breathMode(st[0]); const txt=ov.querySelector(".prat-txt"); txt.classList.remove("in"); void txt.offsetWidth; txt.classList.add("in"); bell(); say(st[0],voice); tick(); };
  const tick=()=>{ ov.querySelector(".prat-t").textContent=fmt(left); ov.querySelector(".prat-bar i").style.width=(done()/total*100)+"%"; };
  const go=d=>{ i+=d; if(i<0) i=0; if(i>=a.st.length){ end(); return; } left=a.st[i][1]; show(); };
  const end=()=>{ clearInterval(tm); ov.dataset.mode="glow"; ov.querySelector(".prat-txt").textContent="Hai finito. Resta ancora un momento in silenzio, poi torna con calma. Grazie per questo tempo dedicato a te."; ov.querySelector(".prat-t").textContent="Fine"; ov.querySelector(".prat-n").textContent="completata";
    ov.querySelector(".prat-bar i").style.width="100%"; bell(); setTimeout(bell,1600); say("Hai finito. Resta ancora un momento in silenzio.",voice); U.badge&&U.badge("pratica"); ov.querySelector(".prat-ctl").innerHTML=`<button class="btn gold" data-k="close">Chiudi</button>`; };
  let closed=false; const close=()=>{ if(closed) return; closed=true; clearInterval(tm); try{ speechSynthesis.cancel(); }catch(e){} ov.remove(); document.documentElement.classList.remove("prat-open"); try{ MA.audio.setMood(moodSap(location.hash.split("/")[2])); }catch(e){} }; MA.onLeave&&MA.onLeave(close);
  const esc2=e=>{ if(e.key==="Escape"){ close(); removeEventListener("keydown",esc2); } }; addEventListener("keydown",esc2);
  tm=setInterval(()=>{ if(paused||i>=a.st.length) return; left--; if(left<=0) go(1); else tick(); },1000);
  ov.addEventListener("click",e=>{ const k=e.target.dataset&&e.target.dataset.k; if(e.target.classList.contains("prat-x")||k==="close") close();
    if(k==="next") go(1); if(k==="prev") go(-1); if(k==="pause"){ paused=!paused; e.target.textContent=paused?"Riprendi":"Pausa"; ov.classList.toggle("paused",paused); } });
  show(); }
const WMOOD=["cosmo","oriente","mistero","meditazione","festa","natura"];
function moodSap(arg){ const a=arg&&SP.arts.find(x=>x.id===arg); if(!a) return "saggio"; const w=WORLDS.findIndex(x=>x[2].includes(a.c)); return w<0?"saggio":(w===3?"saggio":WMOOD[w]); }
A.sapere=arg=>{ Promise.resolve().then(()=>{ try{ MA.audio.setMood(moodSap(arg)); }catch(e){} }); if(arg) scrollTo(0,0);
  const a=arg&&SP.arts.find(x=>x.id===arg); const b=$("#prat-go"); if(a&&a.st&&b) b.onclick=()=>player(a);
  document.querySelectorAll(".sap-worlds .chip").forEach(c=>c.onclick=e=>{ e.preventDefault(); const el=document.getElementById("sapw-"+c.dataset.w); if(el) scrollTo({top:el.getBoundingClientRect().top+scrollY-70,behavior:"smooth"}); }); };
MA.sapPlayer=player;

/* menu, immagini, home */
MA.IMG=MA.IMG||{}; MA.IMG.sapere=B2("notte");
const g=U.NAV.find(x=>x[0]==="Conoscenza"); if(g&&!g[1].some(x=>x[0]==="sapere")) g[1].unshift(["sapere","✦","Sapere: miti e segreti"]);
MA.FEATX=MA.FEATX||{}; MA.FEATX.sapere=WORLDS.map(w=>w[0]).concat(cats().map(c=>c.n));
const ar=MA.afterRoute; MA.afterRoute=(page,arg)=>{ ar&&ar(page,arg);
  if(page==="home"){ const v=document.querySelector("#view .page")||document.querySelector("#view"); const h=v&&v.querySelector(".hero"); const fc=fact(); if(h&&fc&&!v.querySelector(".sap-fact")){
    const firstSec=v.querySelector(".section:last-of-type")||h; firstSec.insertAdjacentHTML("beforebegin",`<div class="section"><a class="panel ci sap-fact" data-ci="1" style="--ci:url('${abs(small(img(fc)))}')" href="#/sapere/${fc.id}"><div class="eyebrow">Lo sapevi? · dal Sapere</div><p class="sap-big">${esc(fc.f)}</p><span class="sap-go">Leggi «${esc(fc.t)}» ›</span></a></div>`); } } };
})();
