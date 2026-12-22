/* ===== MyAstro 2027 – Impostazioni nel menu, condivisione, inviti, installazione =====
   Impostazioni: lingua sempre in cima al menu, voce, musica, luci, testo grande.
   Condivisione: cartolina del cielo di oggi e dei risultati, invito agli amici, collegamenti che portano alla pagina giusta anche chi è nuovo. */
(function(){
"use strict";
const MA=window.MA, U=MA.ui, V=MA.v27, $=U.$, esc=U.esc;
const LG=MA.lingua, t=s=>LG?LG.t(s):s;
const root=document.documentElement;
if(localStorage.getItem("ma27.big")==="1") root.classList.add("x-big");

if(LG) LG.add({
"Impostazioni":["Settings","Einstellungen"],"Lingua":["Language","Sprache"],"Voce guida":["Guiding voice","Begleitstimme"],
"Ti accoglie e ti accompagna, lenta e profonda":["Welcomes and accompanies you, slow and deep","Begrüßt und begleitet dich, langsam und tief"],
"Musica e suoni":["Music and sounds","Musik und Klänge"],"Luci e animazioni":["Lights and animations","Licht und Animationen"],"Spegnile se preferisci un'app più ferma":["Turn them off for a calmer app","Schalte sie aus für eine ruhigere App"],
"Testo più grande":["Larger text","Größerer Text"],"Ascolta la voce":["Hear the voice","Stimme anhören"],"Il tuo profilo":["Your profile","Dein Profil"],"Invita chi ami":["Invite someone you love","Lade jemanden ein, den du liebst"],
"Installa l'app":["Install the app","App installieren"],"Versione classica":["Classic version","Klassische Version"],"Account":["Account","Konto"],"Privacy":["Privacy","Datenschutz"],
"Lingua e impostazioni":["Language and settings","Sprache und Einstellungen"],
"Condividi":["Share","Teilen"],"Condividi il tuo cielo di oggi":["Share your sky today","Teile deinen Himmel von heute"],"Condividi il risultato":["Share the result","Ergebnis teilen"],"Condividi questo capitolo":["Share this chapter","Dieses Kapitel teilen"],
"Collegamento copiato. Incollalo dove vuoi.":["Link copied. Paste it anywhere.","Link kopiert. Füge ihn ein, wo du willst."],"Immagine salvata. Condividila dove vuoi.":["Image saved. Share it anywhere.","Bild gespeichert. Teile es, wo du willst."],
"Il cielo parla di te":["The sky speaks of you","Der Himmel spricht von dir"],"Scopri il tuo su MyAstro":["Discover yours on MyAstro","Entdecke deinen auf MyAstro"],
"Ho trovato un posto dove il cielo parla di te. Vieni a vedere il tuo.":["I found a place where the sky speaks of you. Come and see yours.","Ich habe einen Ort gefunden, an dem der Himmel von dir spricht. Komm und sieh dir deinen an."],
"Il mio cielo di oggi":["My sky today","Mein Himmel heute"],"Per installare: tocca Condividi in basso, poi «Aggiungi alla schermata Home».":["To install: tap Share below, then “Add to Home Screen”.","Zum Installieren: tippe unten auf Teilen, dann „Zum Home-Bildschirm“."],
"Per installare: apri il menu del browser e scegli «Installa app» o «Aggiungi a schermata Home».":["To install: open the browser menu and choose “Install app” or “Add to Home screen”.","Zum Installieren: öffne das Browsermenü und wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“."]});

/* ---------- collegamenti: chi è nuovo arriva comunque alla pagina che gli è stata mandata ---------- */
const BASE=location.origin+location.pathname.replace(/index\.html$/,"");
(function(){ let S=null; try{ S=U.S(); }catch(e){} const h=location.hash; if((!S||!S.profile)&&h&&!/^#\/?(benvenuto|home)?$/.test(h)) sessionStorage.setItem("ma27.next",h); })();

/* ---------- condividere ---------- */
function copy(text){ try{ if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(()=>true,()=>false); }catch(e){} return Promise.resolve(false); }
function share(o){ const url=o.url||BASE, text=o.text||"", title=o.title||"MyAstro";
  try{ if(o.file&&navigator.canShare&&navigator.canShare({files:[o.file]})) return navigator.share({files:[o.file],title,text:text+" "+url}).catch(()=>{}); }catch(e){}
  if(o.file){ try{ const a=document.createElement("a"); a.href=URL.createObjectURL(o.file); a.download=o.file.name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },800); }catch(e){} copy(text+" "+url); U.toast(t("Immagine salvata. Condividila dove vuoi.")); return Promise.resolve(); }
  if(navigator.share) return navigator.share({title,text,url}).catch(()=>{});
  return copy(text+" "+url).then(()=>U.toast(t("Collegamento copiato. Incollalo dove vuoi."))); }
MA.share=share;
const invite=()=>share({title:"MyAstro",text:t("Ho trovato un posto dove il cielo parla di te. Vieni a vedere il tuo."),url:BASE});

/* ---------- cartolina: un'immagine verticale con il risultato, pronta per storie e chat ---------- */
const moonImg=new Image(); moonImg.decoding="async"; let moonOK=false; moonImg.onload=()=>{ moonOK=true; };
function wrap(ctx,text,maxW){ const ws=String(text).split(/\s+/), L=[]; let l=""; ws.forEach(w=>{ const x=l?l+" "+w:w; if(ctx.measureText(x).width>maxW&&l){ L.push(l); l=w; } else l=x; }); if(l) L.push(l); return L; }
function card(o){ const W=1080,H=1350, c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d");
  const hue=+(getComputedStyle(root).getPropertyValue("--hue")||266)||266;
  const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#04050d"); g.addColorStop(.55,`hsl(${hue} 42% 11%)`); g.addColorStop(1,"#04050d"); x.fillStyle=g; x.fillRect(0,0,W,H);
  const r1=x.createRadialGradient(W/2,300,20,W/2,300,620); r1.addColorStop(0,"rgba(255,214,170,.26)"); r1.addColorStop(1,"rgba(255,214,170,0)"); x.fillStyle=r1; x.fillRect(0,0,W,H);
  let s=o.seed||7; const rnd=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  for(let i=0;i<170;i++){ const px=rnd()*W, py=rnd()*H, rr=rnd()*1.7+.3; x.globalAlpha=.25+rnd()*.7; x.fillStyle="#fff"; x.beginPath(); x.arc(px,py,rr,0,7); x.fill(); } x.globalAlpha=1;
  if(moonOK){ const R=150; x.save(); x.shadowColor="rgba(255,214,170,.55)"; x.shadowBlur=90; x.beginPath(); x.arc(W/2,300,R,0,7); x.fillStyle="#d8d2c8"; x.fill(); x.restore(); x.save(); x.beginPath(); x.arc(W/2,300,R,0,7); x.clip(); x.drawImage(moonImg,W/2-R,300-R,R*2,R*2); x.restore(); }
  x.textAlign="center"; x.fillStyle="#ffd9ae"; x.font='500 34px "Instrument Sans",Helvetica,Arial,sans-serif'; x.fillText(String(o.kicker||"").slice(0,54),W/2,560);
  let fs=o.title&&o.title.length>120?52:o.title&&o.title.length>70?62:78, L; x.fillStyle="#f3eff9";
  do{ x.font=`italic 500 ${fs}px "Bodoni Moda",Didot,Georgia,serif`; L=wrap(x,o.title||"",W-180); fs-=4; }while(L.length>8&&fs>36);
  const lh=(fs+4)*1.24; let y=650+Math.max(0,(8-L.length))*lh*.28; L.forEach(l=>{ x.fillText(l,W/2,y); y+=lh; });
  if(o.sub){ x.fillStyle="#c2bed6"; x.font='400 36px "Instrument Sans",Helvetica,Arial,sans-serif'; wrap(x,o.sub,W-220).slice(0,2).forEach((l,i)=>x.fillText(l,W/2,y+34+i*48)); }
  x.fillStyle="#f3eff9"; x.font='500 54px "Bodoni Moda",Didot,Georgia,serif'; x.fillText("MyAstro",W/2,H-128);
  x.fillStyle="#ffd9ae"; x.font='400 30px "Instrument Sans",Helvetica,Arial,sans-serif'; x.fillText(location.host+location.pathname.replace(/index\.html$/,"").replace(/\/$/,""),W/2,H-76);
  return new Promise(res=>{ try{ c.toBlob(b=>res(b?new File([b],"myastro.jpg",{type:"image/jpeg"}):null),"image/jpeg",.9); }catch(e){ res(null); } }); }
function shareCard(o){ if(!moonImg.src) moonImg.src="img/luna27.jpg"; const go=()=>card(o).then(f=>share({file:f||undefined,title:"MyAstro",text:o.text||t("Scopri il tuo su MyAstro"),url:o.url||BASE}));
  const ready=()=>(document.fonts&&document.fonts.load?Promise.all([document.fonts.load('italic 500 60px "Bodoni Moda"'),document.fonts.load('500 30px "Instrument Sans"')]).catch(()=>{}):Promise.resolve());
  return ready().then(()=>moonOK?go():new Promise(r=>{ moonImg.addEventListener("load",r,{once:true}); moonImg.addEventListener("error",r,{once:true}); setTimeout(r,1500); }).then(go)); }
MA.shareCard=shareCard;
setTimeout(()=>{ if(!moonImg.src) moonImg.src="img/luna27.jpg"; },4000);

const clean=s=>(V.clean?V.clean(String(s)):String(s)).replace(/\s+/g," ").trim();
function resultCard(box){ const title=$("#x-title"), h1=$("#view .hero h1"); const kicker=clean((title&&title.textContent)||(h1&&h1.textContent)||"MyAstro");
  const big=box.querySelector(".big-num"), hd=box.querySelector("h2,h3,h4,b,strong"), p=box.querySelector("p");
  let head=clean(hd?hd.textContent:""), num=big?clean(big.textContent):""; let body=clean(p?p.textContent:box.textContent);
  let main=head||body; if(num&&num.length<=5) main=num+(head?"  "+head:""); if(main.length>170) main=main.slice(0,167).replace(/\s\S*$/,"")+"…";
  let sub=head&&body!==head?body:""; if(sub.length>110) sub=sub.slice(0,107).replace(/\s\S*$/,"")+"…";
  return {kicker,title:main,sub,url:BASE+location.hash,seed:main.length*31+7}; }
function addShare(rootEl){ if(!rootEl||!rootEl.querySelectorAll) return; const L=rootEl.matches&&rootEl.matches(".result,.reveal")?[rootEl]:Array.from(rootEl.querySelectorAll(".result,.reveal"));
  L.forEach(b=>{ if(b.dataset.xs||b.closest(".x-intro,.runner .q")||clean(b.textContent).length<12) return; b.dataset.xs=1; const btn=document.createElement("button"); btn.type="button"; btn.className="btn small x-share"; btn.textContent=t("Condividi il risultato");
    btn.addEventListener("click",e=>{ e.stopPropagation(); btn.remove(); const o=resultCard(b); b.appendChild(btn); shareCard(o); }); b.appendChild(btn); }); }

/* ---------- installazione ---------- */
let deferred=null; addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); deferred=e; const b=$("#x-install"); if(b) b.hidden=false; });
const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
function install(){ if(deferred){ deferred.prompt(); deferred=null; return; } const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  U.toast(t(ios?"Per installare: tocca Condividi in basso, poi «Aggiungi alla schermata Home».":"Per installare: apri il menu del browser e scegli «Installa app» o «Aggiungi a schermata Home».")); }

/* ---------- impostazioni dentro il menu ---------- */
const sw=(k,on)=>`<button type="button" class="x-sw" role="switch" aria-checked="${on}" data-k="${k}"><i></i></button>`;
const langSeg=cls=>`<div class="x-seg ${cls||""}" role="radiogroup" aria-label="Lingua">${(LG?LG.langs:["it"]).map(l=>`<button type="button" role="radio" aria-checked="${LG&&LG.lang===l}" data-l="${l}" lang="${l}">${LG?LG.names[l]:"Italiano"}</button>`).join("")}</div>`;
function state(k){ return k==="voce"?(MA.voce?MA.voce.enabled:false):k==="musica"?sessionStorage.getItem("myastro.music")!=="0":k==="luci"?localStorage.getItem("ma27.motion")!=="0":k==="big"?root.classList.contains("x-big"):false; }
function build(){ const body=$("#x-uni-body"), head=$(".x-uni-head"), tabs=$("#x-tabs"); if(!body||$("#x-set")) return;
  body.insertAdjacentHTML("afterbegin",`<section class="x-set" id="x-set" aria-label="Impostazioni"><h2>Impostazioni</h2>
   <div class="x-set-row"><span><b>Lingua</b></span>${langSeg()}</div>
   <div class="x-set-row"><span><b>Voce guida</b><small>Ti accoglie e ti accompagna, lenta e profonda</small></span>${sw("voce",state("voce"))}</div>
   <div class="x-set-row"><span><b>Musica e suoni</b></span>${sw("musica",state("musica"))}</div>
   <div class="x-set-row"><span><b>Luci e animazioni</b><small>Spegnile se preferisci un'app più ferma</small></span>${sw("luci",state("luci"))}</div>
   <div class="x-set-row"><span><b>Testo più grande</b></span>${sw("big",state("big"))}</div>
   <div class="x-set-links"><button type="button" id="x-voice-test">Ascolta la voce</button><button type="button" id="x-invite">Invita chi ami</button><button type="button" id="x-install"${standalone()?" hidden":""}>Installa l'app</button>
    <a href="#/profilo">Il tuo profilo</a>${U.P.conto?`<a href="#/conto">Account</a>`:""}${U.P.privacy?`<a href="#/privacy">Privacy</a>`:""}<a href="classica.html" data-ext>Versione classica</a></div></section>`);
  if(tabs&&!tabs.querySelector("[data-set]")) tabs.insertAdjacentHTML("afterbegin",`<button type="button" role="tab" data-set="1">Impostazioni</button>`);
  if(head&&!$("#x-lang")){ const c=$("#x-close"); const b=document.createElement("button"); b.type="button"; b.className="x-btn x-lang"; b.id="x-lang"; b.setAttribute("aria-label","Lingua e impostazioni"); b.textContent=(LG?LG.lang:"it").toUpperCase(); head.insertBefore(b,c); }
  const set=$("#x-set"); const top=()=>{ body.scrollTo({top:0,behavior:V.REDUCE?"auto":"smooth"}); set.classList.add("x-flash"); setTimeout(()=>set.classList.remove("x-flash"),1600); };
  const lb=$("#x-lang"); if(lb) lb.onclick=top; const tb=tabs&&tabs.querySelector("[data-set]"); if(tb) tb.addEventListener("click",top);
  set.addEventListener("click",e=>{ const l=e.target.closest("[data-l]"); if(l&&LG){ LG.set(l.dataset.l); return; }
    const s=e.target.closest(".x-sw"); if(s){ const k=s.dataset.k, on=s.getAttribute("aria-checked")!=="true"; s.setAttribute("aria-checked",on);
      if(k==="voce"&&MA.voce){ MA.voce.enabled=on; if(on) MA.voce.test(); }
      if(k==="musica"){ try{ if(on){ sessionStorage.removeItem("myastro.music"); MA.audio.start(); } else { MA.audio.stop(); sessionStorage.setItem("myastro.music","0"); MA.voce&&MA.voce.stop(); } V.drawSnd&&V.drawSnd(); }catch(x){} }
      if(k==="luci"){ localStorage.setItem("ma27.motion",on?"1":"0"); setTimeout(()=>location.reload(),250); }
      if(k==="big"){ root.classList.toggle("x-big",on); localStorage.setItem("ma27.big",on?"1":"0"); }
      return; }
    if(e.target.closest("#x-voice-test")){ if(MA.voce){ MA.voce.stop(); MA.voce.test(); } return; }
    if(e.target.closest("#x-invite")){ invite(); return; }
    if(e.target.closest("#x-install")){ install(); return; }
    const ext=e.target.closest("a[data-ext]"); if(ext){ e.stopPropagation(); location.href=ext.getAttribute("href"); } },true);
  LG&&LG.walk($("#x-uni")); }
const uni=$("#x-uni"); if(uni) new MutationObserver(()=>{ if(!uni.hidden){ build(); const m=$('.x-sw[data-k="musica"]'); if(m) m.setAttribute("aria-checked",state("musica")); } }).observe(uni,{attributes:true,attributeFilter:["hidden","class"]});

/* ---------- dopo ogni pagina ---------- */
const view=$("#view");
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a);
  /* chi è nuovo, finito il benvenuto, va alla pagina che gli era stata mandata */
  if(p==="home"){ const n=sessionStorage.getItem("ma27.next"); let S=null; try{ S=U.S(); }catch(e){} if(n&&S&&S.profile){ sessionStorage.removeItem("ma27.next"); if(n!==location.hash){ location.hash=n; return; } } }
  if(p==="benvenuto"&&LG&&!$("#view .onb-lang")){ const o=$("#onb"); if(o){ o.insertAdjacentHTML("beforebegin",langSeg("onb-lang")); $("#view .onb-lang").addEventListener("click",e=>{ const l=e.target.closest("[data-l]"); if(l) LG.set(l.dataset.l); }); } }
  if(p==="home"&&!$("#view .x-share-day")){ const say=$("#h27-say"); if(say){ const b=document.createElement("button"); b.type="button"; b.className="h27-pill x-share-day"; b.textContent=t("Condividi il tuo cielo di oggi");
    b.onclick=()=>{ let me=null,m=null; try{ me=U.me(); m=U.moon(); }catch(e){} shareCard({kicker:(me&&me.z?t(me.z.name)+" · ":"")+t("Il mio cielo di oggi"),title:clean(say.textContent),sub:m?t(m.name)+" "+m.ill+"%":"",text:t("Il cielo parla di te")+".",seed:new Date().getDate()*97+3}); };
    const pills=$("#view .h27-pills")||say.parentNode; if(pills.classList&&pills.classList.contains("h27-pills")) pills.appendChild(b); else say.insertAdjacentElement("afterend",b); } }
  if(p==="libro"&&a&&!$("#view #lb-share")){ const tools=$("#view .lb-tools"), c=MA.libro&&MA.libro.chapters.find(x=>x.id===a); if(tools&&c){ const b=document.createElement("button"); b.type="button"; b.className="btn small"; b.id="lb-share"; b.textContent=t("Condividi"); b.setAttribute("aria-label",t("Condividi questo capitolo"));
    b.onclick=()=>share({title:c.t,text:c.t+". "+c.k+".",url:BASE+"#/libro/"+c.id}); tools.insertBefore(b,tools.querySelector(".lb-fs")); } }
  addShare(view); };
let tm=0; if(view) new MutationObserver(()=>{ clearTimeout(tm); tm=setTimeout(()=>addShare(view),200); }).observe(view,{childList:true,subtree:true});
MA.imposta={build,invite,install};
})();
