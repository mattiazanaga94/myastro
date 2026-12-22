/* ===== MyAstro 2027 · Etere: lo sfondo vivo =====
   Un solo canvas WebGL, disegnato a bassa risoluzione: nebulosa che respira,
   una figura diversa per ogni mondo, colore che cambia con la sezione.
   Le stelle sono un secondo canvas disegnato una volta sola. Niente librerie. */
(function(){
const REDUCE=matchMedia("(prefers-reduced-motion: reduce)").matches;
const wrap=document.createElement("div"); wrap.className="x-aether"; wrap.setAttribute("aria-hidden","true");
wrap.innerHTML='<canvas class="x-ae-gl"></canvas><canvas class="x-ae-stars"></canvas><i class="x-ae-shoot"></i>';
document.body.insertBefore(wrap,document.body.firstChild);
const cv=wrap.querySelector(".x-ae-gl"), st=wrap.querySelector(".x-ae-stars"), shoot=wrap.querySelector(".x-ae-shoot");

/* ---------- stelle: disegnate una volta ---------- */
function rng(s){ return ()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,(s^s>>>14)>>>0)/4294967296); }
let sw=0, sh=0;
function stars(){ const w=innerWidth, h=Math.max(innerHeight,screen.height||0); if(Math.abs(w-sw)<2&&Math.abs(h-sh)<160) return; sw=w; sh=h;
  const d=Math.min(devicePixelRatio||1,2); st.width=w*d; st.height=h*d; st.style.height=h+"px"; const c=st.getContext("2d"); c.setTransform(d,0,0,d,0,0); c.clearRect(0,0,w,h);
  const r=rng(2027), n=Math.round(Math.min(520,w*h/2600));
  for(let i=0;i<n;i++){ const x=r()*w, y=r()*h, m=r(), s=m<.955?.3+r()*.65:1.1+r()*.7, a=.22+r()*.55; const t=r();
    c.fillStyle=t<.7?`rgba(236,232,255,${a})`:t<.88?`rgba(255,226,190,${a})`:`rgba(180,205,255,${a})`; c.beginPath(); c.arc(x,y,s,0,6.283); c.fill();
    if(s>1.55){ const g=c.createRadialGradient(x,y,0,x,y,s*7); g.addColorStop(0,"rgba(255,244,226,.32)"); g.addColorStop(1,"rgba(255,244,226,0)"); c.fillStyle=g; c.beginPath(); c.arc(x,y,s*7,0,6.283); c.fill();
      c.strokeStyle="rgba(255,244,226,.22)"; c.lineWidth=.5; c.beginPath(); c.moveTo(x-s*3.2,y); c.lineTo(x+s*3.2,y); c.moveTo(x,y-s*3.2); c.lineTo(x,y+s*3.2); c.stroke(); } } }
stars(); addEventListener("resize",stars,{passive:true});

/* ---------- una stella cadente ogni tanto ---------- */
if(!REDUCE){ const fire=()=>{ if(!document.hidden){ shoot.style.setProperty("--x",(8+Math.random()*70)+"%"); shoot.style.setProperty("--y",(4+Math.random()*34)+"%"); shoot.classList.remove("go"); void shoot.offsetWidth; shoot.classList.add("go"); } setTimeout(fire,14000+Math.random()*22000); }; setTimeout(fire,6000); }

/* ---------- nebulosa ---------- */
const VS="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uR,uC;uniform float uT,uM,uN,uS,uK,uV,uP;uniform vec3 uA,uB,uA2,uB2;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float fig(float m,vec2 uv,float t){
  float r=length(uv),a=atan(uv.y,uv.x),f=0.;
  if(m<.5){ f=pow(fbm(uv*2.2+vec2(t*.6,-t*.4)),3.)*1.4*exp(-r*1.2); }
  else if(m<1.5){ vec2 q=vec2(uv.x,uv.y*1.9+.1);float rr=length(q),aa=atan(q.y,q.x);float arm=.5+.5*cos(2.*aa-log(rr+.02)*4.6+t*1.6);f=pow(arm,3.)*exp(-rr*2.6)*1.5+exp(-rr*rr*30.)*1.6; }
  else if(m<2.5){ float w=fbm(vec2(uv.x*1.6+t*.5,t*.3));float y=uv.y-.18+w*.28;f=(exp(-y*y*26.)*(.55+.45*fbm(vec2(uv.x*7.,t*1.2)))+exp(-(y+.3)*(y+.3)*40.)*.4*fbm(vec2(uv.x*5.+3.,t)))*1.25; }
  else if(m<3.5){ vec2 c=vec2(cos(t*1.3),sin(t*1.3)*.45)*.2;float d1=length(uv-c),d2=length(uv+c);f=exp(-d1*d1*46.)*1.5+exp(-d2*d2*70.)*1.2+exp(-r*r*5.)*.35*(.6+.4*sin(a*2.-t*2.)); }
  else if(m<4.5){ float s=fbm(vec2(a*5.,r*2.4-t*2.2));f=pow(s,2.4)*smoothstep(.04,.6,r)*1.4*exp(-r*.9)+exp(-r*r*40.)*.9; }
  else if(m<5.5){ f=(.5+.5*sin(r*26.-t*5.))*exp(-r*3.)*.9+exp(-r*r*22.)*.8; }
  else { float y=uv.y+.62;float g=exp(-y*y*5.)*1.1;float ray=.5+.5*sin(atan(uv.x,y+.5)*13.+fbm(uv*2.+t)*3.);f=g*(.62+.38*ray); }
  return f; }
void main(){
  float mn=min(uR.x,uR.y);vec2 uv=(gl_FragCoord.xy-.5*uR)/mn;uv.y-=.16-uS*.22;
  float t=uT*.05;
  vec3 A=mix(uA,uA2,uK),B=mix(uB,uB2,uK);
  vec2 q=uv*1.15;vec2 w=vec2(fbm(q+vec2(t,0.)),fbm(q+vec2(4.2,-t)));
  float c=fbm(q*1.5+w*1.5);float c2=fbm(q*3.2-w*1.1+7.3);
  float y=gl_FragCoord.y/uR.y;
  vec3 col=mix(vec3(.012,.014,.036),vec3(.028,.03,.085),y);
  col+=A*pow(c,3.2)*.62;col+=B*pow(c2,4.)*.3*smoothstep(.25,.85,c);
  float f=mix(fig(uM,uv,t),fig(uN,uv,t),uK);
  col+=mix(A,vec3(1.,.92,.82),.35)*f*.34;
  col*=1.-.42*dot(uv,uv);
  col*=1.-uS*.62;
  col+=(B*pow(c2,3.)*.22+mix(A,vec3(1.,.92,.82),.5)*f*.2)*uV;
  vec2 pc=uv-uC;col+=vec3(1.,.88,.74)*exp(-dot(pc,pc)*5.)*.3*uP;
  col+=(h(gl_FragCoord.xy+fract(uT))-.5)*.012;
  gl_FragColor=vec4(max(col,0.),1.);
}`;
let gl=null, U={}, raf=0, last=0, t0=performance.now();
const S={A:[.3,.25,.7],B:[.7,.4,.5],A2:[.3,.25,.7],B2:[.7,.4,.5],M:1,N:1,K:1,scroll:0,vel:0,pulse:0,cx:0,cy:0,lastY:0};
function init(){ try{ gl=cv.getContext("webgl",{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:"low-power",preserveDrawingBuffer:false}); }catch(e){ gl=null; }
  if(!gl){ wrap.classList.add("no-gl"); return false; }
  const sh=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  try{ const p=gl.createProgram(); gl.attachShader(p,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error("link"); gl.useProgram(p);
    const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); const l=gl.getAttribLocation(p,"p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
    ["uR","uC","uT","uM","uN","uS","uK","uV","uP","uA","uB","uA2","uB2"].forEach(k=>U[k]=gl.getUniformLocation(p,k)); }
  catch(e){ console.warn("Etere: sfondo statico",e); gl=null; wrap.classList.add("no-gl"); return false; }
  cv.addEventListener("webglcontextlost",e=>{ e.preventDefault(); stop(); });
  cv.addEventListener("webglcontextrestored",()=>{ U={}; if(init()){ size(true); kick(); } });
  return true; }
let cw=0, ch=0;
function size(force){ if(!gl) return; const w=innerWidth, h=innerHeight; if(!force&&Math.abs(w-cw)<2&&Math.abs(h-ch)<140) return; cw=w; ch=h;
  /* mai più di ~130mila pixel: leggero anche sui telefoni vecchi */
  const k=Math.min(1,Math.sqrt(130000/(w*h))); cv.width=Math.max(2,Math.round(w*k)); cv.height=Math.max(2,Math.round(h*k)); gl.viewport(0,0,cv.width,cv.height); }
function draw(now){ if(!gl) return; const t=(now-t0)/1000;
  const e=S.K*S.K*(3-2*S.K);
  gl.uniform2f(U.uR,cv.width,cv.height); gl.uniform1f(U.uT,t); gl.uniform1f(U.uM,S.M); gl.uniform1f(U.uN,S.N); gl.uniform1f(U.uK,e); gl.uniform1f(U.uS,S.scroll); gl.uniform1f(U.uV,S.vel); gl.uniform1f(U.uP,S.pulse); gl.uniform2f(U.uC,S.cx,S.cy);
  gl.uniform3fv(U.uA,S.A); gl.uniform3fv(U.uB,S.B); gl.uniform3fv(U.uA2,S.A2); gl.uniform3fv(U.uB2,S.B2);
  gl.drawArrays(gl.TRIANGLES,0,3); }
/* la posizione si legge solo quando la pagina scorre, mai dentro al disegno: niente ricalcoli forzati */
let sY=0, vH=innerHeight||800; addEventListener("scroll",()=>{ sY=scrollY; },{passive:true}); addEventListener("resize",()=>{ vH=innerHeight||800; },{passive:true});
/* Un fotogramma per ogni fotogramma dello schermo mentre succede qualcosa (cambio pagina, scorrimento, tocco): così la luce
   si muove fluida anche sugli schermi a 120 e 144 Hz. Da fermo il cielo deriva lentissimo e si ridisegna circa 30 volte al secondo.
   Tutto sul tempo dello schermo (requestAnimationFrame), mai su un timer: i timer arrivano a scatti. */
let drawn=0;
function loop(now){ raf=requestAnimationFrame(loop); const dt=Math.min(64,now-last||16.7), f=dt/33.3; last=now;
  const y=Math.min(1,Math.max(0,sY/(vH*1.2))); S.scroll+=(y-S.scroll)*(1-Math.pow(.8,f));
  /* lo scorrimento veloce accende appena il cielo; ogni tocco lascia un bagliore che si spegne */
  const dy=Math.abs(sY-S.lastY)/f; S.lastY=sY; S.vel+=(Math.min(1,dy/90)-S.vel)*(1-Math.pow(.82,f)); if(S.pulse>.002) S.pulse*=Math.pow(.9,f); else S.pulse=0;
  if(S.K<1) S.K=Math.min(1,S.K+.035*f);
  const busy=S.K<1||S.vel>.02||S.pulse>0||Math.abs(y-S.scroll)>.004;
  if(busy||now-drawn>30){ drawn=now; draw(now); } }
function kick(){ if(!gl) return; if(REDUCE){ S.K=1; draw(performance.now()); return; } if(!raf){ last=0; raf=requestAnimationFrame(loop); } }
function stop(){ cancelAnimationFrame(raf); raf=0; }
document.addEventListener("visibilitychange",()=>{ document.hidden?stop():kick(); });
addEventListener("resize",()=>{ size(); if(REDUCE) kick(); },{passive:true});

/* colore OKLCH -> RGB lineare, per accordare lo sfondo al mondo */
function oklch(L,C,H){ const a=C*Math.cos(H*Math.PI/180), b=C*Math.sin(H*Math.PI/180); const l=(L+.3963377774*a+.2158037573*b)**3, m=(L-.1055613458*a-.0638541728*b)**3, s=(L-.0894841775*a-1.291485548*b)**3;
  return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>Math.max(0,Math.min(1,v))); }
MA.aether={
  go(W){ const A=oklch(.62,.2,W.hue), B=oklch(.7,.16,(W.hue+70)%360);
    if(gl){ const e=S.K*S.K*(3-2*S.K); S.A=S.A.map((v,i)=>v+(S.A2[i]-v)*e); S.B=S.B.map((v,i)=>v+(S.B2[i]-v)*e); S.M=e>.5?S.N:S.M; }
    S.A2=A; S.B2=B; S.N=W.mode; S.K=REDUCE?1:0; wrap.style.setProperty("--hue",W.hue); kick(); },
  /* un bagliore nel punto toccato (coordinate dello schermo) */
  pulse(x,y,k){ if(!gl||REDUCE) return; const mn=Math.min(innerWidth,innerHeight); S.cx=(x-innerWidth/2)/mn; S.cy=(innerHeight/2-y)/mn-.16+S.scroll*.22; S.pulse=Math.min(1,k||1); kick(); },
  pause:stop, resume:kick };
if(init()){ size(true); kick(); }
})();
