/* ===== MyAstro – lettura dalla foto: mano + polso (MediaPipe sul dispositivo) e fondi di caffè/tè =====
   La foto non lascia mai il telefono: riconoscimento e analisi avvengono nel browser. */
(function(){
const U=MA.ui, $=U.$, esc=U.esc, P=U.P, A=U.A;
const abs=p=>new URL(p,location.href).href;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const sfx=t=>{ try{ MA.audio.sfx(t); }catch(e){} };
const LS="myastro.palm";

/* ---------- utilità immagine ---------- */
function loadImg(file){ return new Promise((ok,ko)=>{ const u=URL.createObjectURL(file), im=new Image(); im.onload=()=>ok(im); im.onerror=ko; im.src=u; }); }
function work(im,max=760){ const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)); const w=Math.round(im.naturalWidth*k), h=Math.round(im.naturalHeight*k);
  const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); x.drawImage(im,0,0,w,h); const d=x.getImageData(0,0,w,h).data;
  const L=new Float32Array(w*h); for(let i=0;i<w*h;i++) L[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];
  return {c,w,h,L,B:blur(L,w,h,2)}; }
function blur(L,w,h,r){ const t=new Float32Array(w*h), o=new Float32Array(w*h);
  for(let y=0;y<h;y++){ let s=0,n=0; for(let x=-r;x<w+r;x++){ if(x+r<w){s+=L[y*w+x+r];n++;} if(x-r-1>=0){s-=L[y*w+x-r-1];n--;} if(x>=0&&x<w) t[y*w+x]=s/n; } }
  for(let x=0;x<w;x++){ let s=0,n=0; for(let y=-r;y<h+r;y++){ if(y+r<h){s+=t[(y+r)*w+x];n++;} if(y-r-1>=0){s-=t[(y-r-1)*w+x];n--;} if(y>=0&&y<h) o[y*w+x]=s/n; } }
  return o; }
const at=(W,x,y)=>{ x=Math.round(x); y=Math.round(y); if(x<0||y<0||x>=W.w||y>=W.h) return NaN; return W.B[y*W.w+x]; };
const V={ add:(a,b)=>({x:a.x+b.x,y:a.y+b.y}), sub:(a,b)=>({x:a.x-b.x,y:a.y-b.y}), mul:(a,k)=>({x:a.x*k,y:a.y*k}), len:a=>Math.hypot(a.x,a.y), lerp:(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}), nrm:a=>{ const l=Math.hypot(a.x,a.y)||1; return {x:a.x/l,y:a.y/l}; } };
const qb=(a,c,b,t)=>({x:(1-t)*(1-t)*a.x+2*(1-t)*t*c.x+t*t*b.x, y:(1-t)*(1-t)*a.y+2*(1-t)*t*c.y+t*t*b.y});
function seedR(s){ let x=(s|0)||7; return ()=>{ x^=x<<13; x^=x>>>17; x^=x<<5; return ((x>>>0)%10000)/10000; }; }
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const pct=v=>Math.round(v*100)+"%";
const n2=v=>v.toFixed(2).replace(".",",");

/* ---------- MediaPipe (caricato solo quando serve) ---------- */
let HL=null;
async function landmarker(){ if(HL) return HL;
  const mp=await import(abs("js/vendor/mp/vision_bundle.mjs"));
  const fs=await mp.FilesetResolver.forVisionTasks(abs("js/vendor/mp"));
  HL=await mp.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:abs("js/vendor/mp/hand.task"),delegate:"CPU"},runningMode:"IMAGE",numHands:2,minHandDetectionConfidence:.4});
  return HL; }

/* ---------- analisi delle linee: la curva teorica si "aggancia" alla piega più scura vicina ---------- */
function traceLine(W,a,c,b,band,N=48){ const raw=[];
  for(let i=0;i<=N;i++){ const t=i/N, p=qb(a,c,b,t), q=qb(a,c,b,Math.min(1,t+.01)), r=qb(a,c,b,Math.max(0,t-.01)); const tg=V.nrm(V.sub(q,r)), n={x:-tg.y,y:tg.x};
    let best=0, bv=Infinity; for(let o=-band;o<=band;o+=1){ const v=at(W,p.x+n.x*o,p.y+n.y*o); if(v<bv){ bv=v; best=o; } }
    const s1=at(W,p.x+n.x*(band*1.6),p.y+n.y*(band*1.6)), s2=at(W,p.x-n.x*(band*1.6),p.y-n.y*(band*1.6)); const sur=(s1+s2)/2;
    raw.push({p,n,o:best,v:bv,c:isFinite(sur)&&isFinite(bv)&&sur>0?Math.max(0,(sur-bv)/sur):0}); }
  // levigatura degli scostamenti per seguire la piega senza saltare
  const os=raw.map((s,i)=>{ let t=0,k=0; for(let j=-3;j<=3;j++){ const q=raw[i+j]; if(q){ t+=q.o; k++; } } return t/k; });
  const pts=raw.map((s,i)=>({x:s.p.x+s.n.x*os[i], y:s.p.y+s.n.y*os[i], c:s.c}));
  const cs=raw.map(s=>s.c), mean=cs.reduce((t,x)=>t+x,0)/cs.length, on=cs.map(x=>x>Math.max(.035,mean*.55));
  let breaks=0, run=0; on.forEach((v,i)=>{ if(!v&&i>4&&i<N-4){ run++; if(run===4) breaks++; } else run=0; });
  const cont=on.filter(Boolean).length/on.length;
  const thirds=[0,1,2].map(k=>on.slice(k*N/3,(k+1)*N/3).filter(Boolean).length/(N/3));
  const chord=V.len(V.sub(pts[N],pts[0]))||1; let dev=0; pts.forEach(p=>{ const d=Math.abs((pts[N].x-pts[0].x)*(pts[0].y-p.y)-(pts[0].x-p.x)*(pts[N].y-pts[0].y))/chord; dev=Math.max(dev,d); });
  return {pts,depth:mean,cont,breaks,thirds,curve:dev/chord}; }

function wristProfile(W,P,L,Wd){ const d=V.nrm(V.sub(P[0],P[9])), n={x:-d.y,y:d.x}; const len=Math.round(L*.42), prof=[]; let out=0;
  for(let t=0;t<len;t++){ const c=V.add(P[0],V.mul(d,L*.04+t)); let s=0,k=0; for(let j=-4;j<=4;j++){ const v=at(W,c.x+n.x*j*Wd*.07,c.y+n.y*j*Wd*.07); if(isFinite(v)){ s+=v; k++; } } if(!k) out++; prof.push(k?s/k:NaN); }
  if(out>len*.3) return null;
  const sm=prof.map((v,i)=>{ let t=0,k=0; for(let j=-2;j<=2;j++){ const q=prof[i+j]; if(isFinite(q)){ t+=q; k++; } } return k?t/k:NaN; });
  const dips=[]; const gap=Math.max(4,L*.035);
  for(let i=3;i<sm.length-3;i++){ const v=sm[i]; if(!isFinite(v)) continue; let isMin=true; for(let j=-3;j<=3;j++) if(sm[i+j]<v) isMin=false; if(!isMin) continue;
    let l=v,r=v; for(let j=1;j<gap*1.5&&i-j>=0;j++) l=Math.max(l,sm[i-j]||v); for(let j=1;j<gap*1.5&&i+j<sm.length;j++) r=Math.max(r,sm[i+j]||v);
    const prom=Math.min(l,r)-v; if(prom>v*.025&&(!dips.length||i-dips[dips.length-1].i>gap)) dips.push({i,prom}); }
  const top=dips.sort((a,b)=>b.prom-a.prom).slice(0,4).sort((a,b)=>a.i-b.i);
  return {n:Math.max(1,Math.min(4,top.length||1)), pts:top.map(x=>({c:V.add(P[0],V.mul(d,L*.04+x.i)),n,half:Wd*.3}))}; }

/* ---------- misura completa della mano ---------- */
function measure(W,lm,label){ const P=lm.map(p=>({x:p.x*W.w,y:p.y*W.h}));
  const d=(i,j)=>V.len(V.sub(P[i],P[j])); const Wd=d(5,17), L=d(0,9), down=V.nrm(V.sub(P[0],P[9]));
  const C={x:(P[0].x+P[5].x+P[9].x+P[13].x+P[17].x)/5, y:(P[0].y+P[5].y+P[9].y+P[13].y+P[17].y)/5};
  const fl=(a,b,c,e)=>d(a,b)+d(b,c)+d(c,e);
  const F={pollice:fl(1,2,3,4)*.8, indice:fl(5,6,7,8), medio:fl(9,10,11,12), anulare:fl(13,14,15,16), mignolo:fl(17,18,19,20)};
  const palm=L/(Wd*1.18), fing=F.medio/L;
  const ang=(a,b,c,e)=>{ const u=V.nrm(V.sub(P[b],P[a])), v=V.nrm(V.sub(P[e],P[c])); return Math.acos(Math.max(-1,Math.min(1,u.x*v.x+u.y*v.y)))*180/Math.PI; };
  const spread=ang(5,8,17,20), thumbOpen=ang(1,4,5,8);
  const band=Math.max(4,Wd*.075);
  const S=V.add(V.lerp(P[5],P[2],.5),V.mul(down,L*.05));
  const lines={
    cuore:traceLine(W,V.add(P[17],V.mul(down,L*.2)),V.add(P[13],V.mul(down,L*.3)),V.add(V.lerp(P[5],P[9],.5),V.mul(down,L*.17)),band),
    testa:traceLine(W,S,V.add(P[9],V.mul(down,L*.45)),V.add(V.lerp(P[17],C,.18),V.mul(down,L*.5)),band),
    vita:traceLine(W,S,V.lerp(V.lerp(P[2],P[0],.45),C,.42),V.lerp(P[0],P[1],.4),band),
    destino:traceLine(W,V.lerp(P[0],C,.18),C,V.add(P[9],V.mul(down,L*.2)),band*.8),
    sole:traceLine(W,V.add(V.lerp(C,P[17],.25),V.mul(down,L*.12)),V.lerp(C,P[13],.55),V.add(P[13],V.mul(down,L*.2)),band*.7)
  };
  const wrist=wristProfile(W,P,L,Wd);
  return {P,L,Wd,C,down,palm,fing,F,spread,thumbOpen,lines,wrist,label,
    idxRing:F.indice/F.anulare, pinky:F.mignolo/F.anulare, thumb:F.pollice/F.indice,
    seed:Math.round(palm*1000+fing*7000+F.indice*3+F.anulare*5+spread*11)}; }

/* ---------- testi ---------- */
const EL={
 Terra:{c:"palmo quadrato e dita corte",t:["La tua è una mano di Terra: concreta, affidabile, con i piedi ben piantati. Nella tradizione è la mano di chi costruisce con pazienza e mantiene la parola.","Mano di Terra: chi la porta ama le cose vere, fatte bene, che durano. Ti fidi più dei fatti che delle promesse e per questo gli altri si fidano di te."],
  a:"In amore cerchi lealtà e gesti quotidiani più delle grandi dichiarazioni.",w:"Nel lavoro rendi al massimo quando puoi toccare con mano i risultati."},
 Aria:{c:"palmo quadrato e dita lunghe",t:["La tua è una mano d'Aria: mente vivace, curiosa, comunicativa. La tradizione la lega a chi ha bisogno di idee, parole e persone nuove per sentirsi vivo.","Mano d'Aria: osservi, colleghi, spieghi. Le dita lunghe su un palmo quadrato raccontano un pensiero logico ma pieno di curiosità."],
  a:"In amore ti conquista chi sa parlarti e sorprenderti con la mente.",w:"Nel lavoro brilli dove servono comunicazione, analisi e idee."},
 Fuoco:{c:"palmo lungo e dita corte",t:["La tua è una mano di Fuoco: energia, istinto, entusiasmo. È la mano di chi parte per primo e trascina gli altri con il proprio slancio.","Mano di Fuoco: decidi in fretta e ti accendi per ciò che ami. La tradizione la associa a coraggio, creatività e bisogno di libertà."],
  a:"In amore sei passione e calore, e hai bisogno di sentirti scelto ogni giorno.",w:"Nel lavoro dai il meglio quando puoi guidare, creare o iniziare qualcosa di nuovo."},
 Acqua:{c:"palmo lungo e dita lunghe",t:["La tua è una mano d'Acqua: sensibile, intuitiva, profonda. È la mano di chi sente le persone prima ancora che parlino.","Mano d'Acqua: immaginazione, empatia e un mondo interiore ricchissimo. La tradizione la lega agli artisti, ai guaritori e ai sognatori."],
  a:"In amore cerchi un legame profondo, quasi telepatico.",w:"Nel lavoro rendi al massimo dove contano sensibilità, cura e creatività."}};
function element(m){ const longP=m.palm>1.08, longF=m.fing>.84; return longP?(longF?"Acqua":"Fuoco"):(longF?"Aria":"Terra"); }

function reading(m,hand){ const r=seedR(m.seed), el=element(m), E=EL[el], Lc=m.lines, out=[];
  const deep=x=>x.depth>.075?"profonda e marcata":x.depth>.045?"ben visibile":"sottile e delicata";
  // cuore
  const cu=Lc.cuore, up=cu.curve>.09, toIdx=cu.thirds[2]>.55;
  out.push(["Linea del cuore",`È ${deep(cu)}${up?" e sale in curva":" e corre quasi dritta"}${toIdx?", arrivando sotto l'indice":", fermandosi tra medio e indice"}. `+
    (up?pick(r,["Una linea del cuore curva racconta chi ama in modo espressivo e caldo: mostri ciò che senti.","La curva verso l'alto è il segno di chi vive i sentimenti apertamente, con gesti e parole."]):pick(r,["Una linea dritta indica chi ama con la testa oltre che con il cuore: riservato all'inizio, profondamente fedele poi.","La linea dritta parla di un amore riflessivo: scegli con calma e poi resti."]))+" "+
    (toIdx?"Arrivare sotto l'indice, il monte di Giove, è letto come un amore idealista: sai cosa vuoi e non ti accontenti.":"Fermarsi verso il medio, il monte di Saturno, indica chi protegge il proprio spazio anche dentro la coppia.")+
    (cu.breaks?` Ci sono ${cu.breaks===1?"una piccola interruzione":cu.breaks+" piccole interruzioni"}: nella tradizione sono svolte emotive che ti hanno cambiato in meglio.`:" La linea è continua: emozioni stabili e un cuore che non si spezza facilmente.")]);
  // testa
  const te=Lc.testa, slope=te.curve>.07, long=te.thirds[2]>.5;
  out.push(["Linea della testa",`È ${deep(te)}, ${long?"lunga fino al lato opposto del palmo":"di lunghezza media"} e ${slope?"scende dolcemente verso il monte della Luna":"procede piuttosto dritta"}. `+
    (slope?"La discesa verso la Luna è il segno classico dell'immaginazione: pensi per immagini, intuizioni, storie.":"Una testa dritta è il segno di un pensiero pratico e ordinato: analizzi e arrivi al punto.")+" "+
    (long?"La lunghezza racconta una mente che approfondisce e non si stanca di capire.":"Una lunghezza media indica chi decide con prontezza, senza perdersi nei dettagli.")]);
  // vita
  const vi=Lc.vita, wide=vi.curve>.12;
  out.push(["Linea della vita",`È ${deep(vi)} e disegna un arco ${wide?"ampio attorno al pollice":"stretto e raccolto"}. `+
    (wide?"Un arco ampio, nella tradizione, è energia, voglia di viaggiare e di vivere tante esperienze.":"Un arco raccolto indica chi ama le proprie radici, la casa e le persone vicine.")+
    (vi.breaks?" Le interruzioni non parlano di durata: segnano cambiamenti di strada, traslochi, nuovi inizi.":" La sua continuità parla di vitalità costante.")+" Nota onesta: la linea della vita non indica quanto vivrai, solo come vivi."]);
  // destino e sole
  const de=Lc.destino, so=Lc.sole;
  out.push(["Linea del destino",de.cont>.55?`È presente e ${deep(de)}: segna chi ha un senso di direzione chiaro, una vocazione che lo guida.`:de.cont>.3?"È leggera e a tratti: chi la porta costruisce la propria strada passo dopo passo, cambiando rotta quando serve.":"È quasi invisibile: secondo i chiromanti è il segno di chi non segue un copione già scritto e inventa il proprio destino."]);
  out.push(["Linea del sole",so.cont>.45?"Si vede verso l'anulare: è la linea del riconoscimento, del talento che gli altri notano.":"È discreta: la soddisfazione per te nasce più dalle cose fatte bene che dagli applausi."]);
  // dita
  const ir=m.idxRing;
  out.push(["Le dita",(ir>1.01?"L'indice è più lungo dell'anulare: nella tradizione è il dito di Giove, guida e ambizione. ":ir<.97?"L'anulare è più lungo dell'indice: il dito di Apollo prevale, creatività e gusto del rischio. ":"Indice e anulare sono quasi uguali: equilibrio tra guida e creatività. ")+
    (m.pinky>.8?"Il mignolo è lungo: il dito di Mercurio parla di grande capacità di comunicare e convincere. ":"Il mignolo è raccolto: parli quando hai qualcosa di vero da dire. ")+
    (m.thumb>.78?"Il pollice è forte: volontà e capacità di portare a termine. ":"Il pollice è armonioso: preferisci la diplomazia alla forza. ")+
    (m.spread>32?"Le dita aperte raccontano una persona aperta, generosa e indipendente.":"Le dita vicine raccontano prudenza e un mondo privato custodito con cura.")]);
  // polso
  const w=m.wrist; const RAS=["Una rascetta netta: la tradizione la lega a salute e serenità di base.","Due rascette: salute e un buon equilibrio tra corpo e mente.","Tre rascette: secondo la tradizione, salute, ricchezza e saggezza nel corso della vita.","Quattro rascette: un segno raro, letto come una vita lunga e piena di esperienze."];
  out.push(["Il polso",w?`Ho contato ${w.n===1?"una rascetta":w.n+" rascette"}, le pieghe del polso. ${RAS[w.n-1]}`:"Il polso non era nella foto: la prossima volta includilo per leggere anche le rascette."]);
  // sintesi
  const traits=[up?"espressiva in amore":"fedele e riflessiva in amore", slope?"immaginativa":"pratica", wide?"avventurosa":"legata alle radici", ir>1.01?"nata per guidare":ir<.97?"creativa":"equilibrata"];
  return {el,E,traits,hand,secs:out,
    sint:`${pick(r,E.t)} ${E.a} ${E.w} In sintesi la tua mano descrive una persona ${traits.slice(0,3).join(", ")} e ${traits[3]}. ${pick(r,["Il consiglio della tua mano: fidati di ciò che senti, poi dagli una forma concreta.","Il consiglio della tua mano: proteggi il tuo talento più evidente, è la tua firma nel mondo.","Il consiglio della tua mano: alterna slancio e ascolto, è lì che dai il meglio."])}`}; }

/* ---------- overlay di scansione animata con i "ragionamenti" ---------- */
function overlay(){ const ov=document.createElement("div"); ov.className="pc-ov";
  ov.innerHTML=`<button class="prat-x pc-x" aria-label="Chiudi">Chiudi</button><div class="pc-stage"><canvas></canvas><div class="pc-beam"></div></div>
   <div class="pc-log"><div class="eyebrow pc-step">Analisi</div><p class="pc-say"></p><div class="pc-bar"><i></i></div><div class="pc-ctl"></div></div>`;
  document.body.appendChild(ov); document.documentElement.classList.add("prat-open"); sfx("open");
  let dead=false; const close=()=>{ if(dead) return; dead=true; ov.remove(); document.documentElement.classList.remove("prat-open"); };
  ov.querySelector(".pc-x").onclick=close; MA.onLeave&&MA.onLeave(close);
  const say=async(step,txt,p)=>{ if(dead) throw 0; ov.querySelector(".pc-step").textContent=step; ov.querySelector(".pc-bar i").style.width=(p*100)+"%"; const el=ov.querySelector(".pc-say"); el.textContent="";
    for(let i=0;i<txt.length;i+=2){ if(dead) throw 0; el.textContent=txt.slice(0,i+2); if(!ov.skip) await sleep(14); } if(!ov.skip) await sleep(650); };
  return {ov,close,say,get dead(){return dead;},cv:ov.querySelector("canvas")}; }

function fitCanvas(cv,W){ const box=cv.parentElement.getBoundingClientRect(); const k=Math.min(box.width/W.w,box.height/W.h); const dpr=Math.min(2,devicePixelRatio||1);
  cv.width=Math.round(W.w*k*dpr); cv.height=Math.round(W.h*k*dpr); cv.style.width=Math.round(W.w*k)+"px"; cv.style.height=Math.round(W.h*k)+"px"; const x=cv.getContext("2d"); x.setTransform(k*dpr,0,0,k*dpr,0,0); return x; }

const COL={cuore:"#ff6b8b",testa:"#7fd3ff",vita:"#7dffb2",destino:"#f5d27a",sole:"#ffb35c"};
function drawBase(x,W,dim){ x.clearRect(0,0,W.w,W.h); x.drawImage(W.c,0,0); if(dim){ x.fillStyle=`rgba(5,4,12,${dim})`; x.fillRect(0,0,W.w,W.h); } }
function strokePath(x,pts,col,frac,wd){ const n=Math.max(2,Math.round(pts.length*frac)); x.save(); x.lineCap="round"; x.lineJoin="round";
  [[wd*4,.18],[wd*2,.35],[wd,1]].forEach(([lw,a])=>{ x.globalAlpha=a; x.strokeStyle=col; x.lineWidth=lw; x.shadowColor=col; x.shadowBlur=lw*2; x.beginPath(); pts.slice(0,n).forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y)); x.stroke(); }); x.restore(); }
async function anim(dur,fn){ const t0=performance.now(); return new Promise(ok=>{ const f=()=>{ const k=Math.min(1,(performance.now()-t0)/dur); fn(k); k<1?requestAnimationFrame(f):ok(); }; f(); }); }

async function scanHand(file,who){ const O=overlay(); let W;
  try{
    const im=await loadImg(file); W=work(im); const x=fitCanvas(O.cv,W); drawBase(x,W,.25); O.ov.classList.add("scan");
    await O.say("Preparo","Carico il riconoscimento della mano sul tuo telefono. La foto resta qui, non viene inviata a nessuno.",.05);
    const hl=await landmarker(); const res=hl.detect(W.c);
    if(!res.landmarks||!res.landmarks.length){ O.ov.classList.remove("scan"); await O.say("Nessuna mano trovata","Non vedo una mano aperta. Fai la foto col palmo verso la fotocamera, dita un po' aperte, buona luce e il polso dentro l'inquadratura.",1);
      O.ov.querySelector(".pc-ctl").innerHTML=`<button class="btn gold">Riprova</button>`; O.ov.querySelector(".pc-ctl .btn").onclick=()=>{ O.close(); pickPhoto(f=>scanHand(f,who)); }; return; }
    // la mano più grande nella foto
    let bi=0, bs=0; res.landmarks.forEach((l,i)=>{ const xs=l.map(p=>p.x), ys=l.map(p=>p.y); const s=(Math.max(...xs)-Math.min(...xs))*(Math.max(...ys)-Math.min(...ys)); if(s>bs){bs=s;bi=i;} });
    const lab=(res.handednesses&&res.handednesses[bi]&&res.handednesses[bi][0]&&res.handednesses[bi][0].categoryName)||"";
    const m=measure(W,res.landmarks[bi],lab==="Left"?"destra":lab==="Right"?"sinistra":"");
    O.ov.classList.remove("scan"); sfx("sparkle");
    const pts=m.P; const skel=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
    const sk=m.Wd*.012+1;
    const base=(dim=.35,skA=.5)=>{ drawBase(x,W,dim); x.save(); x.globalAlpha=skA; x.strokeStyle="rgba(255,240,210,.7)"; x.lineWidth=sk; skel.forEach(([a,b])=>{ x.beginPath(); x.moveTo(pts[a].x,pts[a].y); x.lineTo(pts[b].x,pts[b].y); x.stroke(); });
      x.fillStyle="#fff2cc"; pts.forEach(p=>{ x.beginPath(); x.arc(p.x,p.y,sk*1.6,0,6.283); x.fill(); }); x.restore(); };
    const tSay=O.say("Trovata","Ho trovato la tua mano: 21 punti chiave, dalle punte delle dita al polso.",.12);
    await anim(1400,k=>{ drawBase(x,W,.35*k); x.save(); x.strokeStyle="rgba(255,240,210,.7)"; x.lineWidth=sk; skel.slice(0,Math.ceil(skel.length*k)).forEach(([a,b])=>{ x.beginPath(); x.moveTo(pts[a].x,pts[a].y); x.lineTo(pts[b].x,pts[b].y); x.stroke(); }); x.fillStyle="#fff2cc"; pts.slice(0,Math.ceil(21*k)).forEach(p=>{ x.beginPath(); x.arc(p.x,p.y,sk*1.6,0,6.283); x.fill(); }); x.restore(); });
    await tSay;
    // misure del palmo
    const el=element(m);
    base(); x.save(); x.strokeStyle="#f5d27a"; x.setLineDash([sk*4,sk*3]); x.lineWidth=sk*1.2; x.beginPath(); x.moveTo(pts[5].x,pts[5].y); x.lineTo(pts[17].x,pts[17].y); x.moveTo(pts[0].x,pts[0].y); x.lineTo(pts[9].x,pts[9].y); x.stroke(); x.restore();
    await O.say("Forma del palmo",`Misuro il palmo: è lungo ${n2(m.palm)} volte la sua larghezza, quindi è ${m.palm>1.08?"un palmo lungo":"un palmo quadrato"}. Il dito medio è ${pct(m.fing)} del palmo: dita ${m.fing>.84?"lunghe":"corte"}.`,.22);
    await O.say("Elemento",`${EL[el].c.charAt(0).toUpperCase()+EL[el].c.slice(1)}: nella chiromanzia classica è la mano di ${el}.`,.3); sfx("gong");
    // linee
    const order=[["cuore","Linea del cuore"],["testa","Linea della testa"],["vita","Linea della vita"],["destino","Linea del destino"],["sole","Linea del sole"]]; let p=.32;
    const drawn=[]; const lw=Math.max(1.6,m.Wd*.018);
    for(const [k,nm] of order){ const ln=m.lines[k]; sfx("whoosh");
      const msg=`${nm}: seguo la piega più scura vicino alla sua posizione classica. Contrasto ${pct(ln.depth)}, continuità ${pct(ln.cont)}${ln.breaks?`, ${ln.breaks} interruzion${ln.breaks>1?"i":"e"}`:""}, curvatura ${pct(ln.curve)}.`;
      const s=O.say(nm,msg,p+=.1);
      await anim(1500,kk=>{ base(.45,.25); drawn.forEach(d=>strokePath(x,d.pts,d.col,1,lw*.7)); strokePath(x,ln.pts,COL[k],kk,lw); });
      drawn.push({pts:ln.pts,col:COL[k]}); await s; }
    // polso
    if(m.wrist){ await O.say("Il polso",`Scendo verso il polso e cerco le pieghe orizzontali: ne conto ${m.wrist.n}.`,.88);
      await anim(900,kk=>{ base(.45,.25); drawn.forEach(d=>strokePath(x,d.pts,d.col,1,lw*.7)); x.save(); x.strokeStyle="#d9b8ff"; x.lineWidth=lw; x.shadowColor="#d9b8ff"; x.shadowBlur=10; x.globalAlpha=kk;
        m.wrist.pts.forEach(q=>{ x.beginPath(); x.moveTo(q.c.x-q.n.x*q.half,q.c.y-q.n.y*q.half); x.lineTo(q.c.x+q.n.x*q.half,q.c.y+q.n.y*q.half); x.stroke(); }); x.restore(); }); }
    const R=reading(m,m.label);
    await O.say("Fatto",`Lettura pronta: mano di ${R.el}, ${R.traits.slice(0,2).join(" e ")}.`,1); sfx("gong");
    // immagine finale annotata
    base(.4,.3); drawn.forEach(d=>strokePath(x,d.pts,d.col,1,lw*.8));
    if(m.wrist) m.wrist.pts.forEach(q=>{ x.save(); x.strokeStyle="#d9b8ff"; x.lineWidth=lw*.8; x.beginPath(); x.moveTo(q.c.x-q.n.x*q.half,q.c.y-q.n.y*q.half); x.lineTo(q.c.x+q.n.x*q.half,q.c.y+q.n.y*q.half); x.stroke(); x.restore(); });
    const shot=document.createElement("canvas"); shot.width=W.w; shot.height=W.h; const sx=shot.getContext("2d"); drawBase(sx,W,.4); drawn.forEach(d=>strokePath(sx,d.pts,d.col,1,lw*.8));
    const img=shot.toDataURL("image/jpeg",.82);
    O.ov.querySelector(".pc-ctl").innerHTML=`<button class="btn gold">Leggi tutto</button>`; O.ov.querySelector(".pc-ctl .btn").onclick=()=>{ O.close(); showHand(R,img,m,who); };
  }catch(e){ if(e===0) return; console.warn(e); try{ await O.say("Errore","Non sono riuscito ad analizzare la foto su questo dispositivo. Riprova con una foto più nitida, oppure usa la lettura guidata qui sotto.",1); }catch(x){} } }

function feat(m,R){ return {el:R.el,up:m.lines.cuore.curve>.09,slope:m.lines.testa.curve>.07,wide:m.lines.vita.curve>.12,ir:m.idxRing,t:Date.now()}; }
const PAIR={ "Terra-Terra":"Due mani di Terra: una coppia solida come una casa di pietra. Costruite insieme, giorno dopo giorno, e nulla vi scuote.",
 "Aria-Terra":"Aria e Terra: una porta le idee, l'altra le rende vere. Insieme trasformate i sogni in progetti.",
 "Fuoco-Terra":"Fuoco e Terra: la passione trova un focolare. Uno accende, l'altro custodisce la fiamma perché duri.",
 "Acqua-Terra":"Acqua e Terra: il legame più fertile della tradizione. Sensibilità e stabilità, come un giardino che fiorisce.",
 "Aria-Aria":"Due mani d'Aria: complici di parole, risate e progetti. Non vi annoiate mai.",
 "Aria-Fuoco":"Aria e Fuoco: l'aria alimenta il fuoco. Una coppia brillante, piena di slancio e di avventure.",
 "Acqua-Aria":"Acqua e Aria: la mente incontra l'intuito. Vi capite anche senza dirvi tutto.",
 "Fuoco-Fuoco":"Due mani di Fuoco: passione intensa e coraggio condiviso. Insieme siete inarrestabili.",
 "Acqua-Fuoco":"Fuoco e Acqua: l'incontro che crea vapore, cioè magia. Passione e profondità si cercano e si completano.",
 "Acqua-Acqua":"Due mani d'Acqua: un legame profondo, quasi telepatico. Sentite l'uno le emozioni dell'altra." };
function pairText(a,b){ const k=[a.el,b.el].sort().join("-"); return (PAIR[k]||PAIR[[b.el,a.el].sort().join("-")]||"Due mani che si completano.")+" "+
  (a.up!==b.up?"Uno ama in modo espressivo, l'altro in modo riflessivo: insieme avete l'equilibrio perfetto tra slancio e fedeltà.":"Amate allo stesso modo: vi riconoscete al primo sguardo.")+" "+
  (a.slope!==b.slope?"Una mente pratica e una immaginativa: sognate in grande e sapete anche come arrivarci.":"Pensate nello stesso modo, e questo rende facili le scelte insieme.")+" Il consiglio delle vostre mani: tenetevi stretti, siete più forti insieme che da soli."; }

function showHand(R,img,m,who){ const box=$("#pc-res"); if(!box) return; const f=feat(m,R); let st={}; try{ st=JSON.parse(localStorage.getItem(LS)||"{}"); }catch(e){}
  let pair=""; if(who==="p2"&&st.me){ st.p2=f; pair=`<div class="pc-sec pc-pair"><h3>Le vostre mani insieme</h3><p>${esc(pairText(st.me,f))}</p></div>`; } else st.me=f;
  try{ localStorage.setItem(LS,JSON.stringify(st)); }catch(e){}
  const p=U.S().partner;
  box.innerHTML=`<div class="result panel pc-result"><div class="pc-img"><img src="${img}" alt="La tua mano con le linee evidenziate"></div>
   <div class="pc-legend">${Object.entries({cuore:"Cuore",testa:"Testa",vita:"Vita",destino:"Destino",sole:"Sole"}).map(([k,n])=>`<span><i style="background:${COL[k]}"></i>${n}</span>`).join("")}<span><i style="background:#d9b8ff"></i>Polso</span></div>
   <div class="eyebrow">${who==="p2"?"Seconda mano":"La tua mano"}${R.hand?` · sembra la mano ${R.hand}`:""}</div><h2>Mano di ${R.el}</h2><p class="pc-lead">${esc(R.sint)}</p>
   ${pair}${R.secs.map(([h,t])=>`<div class="pc-sec"><h3>${h}</h3><p>${esc(t)}</p></div>`).join("")}
   <p class="note">La chiromanzia è una tradizione simbolica, non una scienza: non predice il futuro né la salute. Le linee sono rilevate dalla foto sul tuo telefono e possono non essere perfette con poca luce. La foto non viene salvata né inviata.</p>
   <div class="form-row"><button class="btn" id="pc-again">Nuova foto</button>${who!=="p2"?`<button class="btn gold" id="pc-p2">Confronta con la mano ${p&&p.name?"di "+esc(p.name):"del partner"}</button>`:""}</div></div>`;
  box.scrollIntoView({behavior:"smooth",block:"start"}); MA.sfxSetup&&setTimeout(()=>{},0);
  $("#pc-again").onclick=()=>pickPhoto(f=>scanHand(f,"me")); const b2=$("#pc-p2"); if(b2) b2.onclick=()=>pickPhoto(f=>scanHand(f,"p2")); try{ U.badge&&U.badge("mano"); }catch(e){} }

/* ---------- scelta foto: fotocamera o galleria ---------- */
function pickPhoto(cb,cam=true){ const i=document.createElement("input"); i.type="file"; i.accept="image/*"; if(cam) i.setAttribute("capture","environment"); i.style.display="none";
  i.onchange=()=>{ const f=i.files&&i.files[0]; i.remove(); if(f) cb(f); }; document.body.appendChild(i); i.click(); }

function camPanel(id,title,txt,tips){ return `<div class="panel pc-panel" id="${id}"><div class="pc-glow"></div><div class="eyebrow">Novità · funziona offline</div><h2>${title}</h2><p>${txt}</p>
  <ul class="pc-tips">${tips.map(t=>`<li>${t}</li>`).join("")}</ul><div class="form-row"><button class="btn gold" data-cam="1">Scatta una foto</button><button class="btn" data-cam="0">Scegli dalla galleria</button></div><div id="pc-res"></div></div>`; }

/* ---------- solo il polso: le rascette dalla foto, senza bisogno della mano intera ---------- */
const RASM=[["La prima rascetta","la più vicina al palmo","Nella tradizione è la linea della salute: quando è netta e continua indica una costituzione solida e una buona energia vitale."],
 ["La seconda rascetta","al centro","È la linea della prosperità: netta, parla di risorse che arrivano con costanza; a catena, di benessere costruito con impegno."],
 ["La terza rascetta","verso l'avambraccio","È la linea della saggezza: secondo la tradizione cresce con l'esperienza e indica chi impara dalla vita."],
 ["La quarta rascetta","la più bassa","È rara: i chiromanti la leggono come segno di una vita lunga, piena e ricca di incontri."]];
function skinBox(W,d){ const {w,h}=W; let mnx=w,mny=h,mxx=0,mxy=0,n=0,sx=0,sy=0,sxx=0,syy=0,sxy=0;
  for(let y=0;y<h;y+=2) for(let x=0;x<w;x+=2){ const i=(y*w+x)*4, r=d[i],g=d[i+1],b=d[i+2]; if(r>90&&g>40&&b>20&&r>g&&r>b&&r-Math.min(g,b)>15&&Math.abs(r-g)>12){ n++; sx+=x; sy+=y; sxx+=x*x; syy+=y*y; sxy+=x*y; mnx=Math.min(mnx,x); mny=Math.min(mny,y); mxx=Math.max(mxx,x); mxy=Math.max(mxy,y); } }
  if(n<200) return null; const cx=sx/n, cy=sy/n, vx=sxx/n-cx*cx, vy=syy/n-cy*cy, cv=sxy/n-cx*cy; const ang=.5*Math.atan2(2*cv,vx-vy);
  return {cx,cy,ang,n,box:[mnx,mny,mxx,mxy]}; }
async function scanWrist(file){ const O=overlay(); try{
  const im=await loadImg(file); const W=work(im,640); const x=fitCanvas(O.cv,W); drawBase(x,W,.2); O.ov.classList.add("scan");
  await O.say("Preparo","Cerco il polso nella foto. Tutto avviene sul telefono, la foto non viene inviata.",.08);
  const d=W.c.getContext("2d").getImageData(0,0,W.w,W.h).data; const sk=skinBox(W,d);
  // direzione delle pieghe dal tensore dei gradienti al centro della foto; l'asse del braccio è perpendicolare
  const {w:WW,h:HH,B:BB}=W; let gxx=0,gyy=0,gxy=0; const x0=Math.round(WW*.3),x1=Math.round(WW*.7),y0=Math.round(HH*.3),y1=Math.round(HH*.7);
  for(let y=y0;y<y1;y++) for(let xx=x0;xx<x1;xx++){ const i=y*WW+xx, gx=BB[i+1]-BB[i-1], gy=BB[i+WW]-BB[i-WW]; gxx+=gx*gx; gyy+=gy*gy; gxy+=gx*gy; }
  const ga=.5*Math.atan2(2*gxy,gxx-gyy); let ax={x:Math.cos(ga),y:Math.sin(ga)}; if(Math.abs(ax.y)>Math.abs(ax.x)?ax.y<0:ax.x<0) ax={x:-ax.x,y:-ax.y};
  const pr={x:-ax.y,y:ax.x}; const C={x:sk?(sk.cx*.4+WW*.3):WW/2,y:sk?(sk.cy*.4+HH*.3):HH/2};
  const mn=Math.min(WW,HH); let span=mn*.3; if(sk){ let l=0,r=0; const inSkin=(px,py)=>{ px=Math.round(px); py=Math.round(py); if(px<0||py<0||px>=WW||py>=HH) return false; const i=(py*WW+px)*4, R=d[i],G=d[i+1],Bv=d[i+2]; return R>90&&G>40&&Bv>20&&R>G&&R>Bv&&R-Math.min(G,Bv)>15; };
    while(l<mn*.5&&inSkin(C.x-pr.x*l,C.y-pr.y*l)) l+=2; while(r<mn*.5&&inSkin(C.x+pr.x*r,C.y+pr.y*r)) r+=2; if(l+r>mn*.15){ span=(l+r)/2*.82; C.x+=pr.x*(r-l)/2; C.y+=pr.y*(r-l)/2; } }
  const len=mn*.75;
  const prof=[]; for(let t=-len/2;t<len/2;t+=1){ const c=V.add(C,V.mul(ax,t)); let s=0,k=0; for(let j=-6;j<=6;j++){ const v=at(W,c.x+pr.x*j*span/6,c.y+pr.y*j*span/6); if(isFinite(v)){ s+=v; k++; } } prof.push(k>8?s/k:NaN); }
  const sm=prof.map((v,i)=>{ let t=0,k=0; for(let j=-3;j<=3;j++){ const q=prof[i+j]; if(isFinite(q)){ t+=q; k++; } } return k?t/k:NaN; });
  const dips=[]; const gap=Math.max(8,len*.035);
  for(let i=6;i<sm.length-6;i++){ const v=sm[i]; if(!isFinite(v)) continue; let ok=true; for(let j=-5;j<=5;j++) if(sm[i+j]<v) ok=false; if(!ok) continue;
    let l=v,r=v; for(let j=1;j<gap*1.6&&i-j>=0;j++) l=Math.max(l,sm[i-j]||v); for(let j=1;j<gap*1.6&&i+j<sm.length;j++) r=Math.max(r,sm[i+j]||v);
    const prom=Math.min(l,r)-v; if(prom>v*.02) dips.push({i,prom}); }
  const top=dips.sort((a,b)=>b.prom-a.prom).filter((d2,ix,arr)=>arr.slice(0,ix).every(o=>Math.abs(o.i-d2.i)>gap)).slice(0,4).sort((a,b)=>a.i-b.i);
  O.ov.classList.remove("scan");
  if(!top.length){ await O.say("Non vedo le pieghe","Fotografa l'interno del polso da vicino, con il polso leggermente piegato verso il palmo e una luce laterale: le rascette diventano più evidenti.",1);
    O.ov.querySelector(".pc-ctl").innerHTML=`<button class="btn gold">Riprova</button>`; O.ov.querySelector(".pc-ctl .btn").onclick=()=>{ O.close(); pickPhoto(scanWrist); }; return; }
  sfx("sparkle"); const p0=V.add(C,V.mul(ax,-len/2)), p1=V.add(C,V.mul(ax,len/2));
  await anim(1100,k=>{ drawBase(x,W,.4); x.save(); x.strokeStyle="rgba(245,210,122,.8)"; x.setLineDash([6,6]); x.lineWidth=1.5; x.beginPath(); x.moveTo(p0.x,p0.y); const e=V.lerp(p0,p1,k); x.lineTo(e.x,e.y); x.stroke(); x.restore(); });
  await O.say("L'asse del braccio",`Trovo la direzione del braccio e scorro lungo il polso misurando la luminosità: ogni piega è un avvallamento scuro. Ne trovo ${top.length}.`,.3);
  // la palma è dal lato più largo della pelle: ordino dalla più vicina al palmo
  const palmSide=sk&&((sk.box[1]+sk.box[3])/2<C.y)?-1:1; const lines=top.map(t=>{ const c=V.add(C,V.mul(ax,t.i-len/2)); const a=V.add(c,V.mul(pr,-span)), b=V.add(c,V.mul(pr,span)); const tl=traceLine(W,a,V.lerp(a,b,.5),b,Math.max(3,len*.018),40); return {t,tl,pos:t.i}; });
  lines.sort((a,b)=>palmSide<0?a.pos-b.pos:b.pos-a.pos);
  const lw=Math.max(2,span*.03), drawn=[], RES=[];
  for(const [n,L] of lines.entries()){ sfx("whoosh"); const q=L.tl, chain=q.breaks>0||q.cont<.6, arc=q.curve>.06;
    const desc=`${q.depth>.06?"netta e profonda":q.depth>.035?"visibile":"sottile"}${chain?", a catena":", continua"}${arc?", leggermente arcuata":""}`;
    RES.push({n,desc,chain,arc,depth:q.depth});
    const s=O.say(RASM[n][0],`${RASM[n][0]}, ${RASM[n][1]}: contrasto ${pct(q.depth)}, continuità ${pct(q.cont)}. La leggo ${desc}.`,.35+.5*(n+1)/lines.length);
    await anim(1300,k=>{ drawBase(x,W,.45); drawn.forEach(pp=>strokePath(x,pp,"#d9b8ff",1,lw*.7)); strokePath(x,q.pts,"#d9b8ff",k,lw); }); drawn.push(q.pts); await s; }
  sfx("gong"); await O.say("Fatto",`${lines.length===1?"Una rascetta":lines.length+" rascette"}: lettura pronta.`,1);
  const shot=O.cv.toDataURL("image/jpeg",.82);
  const n=lines.length, intro=["Una sola rascetta netta: una base solida e serena, la tradizione la lega a una buona salute.","Due rascette: equilibrio tra corpo e mente, salute e risorse che si sostengono a vicenda.","Tre rascette: il segno classico di salute, prosperità e saggezza nel corso della vita.","Quattro rascette: un segno raro, letto come vita lunga, piena di esperienze e incontri."][n-1];
  O.ov.querySelector(".pc-ctl").innerHTML=`<button class="btn gold">Leggi tutto</button>`;
  O.ov.querySelector(".pc-ctl .btn").onclick=()=>{ O.close(); const box=$("#pc-res"); if(!box) return;
    box.innerHTML=`<div class="result panel pc-result"><div class="pc-img"><img src="${shot}" alt="Il tuo polso con le rascette evidenziate"></div><div class="eyebrow">Il tuo polso</div><h2>${n===1?"Una rascetta":n+" rascette"}</h2><p class="pc-lead">${esc(intro)}</p>
     ${RES.map(r=>`<div class="pc-sec"><h3 style="color:#d9b8ff">${RASM[r.n][0]} · ${esc(r.desc)}</h3><p>${esc(RASM[r.n][2])}${r.chain?" Una linea a catena racconta un cammino fatto di tappe: ciò che ottieni lo costruisci passo dopo passo.":""}${r.arc&&r.n===0?" La prima rascetta arcuata verso il palmo era osservata con attenzione già dai chiromanti greci: oggi la leggiamo come invito a prendersi cura di sé.":""}</p></div>`).join("")}
     <div class="pc-sec"><h3>Da dove viene</h3><p>Le rascette, chiamate anche braccialetti o linee del polso, sono studiate dalla chiromanzia indiana (Samudrika Shastra) e da quella europea rinascimentale. La tradizione attribuiva a ciascuna circa 25-30 anni di vita; oggi sappiamo che sono pieghe di flessione della pelle, e le leggiamo come simboli, non come previsioni.</p></div>
     <p class="note">Le pieghe sono trovate dal telefono analizzando la foto; con poca luce o polso disteso possono sfuggire. La foto non viene salvata né inviata.</p>
     <div class="form-row"><button class="btn gold" id="wr-again">Nuova foto del polso</button></div></div>`;
    box.scrollIntoView({behavior:"smooth",block:"start"}); $("#wr-again").onclick=()=>pickPhoto(scanWrist); };
 }catch(e){ if(e===0) return; console.warn(e); try{ await O.say("Errore","Non sono riuscito ad analizzare la foto. Riprova più da vicino, con buona luce.",1); }catch(x){} } }
/* ---------- pagina Mano: pannello in cima ---------- */
const ar=MA.afterRoute; MA.afterRoute=(page,arg)=>{ ar&&ar(page,arg); if(page!=="mano") return; const h=document.querySelector("#view .hero"); if(!h||$("#pc-hand")) return;
  h.insertAdjacentHTML("afterend",camPanel("pc-hand","Leggi la mano dalla foto","Fotografa il palmo: il telefono trova la mano, misura palmo e dita, segue le tue linee e conta le pieghe del polso. Vedi le linee accendersi una a una con il ragionamento in tempo reale.",["Palmo verso la fotocamera, dita leggermente aperte","Luce buona, meglio laterale, così le linee si vedono","Includi anche il polso per leggere le rascette","Usa la mano dominante per il presente, l'altra per il potenziale"]));
  document.querySelectorAll("#pc-hand [data-cam]").forEach(b=>b.onclick=()=>pickPhoto(f=>scanHand(f,"me"),b.dataset.cam==="1"));
  const fr=document.querySelector("#pc-hand .form-row"); if(fr){ fr.insertAdjacentHTML("afterend",`<div class="pc-wr"><div><b>Solo il polso?</b><small>Fotografa l'interno del polso, leggermente piegato: leggo le rascette una per una.</small></div><button class="btn" id="pc-wrist">Foto del polso</button></div>`); $("#pc-wrist").onclick=()=>pickPhoto(scanWrist); } };

/* ================= FONDI DI CAFFÈ / TÈ ================= */
const SYM={
 lungo:[["La strada","Un viaggio o un cammino nuovo si apre davanti a te."],["Il serpente","Saggezza e trasformazione: qualcosa di vecchio lascia spazio al nuovo."],["Il fiume","Le emozioni scorrono: lascia andare ciò che non controlli."],["La freccia","Una notizia arriva veloce, nella direzione che indica."]],
 tondo:[["L'anello","Un legame, una promessa, un'unione."],["Il sole","Gioia, successo e calore in arrivo."],["La luna","Intuizione e sogni: ascolta ciò che senti di notte."],["La moneta","Un piccolo guadagno o una buona occasione."]],
 grande:[["La montagna","Un obiettivo importante: impegnativo, ma raggiungibile."],["La nuvola","Un dubbio passeggero: presto il cielo si apre."],["L'albero","Crescita, famiglia e radici solide."],["La casa","Sicurezza, un nido, un nuovo spazio tutto tuo."]],
 piccolo:[["I semi","Piccoli inizi che diventeranno grandi."],["Le stelle","Desideri che si avverano poco alla volta."],["I punti","Denaro e piccole fortune sparse sul cammino."]],
 ramo:[["Il ramo","Nuove amicizie e connessioni inattese."],["L'uccello","Notizie leggere e felici, forse da lontano."],["Il cuore","Un sentimento che sboccia o si rafforza."]] };
function mask(b){ if(b.m) return b.m; const [a1,b1,a2,b2]=b.bb, cw=a2-a1+1, ch=b2-b1+1, c=document.createElement("canvas"); c.width=cw; c.height=ch; const cx2=c.getContext("2d"), id=cx2.createImageData(cw,ch);
  b.px.forEach(j=>{ const X=j%b.w-a1, Y=((j/b.w)|0)-b1, o=(Y*cw+X)*4; id.data[o]=255; id.data[o+1]=196; id.data[o+2]=110; id.data[o+3]=255; }); cx2.putImageData(id,0,0); return b.m=c; }
async function scanCup(file){ const O=overlay(); try{
  const im=await loadImg(file); const W=work(im,520); const x=fitCanvas(O.cv,W); drawBase(x,W,.2); O.ov.classList.add("scan");
  await O.say("Preparo","Analizzo la tazza sul tuo telefono: cerco il bordo, poi le macchie scure dei fondi.",.08);
  // 1) il bordo della tazza: cerco il cerchio con il contorno più netto (trasformata circolare semplificata)
  const {w,h,B}=W; const G=new Float32Array(w*h); for(let y=1;y<h-1;y++) for(let x2=1;x2<w-1;x2++){ const i=y*w+x2; G[i]=Math.abs(B[i+1]-B[i-1])+Math.abs(B[i+w]-B[i-w]); }
  const gs=[]; for(let i=0;i<G.length;i+=7) gs.push(G[i]); gs.sort((a,b)=>a-b); const GT=Math.max(8,gs[Math.floor(gs.length*.85)]);
  const mn=Math.min(w,h); let cx=w/2, cy=h/2, R=mn*.4, bestS=-1; const NA=72, ca=[],sa=[]; for(let k=0;k<NA;k++){ ca.push(Math.cos(k/NA*6.283)); sa.push(Math.sin(k/NA*6.283)); }
  const score=(X,Y,r)=>{ let s2=0,k2=0; for(let k=0;k<NA;k++){ const px=Math.round(X+ca[k]*r), py=Math.round(Y+sa[k]*r); if(px<1||py<1||px>=w-1||py>=h-1) continue; let gm=0; for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) gm=Math.max(gm,G[(py+dy)*w+px+dx]); s2+=gm>GT?1:0; k2++; } return k2>NA*.7?(s2/NA)*(.75+.5*r/mn):0; };
  for(let Y=h*.25;Y<=h*.75;Y+=8) for(let X=w*.25;X<=w*.75;X+=8) for(let r=mn*.18;r<mn*.52;r+=5){ const sc=score(X,Y,r); if(sc>bestS){ bestS=sc; cx=X; cy=Y; R=r; } }
  for(let Y=cy-8;Y<=cy+8;Y+=2) for(let X=cx-8;X<=cx+8;X+=2) for(let r=R-6;r<=R+6;r+=1.5){ const sc=score(X,Y,r); if(sc>bestS){ bestS=sc; cx=X; cy=Y; R=r; } }
  O.ov.classList.remove("scan"); sfx("sparkle");
  await anim(900,k=>{ drawBase(x,W,.35); x.save(); x.strokeStyle="#f5d27a"; x.lineWidth=2; x.shadowColor="#f5d27a"; x.shadowBlur=12; x.beginPath(); x.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+6.283*k); x.stroke(); x.restore(); });
  await O.say("La tazza","Ho trovato il bordo. Il cerchio vicino al bordo parla del presente, il fondo del futuro più lontano.",.25);
  // 2) soglia adattiva (Otsu) dentro la tazza
  const hist=new Array(256).fill(0); let tot=0; for(let y=0;y<h;y++) for(let x2=0;x2<w;x2++){ if(Math.hypot(x2-cx,y-cy)<R*.9){ hist[Math.min(255,B[y*w+x2]|0)]++; tot++; } }
  let sum=0; hist.forEach((c,i)=>sum+=c*i); let sB=0,wB=0,th=80,best=0; for(let i=0;i<256;i++){ wB+=hist[i]; if(!wB) continue; const wF=tot-wB; if(!wF) break; sB+=i*hist[i]; const mB=sB/wB, mF=(sum-sB)/wF, bt=wB*wF*(mB-mF)*(mB-mF); if(bt>best){ best=bt; th=i; } }
  const inside=[]; for(let y=0;y<h;y+=3) for(let x2=0;x2<w;x2+=3) if(Math.hypot(x2-cx,y-cy)<R*.85) inside.push(B[y*w+x2]); inside.sort((a,b)=>a-b); const med=inside[Math.floor(inside.length*.6)]||200;
  th=Math.min(th,med*.55,140);
  const lab=new Int32Array(w*h).fill(-1), blobs=[];
  for(let y=0;y<h;y++) for(let x2=0;x2<w;x2++){ const i=y*w+x2; if(lab[i]!==-1) continue; if(!(B[i]<th&&Math.hypot(x2-cx,y-cy)<R*.9)){ lab[i]=-2; continue; }
    const id=blobs.length, st=[i]; lab[i]=id; let a=0,mx1=0,my1=0,xx=0,yy=0,xy=0,minx=w,maxx=0,miny=h,maxy=0; const px=[];
    while(st.length){ const j=st.pop(), jx=j%w, jy=(j/w)|0; a++; mx1+=jx; my1+=jy; xx+=jx*jx; yy+=jy*jy; xy+=jx*jy; px.push(j); minx=Math.min(minx,jx); maxx=Math.max(maxx,jx); miny=Math.min(miny,jy); maxy=Math.max(maxy,jy);
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{ const nx=jx+dx, ny=jy+dy; if(nx<0||ny<0||nx>=w||ny>=h) return; const q=ny*w+nx; if(lab[q]!==-1) return; if(B[q]<th&&Math.hypot(nx-cx,ny-cy)<R*.9){ lab[q]=id; st.push(q); } else lab[q]=-2; }); }
    const ex=mx1/a, ey=my1/a, vx=xx/a-ex*ex, vy=yy/a-ey*ey, cv2=xy/a-ex*ey, tr=vx+vy, de=Math.sqrt(Math.max(0,tr*tr/4-(vx*vy-cv2*cv2)));
    const elong=Math.sqrt((tr/2+de)/Math.max(.01,tr/2-de)), fill=a/((maxx-minx+1)*(maxy-miny+1));
    blobs.push({a,x:ex,y:ey,elong,fill,px,w,bb:[minx,miny,maxx,maxy]}); }
  const area=Math.PI*R*R; const big=blobs.filter(b=>b.a>area*.004).sort((a,b)=>b.a-a.a).slice(0,6); const dots=blobs.filter(b=>b.a>area*.0003&&b.a<=area*.004).length;
  if(!big.length){ await O.say("Tazza quasi pulita","Vedo pochissimi fondi. Nella tradizione una tazza pulita è un buon segno: niente ostacoli all'orizzonte. Per una lettura completa lascia un dito di caffè, gira la tazza tre volte e capovolgila sul piattino.",1);
    O.ov.querySelector(".pc-ctl").innerHTML=`<button class="btn gold">Chiudi</button>`; O.ov.querySelector(".pc-ctl .btn").onclick=O.close; return; }
  const r=seedR(Math.round(cx*7+cy*13+big.length*101+dots));
  const used=new Set(); const found=[];
  big.forEach(b=>{ const dist=Math.hypot(b.x-cx,b.y-cy)/R; const ang=Math.atan2(b.y-cy,b.x-cx); const kind=b.elong>2.6?"lungo":b.fill<.38?"ramo":b.a>area*.03?"grande":b.elong<1.5&&b.fill>.55?"tondo":"grande";
    let s=SYM[kind].filter(z=>!used.has(z[0])); if(!s.length) s=SYM[kind]; const sy2=pick(r,s); used.add(sy2[0]);
    const when=dist>.66?"vicino al bordo: riguarda i prossimi giorni":dist>.33?"a metà tazza: riguarda le prossime settimane":"sul fondo: riguarda un futuro più lontano";
    const side=Math.sin(ang)<-.3?"in alto, dal tuo lato: parla di te":Math.sin(ang)>.3?"in basso, dal lato opposto: parla delle persone intorno a te":Math.cos(ang)>0?"a destra: qualcosa che arriva":"a sinistra: qualcosa che se ne va";
    found.push({b,kind,sym:sy2,when,side,dist}); });
  let p=.3;
  for(const f of found){ sfx("drop");
    const s=O.say(f.sym[0],`Macchia ${f.kind==="lungo"?"allungata":f.kind==="tondo"?"rotonda":f.kind==="ramo"?"ramificata":"ampia"} (${pct(f.b.a/area)} della tazza), ${f.when}. Somiglia a: ${f.sym[0].toLowerCase()}.`,p+=.6/found.length);
    await anim(900,k=>{ drawBase(x,W,.45); x.save(); x.strokeStyle="rgba(245,210,122,.5)"; x.lineWidth=1.5; x.beginPath(); x.arc(cx,cy,R,0,6.283); x.stroke();
      found.slice(0,found.indexOf(f)+1).forEach((g,gi)=>{ const cur=g===f; x.fillStyle=cur?`rgba(255,190,90,${.55*k})`:"rgba(255,190,90,.35)"; x.globalAlpha=cur?.35+.5*k:.45; x.drawImage(mask(g.b),g.b.bb[0],g.b.bb[1]); x.globalAlpha=1;
        const [a1,b1,a2,b2]=g.b.bb; x.strokeStyle=cur?`rgba(255,235,190,${k})`:"rgba(255,235,190,.6)"; x.lineWidth=1.4; x.shadowColor="#ffd28a"; x.shadowBlur=cur?14:4; x.beginPath(); x.ellipse((a1+a2)/2,(b1+b2)/2,(a2-a1)/2+6,(b2-b1)/2+6,0,0,6.283); x.stroke();
        x.shadowBlur=0; x.fillStyle="#fff"; x.font=`600 ${Math.max(11,w*.028)}px Inter,sans-serif`; x.textAlign="center"; x.fillText(g.sym[0],(a1+a2)/2,b1-10); }); x.restore(); });
    await s; }
  if(dots>8) await O.say("Puntini",`Ci sono ${dots} piccoli puntini sparsi: nella tradizione turca e greca sono denaro e piccole fortune.`,.95);
  sfx("gong"); await O.say("Fatto","Lettura pronta.",1);
  const shot=O.cv.toDataURL("image/jpeg",.82);
  const near=found.filter(f=>f.dist>.66).length, far=found.filter(f=>f.dist<=.33).length;
  const sint=`La tua tazza mostra ${found.length} ${found.length===1?"figura principale":"figure principali"}${dots>8?" e molti piccoli segni di fortuna":""}. `+(near>far?"La maggior parte è vicino al bordo: le novità sono imminenti, questione di giorni.":far>near?"Le figure si raccolgono sul fondo: ciò che si prepara ha bisogno di tempo, ma ha radici solide.":"Le figure sono distribuite in tutta la tazza: un periodo in movimento, passo dopo passo.")+" "+
    pick(r,["Il consiglio della tazza: accogli ciò che arriva senza fretta.","Il consiglio della tazza: segui il segno più grande, è il tema del tuo periodo.","Il consiglio della tazza: ciò che vedi è un invito, non una sentenza."]);
  O.ov.querySelector(".pc-ctl").innerHTML=`<button class="btn gold">Leggi tutto</button>`;
  O.ov.querySelector(".pc-ctl .btn").onclick=()=>{ O.close(); const box=$("#pc-res"); if(!box) return;
    box.innerHTML=`<div class="result panel pc-result"><div class="pc-img"><img src="${shot}" alt="La tua tazza con le figure evidenziate"></div><div class="eyebrow">La tua tazza</div><h2>Ciò che dicono i fondi</h2><p class="pc-lead">${esc(sint)}</p>
     ${found.map(f=>`<div class="pc-sec"><h3>${f.sym[0]}</h3><p>${esc(f.sym[1])} Si trova ${esc(f.when)}, ${esc(f.side)}.</p></div>`).join("")}
     <p class="note">La lettura dei fondi (tasseografia) è una tradizione popolare turca, greca, araba e dell'Europa dell'Est, a scopo di gioco e riflessione. Le figure sono trovate dal telefono analizzando le macchie scure; la foto non viene salvata né inviata.</p>
     <div class="form-row"><button class="btn gold" id="cu-again">Nuova tazza</button></div></div>`;
    box.scrollIntoView({behavior:"smooth",block:"start"}); $("#cu-again").onclick=()=>pickPhoto(scanCup); };
 }catch(e){ if(e===0) return; console.warn(e); try{ await O.say("Errore","Non sono riuscito ad analizzare la foto. Riprova dall'alto, con la tazza al centro e buona luce.",1); }catch(x){} } }

P.fondi=()=>`${U.hero("Tasseografia","Fondi di caffè e tè","Un'arte popolare nata nel mondo ottomano e diffusa in Grecia, nel mondo arabo e in Europa: si beve il caffè alla turca o il tè sfuso, si gira la tazza e si leggono le figure lasciate dai fondi.")}
 ${camPanel("pc-cup","Leggi la tua tazza dalla foto","Fotografa la tazza dall'alto: il telefono trova il bordo, individua le macchie dei fondi, ne riconosce la forma e la posizione, e te le mostra una a una con il loro significato.",["Bevi lasciando un dito di caffè o tè","Fai girare la tazza tre volte, poi capovolgila sul piattino","Fotografa dall'alto, tazza al centro, buona luce","Funziona meglio con tazze chiare"])}
 <div class="two"><div class="panel"><h2>Come si legge</h2><p>Il bordo è il presente e i prossimi giorni, il centro le prossime settimane, il fondo il futuro più lontano. Il lato del manico rappresenta chi beve; il lato opposto gli altri.</p></div>
 <div class="panel"><h2>Da dove viene</h2><p>La lettura del caffè (in turco <i>kahve falı</i>) è legata al caffè alla turca, patrimonio immateriale UNESCO dal 2013. Nel Regno Unito si diffuse la lettura delle foglie di tè dal XVIII secolo.</p></div></div>`;
A.fondi=()=>{ document.querySelectorAll("#pc-cup [data-cam]").forEach(b=>b.onclick=()=>pickPhoto(scanCup,b.dataset.cam==="1")); };

/* menu, immagine, musica */
try{ const g=U.NAV.find(g=>g[1].some(x=>x[0]==="mano")); if(g&&!g[1].some(x=>x[0]==="fondi")) g[1].splice(g[1].findIndex(x=>x[0]==="mano")+1,0,["fondi","☕","Fondi di caffè"]); }catch(e){}
if(MA.IMG){ MA.IMG.fondi=abs("img/w/fondi.jpg"); }
const mf=MA.audio.moodFor; MA.audio.moodFor=p=>p==="fondi"?"oriente":mf(p);
MA.palmScan=scanHand; MA.wristScan=scanWrist; MA.cupScan=scanCup;
})();
