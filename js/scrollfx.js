/* ===== MyAstro · effetti durante la lettura =====
   Tra un gruppo di paragrafi e l'altro si apre una «pausa»: il testo si dissolve, passa in tempo reale qualcosa a tema
   (una cometa, una costellazione che si disegna, petali, lanterne, aurora, sabbia, braci, raggi di luce...) guidato dallo scroll,
   poi il testo riprende. Il tema si sceglie dalle parole del testo appena letto. */
(function(){
const U=MA.ui, $=s=>document.querySelector(s);
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const TH=[
 ["comet",/comet|meteor|stell[ae] cadent|halley|leonid|perseid/i],
 ["lantern",/lantern|krathong|tōrō|obon|diwali|lampad|vesak|yi peng/i],
 ["aurora",/aurora|sami|lappon|vichingh|norren|odino|islanda|shetland|siberia|ghiacc|nord\b/i],
 ["sand",/egizi|egitto|deserto|piramid|sahara|faraon|sfinge|nilo|beduin|dune/i],
 ["petals",/amore|innamor|coppia|rosa\b|rose\b|petal|fior|afrodit|venere|bacio|sposi|cuore/i],
 ["colors",/holi|colori|carneval|arcobalen|polver/i],
 ["embers",/fuoco|falò|fiamm|brace|candel|vulcan|shiva|agni|sole invitto|incendi/i],
 ["water",/acqua|mare\b|oceano|fiume|gange|onda|marea|pioggia|lago|iemanj/i],
 ["smoke",/incenso|profum|fumo|resina|olibano|mirra|tabacco|oud/i],
 ["geometry",/mandala|geometri|simbol|numer|pitagor|kabbal|sigill|cerchi|yantra|fiore della vita/i],
 ["rays",/luce|divin|dio\b|preghier|illumin|angel|risveglio|nirvana|sacro|benedi|paradis/i],
 ["const",/costellaz|stell|orione|orsa|pleiadi|cielo notturno|zodiac|galass|via lattea/i],
 ["leaves",/albero|foresta|bosco|yggdrasil|druid|piante|foglie|erba|giardino|amazzoni/i],
 ["snow",/inverno|neve|solstizio d'inverno|yule|natale|santa lucia/i]
];
const CATT={miti:"const",luna:"water",storia:"const",esperti:"const",india:"embers",buddha:"rays",islam:"geometry",antichi:"sand",popoli:"embers",festemondo:"lantern",piante:"leaves",meditazioni:"rays",respiri:"smoke",rituali:"embers",corpo:"leaves",stress:"water",sapori:"smoke",profumi:"smoke",maestri:"geometry",esoterismo:"geometry",simboli:"geometry",tarot:"rays",leggende:"aurora",feste:"embers"};
let cv,ctx,W=0,H=0,DPR=1,breaks=[],host=null,raf=0,constPts=null,running=false;
function ensure(){ if(cv) return; cv=document.createElement("canvas"); cv.id="sfx-c"; document.body.appendChild(cv); ctx=cv.getContext("2d"); size(); addEventListener("resize",size,{passive:true}); addEventListener("scroll",kick,{passive:true}); }
function size(){ if(cv.width&&Math.abs(innerWidth-W)<2&&Math.abs(innerHeight-H)<140) return; DPR=Math.min(devicePixelRatio||1,1.5); W=innerWidth; H=innerHeight; cv.width=W*DPR; cv.height=H*DPR; ctx.setTransform(DPR,0,0,DPR,0,0); }
const rnd=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,(s^s>>>14)>>>0)/4294967296);
/* particelle stabili per ogni pausa (scroll-driven: la posizione dipende da p, il tempo aggiunge vita) */
function parts(b,n){ if(b.P) return b.P; const r=rnd(b.seed); b.P=Array.from({length:n},()=>({x:r(),y:r(),s:r(),a:r()*6.283,v:.5+r()})); return b.P; }
const FX={
 comet(b,p,I,t){ const x=W*(1.25-p*1.5), y=H*(.18+p*.5), ang=Math.atan2(.5*H,-1.5*W); const L=Math.min(W,H)*.9;
   const tx=x-Math.cos(ang)*L, ty=y-Math.sin(ang)*L; const g=ctx.createLinearGradient(x,y,tx,ty); g.addColorStop(0,`rgba(255,255,255,${.95*I})`); g.addColorStop(.08,`rgba(190,225,255,${.7*I})`); g.addColorStop(1,"rgba(120,160,255,0)");
   ctx.strokeStyle=g; ctx.lineCap="round"; [14,6,2].forEach((w,k)=>{ ctx.lineWidth=w; ctx.globalAlpha=[.18,.45,1][k]; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(tx,ty); ctx.stroke(); }); ctx.globalAlpha=1;
   const hg=ctx.createRadialGradient(x,y,0,x,y,60); hg.addColorStop(0,`rgba(255,255,255,${I})`); hg.addColorStop(.2,`rgba(200,230,255,${.6*I})`); hg.addColorStop(1,"rgba(150,190,255,0)"); ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(x,y,60,0,6.283); ctx.fill();
   parts(b,60).forEach(q=>{ const d=q.s*L*.8, px=x-Math.cos(ang)*d+Math.sin(q.a+t)*8, py=y-Math.sin(ang)*d+Math.cos(q.a+t)*8; ctx.fillStyle=`rgba(220,235,255,${I*(1-q.s)*.8})`; ctx.fillRect(px,py,1.6,1.6); }); },
 const(b,p,I,t){ const C=b.cst; if(!C){ return FX.stardust(b,p,I,t); } const S=Math.min(W,H)*.78, ox=(W-S)/2, oy=(H-S)/2;
   C.s.forEach(([x,y,m])=>{ const r=Math.max(.6,3.2-m*.5); ctx.fillStyle=`rgba(255,248,230,${I*.9})`; ctx.beginPath(); ctx.arc(ox+x*S,oy+y*S,r,0,6.283); ctx.fill(); });
   const segs=C.l.flatMap(l=>l.slice(1).map((q,k)=>[l[k],q])); const n=Math.floor(segs.length*Math.min(1,p*1.6));
   ctx.strokeStyle=`rgba(240,205,130,${I*.9})`; ctx.lineWidth=1.4; ctx.shadowColor="rgba(240,205,130,.8)"; ctx.shadowBlur=10; ctx.beginPath();
   segs.slice(0,n).forEach(([a,c])=>{ ctx.moveTo(ox+a[0]*S,oy+a[1]*S); ctx.lineTo(ox+c[0]*S,oy+c[1]*S); }); ctx.stroke(); ctx.shadowBlur=0;
   if(C.n){ ctx.font=`italic ${Math.round(S*.06)}px ${getComputedStyle(document.body).getPropertyValue("--ff-title")||"serif"}`; ctx.textAlign="center"; ctx.fillStyle=`rgba(255,240,210,${I*Math.max(0,(p-.35)*2)})`; ctx.fillText(C.n,W/2,oy+S+S*.06); } },
 stardust(b,p,I,t){ parts(b,140).forEach(q=>{ const x=q.x*W, y=((q.y-p*.6*q.v)%1+1)%1*H; const tw=.5+.5*Math.sin(t*2+q.a); ctx.fillStyle=`rgba(255,246,225,${I*tw*(.3+q.s*.7)})`; ctx.beginPath(); ctx.arc(x,y,.6+q.s*1.8,0,6.283); ctx.fill(); }); },
 lantern(b,p,I,t){ parts(b,26).forEach(q=>{ const x=q.x*W+Math.sin(t*.6+q.a)*12, y=H*(1.15-((q.y*.5+p*1.2*q.v)%1.3)), s=8+q.s*16; const g=ctx.createRadialGradient(x,y,0,x,y,s*2.6); g.addColorStop(0,`rgba(255,200,110,${I*.9})`); g.addColorStop(.35,`rgba(255,140,60,${I*.45})`); g.addColorStop(1,"rgba(255,120,40,0)");
   ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,s*2.6,0,6.283); ctx.fill(); ctx.fillStyle=`rgba(255,226,170,${I})`; ctx.fillRect(x-s*.35,y-s*.5,s*.7,s); }); },
 aurora(b,p,I,t){ for(let k=0;k<3;k++){ ctx.beginPath(); const base=H*(.25+k*.1); for(let x=0;x<=W;x+=12){ const y=base+Math.sin(x*.006+t*.5+k+p*4)*40+Math.sin(x*.017-t*.3)*16; x?ctx.lineTo(x,y):ctx.moveTo(x,y); }
   ctx.lineTo(W,0); ctx.lineTo(0,0); ctx.closePath(); const g=ctx.createLinearGradient(0,0,0,base+60); const c=[[80,255,170],[120,200,255],[190,120,255]][k]; g.addColorStop(0,`rgba(${c},0)`); g.addColorStop(.7,`rgba(${c},${I*.28})`); g.addColorStop(1,`rgba(${c},0)`); ctx.fillStyle=g; ctx.fill(); } FX.stardust(b,p,I*.6,t); },
 sand(b,p,I,t){ parts(b,220).forEach(q=>{ const x=((q.x+p*.9*q.v+t*.02*q.v)%1)*W, y=q.y*H+Math.sin(t+q.a)*6; ctx.fillStyle=`rgba(${220+q.s*30|0},${180+q.s*30|0},${120|0},${I*(.25+q.s*.5)})`; ctx.fillRect(x,y,1+q.s*2.2,1+q.s*1.2); });
   const g=ctx.createLinearGradient(0,H,0,H*.5); g.addColorStop(0,`rgba(210,160,90,${I*.25})`); g.addColorStop(1,"rgba(210,160,90,0)"); ctx.fillStyle=g; ctx.fillRect(0,H*.5,W,H*.5); },
 petals(b,p,I,t){ parts(b,38).forEach(q=>{ const x=((q.x+Math.sin(t*.4+q.a)*.04)%1)*W, y=((q.y+p*1.1*q.v)%1)*H, s=6+q.s*9, r=q.a+t*q.v; ctx.save(); ctx.translate(x,y); ctx.rotate(r); ctx.scale(1,.55+.45*Math.sin(t*2+q.a));
   ctx.fillStyle=`rgba(${240-q.s*30|0},${120+q.s*60|0},${150+q.s*40|0},${I*.85})`; ctx.beginPath(); ctx.ellipse(0,0,s,s*.55,0,0,6.283); ctx.fill(); ctx.restore(); }); },
 colors(b,p,I,t){ const C=[[255,60,120],[255,200,40],[40,200,120],[60,140,255],[200,80,255],[255,120,40]]; parts(b,16).forEach((q,k)=>{ const x=q.x*W, y=q.y*H, R=(80+q.s*160)*(.4+p); const c=C[k%C.length]; const g=ctx.createRadialGradient(x,y,0,x,y,R);
   g.addColorStop(0,`rgba(${c},${I*.55})`); g.addColorStop(1,`rgba(${c},0)`); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,R,0,6.283); ctx.fill(); }); },
 embers(b,p,I,t){ parts(b,90).forEach(q=>{ const x=q.x*W+Math.sin(t*1.5+q.a)*14, y=H*(1.05-((q.y+p*1.3*q.v+t*.03*q.v)%1.1)); ctx.fillStyle=`rgba(255,${120+q.s*110|0},${40+q.s*40|0},${I*(1-q.y*.4)})`; ctx.beginPath(); ctx.arc(x,y,.8+q.s*2.4,0,6.283); ctx.fill(); });
   const g=ctx.createLinearGradient(0,H,0,H*.6); g.addColorStop(0,`rgba(255,110,40,${I*.22})`); g.addColorStop(1,"rgba(255,110,40,0)"); ctx.fillStyle=g; ctx.fillRect(0,H*.6,W,H*.4); },
 water(b,p,I,t){ const cx=W/2, cy=H*.55; for(let k=0;k<6;k++){ const r=((p*1.6+k/6)%1)*Math.max(W,H)*.7; ctx.strokeStyle=`rgba(170,210,255,${I*(1-r/(Math.max(W,H)*.7))*.6})`; ctx.lineWidth=1.5; ctx.beginPath(); ctx.ellipse(cx,cy,r,r*.32,0,0,6.283); ctx.stroke(); }
   const g=ctx.createRadialGradient(cx,H*.15,0,cx,H*.15,H*.5); g.addColorStop(0,`rgba(230,240,255,${I*.35})`); g.addColorStop(1,"rgba(230,240,255,0)"); ctx.fillStyle=g; ctx.fillRect(0,0,W,H*.6); },
 smoke(b,p,I,t){ parts(b,14).forEach(q=>{ const x=W*(.3+q.x*.4)+Math.sin(t*.4+q.a+p*3)*60, y=H*(1-((q.y+p*.9)%1)), R=40+q.s*120; const g=ctx.createRadialGradient(x,y,0,x,y,R); g.addColorStop(0,`rgba(230,220,255,${I*.16})`); g.addColorStop(1,"rgba(230,220,255,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,R,0,6.283); ctx.fill(); }); },
 geometry(b,p,I,t){ const cx=W/2, cy=H/2, R=Math.min(W,H)*.32; ctx.strokeStyle=`rgba(240,210,150,${I*.75})`; ctx.lineWidth=1; const n=Math.floor(1+p*7);
   ctx.save(); ctx.translate(cx,cy); ctx.rotate(t*.05+p); for(let k=0;k<Math.min(n,7);k++){ const a=k*Math.PI/3, x=k?Math.cos(a)*R/2:0, y=k?Math.sin(a)*R/2:0; ctx.beginPath(); ctx.arc(x,y,R/2,0,6.283); ctx.stroke(); }
   ctx.beginPath(); ctx.arc(0,0,R,0,6.283); ctx.stroke(); for(let k=0;k<12;k++){ const a=k/12*6.283; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(a)*R*p*1.2,Math.sin(a)*R*p*1.2); ctx.stroke(); } ctx.restore(); },
 rays(b,p,I,t){ const cx=W/2, cy=-H*.05; ctx.save(); ctx.globalCompositeOperation="lighter"; for(let k=0;k<14;k++){ const a=Math.PI/2+(k-6.5)*.09+Math.sin(t*.3+k)*.02, L=H*1.3; const g=ctx.createLinearGradient(cx,cy,cx+Math.cos(a)*L,cy+Math.sin(a)*L);
   g.addColorStop(0,`rgba(255,240,200,${I*.35})`); g.addColorStop(1,"rgba(255,240,200,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(a-.02)*L,cy+Math.sin(a-.02)*L); ctx.lineTo(cx+Math.cos(a+.02)*L,cy+Math.sin(a+.02)*L); ctx.fill(); }
   const g=ctx.createRadialGradient(cx,0,0,cx,0,H*.6); g.addColorStop(0,`rgba(255,246,220,${I*.5*(.5+p)})`); g.addColorStop(1,"rgba(255,246,220,0)"); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); ctx.restore(); FX.stardust(b,p,I*.5,t); },
 leaves(b,p,I,t){ parts(b,30).forEach(q=>{ const x=((q.x+Math.sin(t*.5+q.a)*.05+p*.3)%1)*W, y=((q.y+p*1.2*q.v)%1)*H, s=7+q.s*10; ctx.save(); ctx.translate(x,y); ctx.rotate(q.a+t*q.v*.8);
   ctx.fillStyle=`rgba(${110+q.s*80|0},${170+q.s*50|0},${90|0},${I*.75})`; ctx.beginPath(); ctx.moveTo(0,-s); ctx.quadraticCurveTo(s*.7,0,0,s); ctx.quadraticCurveTo(-s*.7,0,0,-s); ctx.fill(); ctx.restore(); }); },
 snow(b,p,I,t){ parts(b,160).forEach(q=>{ const x=((q.x+Math.sin(t*.4+q.a)*.02)%1)*W, y=((q.y+p*.8*q.v+t*.02*q.v)%1)*H; ctx.fillStyle=`rgba(255,255,255,${I*(.35+q.s*.6)})`; ctx.beginPath(); ctx.arc(x,y,.8+q.s*2.2,0,6.283); ctx.fill(); }); }
};
const SND={comet:"whoosh",const:"sparkle",stardust:"sparkle",rays:"sparkle",geometry:"gong",colors:"sparkle",lantern:"ember",embers:"ember",water:"drop",petals:"wind",leaves:"wind",aurora:"wind",sand:"wind",smoke:"open",snow:"sparkle"};
function themeFor(txt,cat,prev){ const hits=TH.filter(([k,re])=>re.test(txt)).map(x=>x[0]); const c=hits.find(k=>k!==prev)||(CATT[cat]!==prev?CATT[cat]:null)||["stardust","rays","comet","lantern"].find(k=>k!==prev); return c||"stardust"; }
function frame(){ raf=0; if(!host||!document.body.contains(host)){ stop(); return; }
  const t=performance.now()/1000; ctx.clearRect(0,0,W,H); let maxI=0;
  breaks.forEach(b=>{ const r=b.el.getBoundingClientRect(); const c=(r.top+r.height/2)/H; const p=Math.max(0,Math.min(1,1-(r.top+r.height)/(H+r.height))); let I=Math.max(0,1-Math.abs(c-.5)/.62); I=I*I*(3-2*I);
    if(I>.01){ FX[b.k](b,p,I,t); } if(I>.55&&!b.snd){ b.snd=1; try{ MA.audio.sfx(SND[b.k]||"sparkle"); }catch(e){} } maxI=Math.max(maxI,I); });
  host.style.setProperty("--sfx-i",maxI.toFixed(3)); cv.style.opacity=maxI>.01?1:0;
  if(maxI>.01) raf=requestAnimationFrame(frame); else running=false; }
function kick(){ if(!host||running) return; running=true; raf=requestAnimationFrame(frame); }
function stop(){ running=false; if(raf) cancelAnimationFrame(raf); raf=0; if(ctx) ctx.clearRect(0,0,W,H); if(cv) cv.style.opacity=0; breaks=[]; host=null; }
function constFor(title){ if(!MA.CONSTL||!MA.CONSTN) return null; const t=title.toLowerCase(); const key=Object.keys(MA.CONSTN).sort((a,b)=>b.length-a.length).find(k=>t.includes(k)); return key?MA.CONSTL[MA.CONSTN[key]]:null; }
function setup(page,arg){ stop(); if(RM) return;
  let el=null, cat="", title="";
  if(page==="sapere"&&arg){ el=$(".sap-body"); const a=MA.SAPERE.arts.find(x=>x.id===arg); if(a){ cat=a.c; title=a.t; } }
  else { const cands=[...document.querySelectorAll("#view .tdeep, #view .result, #view .panel, #view article")].filter(x=>x.querySelectorAll(":scope > p").length>=5); el=cands[0]; title=($("#view h1")||{}).textContent||""; }
  if(!el) return; const ps=[...el.querySelectorAll(":scope > p")]; if(ps.length<4) return; ensure(); host=el; el.classList.add("sfx-host");
  const step=ps.length>12?4:3; let prev=null, n=0; const cst=constFor(title);
  for(let k=step;k<ps.length-1&&n<5;k+=step){ const txt=ps.slice(k-step,k).map(p=>p.textContent).join(" ")+" "+(n?"":title); const kk=(n===0&&cst)?"const":themeFor(txt,cat,prev); prev=kk;
    const d=document.createElement("div"); d.className="sfx-gap"; d.setAttribute("aria-hidden","true"); ps[k].before(d); breaks.push({el:d,k:kk,seed:(k*7919+n*104729)|0,cst:kk==="const"?(cst||null):null}); n++; }
  kick(); }
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a); document.documentElement.dataset.pg=p; setTimeout(()=>setup(p,a),60); };
MA.sfxSetup=setup;
})();
