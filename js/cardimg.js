/* ===== Ogni casella ha la sua immagine a tema =====
   Sceglie una foto in base al titolo e alla pagina, la mette sullo sfondo della casella
   lasciando intravedere il cielo dietro, con un velo che tiene il testo leggibile. */
(function(){
const U=MA.ui;
const A=p=>new URL(p,location.href).href;
const B2="album anima benvenuto capsula coppia default domande elementi eventi fengshui fiducia fortuna futuro giochi gruppo home iching intimita karma live luna mandala mattino notte oracoli oroscopo pianeti profilo rune sefossi sfide sogni suoni tarocchi tema test veggenza vitepassate".split(" ");
const B1="archetipi chakra cristalli mano numerologia olistica scienza storia tradizioni zodiaco".split(" ");
const PL="sole venere marte giove saturno urano nettuno plutone nodi".split(" ");
const IMG={};
B2.forEach(k=>IMG[k]="img/bg2/"+k+".jpg"); B1.forEach(k=>IMG["b:"+k]="img/bg/"+k+".jpg"); PL.forEach(k=>IMG["p:"+k]="img/planets/"+k+".jpg");
(MA.CNEW||[]).forEach(k=>IMG["c:"+k]="img/c/"+k+".jpg");
const has=k=>!!IMG[k];

/* parola chiave → immagini possibili (la prima disponibile, variando tra caselle vicine) */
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
const POOL=["notte","home","benvenuto","oroscopo","tema","pianeti","luna","eventi","mattino"];
let tarotByName=null;
function tarot(n){ if(!tarotByName){ tarotByName={}; try{ U.deck().forEach(c=>tarotByName[c.name.toLowerCase()]=c.id); }catch(e){} } const id=tarotByName[n]; return id?"img/tarot/"+id+".jpg":null; }
const hash=s=>{ let h=0; for(const c of s) h=(h*31+c.charCodeAt(0))|0; return Math.abs(h); };
const SKY=/^(notte|eventi|zodiaco|sapere|tema|oroscopo|pianeti|mattino|home)$/;
const CW=["orsa maggiore","orsa minore","grande carro","cassiopea","cassiopeia","pleiadi","orione","andromeda","perseo","pegaso","cigno","lira","corona boreale","croce del sud","ofiuco","ercole","centauro","cane maggiore","sirio","vega","antares","aldebaran","betelgeuse","rigel","algol","deneb","altair","arturo","spica","regolo","stella polare","canopo","castore","polluce","ariete","toro","gemelli","cancro","leone","vergine","bilancia","scorpione","sagittario","capricorno","acquario","pesci","boote","auriga","dragone","eridano","idra"];
function constImg(t){ if(!MA.CONSTN) return null; const k=CW.filter(w=>new RegExp("(^|[^a-zà-ù])"+w+"([^a-zà-ù]|$)").test(t)).sort((a,b)=>b.length-a.length)[0]; return k&&MA.CONSTN[k]?"img/const/s/"+MA.CONSTN[k]+".jpg":null; }
const small=u=>/img\/(bg2|bg|const)\/[^/]+\.jpg$/.test(u)?u.replace(/\/([^/]+\.jpg)$/,"/s/$1"):u;
function cands(title,text,page){
  const t=title.toLowerCase().trim(); const out=[];
  const tc=tarot(t); if(tc) out.push(tc);
  if(SKY.test(page)||/costellaz|stell/.test(t+" "+text)){ const ci=constImg(t); if(ci) out.push(ci); }
  const pl=PL.find(p=>t===p||t.startsWith(p+" ")); if(pl&&page!=="eventi") out.push(IMG["p:"+pl]);
  const hay=t+" "+text;
  for(const [re,keys] of R){ if(re.test(t)||(!t&&re.test(text))){ const ks=keys.split(" ").filter(has); ks.forEach((k,i)=>out.push(IMG[ks[(hash(t)+i)%ks.length]])); break; } }
  for(const [re,keys] of R){ if(re.test(hay)){ const ks=keys.split(" ").filter(has); ks.forEach((k,i)=>out.push(IMG[ks[(hash(t)+i)%ks.length]])); } }
  const base=MA.IMG&&MA.IMG[page]; if(base) out.push(base);
  return out.filter(Boolean).map(small); }
function pick(title,text,page){ return cands(title,text,page)[0]||small(IMG[POOL[hash(title+page)%POOL.length]]); }
function apply(page){
  const v=document.querySelector("#view"); if(!v) return;
  const used=new Set([...v.querySelectorAll("[data-ci]")].map(c=>(c.style.getPropertyValue("--ci").match(/url\("?([^")]+)/)||[])[1]).filter(Boolean).map(u=>u.replace(location.href.replace(/[#?].*$/,"").replace(/[^/]*$/,""),"")));
  v.querySelectorAll(".card,.panel").forEach(c=>{
    if(c.classList.contains("img-card")||c.dataset.ci||c.closest("#mp,.rn2,.runner")) return;
    const h=c.querySelector("h2,h3,h4,.eyebrow"); const title=h?h.textContent:"";
    const text=(c.textContent||"").slice(0,160).toLowerCase();
    const L=cands(title,text,page); const pool=POOL.map(k=>small(IMG[k])).concat(Object.keys(IMG).filter(k=>!k.includes(":")).map(k=>small(IMG[k])));
    let src=L.find(u=>!used.has(u))||pool.find(u=>!used.has(u))||L[0]||pool[0]; used.add(src);
    c.dataset.ci="1"; c.classList.add("ci"); if(c.classList.contains("panel")) c.classList.add("ci-p");
    c.style.setProperty("--ci",`url("${A(src)}")`); });
}
MA.cardImg=apply;
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a); requestAnimationFrame(()=>apply(p)); setTimeout(()=>apply(p),600); };
/* le caselle aggiunte dopo (risultati, liste filtrate) ricevono anche loro l'immagine */
let tm=0; new MutationObserver(()=>{ clearTimeout(tm); tm=setTimeout(()=>apply((location.hash.slice(2).split("/")[0])||"home"),120); }).observe(document.querySelector("#view")||document.body,{childList:true,subtree:true});
apply((location.hash.slice(2).split("/")[0])||"home");
})();
