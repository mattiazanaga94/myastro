/* ===== MyAstro – Fregi: ornamenti calligrafici generati, come incisi a bulino e scritti a penna =====
   Ogni tratto nasce da una curva "a ricciolo" (la curvatura cresce lungo il tratto, come nella calligrafia inglese
   dell'Ottocento) e diventa un nastro che si ingrossa e si assottiglia come sotto la pressione di un pennino.
   Nessuna immagine: solo geometria, quindi nitidi a ogni dimensione e leggeri. */
(function(root){
"use strict";
const f1=n=>(Math.round(n*10)/10).toString();

/* curva da curvatura: k(s) in radianti per unità di s, con s in 0..1, lunghezza L, partenza x,y e direzione th (radianti) */
function trace(k,L,x,y,th,n){ n=n||Math.max(24,Math.round(L/2.2)); const P=[[x,y,th]]; const ds=L/n;
  for(let i=0;i<n;i++){ const s=(i+.5)/n; const t2=th+k(s)/n; const tm=(th+t2)/2; x+=Math.cos(tm)*ds; y+=Math.sin(tm)*ds; th=t2; P.push([x,y,th]); } return P; }
/* nastro: larghezza w(s) attorno alla linea */
function ribbon(P,w){ const A=[],B=[]; const n=P.length-1; P.forEach((p,i)=>{ const h=w(i/n)/2, nx=-Math.sin(p[2]), ny=Math.cos(p[2]); A.push(f1(p[0]+nx*h)+" "+f1(p[1]+ny*h)); B.push(f1(p[0]-nx*h)+" "+f1(p[1]-ny*h)); });
  return "M"+A.join("L")+"L"+B.reverse().join("L")+"Z"; }
function line(P){ return "M"+P.map(p=>f1(p[0])+" "+f1(p[1])).join("L"); }
const swell=(min,max,pw)=>s=>min+(max-min)*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,s))),pw||1.4);
const at=(P,s)=>P[Math.max(0,Math.min(P.length-1,Math.round(s*(P.length-1))))];

/* un ricciolo: parte dritto, ondeggia e si chiude a spirale. dir = +1 gira in basso, -1 in alto */
function curl(x,y,th,L,o){ o=o||{}; const dir=o.dir||1, wave=o.wave==null?.9:o.wave, turns=o.turns||1.35, hold=o.hold==null?.42:o.hold;
  const K=turns*2*Math.PI*2/(1-hold); /* la curvatura sale lineare da 'hold' a 1: l'integrale vale turns*2π */
  const k=s=> s<hold ? -dir*wave*Math.sin(2*Math.PI*s/hold)*.5*Math.PI/hold : dir*K*(s-hold)/(1-hold);
  return trace(s=>k(s)*1, L, x,y,th, o.n); }

let uid=0;
/* compone un ornamento: strokes = [{P, w}], dots = [[x,y,r]]; specchi orizzontale/verticale */
function compose(W,H,S,o){ o=o||{}; const id="fg"+(++uid); const cx=W/2, cy=o.cy==null?H/2:o.cy;
  /* il riquadro si adatta al disegno: nessun ricciolo tagliato */
  let ex=0, y0=1e9, y1=-1e9; S.strokes.forEach(s=>s.P.forEach(p=>{ ex=Math.max(ex,Math.abs(p[0]-cx)); y0=Math.min(y0,p[1]); y1=Math.max(y1,p[1]); })); (S.dots||[]).forEach(d=>{ y0=Math.min(y0,d[1]-d[2]); y1=Math.max(y1,d[1]+d[2]); });
  if(o.flipY){ const m=Math.max(cy-y0,y1-cy); y0=cy-m; y1=cy+m; } if(o.ymin!=null) y0=Math.min(y0,o.ymin); if(o.ymax!=null) y1=Math.max(y1,o.ymax);
  const pad=4, vx=cx-ex-pad, vy=y0-pad, vw=2*(ex+pad), vh=y1-y0+2*pad; const VB=`${f1(vx)} ${f1(vy)} ${f1(vw)} ${f1(vh)}`; W=Math.round(vw); H=Math.round(vh);
  const half=S.strokes.map(s=>`<path d="${ribbon(s.P,s.w)}"/>`).join("")+(S.dots||[]).map(d=>`<circle cx="${f1(d[0])}" cy="${f1(d[1])}" r="${d[2]}"/>`).join("");
  const mhalf=S.strokes.map((s,i)=>`<path d="${line(s.P)}" pathLength="1" style="--k:${i}"/>`).join("");
  const mir=g=>g+`<g transform="translate(${2*cx} 0) scale(-1 1)">${g}</g>`;
  const full=g=>o.flipY?mir(g)+`<g transform="translate(0 ${2*cy}) scale(1 -1)">${mir(g)}</g>`:mir(g);
  const center=S.center||"";
  if(o.plain) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}" width="${W}" height="${H}" fill="${o.fill||"#e6c486"}" color="${o.fill||"#e6c486"}">${full(half)}${center}</svg>`;
  return `<svg class="fregio ${o.cls||""}" viewBox="${VB}" width="${W}" height="${H}" aria-hidden="true" focusable="false"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="${f1(vx)}" y="${f1(vy)}" width="${f1(vw)}" height="${f1(vh)}"><g class="fg-pen" fill="none" stroke="#fff" stroke-width="${o.pen||9}" stroke-linecap="round" stroke-linejoin="round">${full(mhalf)}</g></mask></defs><g class="fg-ink" mask="url(#${id})">${full(half)}</g><g class="fg-cen">${center}</g></svg>`; }

/* stella a otto punte, il piccolo sigillo al centro dei fregi */
function star(cx,cy,r,r2){ const p=[]; for(let i=0;i<16;i++){ const a=i*Math.PI/8-Math.PI/2, q=i%2?(r2||r*.36):(i%4?r*.62:r); p.push(f1(cx+Math.cos(a)*q)+" "+f1(cy+Math.sin(a)*q)); } return `<path d="M${p.join("L")}Z"/>`; }
const diamond=(cx,cy,w,h)=>`<path d="M${f1(cx)} ${f1(cy-h)}L${f1(cx+w)} ${f1(cy)}L${f1(cx)} ${f1(cy+h)}L${f1(cx-w)} ${f1(cy)}Z"/>`;

/* ---- fregio: il filetto con riccioli sotto i titoli ---- */
function fregio(o){ o=o||{}; const W=o.w||260, H=o.h||40, cx=W/2, cy=H/2, g=o.gap||13;
  const main=curl(cx+g,cy,0,W*.47,{dir:-1,wave:1,turns:1.2,hold:.56});
  const b=at(main,.3); const small=curl(b[0],b[1],b[2]+.5,W*.17,{dir:1,wave:0,turns:1.05,hold:.3});
  const b2=at(main,.47); const leaf=curl(b2[0],b2[1],b2[2]-.55,W*.09,{dir:-1,wave:0,turns:.5,hold:.2});
  const e=main[main.length-1], e2=small[small.length-1];
  return compose(W,H,{strokes:[{P:main,w:swell(.5,o.fat||2.5)},{P:small,w:swell(.4,1.7)},{P:leaf,w:swell(.4,1.5)}],dots:[[e[0],e[1],1.5],[e2[0],e2[1],1.1],[cx+g-5,cy,1]],center:star(cx,cy,o.star||5.5)},{cls:"fg-fregio "+(o.cls||""),plain:o.plain,fill:o.fill}); }

/* ---- testata: l'ornamento grande sopra i titoli di pagina e in apertura dei capitoli ---- */
function testata(o){ o=o||{}; const W=o.w||320, H=o.h||74, cx=W/2, cy=H/2, g=17;
  const up=curl(cx+g,cy-2,-.32,W*.5,{dir:1,wave:.7,turns:1.45,hold:.5});
  const dn=curl(cx+g,cy+2,.32,W*.36,{dir:-1,wave:.6,turns:1.25,hold:.46});
  const b=at(up,.24); const tw=curl(b[0],b[1],b[2]-.7,W*.15,{dir:-1,wave:0,turns:.95,hold:.25});
  const b2=at(dn,.3); const tw2=curl(b2[0],b2[1],b2[2]+.75,W*.11,{dir:1,wave:0,turns:.85,hold:.25});
  const b3=at(up,.42); const fil=curl(b3[0],b3[1],b3[2]+.25,W*.2,{dir:-1,wave:.5,turns:.35,hold:.6});
  const ends=[up,dn,tw,tw2].map(P=>P[P.length-1]);
  const ring=`<circle cx="${cx}" cy="${cy}" r="12.5" fill="none" stroke="currentColor" stroke-width=".8"/><circle cx="${cx}" cy="${cy}" r="9.6" fill="none" stroke="currentColor" stroke-width=".5" stroke-dasharray="1 2.02"/>`;
  return compose(W,H,{strokes:[{P:up,w:swell(.5,3)},{P:dn,w:swell(.5,2.4)},{P:tw,w:swell(.4,1.8)},{P:tw2,w:swell(.4,1.6)},{P:fil,w:swell(.35,1.1)}],dots:ends.map((e,i)=>[e[0],e[1],i<2?1.7:1.2]),center:ring+star(cx,cy,7.2)},{cls:"fg-testata "+(o.cls||""),plain:o.plain,fill:o.fill,pen:10}); }

/* ---- finalino: chiude un capitolo o una pagina, si assottiglia verso il basso ---- */
function finalino(o){ o=o||{}; const W=o.w||170, H=o.h||66, cx=W/2, cy=16;
  const a=curl(cx+9,cy,.1,W*.5,{dir:1,wave:.8,turns:1.25,hold:.5});
  const b0=at(a,.2); const c=curl(b0[0],b0[1],b0[2]+1.0,W*.3,{dir:-1,wave:.3,turns:.95,hold:.4});
  const d=trace(s=>-(1-2*s)*1.1,H-cy-12,cx+2.6,cy+7,Math.PI/2+.16);
  const ends=[a,c].map(P=>P[P.length-1]);
  return compose(W,H,{strokes:[{P:a,w:swell(.5,2.5)},{P:c,w:swell(.4,1.9)},{P:d,w:swell(.4,1.6)}],dots:ends.map(e=>[e[0],e[1],1.3]),center:star(cx,cy,5)+diamond(cx,H-6,2.4,4.6)},{cls:"fg-finalino "+(o.cls||""),cy:cy,plain:o.plain,fill:o.fill}); }

/* ---- angolo: riccioli per i quattro angoli di una cornice (si disegna quello in alto a sinistra) ---- */
function angoloPaths(S){ S=S||72; const k=S/72, o=6*k;
  const a=curl(o,o,-.04,70*k,{dir:1,wave:.45,turns:1.05,hold:.52});
  const b=curl(o,o,Math.PI/2+.04,70*k,{dir:-1,wave:.45,turns:1.05,hold:.52});
  const c=curl(o+3*k,o+3*k,Math.PI/4,40*k,{dir:1,wave:0,turns:.9,hold:.3});
  const c2=curl(o+3*k,o+3*k,Math.PI/4,40*k,{dir:-1,wave:0,turns:.9,hold:.3});
  const pa=at(a,.3), pb=at(b,.3); const la=curl(pa[0],pa[1],pa[2]+.6,17*k,{dir:1,wave:0,turns:.5,hold:.2}), lb=curl(pb[0],pb[1],pb[2]-.6,17*k,{dir:-1,wave:0,turns:.5,hold:.2});
  return {strokes:[{P:a,w:swell(.5,2.6*k)},{P:b,w:swell(.5,2.6*k)},{P:c,w:swell(.4,1.8*k)},{P:c2,w:swell(.4,1.8*k)},{P:la,w:swell(.35,1.4*k)},{P:lb,w:swell(.35,1.4*k)}],dots:[[o,o,2.3*k]].concat([a,b,c,c2].map(P=>{ const e=P[P.length-1]; return [e[0],e[1],1.3*k]; }))}; }
function angoloInner(S){ const A=angoloPaths(S); return A.strokes.map(s=>`<path d="${ribbon(s.P,s.w)}"/>`).join("")+A.dots.map(d=>`<circle cx="${f1(d[0])}" cy="${f1(d[1])}" r="${d[2]}"/>`).join(""); }

/* ---- cornice: immagine per border-image (angoli a ricciolo, doppio filetto sui lati) ---- */
function cornice(o){ o=o||{}; const S=o.s||240, c=o.corner||72, col=o.fill||"#e6c486", a=o.alpha==null?.92:o.alpha, m=o.inset||6;
  const corner=angoloInner(o.curl||c); const T=(sx,sy,tx,ty)=>`<g transform="translate(${tx} ${ty}) scale(${sx} ${sy})">${corner}</g>`;
  const e=c+2; /* i filetti partono dove finisce il ricciolo */
  const rule=(x1,y1,x2,y2,w,op)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" fill="none"/>`;
  const sides=[[e,m,S-e,m],[e,S-m,S-e,S-m],[m,e,m,S-e],[S-m,e,S-m,S-e]].map(r=>rule(r[0],r[1],r[2],r[3],1,.85)).join("")+
    [[e,m+4,S-e,m+4],[e,S-m-4,S-e,S-m-4],[m+4,e,m+4,S-e],[S-m-4,e,S-m-4,S-e]].map(r=>rule(r[0],r[1],r[2],r[3],.5,.5)).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}"><g fill="${col}" fill-opacity="${a}">${T(1,1,0,0)}${T(-1,1,S,0)}${T(1,-1,0,S)}${T(-1,-1,S,S)}</g>${sides}</svg>`; }

/* ---- rosone: intreccio a guilloché, come sulle carte valori e sui frontespizi incisi ---- */
function rosone(o){ o=o||{}; const S=o.s||400, c=S/2, R=o.r||S*.47, n=o.n||12, m=o.m||5, rings=o.rings||7, col=o.stroke||"#e6c486";
  let d=""; for(let j=0;j<rings;j++){ const ph=j/rings*2*Math.PI/n*(o.twist==null?1:o.twist), amp=(o.amp||.17)*(1-.04*j), r0=R*(o.in||.62)+(R*(1-(o.in||.62))-R*amp)*.5; const N=360; const pts=[];
    for(let i=0;i<=N;i++){ const a=i/N*2*Math.PI; const rr=r0+R*amp*(Math.cos(n*a+ph*n)*.72+Math.cos(m*a-ph*m*1.7)*.28); pts.push(f1(c+Math.cos(a)*rr)+" "+f1(c+Math.sin(a)*rr)); } d+="M"+pts.join("L")+"Z"; }
  const tick=[]; const tn=o.ticks==null?72:o.ticks; for(let i=0;i<tn;i++){ const a=i/tn*2*Math.PI, r1=R*1.015, r2=R*(i%6===0?1.06:1.035); tick.push(`M${f1(c+Math.cos(a)*r1)} ${f1(c+Math.sin(a)*r1)}L${f1(c+Math.cos(a)*r2)} ${f1(c+Math.sin(a)*r2)}`); }
  const head=o.plain?`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-S*.04} ${-S*.04} ${S*1.08} ${S*1.08}" width="${S}" height="${S}">`:`<svg class="rosone ${o.cls||""}" viewBox="${-S*.04} ${-S*.04} ${S*1.08} ${S*1.08}" aria-hidden="true" focusable="false">`;
  return head+`<g fill="none" stroke="${col}"><path d="${d}" stroke-width="${o.sw||.55}" stroke-opacity="${o.op||.55}"/>${tn?`<path d="${tick.join("")}" stroke-width=".7" stroke-opacity=".6"/><circle cx="${c}" cy="${c}" r="${f1(R*1.075)}" stroke-width=".6" stroke-opacity=".5"/>`:""}<circle cx="${c}" cy="${c}" r="${f1(R*(o.in||.62)-R*.035)}" stroke-width=".6" stroke-opacity=".45"/></g></svg>`; }

const uri=svg=>"url(\"data:image/svg+xml,"+encodeURIComponent(svg).replace(/%20/g," ").replace(/%3D/g,"=").replace(/%3A/g,":").replace(/%2F/g,"/")+"\")";
const API={fregio,testata,finalino,cornice,rosone,angoloInner,star,uri,curl,trace,ribbon};
if(typeof module!=="undefined"&&module.exports) module.exports=API; else { root.MA=root.MA||{}; root.MA.fregi=API; }
})(typeof window!=="undefined"?window:globalThis);
