/* ===== MyAstro · Spazio 3D (WebGL, Three.js): una scena diversa per ogni mondo ===== */
(function(){
const SRC="js/vendor/three.min.js";
const MOBILE=innerWidth<760||matchMedia("(pointer:coarse)").matches;
const REDUCE=matchMedia("(prefers-reduced-motion: reduce)").matches;
let T,R,cam,cv,clock,cur=null,curType=null,running=true,intro=1;
const M={x:0,y:0,tx:0,ty:0}; let SC=0;
const MAP={galaxy:"home benvenuto profilo test sefossi giochi biblioteca crediti",zodiac:"zodiaco oroscopo tema",moon:"luna",planet:"pianeti elementi eventi suoni",nebula:"sogni veggenza domande anima olistica",binary:"coppia fiducia intimita sfide album capsula",tunnel:"futuro vitepassate live mattino",geometry:"cristalli mandala numerologia iching chakra fengshui archetipi rune mano",tarot:"tarocchi oracoli fortuna",plexus:"gruppo karma tradizioni storia scienza"};
const TYPE={}; Object.entries(MAP).forEach(([t,l])=>l.split(" ").forEach(p=>TYPE[p]=t));

function load(){ return new Promise((ok,ko)=>{ if(window.THREE) return ok(); const s=document.createElement("script"); s.src=SRC; s.onload=ok; s.onerror=ko; document.head.appendChild(s); }); }

/* ---------- materiali ---------- */
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n3(p);p*=2.03;a*=.5;}return v;}`;
function pointsMat(extra={}){ return new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{uT:{value:0},uPR:{value:R.getPixelRatio()},uA:{value:1}},
  vertexShader:`attribute float aSize;attribute vec3 aCol;attribute float aPh;uniform float uT;uniform float uPR;varying vec3 vC;varying float vTw;
  void main(){vC=aCol;vTw=.65+.35*sin(uT*1.7+aPh*6.283);vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uPR*(260./-mv.z);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec3 vC;varying float vTw;uniform float uA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);a*=a;gl_FragColor=vec4(vC*a*vTw*uA,a*uA);}`,...extra}); }
function cloud(n,fn){ const g=new T.BufferGeometry(),P=new Float32Array(n*3),C=new Float32Array(n*3),S=new Float32Array(n),H=new Float32Array(n); const c=new T.Color();
  for(let i=0;i<n;i++){ const o=fn(i,c); P.set(o.p,i*3); C.set([c.r,c.g,c.b],i*3); S[i]=o.s; H[i]=Math.random(); }
  g.setAttribute("position",new T.BufferAttribute(P,3)); g.setAttribute("aCol",new T.BufferAttribute(C,3)); g.setAttribute("aSize",new T.BufferAttribute(S,1)); g.setAttribute("aPh",new T.BufferAttribute(H,1)); return g; }
function stars(scene,n=MOBILE?2500:5000,r=420){ const m=pointsMat(); const g=cloud(n,(i,c)=>{ const u=Math.random()*2-1,a=Math.random()*6.283,rr=r*(.6+Math.random()*.4),s=Math.sqrt(1-u*u); c.setHSL(.08+Math.random()*.55,.25,.55+Math.random()*.4); return {p:[Math.cos(a)*s*rr,u*rr,Math.sin(a)*s*rr],s:.6+Math.random()*Math.random()*3.2}; });
  const p=new T.Points(g,m); scene.add(p); return m; }
function glow(col,size){ const cvs=document.createElement("canvas"); cvs.width=cvs.height=128; const x=cvs.getContext("2d"); const g=x.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,"rgba(255,255,255,1)"); g.addColorStop(.18,col); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=g; x.fillRect(0,0,128,128);
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cvs),blending:T.AdditiveBlending,depthWrite:false,transparent:true})); s.scale.set(size,size,1); return s; }

/* ---------- scene ---------- */
const B={};
B.galaxy=()=>{ const s=new T.Scene(),sm=stars(s); const n=MOBILE?26000:60000,arms=4; const inC=new T.Color("#ffdcae"),outC=new T.Color("#6d7ea6"),mid=new T.Color("#c9b48a");
  const m=pointsMat(); const g=cloud(n,(i,c)=>{ const r=Math.pow(Math.random(),1.6)*62, br=(i%arms)/arms*6.283, sp=r*.21; const rd=Math.pow(Math.random(),3)*(Math.random()<.5?1:-1)*(1+r*.12);
    const p=[Math.cos(br+sp)*r+rd*1.6,(Math.pow(Math.random(),3)*(Math.random()<.5?1:-1))*(5-r*.06)*1.1,Math.sin(br+sp)*r+rd*1.6]; const k=r/62; c.copy(inC).lerp(k<.5?mid:outC,k<.5?k*2:(k-.5)*2); if(Math.random()<.04) c.set("#ffffff"); return {p,s:.35+Math.random()*1.4}; });
  const G=new T.Points(g,m); G.rotation.x=.42; s.add(G); const core=glow("rgba(255,214,160,.55)",46); s.add(core); const core2=glow("rgba(255,240,215,.9)",12); s.add(core2);
  return {s,base:[0,20,74],look:[0,0,0],mats:[sm,m],u(t){ G.rotation.y=t*.035; const d=SC; cam.userData.target=[M.x*14,20-d*14,74-d*52]; }}; };
B.zodiac=()=>{ const s=new T.Scene(),sm=stars(s); const grp=new T.Group(); s.add(grp); const gl=["♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓"];
  gl.forEach((g,i)=>{ const c=document.createElement("canvas"); c.width=c.height=256; const x=c.getContext("2d"); x.fillStyle="#e6d9bd"; x.font="300 170px 'Cormorant Garamond', 'Segoe UI Symbol', 'Noto Sans Symbols 2', serif"; x.textAlign="center"; x.textBaseline="middle"; x.shadowColor="rgba(230,217,189,.8)"; x.shadowBlur=18; x.fillText(g+"\uFE0E",128,136);
    const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.9})); const a=i/12*6.283; sp.position.set(Math.cos(a)*24,0,Math.sin(a)*24); sp.scale.set(5,5,1); grp.add(sp); });
  const ring=(r,o)=>{ const g=new T.BufferGeometry().setFromPoints([...Array(257)].map((_,i)=>new T.Vector3(Math.cos(i/256*6.283)*r,0,Math.sin(i/256*6.283)*r))); const l=new T.Line(g,new T.LineBasicMaterial({color:0xc9b48a,transparent:true,opacity:o})); grp.add(l); };
  ring(19,.35); ring(29,.18); ring(30,.08);
  for(let i=0;i<12;i++){ const a=i/12*6.283+.2618; const g=new T.BufferGeometry().setFromPoints([new T.Vector3(Math.cos(a)*19,0,Math.sin(a)*19),new T.Vector3(Math.cos(a)*30,0,Math.sin(a)*30)]); grp.add(new T.Line(g,new T.LineBasicMaterial({color:0xc9b48a,transparent:true,opacity:.22}))); }
  const dust=pointsMat(); grp.add(new T.Points(cloud(MOBILE?3000:7000,(i,c)=>{ const a=Math.random()*6.283,r=19+Math.random()*11; c.set("#c9b48a").multiplyScalar(.5+Math.random()*.5); return {p:[Math.cos(a)*r,(Math.random()-.5)*1.6,Math.sin(a)*r],s:.3+Math.random()*.7}; }),dust));
  const sun=glow("rgba(255,210,150,.7)",22); s.add(sun); grp.rotation.x=.5;
  return {s,base:[0,6,56],look:[0,0,0],mats:[sm,dust],u(t){ grp.rotation.y=t*.06; grp.rotation.x=.5+M.y*.25; grp.rotation.z=M.x*.12; cam.userData.target=[0,6-SC*4,56-SC*16]; }}; };
B.moon=()=>{ const s=new T.Scene(),sm=stars(s); const f=(MA.ui&&MA.ui.moon)?MA.ui.moon().f:.5; const th=f*6.283;
  const mat=new T.ShaderMaterial({uniforms:{uL:{value:new T.Vector3(Math.sin(th),.08,-Math.cos(th)).normalize()},uT:{value:0}},
    vertexShader:`varying vec3 vN;varying vec3 vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:NOISE+`uniform vec3 uL;varying vec3 vN;varying vec3 vP;void main(){vec3 p=normalize(vP);float m=fbm(p*2.2);float mare=smoothstep(.45,.62,fbm(p*1.3+3.1));float cr=pow(fbm(p*9.),2.);
      vec3 al=mix(vec3(.78,.76,.72),vec3(.42,.42,.44),mare)*(.8+.4*m)-cr*.12;float d=max(dot(vN,uL),0.);float l=smoothstep(0.,.25,d)*d;vec3 col=al*(l*1.25+.015);gl_FragColor=vec4(pow(col,vec3(.9)),1.);}`});
  const moon=new T.Mesh(new T.SphereGeometry(11,MOBILE?96:160,MOBILE?96:160),mat); s.add(moon); const h=glow("rgba(200,210,230,.12)",48); h.position.z=-6; s.add(h);
  return {s,base:[0,0,40],look:[0,0,0],mats:[sm],u(t){ moon.rotation.y=t*.03+M.x*.3; moon.rotation.x=M.y*.15; cam.userData.target=[0,-SC*6,40-SC*10]; }}; };
B.planet=()=>{ const s=new T.Scene(),sm=stars(s); const L=new T.Vector3(1,.25,.6).normalize();
  const pm=new T.ShaderMaterial({uniforms:{uL:{value:L},uT:{value:0}},vertexShader:`varying vec3 vN;varying vec3 vP;varying vec3 vV;void main(){vN=normalize(mat3(modelMatrix)*normal);vP=position;vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:NOISE+`uniform vec3 uL;uniform float uT;varying vec3 vN;varying vec3 vP;varying vec3 vV;void main(){vec3 p=normalize(vP);float lat=p.y;float w=fbm(vec3(p.x*3.,lat*14.,p.z*3.+uT*.02));float b=sin(lat*22.+w*5.)*.5+.5;
      vec3 c=mix(vec3(.56,.47,.36),vec3(.86,.8,.68),b);c=mix(c,vec3(.6,.38,.26),smoothstep(.62,.8,fbm(p*5.+uT*.01))*.6);float d=max(dot(vN,uL),0.);float rim=pow(1.-max(dot(vN,vV),0.),3.);
      gl_FragColor=vec4(c*(d*1.15+.02)+vec3(.9,.8,.6)*rim*d*.5,1.);}`});
  const P=new T.Mesh(new T.SphereGeometry(12,MOBILE?96:160,MOBILE?96:160),pm); const grp=new T.Group(); grp.add(P); s.add(grp);
  const rm=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{},vertexShader:`varying vec2 vU;varying vec3 vW;void main(){vU=uv;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:NOISE+`varying vec3 vW;void main(){float r=length(vW.xz)/12.;float bands=n3(vec3(r*60.,0.,0.))*.7+.3;float a=smoothstep(1.35,1.45,r)*(1.-smoothstep(2.2,2.35,r))*bands;a*=1.-smoothstep(1.78,1.82,r)*(1.-smoothstep(1.86,1.9,r))*.85;gl_FragColor=vec4(vec3(.85,.78,.65)*a,a*.75);}`});
  const ring=new T.Mesh(new T.RingGeometry(16,29,256,1),rm); ring.rotation.x=-Math.PI/2; grp.add(ring); grp.rotation.z=.42; grp.rotation.x=.18;
  return {s,base:[-6,6,58],look:[0,0,0],mats:[sm],u(t){ pm.uniforms.uT.value=t; P.rotation.y=t*.05; grp.rotation.y=M.x*.35; grp.rotation.x=.18+M.y*.2; cam.userData.target=[-6,6-SC*8,58-SC*18]; }}; };
B.nebula=()=>{ const s=new T.Scene(),sm=stars(s); const mats=[];
  const mk=(z,sc,col1,col2,seed)=>{ const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0}},vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:NOISE+`uniform float uT;varying vec2 vU;void main(){vec2 p=vU*2.-1.;vec3 q=vec3(p*${sc.toFixed(2)},uT*.025+${seed.toFixed(1)});float w=fbm(q+fbm(q*1.7+uT*.01)*1.6);float e=1.-smoothstep(.35,1.,length(p));float a=pow(w,2.6)*e*1.6;
      vec3 c=mix(vec3(${col1}),vec3(${col2}),smoothstep(.3,.75,w));gl_FragColor=vec4(c*a,a);}`}); mats.push(m); const pl=new T.Mesh(new T.PlaneGeometry(150,150),m); pl.position.z=z; s.add(pl); return pl; };
  const a=mk(-40,1.6,".22,.16,.36",".75,.55,.5",1.), b=mk(-15,2.2,".12,.22,.3",".55,.6,.7",7.), c=mk(5,3.,".3,.12,.18",".85,.72,.6",13.);
  return {s,base:[0,0,62],look:[0,0,-20],mats:[sm],u(t){ mats.forEach(m=>m.uniforms.uT.value=t); a.position.x=M.x*2;b.position.x=M.x*5;c.position.x=M.x*9; a.position.y=M.y*2;b.position.y=M.y*4;c.position.y=M.y*7; cam.userData.target=[0,-SC*5,62-SC*30]; }}; };
B.binary=()=>{ const s=new T.Scene(),sm=stars(s); const A=glow("rgba(255,214,170,.85)",9),Bs=glow("rgba(240,190,190,.85)",8); s.add(A,Bs); const ha=glow("rgba(255,200,150,.25)",30),hb=glow("rgba(230,170,180,.25)",28); s.add(ha,hb);
  const N=MOBILE?1400:2600; const g=new T.BufferGeometry(); const P=new Float32Array(N*3),C=new Float32Array(N*3),S=new Float32Array(N),H=new Float32Array(N); g.setAttribute("position",new T.BufferAttribute(P,3)); g.setAttribute("aCol",new T.BufferAttribute(C,3)); g.setAttribute("aSize",new T.BufferAttribute(S,1)); g.setAttribute("aPh",new T.BufferAttribute(H,1));
  const m=pointsMat(); const pts=new T.Points(g,m); s.add(pts); let k=0; const disk=pointsMat();
  s.add(new T.Points(cloud(MOBILE?4000:9000,(i,c)=>{ const a=Math.random()*6.283,r=10+Math.pow(Math.random(),.6)*22; c.setHSL(.06+Math.random()*.05,.35,.45+Math.random()*.25); return {p:[Math.cos(a)*r,(Math.random()-.5)*(1+r*.05),Math.sin(a)*r],s:.3+Math.random()*.8}; }),disk));
  return {s,base:[0,14,46],look:[0,0,0],mats:[sm,m,disk],u(t,dt){ const a=t*.55; const pa=[Math.cos(a)*6,Math.sin(a*.5)*.6,Math.sin(a)*6], pb=[-pa[0]*1.1,-pa[1],-pa[2]*1.1]; A.position.set(...pa); Bs.position.set(...pb); ha.position.copy(A.position); hb.position.copy(Bs.position);
    for(let j=0;j<4;j++){ const src=j%2?pb:pa, col=j%2?[.95,.72,.74]:[1,.84,.66]; const i=k%N; P[i*3]=src[0]+(Math.random()-.5)*.5;P[i*3+1]=src[1]+(Math.random()-.5)*.5;P[i*3+2]=src[2]+(Math.random()-.5)*.5; C.set(col,i*3); S[i]=.6+Math.random(); k++; }
    for(let i=0;i<N;i++){ S[i]*=.992; } g.attributes.position.needsUpdate=true; g.attributes.aCol.needsUpdate=true; g.attributes.aSize.needsUpdate=true; s.rotation.y=t*.03+M.x*.4; s.rotation.x=M.y*.2; cam.userData.target=[0,14-SC*8,46-SC*14]; }}; };
B.tunnel=()=>{ const s=new T.Scene(); const N=MOBILE?1400:3000; const P=new Float32Array(N*6),Z=new Float32Array(N); const g=new T.BufferGeometry(); g.setAttribute("position",new T.BufferAttribute(P,3));
  const R0=[]; for(let i=0;i<N;i++){ const a=Math.random()*6.283,r=4+Math.random()*26; R0.push([Math.cos(a)*r,Math.sin(a)*r]); Z[i]=-Math.random()*400; }
  const m=new T.LineBasicMaterial({color:0xe6d9bd,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}); const L=new T.LineSegments(g,m); s.add(L); const end=glow("rgba(230,215,190,.5)",60); end.position.z=-380; s.add(end);
  return {s,base:[0,0,30],look:[0,0,-100],mats:[],u(t,dt){ const sp=(40+SC*160)*dt; for(let i=0;i<N;i++){ Z[i]+=sp; if(Z[i]>30) Z[i]-=430; const [x,y]=R0[i]; const len=1.5+sp*3; P.set([x,y,Z[i],x,y,Z[i]-len],i*6); } g.attributes.position.needsUpdate=true; s.rotation.z=t*.05; cam.userData.target=[M.x*6,M.y*4,30]; }}; };
B.geometry=()=>{ const s=new T.Scene(),sm=stars(s); const grp=new T.Group(); s.add(grp); const parts=[];
  [[new T.IcosahedronGeometry(15,0),.5],[new T.DodecahedronGeometry(11,0),.32],[new T.OctahedronGeometry(7,0),.55],[new T.IcosahedronGeometry(21,1),.12]].forEach(([geo,o],i)=>{ const l=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:0xe6d9bd,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false})); grp.add(l); parts.push(l);
    const pm=pointsMat(); const pos=geo.attributes.position; const seen=new Set(),arr=[]; for(let j=0;j<pos.count;j++){ const k=[pos.getX(j),pos.getY(j),pos.getZ(j)].map(v=>v.toFixed(2)).join(); if(!seen.has(k)){seen.add(k);arr.push([pos.getX(j),pos.getY(j),pos.getZ(j)]);} }
    l.add(new T.Points(cloud(arr.length,(j,c)=>{ c.set("#ffe9c8"); return {p:arr[j],s:2.2}; }),pm)); });
  const core=glow("rgba(255,225,180,.6)",14); grp.add(core);
  return {s,base:[0,0,62],look:[0,0,0],mats:[sm],u(t){ parts.forEach((p,i)=>{ p.rotation.y=t*(.08+i*.05)*(i%2?-1:1); p.rotation.x=t*(.05+i*.03); }); grp.rotation.y=M.x*.5; grp.rotation.x=M.y*.3; core.scale.setScalar(14+Math.sin(t*1.3)*1.5); cam.userData.target=[0,-SC*6,62-SC*20]; }}; };
B.tarot=()=>{ const s=new T.Scene(),sm=stars(s); const grp=new T.Group(); s.add(grp); const ld=new T.TextureLoader();
  const back=(()=>{ const c=document.createElement("canvas"); c.width=256;c.height=420; const x=c.getContext("2d"); x.fillStyle="#0d0d10"; x.fillRect(0,0,256,420); x.strokeStyle="#c9b48a"; x.lineWidth=2; x.strokeRect(12,12,232,396); x.strokeRect(20,20,216,380); x.beginPath(); x.arc(128,210,46,0,7); x.stroke(); x.beginPath(); for(let i=0;i<8;i++){const a=i/8*6.283; x.moveTo(128,210); x.lineTo(128+Math.cos(a)*80,210+Math.sin(a)*80);} x.globalAlpha=.4; x.stroke(); return new T.CanvasTexture(c); })();
  const cards=[]; for(let i=0;i<22;i++){ const fm=new T.MeshBasicMaterial({color:0x1a1a1f,side:T.FrontSide}); if(MA.TAROT_IMG) ld.load(`img/tarot/M${i}.jpg`,tx=>{ fm.map=tx; fm.color.set(0xb8b2a6); fm.needsUpdate=true; },undefined,()=>{});
    const geo=new T.PlaneGeometry(5,8.6); const f=new T.Mesh(geo,fm), b=new T.Mesh(geo,new T.MeshBasicMaterial({map:back,side:T.BackSide})); const c=new T.Group(); c.add(f,b);
    const a=i/22*6.283; c.userData={a,y:(i-11)*1.15}; grp.add(c); cards.push(c); }
  return {s,base:[0,2,44],look:[0,0,0],mats:[sm],u(t){ cards.forEach((c,i)=>{ const a=c.userData.a+t*.12; c.position.set(Math.cos(a)*20,c.userData.y*.55+Math.sin(t*.6+i)*.5,Math.sin(a)*20); c.lookAt(0,c.position.y,0); c.rotateY(Math.PI); }); grp.rotation.x=.15+M.y*.25; grp.rotation.y=M.x*.4; cam.userData.target=[0,2-SC*10,44-SC*12]; }}; };
B.plexus=()=>{ const s=new T.Scene(),sm=stars(s); const n=MOBILE?160:280, R=16; const pts=[]; for(let i=0;i<n;i++){ const y=1-2*(i+.5)/n, r=Math.sqrt(1-y*y), a=i*2.39996; pts.push(new T.Vector3(Math.cos(a)*r*R,y*R,Math.sin(a)*r*R)); }
  const seg=[]; for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) if(pts[i].distanceTo(pts[j])<R*.33) seg.push(pts[i],pts[j]);
  const grp=new T.Group(); s.add(grp); grp.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(seg),new T.LineBasicMaterial({color:0xc9b48a,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false})));
  const pm=pointsMat(); grp.add(new T.Points(cloud(n,(i,c)=>{ c.set(Math.random()<.1?"#ffffff":"#e6d9bd"); return {p:[pts[i].x,pts[i].y,pts[i].z],s:1+Math.random()*2.2}; }),pm)); const at=glow("rgba(200,190,170,.12)",60); s.add(at);
  return {s,base:[0,4,52],look:[0,0,0],mats:[sm,pm],u(t){ grp.rotation.y=t*.07+M.x*.5; grp.rotation.x=M.y*.3; cam.userData.target=[0,4-SC*6,52-SC*16]; }}; };

/* ---------- motore ---------- */
let lw=0,lh=0; function size(){ if(!R) return; const w=innerWidth, h=MOBILE?Math.max(innerHeight,lh&&Math.abs(w-lw)<2?lh:0):innerHeight; if(w===lw&&h===lh) return; lw=w; lh=h; R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }
function dispose(sc){ sc.s.traverse(o=>{ o.geometry&&o.geometry.dispose(); const m=o.material; if(m){ (Array.isArray(m)?m:[m]).forEach(x=>{ x.map&&x.map.dispose(); x.dispose(); }); } }); }
function show(type){ if(!R||type===curType) return; curType=type; cv.classList.remove("on");
  setTimeout(()=>{ if(cur) dispose(cur); cur=B[type](); const b=cur.base; cam.position.set(b[0]*1.3,b[1]*1.6+6,b[2]*1.55); cam.userData.target=b.slice(); cam.userData.look=new T.Vector3(...cur.look); intro=0; cv.classList.add("on"); },cur?450:0); }
let last=0;
function loop(now){ requestAnimationFrame(loop); if(!running||!cur||document.hidden) return; const ov=document.querySelector(".runner,.night,.fullblack,#m2.on"); if(ov) return;
  const dt=Math.min(.05,(now-last)/1000||.016); last=now; if(MOBILE&&SC>1.2&&(now|0)%2) return;
  const t=clock.getElapsedTime(); M.x+=(M.tx-M.x)*.04; M.y+=(M.ty-M.y)*.04; intro=Math.min(1,intro+dt*.4);
  cur.mats&&cur.mats.forEach(m=>m.uniforms&&m.uniforms.uT&&(m.uniforms.uT.value=t)); cur.u(t,dt);
  const tg=cam.userData.target||cur.base; const e=REDUCE?1:.02+.05*(1-intro); cam.position.x+=(tg[0]-cam.position.x)*e; cam.position.y+=(tg[1]-cam.position.y)*e; cam.position.z+=(tg[2]-cam.position.z)*e; cam.lookAt(cam.userData.look);
  R.render(cur.s,cam); }
MA.space={ go(page){ if(!R) return; show(TYPE[page]||"galaxy"); }, ready:false };
load().then(()=>{ T=THREE; cv=document.createElement("canvas"); cv.id="gl"; document.body.prepend(cv);
  try{ R=new T.WebGLRenderer({canvas:cv,antialias:!MOBILE,powerPreference:"high-performance"}); }catch(e){ cv.remove(); return; }
  R.setPixelRatio(Math.min(devicePixelRatio,MOBILE?1:1.5)); R.setClearColor(0x050506,1); cam=new T.PerspectiveCamera(55,1,.1,3000); clock=new T.Clock(); size(); addEventListener("resize",size);
  addEventListener("pointermove",e=>{ M.tx=e.clientX/innerWidth*2-1; M.ty=e.clientY/innerHeight*2-1; },{passive:true});
  addEventListener("deviceorientation",e=>{ if(e.gamma==null) return; if(!/^(galaxy|zodiac|moon|planet|nebula|binary)$/.test(curType)){ M.tx=0; M.ty=0; return; } M.tx=Math.max(-1,Math.min(1,e.gamma/30)); M.ty=Math.max(-1,Math.min(1,(e.beta-45)/30)); },{passive:true});
  let scT=false,lastO=""; const sc=()=>{ if(scT) return; scT=true; requestAnimationFrame(()=>{ scT=false; SC=Math.min(1.5,scrollY/innerHeight); const o=cv.classList.contains("on")?(Math.round(Math.max(.28,1-SC*.6)*20)/20).toFixed(2):""; if(o!==lastO){ lastO=o; cv.style.opacity=o; } }); }; addEventListener("scroll",sc,{passive:true});
  document.body.classList.add("has3d"); MA.space.ready=true; const p=(location.hash.replace(/^#\/?/,"")||"home").split("/")[0]; show(TYPE[p]||"galaxy"); requestAnimationFrame(loop); }).catch(()=>{});
})();
