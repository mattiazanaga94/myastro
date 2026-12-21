/* ===== Intro immersiva: all'apertura dell'app e al rientro dopo una pausa =====
   1) soglia: cielo vivo, logo, "Tocca per entrare" (il tocco accende anche la musica)
   2) viaggio: salto tra le stelle, nebulosa, anello dello zodiaco, saluto personale
   3) apertura a iride sulla pagina */
(function(){
const U=MA.ui, KEY="myastro.introAt", AWAY=4*60*1000;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
let el=null, raf=0, running=false;

function greet(){ const h=new Date().getHours(); return h<5?"Buona notte":h<13?"Buongiorno":h<18?"Buon pomeriggio":"Buonasera"; }
function info(){ const S=U.S(), p=S&&S.profile?U.person(S.profile):null, m=U.moon();
  return {name:p?p.name:"", sign:p?p.z:null, moon:m.name, ill:m.ill}; }

function build(){
  const i=info(); const Z=MA.zodiac||[];
  el=document.createElement("div"); el.id="intro"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","Introduzione");
  el.innerHTML=`<div class="in-divine"><div class="in-rays"></div><div class="in-halo"></div></div><div class="in-photo" style="background-image:url('${new URL("img/bg2/notte.jpg",location.href).href}')"></div>
   <canvas class="in-cv"></canvas><div class="in-grain"></div><div class="in-vig"></div>
   <div class="in-gate">
     <div class="in-star"><i class="h"></i><i class="v"></i><i class="d1"></i><i class="d2"></i><b></b></div>
     <h1 class="in-logo">${"MYASTRO".split("").map((c,k)=>`<span style="--k:${k}">${c}</span>`).join("")}</h1>
     <p class="in-sub">Il cielo che ti somiglia</p>
     <button class="in-enter" type="button"><span>Tocca per entrare</span></button>
     <p class="in-hint">con suono · consigliate le cuffie</p>
   </div>
   <div class="in-story">
     <p class="in-l in-l1">${greet()}${i.name?", "+U.esc(i.name):""}</p>
     <p class="in-l in-l2">${i.sign?U.esc(i.sign.name)+" ti aspetta":"Le stelle ti aspettano"}</p>
     <p class="in-l in-l3">${U.esc(i.moon)} · ${i.ill}% di luce</p>
   </div>
   <button class="in-skip" type="button">Salta</button>`;
  document.body.appendChild(el); document.body.classList.add("intro-on");
  return {i,Z};
}

function start(){
  if(running||document.getElementById("intro")) return; running=true;
  const {i,Z}=build(); const cv=el.querySelector(".in-cv"), c=cv.getContext("2d");
  let W,H,D=Math.min(devicePixelRatio||1,innerWidth<760?1.5:2);
  const size=()=>{ W=innerWidth; H=innerHeight; cv.width=W*D; cv.height=H*D; c.setTransform(D,0,0,D,0,0); };
  size(); addEventListener("resize",size);
  // stelle in 3D semplice
  const N=innerWidth<760?520:900; const st=[...Array(N)].map(()=>({x:(Math.random()-.5)*2,y:(Math.random()-.5)*2,z:Math.random(),h:Math.random()<.12?38:Math.random()<.2?210:0}));
  let phase="gate", t0=performance.now(), tp=t0, speed=.0009;
  const glyphs=Z.map(z=>(z.glyph||"").replace(/\uFE0F/g,"")+"\uFE0E");
  const mySign=i.sign?Z.findIndex(z=>z.id===i.sign.id):-1;

  function frame(now){
    const t=(now-t0)/1000, tt=(now-tp)/1000; raf=requestAnimationFrame(frame);
    // velocità: lenta in soglia, salto nel viaggio, poi rallenta
    if(phase==="gate") speed+=( .0009-speed)*.05;
    else if(phase==="warp") speed=Math.min(.05,.0009+Math.pow(tt,2.2)*.03);
    else speed+=(.0016-speed)*.06;
    c.globalCompositeOperation="destination-out"; c.fillStyle=phase==="warp"?"rgba(0,0,0,.28)":"rgba(0,0,0,.55)"; c.fillRect(0,0,W,H); c.globalCompositeOperation="source-over";
    const cx=W/2, cy=H/2, F=Math.min(W,H)*.9;
    for(const s of st){ const pz=s.z; s.z-=speed; if(s.z<=.01){ s.z=1; s.x=(Math.random()-.5)*2; s.y=(Math.random()-.5)*2; continue; }
      const x=cx+s.x/s.z*F*.5, y=cy+s.y/s.z*F*.5, px=cx+s.x/pz*F*.5, py=cy+s.y/pz*F*.5;
      const a=Math.min(1,(1-s.z)*1.4), r=Math.max(.4,(1-s.z)*1.9);
      c.strokeStyle=s.h?`hsla(${s.h},70%,80%,${a})`:`rgba(240,232,214,${a})`; c.lineWidth=r; c.lineCap="round";
      c.beginPath(); c.moveTo(px,py); c.lineTo(x+(x===px?.1:0),y); c.stroke(); }
    // nucleo luminoso
    const g=c.createRadialGradient(cx,cy,0,cx,cy,F*.45); const pul=.5+.5*Math.sin(t*1.3);
    const core=phase==="warp"?Math.min(1,tt/1.6):phase==="ring"?Math.max(.35,1-tt*.6):.25+pul*.08;
    g.addColorStop(0,`rgba(255,236,200,${.55*core})`); g.addColorStop(.25,`rgba(200,150,255,${.16*core})`); g.addColorStop(1,"rgba(0,0,0,0)");
    c.fillStyle=g; c.fillRect(0,0,W,H);
    // anello dello zodiaco in prospettiva
    if(phase==="ring"&&glyphs.length){ const k=Math.min(1,tt/1.2), R=Math.min(W*.42,H*.3,340)*(1+.2*(1-k)), rot=tt*.35;
      c.save(); c.translate(cx,cy); c.globalAlpha=k;
      c.strokeStyle="rgba(230,217,189,.35)"; c.lineWidth=1; c.beginPath(); c.ellipse(0,0,R,R*.34,0,0,7); c.stroke();
      c.beginPath(); c.ellipse(0,0,R*1.08,R*.37,0,0,7); c.strokeStyle="rgba(230,217,189,.12)"; c.stroke();
      c.textAlign="center"; c.textBaseline="middle";
      glyphs.map((gl,n)=>{ const a=rot+n/12*Math.PI*2; return {gl,n,x:Math.cos(a)*R,y:Math.sin(a)*R*.34,d:Math.sin(a)}; }).sort((a,b)=>a.d-b.d).forEach(o=>{
        const sc=.75+.45*(o.d+1)/2, me=o.n===mySign; c.globalAlpha=k*(.35+.65*(o.d+1)/2);
        c.font=`${Math.round((me?30:20)*sc)}px "Cormorant Garamond",serif`; c.fillStyle=me?"#f3dfb0":"#e6d9bd";
        if(me){ c.shadowColor="rgba(243,223,176,.9)"; c.shadowBlur=18; } c.fillText(o.gl,o.x,o.y); c.shadowBlur=0; });
      c.restore(); }
  }
  raf=requestAnimationFrame(frame);

  const go=()=>{ if(phase!=="gate") return; phase="warp"; tp=performance.now(); el.classList.add("warp");
    try{ MA.audio.on||MA.audio.start(); MA.audio.sfx&&MA.audio.sfx("magic"); }catch(e){}
    if(navigator.vibrate) try{ navigator.vibrate(18); }catch(e){}
    setTimeout(()=>{ phase="ring"; tp=performance.now(); el.classList.add("ring"); try{ MA.audio.sfx("win"); }catch(e){} }, reduce?200:1900);
    setTimeout(finish, reduce?1800:6400); };
  const finish=()=>{ if(!el||el.classList.contains("out")) return; el.classList.add("out"); sessionStorage.setItem(KEY,Date.now());
    setTimeout(()=>{ cancelAnimationFrame(raf); removeEventListener("resize",size); el&&el.parentNode&&el.parentNode.removeChild(el); el=null; running=false; document.body.classList.remove("intro-on"); },1100); };
  el.querySelector(".in-enter").addEventListener("click",go);
  el.querySelector(".in-gate").addEventListener("click",e=>{ if(!e.target.closest(".in-enter")) go(); });
  el.querySelector(".in-skip").addEventListener("click",e=>{ e.stopPropagation(); try{ MA.audio.on||MA.audio.start(); }catch(x){} finish(); });
  addEventListener("keydown",function k(e){ if(!el){ removeEventListener("keydown",k); return; } if(e.key==="Enter"||e.key===" ") go(); if(e.key==="Escape") finish(); });
}

/* quando mostrarla: a ogni apertura e al rientro dopo qualche minuto fuori */
const S0=U.S(); const inLive=/^#\/live\/[A-Z0-9]{5}/.test(location.hash);
if(S0&&S0.profile&&!inLive) start();
let hiddenAt=0;
document.addEventListener("visibilitychange",()=>{ if(document.hidden){ hiddenAt=Date.now(); return; }
  const S=U.S(); if(hiddenAt&&Date.now()-hiddenAt>AWAY&&S&&S.profile&&!(MA.live&&MA.live.st)) start(); });
MA.intro=start;
})();
