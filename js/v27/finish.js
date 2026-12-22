/* ===== MyAstro 2027 · rifiniture =====
   Foto sulle card solo quando sono davvero a tema, ingresso breve, testi lunghi ripiegati. */
(function(){
const U=MA.ui, V=MA.v27, $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const A=V.abs;

/* ---------- foto delle card ----------
   Regola: una foto solo se il titolo della card indica un soggetto preciso, e mai due volte nella stessa pagina.
   Senza foto adatta la card resta pulita: meglio nessuna immagine che una fuori tema. */
const B2="album anima capsula coppia domande elementi eventi fengshui fiducia fortuna futuro giochi gruppo iching intimita karma live luna mandala mattino notte oracoli oroscopo pianeti profilo rune sefossi sfide sogni suoni tarocchi tema test veggenza vitepassate".split(" ");
const B1="archetipi chakra cristalli mano numerologia olistica scienza storia tradizioni zodiaco".split(" ");
const PL="sole venere marte giove saturno urano nettuno plutone nodi".split(" ");
const IMG={}; B2.forEach(k=>IMG[k]="img/bg2/"+k+".jpg"); B1.forEach(k=>IMG["b:"+k]="img/bg/"+k+".jpg"); PL.forEach(k=>IMG["p:"+k]="img/planets/"+k+".jpg"); (MA.CNEW||[]).forEach(k=>IMG["c:"+k]="img/c/"+k+".jpg");
const has=k=>!!IMG[k];
const R=[
 [/\bdad[io]\b|dadi della/, "c:dadi giochi"],
 [/monet|testa o croce/, "c:moneta fortuna"],
 [/ruota/, "c:ruota fortuna"],
 [/carta alta|carte da gioco|poker/, "c:carte giochi"],
 [/palla di cristallo|sfera|scrying|specchio/, "c:sfera c:specchio veggenza"],
 [/candel|rituale|rituali/, "c:candela c:incenso"],
 [/pendolo/, "c:pendolo veggenza"],
 [/zener|telepat|\besp\b|precogniz|medium|veggen|chiaroveg|psichic/, "c:occhio veggenza"],
 [/mano|chiromanz|\bmonti\b|rascett|palmo/, "c:mani b:mano"],
 [/intim|desider|eros|18\+|attrazion|sensual|passione/, "c:vino c:letto intimita"],
 [/fiducia|gelosia|fedelt/, "c:abbraccio fiducia"],
 [/amor|cuore|coppia|partner|innamor|anima gemella|sinastria|bacio/, "c:rosa c:cuori coppia"],
 [/futur|destino|linea del tempo|predizion|profezi/, "c:clessidra futuro"],
 [/dimension|labirint|vite passate|vita passata|karma|reincarn/, "c:labirinto vitepassate karma"],
 [/talent|intelligen|genio|creativit/, "c:scacchi c:pianoforte c:pennelli"],
 [/big five|personalit|tratti|enneagramma|archetip|carattere/, "c:maschera b:archetipi"],
 [/gatto/, "c:gatto"], [/quadrifoglio/, "c:quadrifoglio"], [/ferro di cavallo/, "c:ferrocavallo"],
 [/fortun|portafortuna|scaramanz|superstiz/, "c:quadrifoglio c:ferrocavallo fortuna"],
 [/cronotipo|allodola|gufo|colibr|sonno|buonanotte/, "c:gufo notte"],
 [/fuoco|fiamma/, "c:fuoco elementi"], [/acqua|mare|oceano|onde/, "c:oceano elementi"], [/terra|montagna/, "c:montagna elementi"], [/\baria\b|vento|piuma/, "c:piuma elementi"], [/metallo|legno/, "elementi"],
 [/se fossi|animale|totem/, "c:lupo c:farfalla c:aquila c:cervo sefossi"],
 [/domand|conosci|probabile|verit/, "c:lanterna domande"],
 [/sogn|incubo/, "sogni c:nebbia"],
 [/meditaz|respir|suon|\bhz\b|campan|solfeggio/, "c:campana c:meditazione suoni"],
 [/chakra|olistic|dosha|ayurved|energia/, "b:chakra b:olistica c:meditazione"],
 [/biorit|orolog|tempo/, "c:orologio"],
 [/cristall|ametista|quarzo|citrino|ossidiana|lapislazz|occhio di tigre|pietra|giada|turchese|corniola/, "c:cristalli b:cristalli"],
 [/libro|biblioteca|tetrabiblos|testi|bibbia|edda|gita|ching –|dhammapada|popol vuh|morti egizio|tao te/, "c:libro b:storia"],
 [/egitt|piramid/, "c:piramidi"], [/celt|norren|druid|vichingh/, "c:stonehenge"], [/buddh|induis|jyotish/, "c:buddha"],
 [/giappon|shinto|cina|tao|confuc/, "c:tempio"], [/cristianes|islam|ebrais|kabbal|chiesa/, "c:vetrata c:mosaico"], [/maya|aztec|africa|ifá|nativi/, "b:tradizioni"],
 [/grecia|roma|mesopotam/, "c:mosaico b:storia"],
 [/studio|doppio cieco|effetto|gemelli del tempo|precession|ci crediamo|ansia/, "c:telescopio c:astrolabio b:scienza"],
 [/storia|antic|origin/, "c:astrolabio b:storia"],
 [/feng|kua|ricchezza|carriera|fama|viaggi|colori fortunati/, "fengshui c:bussola"],
 [/mandala|sigillo/, "mandala"], [/rune|ogham|geomanz/, "rune"], [/i ching|esagramma/, "iching"],
 [/lenormand|oracol|tzolk/, "oracoli c:carte"],
 [/numer|maestro|ricercatore|costruttore|comunicatore|pioniere|diplomatico|avventuriero|custode|potente|umanitario/, "b:numerologia"],
 [/luna|lunar/, "luna"],
 [/eclissi|solstizio|equinozio|sciame|meteor|perseidi|leonidi|geminidi|orionidi|liridi|aquaridi|quadrantidi|natale|silvestro|epifania|evento/, "eventi"],
 [/orione|orsa|cassiopea|pleiadi|lira|cigno|costellaz|andromeda|corona boreale|scorpione|gemelli/, "notte tema"],
 [/tema natale|posizion|interpretaz|ascendente|case|aspetti/, "tema"],
 [/oroscop|oggi|giorno/, "oroscopo mattino"],
 [/gruppo|membri|amici|famiglia/, "gruppo"], [/album|ricord|foto/, "album"], [/capsula/, "capsula"], [/sfid/, "sfide"],
 [/profilo|badge|dati|tarocca personale/, "profilo"], [/tarocc|arcano|stesa/, "tarocchi"],
 [/test|quiz/, "test"], [/gioc/, "giochi"]
];
const SKY=/^(notte|eventi|zodiaco|sapere|tema|oroscopo|pianeti|mattino|home)$/;
const CW=["orsa maggiore","orsa minore","grande carro","cassiopea","cassiopeia","pleiadi","orione","andromeda","perseo","pegaso","cigno","lira","corona boreale","croce del sud","ofiuco","ercole","centauro","cane maggiore","sirio","vega","antares","aldebaran","betelgeuse","rigel","algol","deneb","altair","arturo","spica","regolo","stella polare","canopo","castore","polluce","ariete","toro","gemelli","cancro","leone","vergine","bilancia","scorpione","sagittario","capricorno","acquario","pesci","boote","auriga","dragone","eridano","idra"];
let tarotByName=null;
function tarot(n){ if(!tarotByName){ tarotByName={}; try{ U.deck.forEach(c=>tarotByName[c.name.toLowerCase()]=c.id); }catch(e){} } const id=tarotByName[n]; return id?"img/tarot/"+id+".jpg":null; }
function constImg(t){ if(!MA.CONSTN) return null; const k=CW.filter(w=>new RegExp("(^|[^a-zà-ù])"+w+"([^a-zà-ù]|$)").test(t)).sort((a,b)=>b.length-a.length)[0]; return k&&MA.CONSTN[k]?"img/const/s/"+MA.CONSTN[k]+".jpg":null; }
const small=u=>/img\/(bg2|bg)\/[^/]+\.jpg$/.test(u)?u.replace(/\/([^/]+\.jpg)$/,"/s/$1"):u;
function cands(title,page){ const t=title.toLowerCase().replace(/\s+/g," ").trim(); if(t.length<3) return [];
  const tc=tarot(t); if(tc) return [tc];
  if(SKY.test(page)||/costellaz/.test(t)){ const ci=constImg(t); if(ci) return [ci]; }
  const pl=PL.find(p=>t===p||t.startsWith(p+" ")); if(pl&&page!=="eventi") return [IMG["p:"+pl]];
  for(const [re,keys] of R){ if(re.test(t)) return keys.split(" ").filter(has).map(k=>small(IMG[k])); }
  return []; }
function photos(page){ const v=$("#view"); if(!v) return; const here=location.href.replace(/[#?].*$/,"").replace(/[^/]*$/,""); const base=small((MA.IMG[page]||"").replace(here,""));
  const used=new Set($$("[data-ph]",v).map(c=>c.dataset.ph).filter(x=>x!=="-")); if(base) used.add(base);
  $$(".card",v).forEach(c=>{ if(c.dataset.ph||c.classList.contains("img-card")||c.classList.contains("result")||c.closest("#mp,.rn2,.runner,.h27,.result")) return;
    if(c.querySelector("img,svg,canvas,input,select,textarea,video")){ c.dataset.ph="-"; return; }
    const h=c.querySelector("h2,h3,h4,b"); const src=cands(h?h.textContent:"",page).find(u=>!used.has(u));
    if(!src){ c.dataset.ph="-"; return; } used.add(src); c.dataset.ph=src; c.classList.add("x-ph"); c.style.setProperty("--ph",`url("${A(src)}")`); }); }
MA.cardImg=photos;

/* ---------- testata: i testi lunghi si aprono con un tocco ---------- */
function clamp(){ const p=$("#view .hero>p"); if(!p||p.dataset.cl||p.textContent.trim().length<230) return; p.dataset.cl=1; p.classList.add("x-clamp");
  const b=document.createElement("button"); b.className="x-more"; b.type="button"; b.textContent="Leggi tutto"; b.setAttribute("aria-expanded","false");
  b.onclick=()=>{ const shut=p.classList.toggle("x-clamp"); b.textContent=shut?"Leggi tutto":"Riduci"; b.setAttribute("aria-expanded",String(!shut)); }; p.insertAdjacentElement("afterend",b); }

/* ---------- dopo ogni pagina, e quando arrivano contenuti nuovi ---------- */
const ar=MA.afterRoute; const view=$("#view");
/* crediti delle cose nuove di questa versione */
function credits(){ const v=$("#view"); if(!v||v.querySelector(".x-cred")) return; const f=v.querySelector(".footer");
  const d=document.createElement("div"); d.className="section panel x-cred"; d.innerHTML=`<h2>Versione 2027</h2><p>La Luna della Home e del calendario lunare è un'immagine del NASA Scientific Visualization Studio, costruita sui dati della sonda Lunar Reconnaissance Orbiter. I caratteri sono Bodoni Moda e Instrument Sans, con licenza SIL Open Font.</p><p>La versione precedente dell'app resta disponibile: <a href="classica.html">apri la versione classica</a>.</p>`;
  f?f.before(d):v.appendChild(d); }
MA.afterRoute=(p,a)=>{ ar&&ar(p,a); V.moons&&V.moons(view); clamp(); photos(p); if(p==="crediti") credits(); };
let tm=0; if(view) new MutationObserver(()=>{ clearTimeout(tm); tm=setTimeout(()=>{ V.moons&&V.moons(view); photos(V.pageOf()); },160); }).observe(view,{childList:true,subtree:true});

/* ---------- ingresso: una volta per sessione, un tocco e si entra ---------- */
function intro(){ let S=null; try{ S=U.S(); }catch(e){} if(!S||!S.profile) return; if(sessionStorage.getItem("ma27.in")) return; if(/^#\/(live|sfide)\/./.test(location.hash)) return;
  const p=U.person(S.profile), m=U.moon(), h=new Date().getHours(), g=h<5?"Buonanotte":h<13?"Buongiorno":h<18?"Buon pomeriggio":"Buonasera";
  const tt=x=>MA.lingua?MA.lingua.t(x):x;
  const el=document.createElement("div"); el.className="x-intro"; el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true"); el.setAttribute("aria-label","Benvenuto in MyAstro");
  el.innerHTML=`<div class="x-intro-in"><svg class="x-intro-star" viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M24 2c1.6 12 8 18.4 22 22-14 3.6-20.4 10-22 22-1.6-12-8-18.4-22-22C16 20.4 22.4 14 24 2z"/></svg>
    <h1>My<em>Astro</em></h1><p>${tt(g+",")} <b>${U.esc(p.name)}</b>.<br>${tt("La Luna stasera")}: ${U.esc(tt(m.name).toLowerCase())}.</p><button type="button">${tt("Entra")}</button><small>${tt("Con la musica: meglio in cuffia")}</small></div>`;
  document.body.appendChild(el); const app=$(".app"); if(app) app.inert=true;
  function key(e){ if(e.key==="Enter"||e.key===" "||e.key==="Escape"){ e.preventDefault(); go(); } }
  function go(){ if(el.classList.contains("out")) return; el.classList.add("out"); sessionStorage.setItem("ma27.in","1"); if(app) app.inert=false; document.removeEventListener("keydown",key,true);
    try{ if(sessionStorage.getItem("myastro.music")!=="0"&&!MA.audio.on) MA.audio.start(); MA.audio.sfx&&MA.audio.sfx("magic"); V.drawSnd&&V.drawSnd(); }catch(e){}
    try{ MA.voce&&MA.voce.welcome(); }catch(e){}
    if(navigator.vibrate) try{ navigator.vibrate(12); }catch(e){}
    setTimeout(()=>{ if(el.parentNode) el.parentNode.removeChild(el); },900); }
  el.addEventListener("click",go); document.addEventListener("keydown",key,true); setTimeout(()=>{ const b=$("button",el); if(b) b.focus({preventScroll:true}); },50); }
MA.intro=intro;

if(MA._boot){ const b=MA._boot; MA._boot=null; b(); } else U.route();
MA._p0=Object.assign({},U.P); MA._a0=Object.assign({},U.A);
intro();
})();
