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
const IMG={}; B2.forEach(k=>IMG[k]="img/bg2/"+k+".jpg"); B1.forEach(k=>IMG["b:"+k]="img/bg/"+k+".jpg"); PL.forEach(k=>IMG["p:"+k]="img/planets/"+k+".jpg"); (MA.CNEW||[]).forEach(k=>IMG["c:"+k]="img/c/"+k+".webp");
const has=k=>!!IMG[k];
/* corrispondenza esatta titolo -> fotografia (js/data/foto.js), nella lingua in uso */
const norm=t=>String(t).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,"").toLowerCase().replace(/\s+/g," ").trim();
let EX=null;
function exact(){ if(EX) return EX; EX={}; const T=MA.lingua&&MA.lingua.t; Object.entries(MA.FOTO||{}).forEach(([k,v])=>{ if(!has("c:"+k)) return; v.split("|").forEach(x=>{ if(!x) return; EX[norm(x)]=k; if(T) try{ EX[norm(T(x))]=k; }catch(e){} }); }); return EX; }
const R=[
 [/\bdad[io]\b|dadi della/, "c:dadi giochi"],
 [/monet|testa o croce/, "c:monete fortuna"],
 [/ruota/, "fortuna"],
 [/carta alta|carte da gioco|poker/, "c:carte giochi"],
 [/palla di cristallo|sfera|scrying|specchio/, "c:sfera c:specchio veggenza"],
 [/candel|rituale|rituali/, "c:candela c:incenso"],
 [/pendolo/, "veggenza"],
 [/zener|telepat|\besp\b|precogniz|medium|veggen|chiaroveg|psichic/, "c:occhio veggenza"],
 [/mano|chiromanz|\bmonti\b|rascett|palmo/, "c:mani b:mano"],
 [/intim|desider|eros|18\+|attrazion|sensual|passione/, "c:vino c:letto intimita"],
 [/fiducia|gelosia|fedelt/, "c:mani fiducia"],
 [/amor|cuore|coppia|partner|innamor|anima gemella|sinastria|bacio/, "c:rosa c:anelli coppia"],
 [/futur|destino|linea del tempo|predizion|profezi/, "c:clessidra futuro"],
 [/dimension|labirint|vite passate|vita passata|karma|reincarn/, "c:labirinto vitepassate karma"],
 [/talent|intelligen|genio|creativit/, "c:scacchi c:pianoforte c:pennelli"],
 [/big five|personalit|tratti|enneagramma|archetip|carattere/, "c:maschera b:archetipi"],
 [/gatto/, "c:gattonero"], [/ferro di cavallo/, "c:ferro"],
 [/fortun|portafortuna|scaramanz|superstiz/, "c:monete c:ferro fortuna"],
 [/cronotipo|allodola|gufo|colibr|sonno|buonanotte/, "c:gufo notte"],
 [/fuoco|fiamma/, "c:fuoco elementi"], [/acqua|mare|oceano|onde/, "c:oceano elementi"], [/terra|montagna/, "c:montagna elementi"], [/\baria\b|vento|piuma/, "c:piuma elementi"], [/metallo|legno/, "elementi"],
 [/se fossi|animale|totem/, "c:lupo c:farfalla c:aquila c:cervo sefossi"],
 [/domand|conosci|probabile|verit/, "c:lanterna domande"],
 [/sogn|incubo/, "sogni c:nebbia"],
 [/meditaz|respir|suon|\bhz\b|campan|solfeggio/, "c:campana c:yoga suoni"],
 [/chakra|olistic|dosha|ayurved|energia/, "b:chakra b:olistica c:yoga"],
 [/biorit|orolog|tempo/, "c:orologio"],
 [/cristall|ametista|quarzo|citrino|ossidiana|lapislazz|occhio di tigre|pietra|giada|turchese|corniola/, "c:quarzo b:cristalli"],
 [/libro|biblioteca|tetrabiblos|testi|bibbia|edda|gita|ching –|dhammapada|popol vuh|morti egizio|tao te/, "c:libro b:storia"],
 [/egitt|piramid/, "c:piramide"], [/celt|norren|druid|vichingh/, "c:solstizio"], [/buddh|induis|jyotish/, "c:buddha"],
 [/giappon|shinto|cina|tao|confuc/, "c:torii"], [/cristianes|islam|ebrais|kabbal|chiesa/, "c:vetrata"], [/maya|aztec|africa|ifá|nativi/, "b:tradizioni"],
 [/grecia|roma|mesopotam/, "c:tempiogreco b:storia"],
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
function cands(title,page){ const t=norm(title); if(t.length<3) return [];
  if(!/^(notte|zodiaco|tema|oroscopo)$/.test(page)){ const x=exact()[t]; if(x) return [IMG["c:"+x]]; }
  const tc=tarot(t); if(tc) return [tc];
  /* qui ogni card ha un soggetto preciso: o la foto giusta o nessuna */
  if(/^(fortuna|sogni|tradizioni|scienza|cristalli|oracoli|archetipi|elementi|fengshui)$/.test(page)) return [];
  if(SKY.test(page)||/costellaz/.test(t)){ const ci=constImg(t); if(ci) return [ci]; }
  const pl=PL.find(p=>t===p||t.startsWith(p+" ")); if(pl&&page!=="eventi") return [IMG["p:"+pl]];
  if(page==="eventi") return [];
  for(const [re,keys] of R){ if(re.test(t)) return keys.split(" ").filter(has).map(k=>small(IMG[k])); }
  return []; }
function photos(page){ const v=$("#view"); if(!v) return; const here=location.href.replace(/[#?].*$/,"").replace(/[^/]*$/,""); const base=small((MA.IMG[page]||"").replace(here,""));
  const used=new Set($$("[data-ph]",v).map(c=>c.dataset.ph).filter(x=>x!=="-")); if(base) used.add(base);
  $$(".card",v).forEach(c=>{ if(c.dataset.ph||c.classList.contains("img-card")||c.classList.contains("result")||c.closest("#mp,.rn2,.runner,.h27,.result")) return;
    if(c.querySelector("img,svg,canvas,input,select,textarea,video")){ c.dataset.ph="-"; return; }
    const h=c.querySelector("h2,h3,h4,b"); const own=c.classList.contains("ci")&&(c.style.getPropertyValue("--ci").match(/url\(['"]?([^'")]+)/)||[])[1]; /* chi ha già la sua foto tiene quella */
    const src=own||cands(h?h.textContent:"",page).find(u=>!used.has(u)||exact()[norm(h.textContent)]);
    if(!src){ c.dataset.ph="-"; return; } used.add(src); c.dataset.ph=src; c.classList.add("x-ph"); c.style.setProperty("--ph",`url("${A(src)}")`); });
  MA.fotoVista&&MA.fotoVista(v); }
MA.cardImg=photos;

/* ---------- testata: i testi lunghi si aprono con un tocco ---------- */
function clamp(){ const p=$("#view .hero>p"); if(!p||p.dataset.cl||p.textContent.trim().length<150) return; p.dataset.cl=1; p.classList.add("x-clamp");
  const b=document.createElement("button"); b.className="x-more"; b.type="button"; b.textContent="Leggi tutto"; b.setAttribute("aria-expanded","false");
  b.onclick=()=>{ const shut=p.classList.toggle("x-clamp"); b.textContent=shut?"Leggi tutto":"Riduci"; b.setAttribute("aria-expanded",String(!shut)); }; p.insertAdjacentElement("afterend",b); }

/* ---------- dopo ogni pagina, e quando arrivano contenuti nuovi ---------- */
const ar=MA.afterRoute; const view=$("#view");
/* crediti delle cose nuove di questa versione */
function credits(){ const v=$("#view"); if(!v||v.querySelector(".x-cred")) return; const f=v.querySelector(".footer");
  const d=document.createElement("div"); d.className="section panel x-cred"; d.innerHTML=`<h2>Versione 2027</h2><p>La Luna della Home e del calendario lunare è un'immagine del NASA Scientific Visualization Studio, costruita sui dati della sonda Lunar Reconnaissance Orbiter. I caratteri sono Instrument Sans e Instrument Serif, con licenza SIL Open Font.</p><p>Le linee della mano sono riconosciute sul telefono con il modello Palm Line Reader di Sam Barber (licenza MIT), ONNX Runtime di Microsoft (licenza MIT) e MediaPipe di Google (licenza Apache 2.0).</p><p>La versione precedente dell'app resta disponibile: <a href="classica.html">apri la versione classica</a>.</p>`;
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
    if(navigator.vibrate) try{ navigator.vibrate(12); }catch(e){}
    setTimeout(()=>{ if(el.parentNode) el.parentNode.removeChild(el); },900); }
  el.addEventListener("click",go); document.addEventListener("keydown",key,true); setTimeout(()=>{ const b=$("button",el); if(b) b.focus({preventScroll:true}); },50); }
MA.intro=intro;

if(MA._boot){ const b=MA._boot; MA._boot=null; b(); } else U.route();
MA._p0=Object.assign({},U.P); MA._a0=Object.assign({},U.A);
intro();
})();
