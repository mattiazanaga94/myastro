/* ===== MyAstro – Visione: ciò che il telefono vede davvero in una foto =====
   Tutto avviene sul dispositivo. Regola di questo file: se una cosa non si vede, la funzione lo dice; non la inventa mai.
   - mano: 21 punti (MediaPipe), destra o sinistra, palmo o dorso, qualità della foto
   - linee cuore, testa, vita: rete neurale (Palm Line Reader di Sam Barber, licenza MIT) eseguita con ONNX Runtime Web
   - linee del destino e del sole, pieghe del polso: ricerca del percorso scuro più netto, accettato solo se batte
     nettamente il caso (lo stesso percorso cercato sulle creste chiare, che in natura non sono pieghe) */
(function(){
const abs=p=>new URL(p,document.baseURI).href;
const pausa=()=>new Promise(r=>setTimeout(r,0));
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const media=a=>a.length?a.reduce((t,v)=>t+v,0)/a.length:0;
const mediana=a=>{ if(!a.length) return 0; const b=[...a].sort((x,y)=>x-y); return b[b.length>>1]; };
const tela=(w,h)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; return c; };

/* ---------- modelli, caricati solo quando servono ---------- */
let HL=null, SES=null, ORT=null;
async function puntiMano(){ if(HL) return HL;
  const mp=await import(abs("js/vendor/mp/vision_bundle.mjs")), fs=await mp.FilesetResolver.forVisionTasks(abs("js/vendor/mp"));
  return HL=await mp.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:abs("js/vendor/mp/hand.task"),delegate:"CPU"},runningMode:"IMAGE",numHands:2,minHandDetectionConfidence:.4}); }
async function reteLinee(){ if(SES) return SES;
  ORT=await import(abs("js/vendor/ort/ort.wasm.min.mjs")); ORT.env.wasm.numThreads=1; ORT.env.wasm.wasmPaths=abs("js/vendor/ort/");
  return SES=await ORT.InferenceSession.create(abs("js/vendor/ort/linee.onnx"),{executionProviders:["wasm"],graphOptimizationLevel:"all"}); }

/* ---------- foto ---------- */
function foto(im,max=1800){ const W=im.naturalWidth||im.width, H=im.naturalHeight||im.height, k=Math.min(1,max/Math.max(W,H)), c=tela(Math.round(W*k),Math.round(H*k));
  const x=c.getContext("2d",{willReadFrequently:true}); x.imageSmoothingQuality="high"; x.drawImage(im,0,0,c.width,c.height); return c; }
function gauss(L,w,h,s){ const r=Math.ceil(s*2.6), k=[]; let t=0; for(let i=-r;i<=r;i++){ const v=Math.exp(-i*i/(2*s*s)); k.push(v); t+=v; } for(let i=0;i<k.length;i++) k[i]/=t;
  const a=new Float32Array(w*h), o=new Float32Array(w*h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let v=0; for(let i=-r;i<=r;i++){ const q=x+i<0?0:x+i>=w?w-1:x+i; v+=L[y*w+q]*k[i+r]; } a[y*w+x]=v; }
  for(let y=0;y<h;y++) for(let i=-r;i<=r;i++){ const q=(y+i<0?0:y+i>=h?h-1:y+i)*w, ki=k[i+r], yy=y*w; for(let x=0;x<w;x++) o[yy+x]+=a[q+x]*ki; }
  return o; }

/* creste: positive dove c'è un solco scuro, negative dove c'è una riga chiara; divise per la luce del posto */
function creste(cv){ const w=cv.width,h=cv.height,d=cv.getContext("2d",{willReadFrequently:true}).getImageData(0,0,w,h).data, L=new Float32Array(w*h), pieno=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){ L[i]=.25*d[i*4]+.6*d[i*4+1]+.15*d[i*4+2]; pieno[i]=d[i*4+3]>250?1:0; }
  const luce=gauss(L,w,h,14), R={w,h,L,luce,pieno,x:new Float32Array(w*h),y:new Float32Array(w*h),m:new Float32Array(w*h)};
  for(const s of [2,3.4]){ const G=gauss(L,w,h,s), n=s*s;
    for(let y=2;y<h-2;y++) for(let x=2;x<w-2;x++){ const i=y*w+x; if(!pieno[i]) continue; const f=n/(luce[i]+12);
      const xx=(G[i+1]+G[i-1]-2*G[i])*f, yy=(G[i+w]+G[i-w]-2*G[i])*f, xy=(G[i+w+1]+G[i-w-1]-G[i+w-1]-G[i-w+1])*.25*f;
      const t=(xx+yy)/2, e=Math.sqrt((xx-yy)*(xx-yy)/4+xy*xy), M=t+e, m=t-e;
      if(Math.abs(xx)>Math.abs(R.x[i])) R.x[i]=xx; if(Math.abs(yy)>Math.abs(R.y[i])) R.y[i]=yy;
      const v=Math.abs(M)>Math.abs(m)?M:m; if(Math.abs(v)>Math.abs(R.m[i])) R.m[i]=v; } }
  return R; }

/* il percorso migliore da un lato all'altro di un corridoio (programmazione dinamica).
   verso "su": dal basso in alto, usa le creste verticali; "lato": da sinistra a destra, creste orizzontali */
function percorso(R,verso,a0,a1,centro,semi,segno,vieta,rigido=.0012){ const su=verso==="su", F=su?R.x:R.y, n=a1-a0+1, W=2*semi+1, P=new Int8Array(n*W); let pr=new Float32Array(W), at=new Float32Array(W);
  const val=(a,j)=>{ const c=Math.round(centro(a))+j-semi, X=su?c:a, Y=su?a:c; if(X<2||Y<2||X>=R.w-2||Y>=R.h-2) return -.05; const i=Y*R.w+X; if(!R.pieno[i]) return -.05; if(vieta&&vieta[i]) return -.03; return lim(F[i]*segno,-.004,.09); };
  for(let k=0;k<n;k++){ for(let j=0;j<W;j++){ let b=pr[j],q=0; if(j>0&&pr[j-1]-rigido>b){ b=pr[j-1]-rigido; q=-1; } if(j<W-1&&pr[j+1]-rigido>b){ b=pr[j+1]-rigido; q=1; } at[j]=b+val(a0+k,j); P[k*W+j]=q; } [pr,at]=[at,pr]; }
  let j=0; for(let q=1;q<W;q++) if(pr[q]>pr[j]) j=q; const tot=pr[j], pts=[]; for(let k=n-1;k>=0;k--){ const c=Math.round(centro(a0+k))+j-semi, v=Math.max(0,val(a0+k,j)); pts.push(su?{x:c,y:a0+k,v}:{x:a0+k,y:c,v}); j+=P[k*W+j]; }
  pts.reverse(); return {pts,forza:tot/n}; }

/* ---------- 1. la mano ---------- */
function rileva(c){ const go=(q,back)=>{ const r=HL.detect(q); return (r.landmarks||[]).map((l,i)=>({p:l.map(a=>back({x:a.x*q.width,y:a.y*q.height})),et:(r.handednesses[i]&&r.handednesses[i][0])||{},m3:r.worldLandmarks&&r.worldLandmarks[i]})); };
  const area=m=>{ const X=m.p.map(a=>a.x),Y=m.p.map(a=>a.y); return (Math.max(...X)-Math.min(...X))*(Math.max(...Y)-Math.min(...Y)); };
  const meglio=v=>v.sort((a,b)=>area(b)-area(a))[0];
  const k=Math.min(1,1100/Math.max(c.width,c.height)), s=tela(c.width*k|0,c.height*k|0); s.getContext("2d").drawImage(c,0,0,s.width,s.height);
  let m=meglio(go(s,p=>({x:p.x/k,y:p.y/k}))); if(m&&area(m)>c.width*c.height*.04) return m;
  /* secondo tentativo: foto capovolta o di lato, con un margine attorno (mano troppo vicina ai bordi) e più luce */
  for(const g of [0,180,90,270]){ const D=Math.ceil(Math.max(s.width,s.height)*1.25), q=tela(D,D), x=q.getContext("2d"); x.fillStyle="#777"; x.fillRect(0,0,D,D); x.translate(D/2,D/2); x.rotate(g*Math.PI/180); try{ x.filter="brightness(1.35)"; }catch(e){} x.drawImage(s,-s.width/2,-s.height/2);
    const a=-g*Math.PI/180, n=meglio(go(q,p=>{ const X=p.x-D/2,Y=p.y-D/2; return {x:(X*Math.cos(a)-Y*Math.sin(a)+s.width/2)/k,y:(X*Math.sin(a)+Y*Math.cos(a)+s.height/2)/k}; }));
    if(n&&(!m||area(n)>area(m)*1.3)) m=n; if(m&&area(m)>c.width*c.height*.04) break; }
  return m; }

/* sistema di coordinate della mano: origine al polso, y verso il medio, x dal pollice al mignolo, unità = polso-base del medio */
function assi(P,palmoSin){ const L=dist(P[0],P[9]), v={x:(P[9].x-P[0].x)/L,y:(P[9].y-P[0].y)/L}, u=palmoSin?{x:-v.y,y:v.x}:{x:v.y,y:-v.x};
  return {L,da:p=>{ const X=(p.x-P[0].x)/L,Y=(p.y-P[0].y)/L; return {x:X*u.x+Y*u.y,y:X*v.x+Y*v.y}; }, a:h=>({x:P[0].x+(h.x*u.x+h.y*v.x)*L,y:P[0].y+(h.x*u.y+h.y*v.y)*L}),u,v,o:P[0]}; }
/* ritaglio raddrizzato: x0..x1, y0..y1 in unità mano */
function ritaglio(c,A,x0,x1,y0,y1,w,h){ const t=tela(w,h), x=t.getContext("2d",{willReadFrequently:true}), sx=w/(x1-x0), sy=h/(y1-y0); x.imageSmoothingQuality="high";
  /* immagine -> mano -> tela */
  const a=A.u.x/A.L*sx, cc=A.u.y/A.L*sx, b=-A.v.x/A.L*sy, d=-A.v.y/A.L*sy;
  x.setTransform(a,b,cc,d,-(A.o.x*a+A.o.y*cc)-x0*sx,-(A.o.x*b+A.o.y*d)+y1*sy); x.drawImage(c,0,0); x.setTransform(1,0,0,1,0,0);
  t.da=p=>({x:p.x/sx+x0,y:y1-p.y/sy}); t.a=p=>({x:(p.x-x0)*sx,y:(y1-p.y)*sy}); return t; }

/* ---------- 2. la rete delle linee ---------- */
const S=512, MED=[.485,.456,.406], DEV=[.229,.224,.225], NOMI=[null,"cuore","testa","vita"];
async function maschere(cv){ const ses=await reteLinee(), d=cv.getContext("2d",{willReadFrequently:true}).getImageData(0,0,S,S).data, a=new Float32Array(3*S*S);
  for(let i=0;i<S*S;i++) for(let k=0;k<3;k++) a[k*S*S+i]=(d[i*4+k]/255-MED[k])/DEV[k];
  const o=(await ses.run({[ses.inputNames[0]]:new ORT.Tensor("float32",a,[1,3,S,S])}))[ses.outputNames[0]].data, cl=new Uint8Array(S*S), pr=new Float32Array(S*S);
  for(let i=0;i<S*S;i++){ let b=0,t=0; for(let k=0;k<4;k++){ if(o[k*S*S+i]>o[b*S*S+i]) b=k; } for(let k=0;k<4;k++) t+=Math.exp(o[k*S*S+i]-o[b*S*S+i]); cl[i]=b; pr[i]=1/t; }
  return {cl,pr}; }
/* dalla macchia alla linea: cammino più lungo dentro ogni pezzo */
function pezzi(M,k){ const {cl,pr}=M, vis=new Uint8Array(S*S), out=[]; const V=[1,-1,S,-S,S+1,S-1,-S+1,-S-1];
  const onda=(da,set)=>{ const D=new Map([[da,-1]]), q=[da]; let u=da; for(let i=0;i<q.length;i++){ u=q[i]; for(const v of V){ const n=u+v; if(set.has(n)&&!D.has(n)){ D.set(n,u); q.push(n); } } } return [u,D]; };
  for(let i=0;i<S*S;i++){ if(cl[i]!==k||vis[i]) continue; const set=new Set([i]), q=[i]; vis[i]=1; for(let z=0;z<q.length;z++) for(const v of V){ const n=q[z]+v; if(n<0||n>=S*S||vis[n]||cl[n]!==k||Math.abs(n%S-q[z]%S)>1) continue; vis[n]=1; set.add(n); q.push(n); }
    if(q.length<60) continue; const [e]=onda(i,set), [f,D]=onda(e,set), c=[]; for(let u=f;u!==-1;u=D.get(u)) c.push({x:u%S,y:(u/S)|0});
    /* centra il cammino nella macchia e leviga */
    const cen=c.map((p,j)=>{ const a=c[Math.max(0,j-6)], b=c[Math.min(c.length-1,j+6)], l=dist(a,b)||1, nx=-(b.y-a.y)/l, ny=(b.x-a.x)/l; let s=0,t=0; for(let o=-7;o<=7;o++){ const X=Math.round(p.x+nx*o),Y=Math.round(p.y+ny*o); if(set.has(Y*S+X)){ s+=o; t++; } } const o=t?s/t:0; return {x:p.x+nx*o,y:p.y+ny*o}; });
    out.push({n:q.length,p:media(q.map(j=>pr[j])),pts:cen}); }
  const tot=out.reduce((t,o)=>t+o.n,0); return out.filter(o=>o.n>tot*.12).sort((a,b)=>b.n-a.n).slice(0,3); }
const leviga=(p,r=3)=>p.map((_,i)=>{ let x=0,y=0,n=0; for(let j=Math.max(0,i-r);j<=Math.min(p.length-1,i+r);j++){ x+=p[j].x; y+=p[j].y; n++; } return {x:x/n,y:y/n}; });
function passo(p,d){ const o=[p[0]]; let r=0; for(let i=1;i<p.length;i++){ let a=p[i-1], l=dist(a,p[i]); while(r+l>=d&&l>0){ const t=(d-r)/l; a={x:a.x+(p[i].x-a.x)*t,y:a.y+(p[i].y-a.y)*t}; o.push(a); l=dist(a,p[i]); r=0; } r+=l; } return o; }

/* quanto è davvero incisa la linea nella pelle: cresta sulla linea contro cresta di fianco */
function verifica(R,pts){ const q=passo(leviga(pts,4),5), n=q.length; if(n<6) return null; const on=[],off=[],ag=[];
  const top=(p,nx,ny,c,r)=>{ let b=0,bo=c; for(let o=c-r;o<=c+r;o++){ const X=Math.round(p.x+nx*o),Y=Math.round(p.y+ny*o); if(X<0||Y<0||X>=R.w||Y>=R.h) continue; const v=R.m[Y*R.w+X]; if(v>b){ b=v; bo=o; } } return [b,bo]; };
  q.forEach((p,i)=>{ const a=q[Math.max(0,i-2)], b=q[Math.min(n-1,i+2)], l=dist(a,b)||1, nx=-(b.y-a.y)/l, ny=(b.x-a.x)/l; const [v,o]=top(p,nx,ny,0,8); on.push(v); ag.push(o); off.push((top(p,nx,ny,34,8)[0]+top(p,nx,ny,-34,8)[0]+top(p,nx,ny,52,8)[0]+top(p,nx,ny,-52,8)[0])/4);
    p.nx=nx; p.ny=ny; });
  const so=ag.map((_,i)=>mediana(ag.slice(Math.max(0,i-3),i+4))); const fine=q.map((p,i)=>({x:p.x+p.nx*so[i],y:p.y+p.ny*so[i]}));
  return {pts:leviga(fine,2),on,off,forza:media(on),fondo:media(off)}; }

/* la rete a volte si ferma prima: continuo solo finché il solco resta visibile */
function prolunga(R,pts,th,max){ const o=pts.slice(); let n=0, vuoto=0; while(n<max){ const a=o[Math.max(0,o.length-8)], b=o[o.length-1], g=Math.atan2(b.y-a.y,b.x-a.x); let bv=-1,bg=g;
    for(let d=-.42;d<=.421;d+=.07){ let s=0; for(let t=3;t<=15;t+=2){ const X=Math.round(b.x+Math.cos(g+d)*t),Y=Math.round(b.y+Math.sin(g+d)*t); s+=X>1&&Y>1&&X<R.w-1&&Y<R.h-1?Math.max(0,R.m[Y*R.w+X]):0; } s=s/7*(1-Math.abs(d)*.35); if(s>bv){ bv=s; bg=g+d; } }
    if(bv<th){ if(++vuoto>1) break; } else vuoto=0; o.push({x:b.x+Math.cos(bg)*5,y:b.y+Math.sin(bg)*5}); n++; }
  return vuoto?o.slice(0,-vuoto):o; }

async function mano(c,dire){ dire=dire||(()=>{}); await puntiMano(); await pausa(); const m=rileva(c); if(!m) return {errore:"nessuna"};
  const P=m.p, X=P.map(p=>p.x), Y=P.map(p=>p.y), bw=Math.max(...X)-Math.min(...X), bh=Math.max(...Y)-Math.min(...Y);
  /* l'etichetta del modello è la mano vera; la geometria dice da che lato sta il pollice. Se non concordano, è il dorso. */
  const cr=(P[5].x-P[0].x)*(P[17].y-P[0].y)-(P[5].y-P[0].y)*(P[17].x-P[0].x), pollSin=cr>0, et=m.et.categoryName, certa=m.et.score||0;
  const lato=pollSin?"sinistra":"destra", dorso=et&&(et==="Left")!==pollSin&&certa>.75;
  const base={P,lato,certa,m3:m.m3};
  if(dorso) return {...base,errore:"dorso",lato:et==="Left"?"sinistra":"destra"};
  if(Math.max(bw,bh)<Math.max(c.width,c.height)*.22||dist(P[0],P[9])<95) return {...base,errore:"piccola"};
  const A=assi(P,pollSin), H=P.map(A.da);
  /* dita chiuse sul palmo coprono le linee */
  const chiuse=[[5,8],[9,12],[13,16],[17,20]].filter(([a,b])=>H[b].y-H[a].y<.28).length; if(chiuse>=2) return {...base,errore:"chiusa"};
  const larg=dist(H[5],H[17]); if(larg<.42) return {...base,errore:"lato"};
  const fuori=[0,1,2,5,9,13,17].some(i=>P[i].x<0||P[i].y<0||P[i].x>c.width||P[i].y>c.height); if(fuori) return {...base,errore:"tagliata"};
  dire("mano",base); await pausa();
  /* ritaglio del palmo a scala fissa, per misurare luce, fuoco e solchi */
  const K=560, pal=ritaglio(c,A,-.8,.8,-.55,1.2,Math.round(1.6*K),Math.round(1.75*K)), R=creste(pal);
  const dentro=[]; const pol=[H[0],H[1],{x:(H[1].x*.4+H[2].x*.6),y:H[2].y*.9},H[5],H[9],H[13],H[17],{x:H[17].x*.95+.05,y:.35},{x:.26,y:.04}].map(pal.a);
  const inPol=(x,y)=>{ let k=false; for(let i=0,j=pol.length-1;i<pol.length;j=i++){ if((pol[i].y>y)!==(pol[j].y>y)&&x<(pol[j].x-pol[i].x)*(y-pol[i].y)/(pol[j].y-pol[i].y)+pol[i].x) k=!k; } return k; };
  let lu=0,bru=0; for(let y=0;y<R.h;y+=4) for(let x=0;x<R.w;x+=4) if(inPol(x,y)){ const i=y*R.w+x; dentro.push(R.m[i]); lu+=R.L[i]; if(R.L[i]>250) bru++; }
  const luce=lu/(dentro.length||1), pos=dentro.filter(v=>v>0).sort((a,b)=>a-b), q90=pos[Math.floor(pos.length*.9)]||0, q50=pos[pos.length>>1]||0;
  const qual={luce,bruciato:bru/(dentro.length||1),dettaglio:q90,risoluzione:A.L};
  if(luce<38) return {...base,errore:"buia",qual}; if(qual.bruciato>.25) return {...base,errore:"bruciata",qual};
  /* rete */
  dire("rete"); await pausa(); let ax=1e9,ay=1e9,bx=-1e9,by=-1e9; H.forEach(p=>{ ax=Math.min(ax,p.x); ay=Math.min(ay,p.y); bx=Math.max(bx,p.x); by=Math.max(by,p.y); }); const mg=.1*Math.max(bx-ax,by-ay);
  const cv=ritaglio(c,A,ax-mg,bx+mg,ay-mg,by+mg,S,S); { const x=cv.getContext("2d"); x.globalCompositeOperation="destination-over"; x.fillStyle="#000"; x.fillRect(0,0,S,S); }
  const M=await maschere(cv), linee={}; await pausa();
  for(let k=1;k<4;k++){ const nome=NOMI[k], pz=pezzi(M,k); if(!pz.length){ linee[nome]=null; continue; }
    const verso=nome==="cuore"?p=>-p.x:nome==="testa"?p=>p.x:p=>-p.y;                       /* cuore dal mignolo, testa dal pollice, vita dall'alto */
    pz.forEach(z=>{ z.pts=z.pts.map(cv.da).map(pal.a); const a=pal.da(z.pts[0]), b=pal.da(z.pts[z.pts.length-1]); if(verso(a)>verso(b)) z.pts.reverse(); z.i=verso(pal.da(z.pts[0])); }); pz.sort((a,b)=>a.i-b.i);
    let pts=pz.flatMap(z=>z.pts), v=verifica(R,pts); if(!v){ linee[nome]=null; continue; }
    const soglia=Math.max(q50*1.6,v.forza*.55); const lung0=v.pts.length; let pt=prolunga(R,passo(v.pts,5),soglia,nome==="vita"?34:12); pt=prolunga(R,pt.slice().reverse(),soglia,10).reverse();
    v=verifica(R,pt)||v; const l={rete:media(pz.map(z=>z.p)),pt:v.pts.map(pal.da),on:v.on,forza:v.forza,rilievo:v.forza/(v.fondo+1e-6),forzaRel:v.forza/(q50+1e-6),prol:v.pts.length-lung0};
    /* interruzioni: tratti in cui il solco sparisce, non ai capi */
    const min=Math.max(q50*1.15,l.forza*.38); let run=0; l.rotture=[]; v.on.forEach((s,i)=>{ if(s<min&&i>3&&i<v.on.length-4) run++; else { if(run>=5) l.rotture.push([i-run,i-1]); run=0; } }); l.continua=v.on.filter(s=>s>=min).length/v.on.length;
    l.vista=l.rete>.6&&l.pt.length>=29&&l.forzaRel>1.9&&(l.rilievo>1.25||l.rete>.9); linee[nome]=l; }
  const pp=p=>pal.a(p);
  /* destino e sole: corridoi stretti, accettati solo se il solco scuro batte la controprova chiara */
  const preso=new Uint8Array(R.w*R.h); ["vita","testa","cuore"].forEach(n=>linee[n]&&linee[n].pt.forEach(p=>{ const q=pp(p), f=n==="vita"?16:7; for(let a=-f;a<=f;a++) for(let b=-f;b<=f;b++){ const X=Math.round(q.x+a),Y=Math.round(q.y+b); if(X>=0&&Y>=0&&X<R.w&&Y<R.h) preso[Y*R.w+X]=n==="vita"?1:2; } }));
  const muro=preso.map(v=>v===1?1:0);
  const colonna=(xa,ya,xb,yb,semi)=>{ const a=pp({x:xa,y:ya}), b=pp({x:xb,y:yb}), y0=Math.round(b.y), y1=Math.round(a.y), f=y=>a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y); const s=percorso(R,"su",y0,y1,f,semi,1,muro), t=percorso(R,"su",y0,y1,f,semi,-1,muro);
    const pt=leviga(s.pts.slice().reverse(),4), min=q50*1.5, on=pt.map((p,i)=>s.pts[s.pts.length-1-i].v), W=on.map((_,i)=>media(on.slice(Math.max(0,i-9),i+10))>min?1:0); let best=[0,-1],st=-1,buco=0; W.concat([0]).forEach((v,i)=>{ if(v){ if(st<0) st=i; buco=0; } else if(st>=0&&(++buco>16||i===W.length)){ if(i-buco-st>best[1]-best[0]) best=[st,i-buco]; st=-1; buco=0; } });
    const seg=pt.slice(best[0],best[1]+1), fs=media(on.slice(best[0],best[1]+1)); return {pt:passo(seg.length>1?seg:pt,5).map(pal.da),forza:fs,forzaRel:fs/(q50+1e-6),prova:s.forza/(Math.max(t.forza,.0004)),quota:seg.length/pt.length}; };
  linee.destino=colonna(.02,.16,H[9].x,H[9].y-.2,Math.round(.13*K)); linee.sole=colonna(H[13].x*.95,.42,H[13].x,H[13].y-.17,Math.round(.09*K));
  linee.destino.vista=(linee.destino.prova>1.7&&linee.destino.quota>.42)||(linee.destino.quota>.9&&linee.destino.forzaRel>3.5); linee.sole.vista=linee.sole.prova>1.8&&linee.sole.quota>.45;
  dire("linee"); await pausa();
  const polso=pieghePolso(R,pal,q50);
  if(["cuore","testa","vita"].filter(k=>linee[k]&&linee[k].vista).length<2) return {...base,errore:"linee",qual,A};
  return {...base,A,H,larg,q50,qual,linee,polso,pal,R}; }

/* pieghe del polso: cerco una alla volta i percorsi orizzontali più netti sotto il palmo */
function pieghePolso(R,pal,q50){ const y0=pal.a({x:0,y:.1}).y, y1=pal.a({x:0,y:-.4}).y; 
  /* fin dove arriva la foto */
  let giu=y0; for(let y=Math.round(y0);y<y1;y++){ let n=0; for(let k=-4;k<=4;k++) if(R.pieno[Math.min(R.h-1,y)*R.w+Math.round(pal.a({x:k*.04,y:0}).x)]) n++; if(n<7) break; giu=y; }
  const vis=(giu-y0)/(y1-y0); if(vis<.35) return {visibile:false,vis}; return {visibile:true,vis,...pieghe(R,Math.round(pal.a({x:-.2,y:0}).x),Math.round(pal.a({x:.2,y:0}).x),y0,giu,q50,.055*560)}; }
function pieghe(R,x0,x1,y0,y1,q50,sep){ const vieta=new Uint8Array(R.w*R.h), out=[], cen=(y0+y1)/2, semi=Math.max(8,Math.round((y1-y0)/2)-3); const nullo=percorso(R,"lato",x0,x1,()=>cen,semi,-1,null,.004).forza;
  for(let k=0;k<6;k++){ const s=percorso(R,"lato",x0,x1,()=>cen,semi,1,vieta,.004); const on=s.pts.map(p=>p.v), quota=on.filter((_,i)=>media(on.slice(Math.max(0,i-6),i+7))>q50*1.4).length/on.length, prova=s.forza/Math.max(nullo,.0004);
    s.pts.forEach(p=>{ for(let o=-sep;o<=sep;o++){ const Y=Math.round(p.y+o); if(Y>=0&&Y<R.h) vieta[Y*R.w+p.x]=1; } });
    out.push({pt:s.pts,forza:media(on),forzaRel:media(on)/(q50+1e-6),quota,prova,y:media(s.pts.map(p=>p.y))}); }
  const buone=out.filter(o=>o.forzaRel>3.2&&o.quota>.92).sort((a,b)=>a.y-b.y).slice(0,4); return {tutte:out,buone,n:buone.length}; }

/* ---------- 3. solo il polso ---------- */
/* c'è un braccio? pelle al centro della foto e due bordi ai lati */
function pelle(d,i){ const r=d[i],g=d[i+1],b=d[i+2], cb=128-.169*r-.331*g+.5*b, cr=128+.5*r-.419*g-.081*b; return r+g+b>90&&cr>134&&cr<182&&cb>75&&cb<131; }
async function polso(c,dire){ dire=dire||(()=>{}); await puntiMano(); await pausa(); const m=rileva(c); let A=null, viaMano=false;
  if(m){ const P=m.p, cr=(P[5].x-P[0].x)*(P[17].y-P[0].y)-(P[5].y-P[0].y)*(P[17].x-P[0].x), sin=cr>0, et=m.et.categoryName; if(et&&(et==="Left")!==sin&&(m.et.score||0)>.75) return {errore:"dorso"}; if(dist(P[0],P[9])>70){ A=assi(P,sin); viaMano=true; } }
  const w=c.width,h=c.height,d=c.getContext("2d",{willReadFrequently:true}).getImageData(0,0,w,h).data;
  if(!A){ let n=0,t=0; for(let y=Math.round(h*.3);y<h*.7;y+=4) for(let x=Math.round(w*.3);x<w*.7;x+=4){ t++; if(pelle(d,(y*w+x)*4)) n++; } if(n/t<.8) return {errore:"nopelle"};
    /* il braccio si attraversa nel verso più stretto: quella è la larghezza del polso, l'altra è la sua direzione */
    const lar0=(a,cx=w/2,cy=h/2)=>{ const f=s=>{ let k=0,mis=0; for(let r=0;r<Math.max(w,h);r+=3){ const X=Math.round(cx+Math.cos(a)*r*s),Y=Math.round(cy+Math.sin(a)*r*s); if(X<0||Y<0||X>=w||Y>=h) return {k,bordo:false}; if(!pelle(d,(Y*w+X)*4)){ if(++mis>5) return {k,bordo:true}; } else { mis=0; k=r; } } return {k,bordo:false}; }; const p=f(1), q=f(-1); return {v:p.k+q.k,o:(p.k-q.k)/2,bordi:p.bordo&&q.bordo,a}; };
    let lar=null; for(let g=0;g<180;g+=5){ const l=lar0(g*Math.PI/180); if(l.bordi&&(!lar||l.v<lar.v)) lar=l; } if(!lar) return {errore:"tagliato"}; const b={a:lar.a+Math.PI/2};
    /* unità come per la mano: il polso è largo circa 0,62 */
    let v={x:-Math.cos(b.a),y:-Math.sin(b.a)}; if(v.y>.2||(Math.abs(v.y)<=.2&&v.x<0)) v={x:-v.x,y:-v.y}; const L=lar.v/.62; /* il palmo è dalla parte dove la pelle si allarga */ { const q=t=>lar0(lar.a,w/2+v.x*lar.v*t,h/2+v.y*lar.v*t).v, su=Math.max(q(.35),q(.55)), giu=Math.max(q(-.35),q(-.55)); if(giu>su*1.18) v={x:-v.x,y:-v.y}; }
    if(L<120) return {errore:"piccola"};
    A={L,v,u:{x:-v.y,y:v.x},o:{x:w/2+Math.cos(lar.a)*lar.o,y:h/2+Math.sin(lar.a)*lar.o}}; A.da=p=>{ const X=(p.x-A.o.x)/L,Y=(p.y-A.o.y)/L; return {x:X*A.u.x+Y*A.u.y,y:X*A.v.x+Y*A.v.y}; }; A.a=p=>({x:A.o.x+(p.x*A.u.x+p.y*A.v.x)*L,y:A.o.y+(p.x*A.u.y+p.y*A.v.y)*L}); }
  const y1=viaMano?.12:.5, y0=viaMano?-.45:-.5, K=700, pal=ritaglio(c,A,-.36,.36,y0-.08,y1+.08,Math.round(.72*K),Math.round((y1-y0+.16)*K)), R=creste(pal); dire("polso",{A}); await pausa();
  const v=[]; let lu=0,n=0; for(let y=0;y<R.h;y+=4) for(let x=Math.round(R.w*.2);x<R.w*.8;x+=4){ const i=y*R.w+x; if(R.pieno[i]){ n++; lu+=R.L[i]; if(R.m[i]>0) v.push(R.m[i]); } }
  if(lu/(n||1)<38) return {errore:"buia"}; const q50=mediana(v);
  /* tratto di braccio davvero dentro la foto, attorno al centro */
  const c0=Math.round(pal.a({x:0,y:viaMano?-.1:0}).y), ok=y=>y>=0&&y<R.h&&R.pieno[y*R.w+(R.w>>1)]; let a=c0,giu=c0; while(ok(a-1)) a--; while(ok(giu+1)) giu++; a=Math.max(a,Math.round(pal.a({x:0,y:y1}).y)); giu=Math.min(giu,Math.round(pal.a({x:0,y:y0}).y));
  if(giu-a<.3*K) return {errore:"tagliato"};
  const p=pieghe(R,Math.round(R.w*.24),Math.round(R.w*.76),a,giu,q50,.05*K); if(!p.n) return {errore:"senzapieghe",A};
  /* profilo di ciascuna: netta, sottile, a tratti */
  p.buone.forEach(s=>{ const on=s.pt.map(q=>q.v), min=q50*1.6; s.continua=on.filter((_,i)=>media(on.slice(Math.max(0,i-5),i+6))>min).length/on.length; });
  return {A,pal,R,q50,...p,viaMano}; }

/* ---------- 4. la tazza ---------- */
/* sagome tradizionali (disegnate su 100x100): la macchia si confronta con ognuna */
const SAG={
 cuore:"M50 90C10 60 5 38 12 24C20 8 42 10 50 28C58 10 80 8 88 24C95 38 90 60 50 90Z",
 serpente:"M10 78C10 92 34 94 38 78C42 60 30 48 40 36C50 24 62 34 60 48C58 64 66 74 78 66C92 56 88 30 74 18L68 26C78 36 80 50 72 56C66 58 70 40 66 30C58 14 36 18 30 34C24 50 32 62 28 74C26 82 20 80 20 74Z",
 uccello:"M4 40C20 34 32 40 42 50C44 30 56 14 78 8C74 24 70 34 66 44C76 42 84 44 90 50L98 54L88 58C80 72 62 76 48 70L26 84L32 66C22 62 12 52 4 40Z",
 pesce:"M6 50C20 24 52 22 70 44L94 26C88 42 88 58 94 74L70 56C52 78 20 76 6 50Z",
 albero:"M44 94L46 66C20 72 6 52 20 40C12 22 32 10 46 18C58 4 84 14 80 34C98 44 84 70 56 66L58 94Z",
 montagna:"M4 84L34 30L46 48L62 16L96 84Z",
 luna:"M64 8C28 10 12 34 16 58C22 86 52 98 78 84C54 82 40 66 40 48C40 28 50 16 64 8Z",
 stella:"M50 4L61 38L96 38L68 58L79 92L50 71L21 92L32 58L4 38L39 38Z",
 sole:"M50 2L57 24L74 8L72 30L94 26L78 44L98 52L76 58L90 76L68 72L68 96L52 78L36 96L34 72L12 78L24 58L2 52L22 42L8 24L28 30L28 8L44 24Z",
 anello:"M50 8A42 42 0 1 0 50.1 8ZM50 26A24 24 0 1 1 49.9 26Z",
 cerchio:"M50 10A40 40 0 1 0 50.1 10Z",
 chiave:"M50 4A18 18 0 0 1 57 38L57 94L45 94L45 88L34 88L34 76L45 76L45 38A18 18 0 0 1 50 4ZM50 14A8 8 0 1 0 50.1 14Z",
 ancora:"M44 22A9 9 0 1 1 56 22L56 32L70 32L70 42L56 42L56 78C68 76 76 70 78 60L70 62L84 46L94 64L87 62C84 82 68 92 50 94C32 92 16 82 13 62L6 64L16 46L30 62L22 60C24 70 32 76 44 78L44 42L30 42L30 32L44 32Z",
 croce:"M41 6L59 6L59 32L86 32L86 50L59 50L59 94L41 94L41 50L14 50L14 32L41 32Z",
 freccia:"M50 4L78 36L59 36L59 96L41 96L41 36L22 36Z",
 fiore:"M50 34C42 8 62 4 58 32C80 14 92 32 66 44C94 50 84 74 60 58C66 84 40 88 46 60C22 78 8 60 36 46C8 38 20 14 42 34Z",
 farfalla:"M48 44C36 12 6 10 8 34C10 50 28 54 40 54C20 58 18 84 34 86C46 86 48 70 50 60C52 70 54 86 66 86C82 84 80 58 60 54C72 54 90 50 92 34C94 10 64 12 52 44Z",
 casa:"M50 10L94 50L82 50L82 90L18 90L18 50L6 50Z",
 barca:"M46 8L46 62L8 62C16 84 30 90 50 90C72 90 86 82 92 62L54 62L54 56L84 56C78 34 66 18 46 8Z",
 foglia:"M50 4C84 30 84 66 54 82L56 96L46 96L46 82C16 66 16 30 50 4Z",
 goccia:"M50 6C66 34 80 48 80 64A30 30 0 0 1 20 64C20 48 34 34 50 6Z",
 nuvola:"M22 76C4 76 2 54 18 50C16 32 38 24 46 38C54 22 80 28 76 48C96 48 98 76 78 76Z",
 corona:"M8 82L4 26L28 50L50 14L72 50L96 26L92 82Z",
 strada:"M42 2C62 22 34 38 50 56C62 70 40 82 52 98L62 98C54 82 74 72 60 52C48 36 74 22 54 2Z",
 mano:"M34 94C30 74 14 62 8 46C14 40 22 46 30 56L26 18C30 10 36 14 38 20L42 46L44 8C48 2 54 4 55 10L56 46L64 14C68 8 74 12 73 18L68 50L80 32C86 28 90 34 87 40C78 60 72 76 70 94Z",
 gatto:"M24 94C20 70 28 56 34 46C24 36 26 20 28 8L42 18L56 18L70 8C74 24 72 36 62 46C72 56 76 72 74 86C82 84 86 74 82 62L90 58C98 78 88 94 72 94Z"
};
const N=40; let IMP=null;
/* impronta: sagoma centrata sul baricentro e scalata sulla sua ampiezza, un po' sfumata */
function impronta(test,x0,y0,x1,y1,rot){ let sx=0,sy=0,n=0; const pa=Math.max(1,Math.floor(Math.max(x1-x0,y1-y0)/70)); for(let y=y0;y<=y1;y+=pa) for(let x=x0;x<=x1;x+=pa) if(test(x,y)){ sx+=x; sy+=y; n++; } if(!n) return null; const cx=sx/n, cy=sy/n; let q=0; for(let y=y0;y<=y1;y+=pa) for(let x=x0;x<=x1;x+=pa) if(test(x,y)) q+=(x-cx)*(x-cx)+(y-cy)*(y-cy);
  const s=Math.sqrt(q/n)*4.6/N, C=Math.cos(rot||0),S1=Math.sin(rot||0), o=new Float32Array(N*N); for(let j=0;j<N;j++) for(let i=0;i<N;i++){ let v=0; for(const [a,b] of [[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]]){ const X=(i+a-N/2+.5)*s,Y=(j+b-N/2+.5)*s; if(test(Math.round(cx+X*C-Y*S1),Math.round(cy+X*S1+Y*C))) v+=.25; } o[j*N+i]=v; } return gauss(o,N,N,1.1); }
function impronte(){ if(IMP) return IMP; const c=tela(100,100), x=c.getContext("2d",{willReadFrequently:true}); IMP={}; for(const k in SAG){ x.clearRect(0,0,100,100); x.fill(new Path2D(SAG[k]),"evenodd"); const d=x.getImageData(0,0,100,100).data; IMP[k]=[-30,-15,0,15,30].map(g=>impronta((X,Y)=>X>=0&&Y>=0&&X<100&&Y<100&&d[(Y*100+X)*4+3]>127,0,0,99,99,g*Math.PI/180)); } return IMP; }
function somiglia(b){ const I=impronte(), f=impronta(b.test,b.bb[0],b.bb[1],b.bb[2],b.bb[3],0), out=[]; for(const k in I){ let m=0; for(const s of I[k]){ let a=0,o=0; for(let i=0;i<f.length;i++){ a+=Math.min(f[i],s[i]); o+=Math.max(f[i],s[i]); } m=Math.max(m,a/o); } out.push([k,m]); } return out.sort((a,b)=>b[1]-a[1]); }

async function tazza(c0){ const k=Math.min(1,560/Math.max(c0.width,c0.height)), c=tela(Math.round(c0.width*k),Math.round(c0.height*k)), cx0=c.getContext("2d",{willReadFrequently:true}); cx0.imageSmoothingQuality="high"; cx0.drawImage(c0,0,0,c.width,c.height); const w=c.width,h=c.height,d=cx0.getImageData(0,0,w,h).data;
  const L=new Float32Array(w*h), sat=new Float32Array(w*h), cal=new Float32Array(w*h); for(let i=0;i<w*h;i++){ const r=d[i*4],g=d[i*4+1],b=d[i*4+2],M=Math.max(r,g,b),m=Math.min(r,g,b); L[i]=.3*r+.59*g+.11*b; sat[i]=M?(M-m)/M:0; cal[i]=r-b; }
  const B=gauss(L,w,h,1.6), gx=new Float32Array(w*h), gy=new Float32Array(w*h), G=new Float32Array(w*h); for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){ const i=y*w+x; gx[i]=B[i+1]-B[i-1]; gy[i]=B[i+w]-B[i-w]; G[i]=Math.hypot(gx[i],gy[i]); }
  const gs=[]; for(let i=0;i<G.length;i+=7) gs.push(G[i]); gs.sort((a,b)=>a-b); const GT=Math.max(5,gs[Math.floor(gs.length*.8)]), mn=Math.min(w,h), NA=64, ca=[],sa=[]; for(let q=0;q<NA;q++){ ca.push(Math.cos(q/NA*6.2832)); sa.push(Math.sin(q/NA*6.2832)); }
  /* bordo: contorno netto E diretto verso il centro, così una trama qualunque non passa per una tazza */
  const voto=(X,Y,r,e)=>{ let s=0,n=0; for(let q=0;q<NA;q++){ const px=Math.round(X+ca[q]*r),py=Math.round(Y+sa[q]*r*e); if(px<2||py<2||px>=w-2||py>=h-2) continue; n++; let nx=ca[q],ny=sa[q]/e; const l=Math.hypot(nx,ny); nx/=l; ny/=l; let b=0; for(let t=-2;t<=2;t++){ const i=Math.round(py+ny*t)*w+Math.round(px+nx*t); if(G[i]>GT) b=Math.max(b,Math.abs(gx[i]*nx+gy[i]*ny)/G[i]); } if(b>.8) s++; } return n>NA*.72?s/n:0; };
  let T={s:0}; const prova=(X,Y,r,e)=>{ const v=voto(X,Y,r,e), s=v*(.8+.4*r/mn); if(s>T.s) T={s,v,x:X,y:Y,r,e}; };
  for(const e of [1,.86,.72]) for(let Y=h*.22;Y<=h*.78;Y+=9) for(let X=w*.22;X<=w*.78;X+=9) for(let r=mn*.2;r<mn*.54;r+=6) prova(X,Y,r,e); await pausa();
  { const a={...T}; for(let e=a.e-.08;e<=a.e+.081;e+=.04) for(let Y=a.y-8;Y<=a.y+8;Y+=2) for(let X=a.x-8;X<=a.x+8;X+=2) for(let r=a.r-6;r<=a.r+6;r+=2) prova(X,Y,r,Math.min(1.04,e)); }
  const inT=(x,y,f)=>{ const X=(x-T.x)/(T.r*f),Y=(y-T.y)/(T.r*T.e*f); return X*X+Y*Y<1; }, info={c,k,x:T.x,y:T.y,r:T.r,e:T.e,voto:T.v};
  if(!(T.v>.8)) return {errore:"notazza",...info};
  const dn=[]; for(let y=0;y<h;y+=2) for(let x=0;x<w;x+=2) if(inT(x,y,.9)) dn.push(y*w+x); const lum=dn.map(i=>B[i]).sort((a,b)=>a-b), chi=lum[Math.floor(lum.length*.92)], scu=lum[Math.floor(lum.length*.05)];
  /* ceramica chiara e poco colorata; fondi scuri e caldi */
  const th=scu+(chi-scu)*.42; const fondo=i=>B[i]<th&&cal[i]>-6, cer=dn.filter(i=>B[i]>=th&&sat[i]<.5).length/dn.length, sc=dn.filter(fondo).length/dn.length, scCaldi=dn.filter(i=>B[i]<th), caldo=scCaldi.filter(i=>cal[i]>4).length/(scCaldi.length||1);
  let nc=0,np=0; for(const i of dn) if(B[i]>=th){ nc++; if(pelle(d,i*4)&&sat[i]>.2) np++; } const pel=np/(nc||1);
  Object.assign(info,{chi,scu,cer,sc,caldo,pel}); if(pel>.75&&cer>.4&&T.v<.9) return {errore:"notazza",...info}; if(T.r<mn*.24) return {errore:"lontana",...info}; if(chi<70) return {errore:"buia",...info};
  if(chi-scu<45||sc<.004) return {errore:"pulita",...info}; if(caldo<.7||cer<.2) return {errore:"nofondi",...info};
  const lab=new Int32Array(w*h).fill(-1), bl=[]; let nid=0; const area=Math.PI*T.r*T.r*T.e;
  /* il deposito compatto (o il caffè rimasto) si separa dalle tracce: resta ciò che contiene un disco largo */
  const S=new Uint8Array(w*h), rag=T.r*.17, D1=dn=>{ const D=new Float32Array(w*h); for(let i=0;i<D.length;i++) D[i]=dn(i)?1e6:0; for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){ const i=y*w+x; if(D[i]) D[i]=Math.min(D[i],D[i-1]+1,D[i-w]+1,D[i-w-1]+1.414,D[i-w+1]+1.414); } for(let y=h-2;y>0;y--) for(let x=w-2;x>0;x--){ const i=y*w+x; if(D[i]) D[i]=Math.min(D[i],D[i+1]+1,D[i+w]+1,D[i+w+1]+1.414,D[i+w-1]+1.414); } return D; };
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x; if(fondo(i)&&inT(x,y,.94)) S[i]=1; }
  const de=D1(i=>S[i]), dd=D1(i=>!(de[i]>rag)), M=new Uint8Array(w*h); let massa=0,mx0=0,my0=0; for(let i=0;i<M.length;i++) if(S[i]&&dd[i]<rag*1.12){ M[i]=1; massa++; mx0+=i%w; my0+=(i/w)|0; }
  massa/=area; const dep=massa>.02?{q:massa,x:mx0/(massa*area),y:my0/(massa*area),M}:null; const trac=i=>S[i]&&!M[i];
  for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){ const i=y*w+x; if(lab[i]!==-1||!trac(i)||!inT(x,y,.9)) continue; const id=++nid, q=[i]; lab[i]=id; let x0=w,x1=0,y0=h,y1=0,sx=0,sy=0,xx=0,yy=0,xy=0,tex=0; for(let z=0;z<q.length;z++){ const j=q[z],X=j%w,Y=(j/w)|0; x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y); sx+=X;sy+=Y;xx+=X*X;yy+=Y*Y;xy+=X*Y; tex+=G[j]>4?1:0; for(const v of [1,-1,w,-w]){ const n=j+v; if(lab[n]===-1&&trac(n)&&inT(n%w,(n/w)|0,.9)){ lab[n]=id; q.push(n); } } }
    const a=q.length; let ct=0; for(const j of q) ct+=cal[j]; if(ct/a<5) continue; const mx=sx/a,my=sy/a,vx=xx/a-mx*mx,vy=yy/a-my*my,cv=xy/a-mx*my,t=vx+vy,D=Math.sqrt(Math.max(0,t*t/4-(vx*vy-cv*cv))); bl.push({id,px:q,a,q:a/area,x:mx,y:my,bb:[x0,y0,x1,y1],allung:Math.sqrt((t/2+D)/Math.max(.05,t/2-D)),pieno:a/((x1-x0+1)*(y1-y0+1)),liscio:1-tex/a,test:(X,Y)=>X>=0&&Y>=0&&X<w&&Y<h&&lab[Y*w+X]===id}); }
  const tot=bl.reduce((t,b)=>t+b.a,0)/area; Object.assign(info,{massa,tracce:tot});
  if(dep&&(tot<Math.max(.02,massa*.09)||(tot<massa*.35&&!bl.some(b=>b.q>.015)))) return {errore:"piena",...info};
  const fig=bl.filter(b=>b.q>.003).sort((a,b)=>b.a-a.a).slice(0,6), punti=bl.filter(b=>b.q>.0002&&b.q<=.003).length;
  if(!fig.length) return {errore:"pulita",...info};
  fig.forEach(b=>{ const s=somiglia(b); b.simili=s.slice(0,3); b.simbolo=s[0][1]>=.66&&b.q<.3?s[0][0]:null; b.punteggio=s[0][1]; const X=(b.x-T.x)/T.r,Y=(b.y-T.y)/(T.r*T.e); b.dist=Math.hypot(X,Y); b.dx=X; b.dy=Y; b.tipo=b.allung>2.6?"lunga":b.pieno<.38?"ramificata":b.allung<1.45&&b.pieno>.6?"tonda":"ampia"; });
  return {...info,w,h,figure:fig,punti,tot,deposito:dep}; }

MA.visione={SAG,polso,tazza,somiglia,foto,mano,creste,percorso,pieghe,gauss,ritaglio,rileva,puntiMano,reteLinee,leviga,passo,media,mediana,dist,tela};
})();
