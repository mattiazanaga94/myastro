/* ===== MyAstro 2027 · Oggi =====
   La home si apre sul cielo vero di questo momento: la ruota dello zodiaco con il tuo segno in alto,
   Sole, Luna e pianeti dove sono adesso. Trascinando di lato scorri i giorni e il cielo si muove. */
(function(){
const U=MA.ui, esc=U.esc, V=MA.v27, $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const BODIES=["sole","luna","mercurio","venere","marte","giove","saturno"];
const CX=200, R_OUT=190, R_IN=152, R_GLYPH=171, R_DOT=132, R_TXT=110;
const pol=(r,deg)=>{ const a=deg*Math.PI/180; return [CX-r*Math.cos(a),CX+r*Math.sin(a)]; };
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const greet=()=>{ const h=new Date().getHours(); return h<5?"Buonanotte":h<13?"Buongiorno":h<18?"Buon pomeriggio":"Buonasera"; };
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const legacyHome=U.P.home;
/* la Luna vera (NASA, dati LRO) con l'ombra della fase di oggi */
let uid=0;
function moon27(f,small){ const x=Math.cos(2*Math.PI*f)*50, wax=f<.5, id="mo"+(uid++), ax=Math.abs(x).toFixed(2), tf=(x>0)===wax?0:1;
  const dark=`M50 -2A52 52 0 0 ${wax?0:1} 50 102L50 100A${ax} 50 0 0 ${tf} 50 0Z`;
  return `<svg class="moon" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}c"><circle cx="50" cy="50" r="49.6"/></clipPath><filter id="${id}b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${small?1.6:1.1}"/></filter></defs><g clip-path="url(#${id}c)"><image href="img/luna27${small?"s":""}.jpg" x="-.6" y="-.6" width="101.2" height="101.2" preserveAspectRatio="xMidYMid slice"/><path d="${dark}" fill="#05060f" opacity=".9" filter="url(#${id}b)"/></g></svg>`; }
/* le lune delle pagine storiche diventano la Luna vera, con la stessa fase */
function upgradeMoons(root){ (root||document).querySelectorAll("svg.moon[width]").forEach(sv=>{ const pth=sv.querySelector("path"); if(!pth) return;
  const m=(pth.getAttribute("d")||"").match(/M\s*([\d.]+)\s+0\s+A\s*[\d.]+\s+[\d.]+\s+0\s+0\s+([01])\s+[\d.]+\s+[\d.]+\s+A\s*([\d.eE+-]+)\s+[\d.]+\s+0\s+0\s+([01])/); if(!m) return;
  const r=+m[1], wax=m[2]==="1", ax=Math.min(r,+m[3]), pos=(m[4]==="0")===wax, ang=Math.acos((pos?ax:-ax)/r)/(2*Math.PI), f=wax?ang:1-ang, size=+sv.getAttribute("width")||2*r;
  const box=document.createElement("span"); box.className="x-moon"; box.style.width=box.style.height=size+"px"; box.innerHTML=moon27(f,size<100); sv.replaceWith(box); }); }
MA.v27.moons=upgradeMoons;
MA.v27.moon=moon27;

function wheel(z){ const zi=MA.zodiac.findIndex(x=>x.id===z.id), off=zi*30+15-270; let s="";
  s+=`<circle class="ring" cx="${CX}" cy="${CX}" r="${R_OUT}"/><circle class="ring" cx="${CX}" cy="${CX}" r="${R_IN}"/><circle class="ring2" cx="${CX}" cy="${CX}" r="${R_DOT}"/><circle class="ring2" cx="${CX}" cy="${CX}" r="92"/>`;
  for(let i=0;i<12;i++){ const [x1,y1]=pol(R_IN,i*30-off), [x2,y2]=pol(R_OUT,i*30-off); s+=`<line class="tick" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    const [gx,gy]=pol(R_GLYPH,i*30+15-off); s+=`<text class="zg${i===zi?" me":""}" x="${gx.toFixed(1)}" y="${gy.toFixed(1)}">${MA.zodiac[i].glyph}\uFE0E</text>`; }
  const [ax,ay]=pol(R_OUT,zi*30+2-off), [bx,by]=pol(R_OUT,zi*30+28-off); s+=`<path class="mine" d="M${ax.toFixed(1)} ${ay.toFixed(1)}A${R_OUT} ${R_OUT} 0 0 0 ${bx.toFixed(1)} ${by.toFixed(1)}"/>`;
  s+=BODIES.map(id=>{ const p=(MA.planets||[]).find(x=>x.id===id)||{glyph:"•",color:"#fff",name:id};
    return `<g class="pl" data-b="${id}" style="--c:${p.color}"><title>${esc(p.name)}</title><line x1="${CX-R_IN}" y1="${CX}" x2="${CX-R_DOT-5}" y2="${CX}"/><circle cx="${CX-R_DOT}" cy="${CX}" r="${id==="sole"?5.5:id==="luna"?4.6:3.6}"/><text x="${CX-R_TXT}" y="${CX}">${p.glyph}\uFE0E</text></g>`; }).join("");
  return {svg:`<svg viewBox="0 0 400 400" role="img" aria-labelledby="h27-sky-t"><title id="h27-sky-t">Ruota dello zodiaco con Sole, Luna e pianeti alla data scelta</title>${s}</svg>`,off}; }

U.P.home=()=>{ const p=U.me(); if(!p) return ""; try{ legacyHome(); }catch(e){} /* tiene il conto dei giorni di fila */
  const S=U.S(), z=p.z, today=U.today(), h=MA.horoscope(z.id,today,"giorno"), m=U.moon();
  const r=MA.rng(p.name+today), card=U.deck[Math.floor(r()*78)], next=(MA.astroEvents||[]).find(e=>e[0]>=today);
  const W=wheel(z); const img=k=>V.thumb(MA.IMG[k]||MA.IMG.default);
  const tiles=[
   `<a class="h27-t card-day" href="#/tarocchi"><span class="k">La carta di oggi</span><img src="img/tarot/${card.id}.jpg" alt="${esc(card.name)}" width="300" height="520" decoding="async"><h3>${esc(card.name)}</h3><p>${esc(card.up)}</p></a>`,
   `<a class="h27-t moon-day" href="#/luna"><span class="k">La Luna stasera, illuminata al ${m.ill}%</span>${moon27(m.f)}<h3>${esc(m.name)}</h3><p>${esc(m.meaning)}</p></a>`,
   `<a class="h27-t areas" href="#/oroscopo"><span class="k">Le tue aree di oggi</span><h3>${esc(z.name)}</h3><div class="h27-areas">${Object.entries(h.areas).map(([k,v])=>`<div><span>${esc(k)}</span><i style="--v:${v.score}" role="img" aria-label="${v.score} su 5"></i></div>`).join("")}</div><p>${esc(h.advice)}</p></a>`,
   next?`<a class="h27-t" href="#/eventi" style="--img:url('${img("eventi")}')"><span class="k">In arrivo il ${esc(U.fmt(next[0]))}</span><h3>${esc(V.clean(next[2]))}</h3><p>${esc(next[3])}</p></a>`:"",
   S.partner?`<a class="h27-t" href="#/sfide" style="--img:url('${img("sfide")}')"><span class="k">Con ${esc(S.partner.name||"il partner")}</span><h3>La sfida di coppia di oggi</h3><p>Nasce dalla Luna di stasera. Due minuti, in due.</p></a>`
            :`<a class="h27-t" href="#/coppia" style="--img:url('${img("coppia")}')"><span class="k">In due</span><h3>Aggiungi il partner</h3><p>Sinastria, test d'intesa e giochi pensati per la coppia.</p></a>`,
   `<a class="h27-t" href="#/live" style="--img:url('${img("live")}')"><span class="k">Da telefoni diversi</span><h3>Gioca a distanza</h3><p>Crea una stanza, invita con un link: fino a 6 in diretta.</p></a>`,
   `<a class="h27-t" href="#/notte" style="--img:url('${img("notte")}')"><span class="k">Prima di dormire</span><h3>Una costellazione per la buonanotte</h3><p>Storia, musica e voce, a luci basse.</p></a>`
  ].join("");
  const TARGET=["oroscopo","live","coppia","test","tarocchi","sapere","tradizioni"];
  const worlds=U.NAV.map(([g,it],i)=>{ const w=V.WORLDS[Math.min(i,6)]; return `<a class="h27-w" href="#/${TARGET[i]||it[0][0]}" data-world="${i}" style="--hue:${w.hue};--img:url('${img(w.img)}')"><span>${it.length} ${it.length===1?"sezione":"sezioni"}</span><h3>${esc(V.clean(g))}</h3><p>${esc(w.say)}</p></a>`; }).join("");
  return `<div class="h27">
   <div class="h27-topgrid">
    <div>
     <h1 class="h27-hello">${greet()}, <b>${esc(p.name)}</b></h1>
     <div class="h27-sky" id="h27-sky" data-off="${W.off}" tabindex="0" role="group" aria-label="Il cielo: trascina di lato o usa le frecce per cambiare giorno">${W.svg}<div class="h27-core" id="h27-moon"></div></div>
     <div class="h27-date"><button class="x-btn" id="h27-prev" aria-label="Giorno prima">${V.svg("back")}</button><b id="h27-day"></b><button class="x-btn" id="h27-next" aria-label="Giorno dopo">${V.svg("go")}</button></div>
     <p class="h27-hint" id="h27-hint">Trascina la ruota per vedere il cielo degli altri giorni</p>
    </div>
    <div>
     <p class="h27-say" id="h27-say"></p>
     <div class="h27-sign" id="h27-sign"></div>
    </div>
   </div>
   <div class="h27-h"><h2>Oggi per te</h2><a href="#/mattino">Il mio mattino</a></div>
   <div class="h27-strip">${tiles}</div>
   <div class="h27-h"><h2>Sette mondi</h2><a href="#" id="h27-all">Vedi tutto</a></div>
   <div class="h27-worlds">${worlds}</div>
   <div class="h27-h"><h2>Con chi viaggi</h2></div>
   <div class="h27-seg" role="group" aria-label="Modalità">${["singolo","coppia","gruppo"].map(x=>`<button data-mode="${x}" class="${S.mode===x?"on":""}" aria-pressed="${S.mode===x}">${x==="singolo"?"Da solo":x==="coppia"?"In coppia":"In gruppo"}</button>`).join("")}</div>
   <p class="h27-foot">${S.streak&&S.streak.count>1?`Sei qui da ${S.streak.count} giorni di fila. `:""}<a href="#/profilo">Profilo e badge</a></p>
  </div>`; };

U.A.home=()=>{ const p=U.me(), sky=$("#h27-sky"); if(!p||!sky) return; const z=p.z, off=+sky.dataset.off;
  const prev={}; let day=0;
  const lp=p.lp, el=cap(z.element);
  function paint(first){ const d=new Date(); d.setDate(d.getDate()+day); const c=MA.chart(d), key=iso(d);
    /* pianeti: ognuno ruota fino alla sua longitudine; quelli vicini si sfalsano */
    const L=BODIES.map(b=>({b,l:((c.pos[b]%360)+360)%360})).sort((a,b)=>a.l-b.l); let lastL=-99, lvl=0;
    L.forEach(o=>{ lvl=(o.l-lastL<11)?(lvl+1)%3:0; lastL=o.l; o.lvl=lvl; });
    L.forEach(o=>{ const g=$(`.pl[data-b="${o.b}"]`,sky); let a=o.l-off; if(prev[o.b]!=null){ while(a-prev[o.b]>180) a-=360; while(a-prev[o.b]<-180) a+=360; } prev[o.b]=a;
      g.style.transform=`rotate(${(-a).toFixed(2)}deg)`; const t=$("text",g); t.setAttribute("x",CX-R_TXT+o.lvl*17); t.style.transform=`rotate(${a.toFixed(2)}deg)`; });
    const m=day?U.moon(key):U.moon(); $("#h27-moon").innerHTML=moon27(m.f);
    const wd=d.toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long"});
    $("#h27-day").textContent=day===0?"Oggi, "+wd:day===1?"Domani, "+wd:day===-1?"Ieri, "+wd:cap(wd);
    const hint=$("#h27-hint"); hint.innerHTML=day===0?"Trascina la ruota per vedere il cielo degli altri giorni":`<button class="h27-now" id="h27-now">Torna a oggi</button>`; const nb=$("#h27-now"); if(nb) nb.onclick=()=>{ day=0; paint(); };
    const h=MA.horoscope(z.id,key,"giorno"); const say=$("#h27-say"); say.textContent=h.intro+" "+h.close; if(!first){ say.classList.remove("swap"); void say.offsetWidth; say.classList.add("swap"); }
    const retro=["mercurio","venere","marte"].filter(k=>c.retro[k]).map(k=>cap(k));
    const sunZ=MA.signOf(c.pos.sole).z, moonZ=MA.signOf(c.pos.luna).z;
    $("#h27-sign").innerHTML=[
      `<a class="h27-pill" href="#/zodiaco"><i>${z.glyph}\uFE0E</i>${esc(z.name)}<small>${esc(el)}</small></a>`,
      `<a class="h27-pill" href="#/luna"><i>☽\uFE0E</i>Luna in ${esc(moonZ.name)}<small>${m.ill}%</small></a>`,
      `<a class="h27-pill" href="#/pianeti"><i>☉\uFE0E</i>Sole in ${esc(sunZ.name)}</a>`,
      retro.length?`<a class="h27-pill" href="#/pianeti"><i>℞</i>${esc(retro.join(", "))} retrogrado</a>`:"",
      `<a class="h27-pill" href="#/numerologia"><i>${lp}</i>Percorso di vita</a>`].join(""); }
  paint(true);
  const step=n=>{ const v=Math.max(-365,Math.min(365,day+n)); if(v!==day){ day=v; paint(); if(navigator.vibrate) try{ navigator.vibrate(4); }catch(e){} } };
  $("#h27-prev").onclick=()=>step(-1); $("#h27-next").onclick=()=>step(1);
  sky.addEventListener("keydown",e=>{ if(e.key==="ArrowLeft"){ e.preventDefault(); step(-1); } if(e.key==="ArrowRight"){ e.preventDefault(); step(1); } });
  /* trascinamento orizzontale: un giorno ogni 16 px; lo scorrimento verticale della pagina resta libero */
  let sx=0, sy=0, base=0, on=false, lock=0;
  sky.addEventListener("pointerdown",e=>{ if(e.button) return; on=true; lock=0; sx=e.clientX; sy=e.clientY; base=day; });
  sky.addEventListener("pointermove",e=>{ if(!on) return; const dx=e.clientX-sx, dy=e.clientY-sy; if(!lock){ if(Math.abs(dx)<8&&Math.abs(dy)<8) return; lock=Math.abs(dx)>Math.abs(dy)?1:2; if(lock===1){ try{ sky.setPointerCapture(e.pointerId); }catch(x){} sky.classList.add("drag"); } }
    if(lock!==1) return; const v=Math.max(-365,Math.min(365,base+Math.round(dx/16))); if(v!==day){ day=v; paint(); } });
  const end=()=>{ on=false; sky.classList.remove("drag"); }; sky.addEventListener("pointerup",end); sky.addEventListener("pointercancel",end);
  /* mondi: aprono il menu sul mondo scelto */
  $$(".h27-w").forEach(a=>a.addEventListener("click",e=>{ e.preventDefault(); MA.menu.open(+a.dataset.world); }));
  $("#h27-all").onclick=e=>{ e.preventDefault(); MA.menu.open(); };
  $$(".h27-seg [data-mode]").forEach(b=>b.onclick=()=>{ const S=U.S(); S.mode=b.dataset.mode; U.save(); if(S.mode==="singolo") U.route(); else location.hash="#/"+S.mode; });
};
})();
