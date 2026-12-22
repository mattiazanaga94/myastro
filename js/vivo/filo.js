/* ===== MyAstro · Vivo: il filo =====
   Lega una pagina alla successiva e un giorno a quello dopo, con ciò che l'app ha già.
   1. I cammini: percorsi di sette giorni sul cielo di chi li fa (testi in js/data/cammini.js, caricati solo quando servono).
   2. "E adesso": in fondo a ogni pagina, tre passi che hanno senso proprio da lì.
   3. In home: il cammino in corso e il cielo di domani.
   Nessuna penalità per chi salta un giorno: il cammino aspetta. Stato in vv.cm. */
(function(){
const U=MA.ui, esc=U.esc, V=MA.vivo, $=V.$, $$=V.$$, X=MA.v27||{};
const DAYS=7, MAXA=1200;

/* ---------- stato ---------- */
function cm(){ const v=V.st(); const c=v.cm||(v.cm={cur:null,p:{}}); c.p=c.p||{}; return c; }
const prog=id=>cm().p[id]||null;
/* giorno aperto: il primo non chiuso; se l'ultimo è stato chiuso oggi, il prossimo si apre domani */
function where(id){ const p=prog(id); if(!p) return null; const d=p.d||{}; let i=0; while(i<DAYS&&d[i]&&d[i].k) i++;
  return {i,end:i>=DAYS,wait:i>0&&i<DAYS&&d[i-1].k===V.day()}; }
V.KINDS.cammino={xp:10,cap:10,l:"Cammino"};

/* ---------- testi, solo quando servono ---------- */
let loading=null;
function load(){ if(MA.CAMMINI) return Promise.resolve(MA.CAMMINI); if(loading) return loading;
  return loading=new Promise((ok,no)=>{ const s=document.createElement("script"); s.src="js/data/cammini.js"; s.onload=()=>MA.CAMMINI?ok(MA.CAMMINI):no(); s.onerror=()=>{ loading=null; s.remove(); no(); }; document.head.appendChild(s); }); }
const find=id=>(MA.CAMMINI||[]).find(c=>c.id===id);

/* ---------- il cielo di chi legge ---------- */
let sky=null;
function natal(){ const p=U.me(); if(!p||!p.birth) return {}; const k=p.birth+(p.time||""); if(sky&&sky.k===k) return sky.o;
  const at=t=>MA.chart(new Date(p.birth+"T"+t)).pos, sg=(pos,b)=>MA.signOf(pos[b]).z.name, o={};
  const n=at(p.time||"12:00"), a=p.time?n:at("00:00"), z=p.time?n:at("23:59");
  /* senza l'ora di nascita un pianeta può aver cambiato segno in quel giorno: allora si dicono tutti e due */
  ["sole","luna","mercurio","venere","marte","giove","saturno"].forEach(b=>{ const x=sg(a,b), y=sg(z,b); o[b]=x===y?sg(n,b):x+" o "+y; });
  sky={k,o}; return o; }
function fill(t){ const p=U.me()||{}, n=natal(); const o=Object.assign({},n,{nome:p.name||""});
  if(/\{(fase|luna_oggi)\}/.test(t)){ const m=U.moon(); o.fase=String(m.name).toLowerCase().replace(/^luna\s+/,""); o.luna_oggi=MA.signOf(MA.chart(new Date()).pos.luna).z.name; }
  return t.replace(/\{(\w+)\}/g,(_,k)=>o[k]||""); }

/* ---------- le pagine: #/cammino e #/cammino/<id> ---------- */
const thumb=k=>{ const u=MA.IMG[k]||MA.IMG.default; return X.thumb?X.thumb(u):u; };
const dots=(id,w)=>`<span class="fl-dots" role="img" aria-label="${w.i} giorni su ${DAYS}">${Array.from({length:DAYS},(_,i)=>`<i class="${i<w.i?"on":i===w.i&&!w.wait?"now":""}"></i>`).join("")}</span>`;
U.P.cammino=arg=>{ if(!MA.CAMMINI) return `${U.hero("Sette giorni","I cammini","Un passo al giorno, sotto il tuo cielo.")}<p class="fl-wait" id="fl-wait">Un attimo, preparo la strada.</p>`;
  const c=arg&&find(arg); return c?pageOne(c):pageAll(); };
U.A.cammino=arg=>{ if(!MA.CAMMINI){ load().then(()=>{ if(/^#\/cammino/.test(location.hash)) U.route(); },()=>{ const w=$("#fl-wait"); if(w) w.textContent="Per aprire i cammini la prima volta serve la connessione. Riprova tra poco."; }); return; }
  const c=arg&&find(arg); if(c) bind(c); };

function pageAll(){ return `${U.hero("Sette giorni","I cammini","Una lettura, una pratica e una domanda al giorno, scritte sul tuo cielo. Se salti un giorno non perdi nulla: il cammino ti aspetta dove eri.")}
  <div class="fl-list">${MA.CAMMINI.map(c=>{ const w=where(c.id); return `<a class="fl-card" href="#/cammino/${c.id}" style="--img:url('${thumb(c.img)}')"><span>${!w?"Sette giorni":w.end?"Compiuto":"Giorno "+(w.i+1)+" di "+DAYS}</span><b>${esc(c.n)}</b><small>${esc(c.k)}</small>${w?dots(c.id,w):""}</a>`; }).join("")}</div>`; }

const link=([h,l],k,done,b)=>`<a class="fl-step${done?" ok":""}" data-b="${b}" href="#/${h}"><i aria-hidden="true"></i><span><small>${k}</small><b>${esc(l)}</b></span><em>${done?"Fatto":"Apri"}</em></a>`;
function pageOne(c){ const w=where(c.id), hero=U.hero("Cammino di sette giorni",esc(c.n),esc(c.k));
  if(!w) return `${hero}<div class="fl-start"><button class="btn gold" id="fl-go">Comincia oggi</button><p class="vv-dim">Circa dieci minuti al giorno. Quello che scrivi resta tuo.</p></div>
   <section class="vv-sec"><h2>I sette giorni</h2><ol class="fl-idx">${c.d.map((d,i)=>`<li><i>${i+1}</i><b>${esc(d[0])}</b></li>`).join("")}</ol></section>`;
  const p=prog(c.id); let top="";
  if(w.end) top=`<section class="vv-sec fl-day"><h2>Il cammino è compiuto</h2><p class="fl-text">${esc(c.fine)}</p><div class="fl-close"><a class="btn gold" href="#/cammino">Scegli un altro cammino</a></div></section>`;
  else if(w.wait) top=`<section class="vv-sec fl-day"><small class="fl-k">Per oggi è tutto</small><h2>Domani: ${esc(c.d[w.i][0])}</h2><p class="fl-text">Il giorno ${w.i+1} si apre a mezzanotte. Lascia che quello di oggi lavori piano.</p></section>`;
  else{ const d=c.d[w.i], q=(p.d&&p.d[w.i])||{};
   top=`<section class="vv-sec fl-day"><small class="fl-k">Giorno ${w.i+1} di ${DAYS}</small><h2>${esc(d[0])}</h2><p class="fl-text">${esc(fill(d[1]))}</p>
    <div class="fl-steps">${link(d[2],"Leggi",q.r,"r")}${link(d[3],"Vivi",q.x,"x")}</div>
    <label class="vv-in fl-q"><span>${esc(d[4])}</span><textarea id="fl-a" maxlength="${MAXA}" placeholder="Scrivi per te">${esc(q.a||"")}</textarea></label>
    <div class="fl-close"><button class="btn gold" id="fl-end">Chiudi il giorno ${w.i+1}</button></div></section>`; }
  const past=c.d.slice(0,w.i).map((d,i)=>{ const q=p.d[i]; return `<article><small>Giorno ${i+1}, ${esc(V.fmt(q.k))}</small><h3>${esc(d[0])}</h3><p class="fl-pq">${esc(d[4])}</p>${q.a?`<p class="fl-pa">${esc(q.a)}</p>`:""}<p class="fl-pl"><a href="#/${d[2][0]}">${esc(d[2][1])}</a><a href="#/${d[3][0]}">${esc(d[3][1])}</a></p></article>`; }).reverse().join("");
  return `${hero}<div class="fl-top">${dots(c.id,w)}</div>${top}${past?`<section class="vv-sec"><h2>La strada fatta</h2><div class="fl-past">${past}</div></section>`:""}`; }

function bind(c){ const go=$("#fl-go"); if(go) go.onclick=()=>{ const s=cm(); s.p[c.id]={s:V.day(),n:c.n,d:{}}; s.cur=c.id; keep(c); V.save(); V.sfx("magic"); U.route(); };
  const w=where(c.id); if(!w||w.end||w.wait) return; const p=prog(c.id), day=()=>p.d[w.i]||(p.d[w.i]={});
  if(cm().cur!==c.id){ cm().cur=c.id; keep(c); V.save(); }
  $$(".fl-step").forEach(a=>a.addEventListener("click",()=>{ day()[a.dataset.b]=1; V.save(); }));
  const ta=$("#fl-a"); if(ta) ta.addEventListener("input",()=>{ day().a=ta.value.slice(0,MAXA); V.save(); });
  const end=$("#fl-end"); if(end) end.onclick=()=>{ const q=day(); if(ta) q.a=ta.value.trim().slice(0,MAXA); q.k=V.day(); if(!q.a) delete q.a;
    const last=w.i===DAYS-1; if(last) p.e=V.day(); keep(c); V.save(); V.log("cammino",1); V.buzz(12); V.sfx(last?"win":"sparkle");
    if(last&&!p.pr){ p.pr=1; V.reward(60,"nebulosa","Cammino compiuto: "+c.n); V.save(); } else if(!last) V.reward(8,null,"Un giorno di cammino");
    U.route(); }; }
/* il titolo del prossimo giorno resta nello stato, così home e notifica non devono caricare i testi */
function keep(c){ const p=prog(c.id), w=where(c.id); if(!p) return; p.n=c.n; p.t=w.end?"":c.d[w.i][0]; }

/* ---------- "E adesso" ---------- */
/* da ogni pagina, dove porta il filo: [rotta, titolo, perché proprio adesso] */
const N={
 oroscopo:[["tarocchi","Gira una carta su questa giornata","L'oroscopo parla a tutto il segno, la carta parla a te"],["luna","La Luna di stasera","È lei a dare il tono alle prossime ore"],["tema","Il tuo tema natale","Dal segno al cielo intero della tua nascita"]],
 mattino:[["oroscopo","Le stelle di oggi, per esteso","Amore, lavoro e il consiglio del giorno"],["sapere/rs-coerenza","Coerenza cardiaca","Pochi minuti di respiro prima di cominciare"],["guida","Saluta la tua guida","Oggi ha qualcosa da dirti"]],
 tema:[["sapere/x-dignita","I tuoi pianeti più forti","Le dignità essenziali, calcolate sul tuo cielo"],["pianeti","Il carattere dei pianeti","Per leggere quello che hai appena visto"],["libro/tema","Come si legge un tema natale","Il capitolo del libro, passo per passo"]],
 luna:[["sapere/ri-lunanuova","Il rituale della Luna nuova","Un gesto per ciò che comincia"],["notte","Una costellazione per la buonanotte","Storia e musica, a luci basse"],["sogni","Che cosa hai sognato?","La Luna governa anche le notti"]],
 eventi:[["stagione","La stagione in corso","Dove si trova il Sole, e che cosa chiede"],["oroscopo","Che effetto fa sul tuo segno","Le stelle di oggi"],["sapere/x-retro","Mercurio retrogrado","Che cos'è davvero, e come viverlo"]],
 notte:[["suoni","Lascia la musica accesa","Suoni lenti per addormentarti"],["sapere/ss-sonno","Il rito per dormire bene","Una pratica guidata, passo per passo"],["sogni","Il diario dei sogni","Per domattina, appena apri gli occhi"]],
 anima:[["archetipi","Il tuo archetipo","La figura che ti assomiglia di più"],["sefossi","Se fossi","Scopri quale creatura, albero o divinità ti rappresenta"],["domande","Una domanda profonda","Per andare ancora più in fondo"]],
 guida:[["stagione","Le missioni di oggi","Ogni passo le dà luce"],["sapere/po-sciamano","Che cos'è uno sciamano","Chi parlava con gli spiriti animali"],["tarocchi","Gira una carta insieme a lei","Una domanda, una carta"]],
 stagione:[["guida","Torna dalla tua guida","Cresce con quello che hai fatto"],["zodiaco","Gli altri undici segni","La ruota intera"],["sapere/f-wicca","La Ruota dell'Anno","Le feste che seguono il Sole"]],
 anno:[["cammino","Comincia un cammino","Sette giorni per aprire il prossimo capitolo"],["capsula","Scrivi al te di domani","Una lettera da riaprire tra un anno"],["futuro","Che cosa ti aspetta","I temi dei mesi che arrivano"]],
 coppia:[["duo","La domanda di oggi, per due","Rispondete da due telefoni, poi scoprite"],["sfide","La sfida del giorno","Nasce dalla Luna di stasera"],["sapere/ri-coppia","I quattro minuti","Un rituale da fare guardandosi negli occhi"]],
 sfide:[["duo","La domanda di oggi, per due","Anche se siete lontani"],["album","Salva questo ricordo","Il vostro album"],["fiducia","Fiducia e amore","Un test da fare insieme"]],
 duo:[["sfide","La sfida di oggi","Dalle parole ai gesti"],["coppia","I vostri due cieli","La sinastria completa"],["album","Il vostro album","Aggiungi un ricordo di oggi"]],
 album:[["capsula","Una lettera nel futuro","Sigillala, si apre quando decidi tu"],["duo","La domanda di oggi, per due","Un altro ricordo che comincia"],["coppia","I vostri due cieli","Che cosa vi tiene vicini"]],
 capsula:[["album","I ricordi di adesso","Per ritrovarli insieme alla lettera"],["futuro","Il tuo futuro","I temi dei mesi che arrivano"],["cammino","Un cammino di sette giorni","Perché chi aprirà la lettera sia già un po' diverso"]],
 fiducia:[["coppia","I vostri due cieli","La sinastria completa"],["domande","Domande profonde","Una vera, stasera"],["cammino","Sette giorni per il cuore","Un passo al giorno, anche senza relazione"]],
 intimita:[["duo","La domanda di oggi, per due","Per continuare con le parole"],["sapere/cp-coppia","Massaggio di coppia alla schiena","Una pratica guidata"],["sapere/sa-afrodisiaci","Cibi dell'amore","Storie e ricette antiche"]],
 test:[["sefossi","Se fossi","Dal carattere all'immaginazione"],["archetipi","Il tuo archetipo","La figura dietro i risultati"],["tema","Confrontalo con il tuo cielo","Il tema natale"]],
 sefossi:[["test","Il centro test","Talenti, personalità, amore"],["guida","La tua guida animale","Non si sceglie: si lascia riconoscere"],["live","Giocateci in più persone","Da telefoni diversi, in diretta"]],
 giochi:[["live","Gioca con chi è lontano","Crea una stanza, fino a sei"],["fortuna","Tenta la sorte","La sfera e la ruota"],["domande","Domande profonde","Quando il gioco si fa vero"]],
 fortuna:[["oracoli","Chiedi a un oracolo antico","Sabbia, foglie, trentasei carte"],["sapere/l-malocchio","Il malocchio","Da dove viene, e come lo si scioglieva"],["giochi","Altri giochi","Da fare in due minuti"]],
 gruppo:[["live","Ognuno dal suo telefono","Fino a sei in diretta"],["domande","Domande profonde","Per scoprire qualcosa che non sapete"],["karma","La mappa karmica","I legami che vi uniscono"]],
 karma:[["vitepassate","Le tue vite passate","Da dove può venire un legame"],["sapere/in-karma","Karma, dharma, samsara","Che cosa dicono i testi"],["coppia","I vostri due cieli","La sinastria"]],
 domande:[["duo","Una domanda al giorno, per due","Le risposte si aprono insieme"],["cammino","Sette giorni di domande","Con una lettura e una pratica"],["live","Fatele a chi è lontano","In diretta, da più telefoni"]],
 tarocchi:[["luna","Scrivi che cosa ti ha detto la carta","Una riga nel diario: tra un mese la rileggerai con altri occhi"],["sapere/t-origini","Da dove vengono i tarocchi","La storia vera"],["cammino","Sette carte, sette porte","Un arcano al giorno, dal Matto al Mondo"]],
 rune:[["sapere/an-odino","Odino e le rune","Nove notti appeso all'albero del mondo"],["iching","Interroga l'I Ching","Un altro alfabeto del destino"],["luna","Annota la runa di oggi","Nel diario della Luna"]],
 iching:[["sapere/e-iching","La storia vera dell'I Ching","Tremila anni di risposte"],["sapere/bu-tao","Tao, la via","Il pensiero che lo abita"],["rune","Prova con le rune","Dalla Cina al Nord"]],
 oracoli:[["fortuna","La sfera e la ruota","Una domanda leggera"],["sapere/an-delfi","L'oracolo di Delfi","La voce più ascoltata dell'antichità"],["veggenza","Allena il tuo intuito","Le prove classiche"]],
 fondi:[["oracoli","Gli altri oracoli","Sabbia, foglie, trentasei carte"],["sapere/pi-caffe-te","Caffè dei sufi e tè dei monaci","Prima di leggerlo, lo si beveva per vegliare"],["luna","Scrivi che cosa hai visto","Nel diario della Luna"]],
 veggenza:[["libro/intuizione","La voce che sa prima","Che cos'è l'intuito"],["sogni","I tuoi sogni","Dove l'intuito parla più forte"],["sapere/pr-candela","Trataka, la fiamma","Una pratica per la visione"]],
 futuro:[["tarocchi","Chiedi conferma alle carte","Passato, presente, futuro"],["capsula","Scrivi a chi sarai","Una lettera da riaprire"],["sapere/x-profezioni","La tua casa dell'anno","Le profezioni, calcolate su di te"]],
 vitepassate:[["karma","La mappa karmica","I fili con le persone di oggi"],["sapere/an-morti","La pesatura del cuore","Come lo raccontavano gli Egizi"],["sogni","Sogni che tornano","A volte vengono da lontano"]],
 sogni:[["notte","Preparati alla notte","Una costellazione, a luci basse"],["sapere/po-aborigeni","Il Tempo del Sogno","Chi considera il sogno più vero della veglia"],["luna","La Luna di stasera","Cambia anche i sogni"]],
 zodiaco:[["tema","Oltre il segno","Luna, Venere, Marte: il tuo cielo intero"],["sapere/x-decani","Il tuo decano","Non tutti quelli del tuo segno sono uguali"],["stagione","La stagione in corso","Il segno in cui passa il Sole"]],
 pianeti:[["tema","Dove sono i tuoi","Il cielo della tua nascita"],["sapere/x-ore","L'ora planetaria di adesso","Calcolata in questo momento"],["cammino","Un pianeta al giorno","Il tuo cielo in sette giorni"]],
 elementi:[["fengshui","Porta il tuo elemento in casa","Colori e direzioni"],["sapere/sa-ayurveda","Mangiare secondo l'Ayurveda","Il tuo equilibrio, a tavola"],["zodiaco","I segni del tuo elemento","Chi ti somiglia"]],
 numerologia:[["sapere/m-pitagora","Pitagora","Chi ascoltava la musica dei numeri"],["sapere/e-kabbalah","L'Albero della Vita","Numeri e lettere nella Kabbalah"],["anima","Il tuo profilo profondo","Oltre il numero"]],
 chakra:[["sapere/pr-chakra","Meditazione dei sette chakra","Una pratica guidata"],["suoni","Un suono per ogni centro","Campane e frequenze"],["cristalli","Le pietre dei chakra","Che cosa tenere in mano"]],
 mano:[["anima","Il tuo profilo profondo","Quello che la mano suggerisce"],["numerologia","I tuoi numeri","Un'altra firma personale"],["tema","Il cielo e la mano","Ogni monte porta il nome di un pianeta"]],
 archetipi:[["sapere/m-jung","Carl Gustav Jung","Chi li ha riportati alla luce"],["sefossi","Se fossi","Vestiti di un'altra forma"],["tarocchi","Ritrovali nelle carte","I ventidue arcani maggiori"]],
 cristalli:[["sapere/pf-cristalli-guida","Scegliere e curare le pietre","La guida completa"],["chakra","A quale centro parlano","I sette chakra"],["mandala","Mettili al centro","Un mandala solo tuo"]],
 mandala:[["sapere/s-fiore","Il Fiore della Vita","La geometria che ritorna ovunque"],["sapere/pr-mantra","Meditazione con mantra","Tieni gli occhi sul disegno"],["cristalli","Una pietra al centro","Quale scegliere"]],
 fengshui:[["sapere/ri-casa","Purificare la casa","Un rituale guidato"],["elementi","Il tuo elemento cinese","Da cui partono i colori"],["sapere/pf-incensi","Incensi del mondo","Un profumo per ogni stanza"]],
 olistica:[["sapere/cp-qigong","Gli Otto Pezzi di Broccato","Una pratica antica, guidata"],["suoni","Un bagno di suoni","Campane tibetane e frequenze"],["cammino","Sette giorni di quiete","Un respiro diverso ogni giorno"]],
 suoni:[["sapere/pr-respiro","Meditazione del respiro","Con questa musica in sottofondo"],["notte","Una storia per la buonanotte","A luci basse"],["cammino","Sette giorni di quiete","Un respiro diverso ogni giorno"]],
 tradizioni:[["sapere","I miti e i maestri","Storie da ogni parte del mondo"],["oracoli","Gli oracoli dei popoli","Provali di persona"],["elementi","Il tuo animale cinese","E il tuo elemento"]],
 storia:[["sapere/an-babilonia","Babilonia","Dove nacque lo zodiaco"],["libro/astrologia","Quattromila anni in venti minuti","Il capitolo del libro"],["tradizioni","Lo stesso cielo, altri occhi","Le astrologie del mondo"]],
 scienza:[["libro/intuizione","La voce che sa prima","Il capitolo sull'intuito"],["sapere/st-keplero","Keplero, astronomo e astrologo","Quando erano la stessa cosa"],["veggenza","Mettiti alla prova","Le carte di Zener"]],
 biblioteca:[["libro","Il libro di MyAstro","Da leggere con calma, un capitolo per volta"],["sapere","Il Sapere","Miti, simboli e maestri"],["cammino","Una lettura al giorno","Per sette giorni"]],
 collezione:[["vetrina","Metti in mostra i tuoi preferiti","La tua vetrina"],["guida","Dai un oggetto alla tua guida","Prende il colore del suo elemento"],["stagione","I sigilli delle stagioni","Uno per ogni segno"]]
};
/* dalle letture del Sapere: la storia porta al gesto */
const PRAT=[["sapere/pr-respiro","Meditazione del respiro","Lascia posare quello che hai letto"]];
const CAT={miti:["notte","Una costellazione per la buonanotte","Questi miti, raccontati a luci basse"],luna:["luna","La Luna di stasera","Fase, segno e il tuo diario"],storia:["tema","Il tuo tema natale","L'arte di cui hai letto, su di te"],maestri:["tarocchi","Gira una carta","Con lo sguardo dei maestri"],
 tarot:["tarocchi","Prendi il mazzo","Una stesa, adesso"],esoterismo:["numerologia","I tuoi numeri","La chiave nascosta del tuo nome"],leggende:["guida","La tua guida","Uno spirito che cammina con te"],simboli:["mandala","Disegna il tuo sigillo","Un simbolo solo tuo"],feste:["stagione","La stagione in corso","Vivila giorno per giorno"],festemondo:["eventi","Le prossime date del cielo","Segnane una"],
 esperti:["tema","Il tuo tema natale","Metti alla prova quello che sai"],india:["chakra","I sette chakra","Dai testi al tuo corpo"],buddha:["suoni","Suoni e campane","Un minuto di silenzio pieno"],islam:["zodiaco","Le stelle del tuo segno","Molte hanno ancora un nome arabo"],antichi:["oracoli","Interroga un oracolo","Come facevano loro"],popoli:["guida","La tua guida animale","Lasciati riconoscere"],piante:["elementi","Il tuo elemento","Terra, acqua, aria, fuoco"],
 meditazioni:["cammino","Sette giorni di quiete","Una pratica diversa ogni giorno"],respiri:["cammino","Sette giorni di quiete","Un respiro diverso ogni giorno"],rituali:["luna","Scrivilo nel diario","Perché il gesto resti"],corpo:["suoni","Un sottofondo per il corpo","Suoni lenti e campane"],stress:["guida","Respira con la tua guida","Un minuto insieme"],sapori:["fengshui","Porta l'armonia in casa","Colori e direzioni"],profumi:["cristalli","Le pietre da tenere vicino","Quale ti somiglia"]};
const SKIP=new Set("home benvenuto live conto privacy crediti profilo cammino tesoro vetrina".split(" "));
function seen(page,arg){ const v=V.st(), a=v.day.v||(v.day.v=[]); [page,arg?page+"/"+arg:null].forEach(k=>{ if(k&&!a.includes(k)&&a.length<80) a.push(k); }); return a; }
const row=([h,t,s],first)=>`<a class="fl-n${first?" first":""}" href="#/${h}"><span><b>${esc(t)}</b><small>${esc(s)}</small></span><i aria-hidden="true">${X.svg?X.svg("go"):"›"}</i></a>`;
function next(page,arg){ const pg=$("#view .page"); if(!pg||SKIP.has(page)||$(".fl-next",pg)) return; const vis=seen(page,arg); V.save();
  let L=N[page]; if(page==="sapere"&&arg){ const a=((MA.SAPERE||{}).arts||[]).find(x=>x.id===arg); L=a?[CAT[a.c],...(a.st?[]:PRAT)].filter(Boolean):null; }
  if(!L) return; const out=[], s=cm(), w=s.cur?where(s.cur):null, age=MA.legale&&MA.legale.adulto?MA.legale.adulto():true;
  if(w&&!w.end&&!w.wait) out.push(["cammino/"+s.cur,"Torna al tuo cammino","Giorno "+(w.i+1)+" di "+DAYS+(prog(s.cur).t?": "+prog(s.cur).t:"")]);
  /* prima quello che oggi non è ancora stato aperto */
  const ok=L.filter(x=>(x[0]!=="intimita"||age)&&!(out.length&&x[0]==="cammino")), fresh=ok.filter(x=>!vis.includes(x[0]));
  out.push(...fresh.concat(ok.filter(x=>!fresh.includes(x))).slice(0,3-out.length));
  pg.insertAdjacentHTML("beforeend",`<nav class="section fl-next" aria-label="E adesso"><h2>E adesso</h2>${out.map((x,i)=>row(x,!i)).join("")}</nav>`); }

/* ---------- home: il cammino e il cielo di domani ---------- */
const ASK={ariete:"chiede di cominciare",toro:"chiede di rallentare",gemelli:"ha voglia di parlare",cancro:"cerca casa",leone:"vuole brillare",vergine:"mette in ordine",bilancia:"cerca equilibrio",scorpione:"scende in profondità",sagittario:"guarda lontano",capricorno:"costruisce con pazienza",acquario:"cerca aria nuova",pesci:"lascia sognare"};
const IN={ariete:"in Ariete",toro:"in Toro",gemelli:"in Gemelli",cancro:"in Cancro",leone:"in Leone",vergine:"in Vergine",bilancia:"in Bilancia",scorpione:"in Scorpione",sagittario:"in Sagittario",capricorno:"in Capricorno",acquario:"in Acquario",pesci:"in Pesci"};
const moonAt=t=>MA.signOf(MA.chart(new Date(t)).pos.luna).z;
/* domani, nel cielo vero: se la Luna cambia segno, anche a che ora */
function tomorrow(){ const a=new Date(); a.setHours(24,0,0,0); const b=new Date(a); b.setDate(b.getDate()+1); let lo=+a, hi=+b-6e4; const z0=moonAt(lo), z1=moonAt(hi);
  if(z0.id===z1.id) return {z:z0,at:null}; while(hi-lo>6e4){ const m=(lo+hi)/2; moonAt(m).id===z0.id?lo=m:hi=m; } return {z:z1,at:new Date(hi)}; }
function home(){ const host=$("#view .h27"); if(!host||$(".fl-home",host)) return; const s=cm(), id=s.cur, w=id?where(id):null, p=id&&prog(id), at=$(".vv-home",host)||$(".h27-dopo",host); if(!at) return;
  let k="Un cammino di sette giorni", b="Una lettura, una pratica, una domanda. Comincia da te.", h="#/cammino", d="";
  if(w&&!w.end){ h="#/cammino/"+id; d=dots(id,w); k=p.n; b=w.wait?"Per oggi è tutto. Domani: "+p.t:"Giorno "+(w.i+1)+": "+p.t; }
  else if(w&&w.end){ k="Hai compiuto un cammino"; b="Quando vuoi, ce n'è un altro che ti aspetta."; }
  at.insertAdjacentHTML(at.classList.contains("vv-home")?"afterend":"beforebegin",`<a class="fl-home" href="${h}"><small>${esc(k)}</small><b>${esc(b)}</b>${d}</a>`);
  const foot=$(".h27-foot",host); if(!foot) return;
  const draw=()=>{ if(!foot.isConnected||$(".fl-dom",host)) return; let t; try{ t=tomorrow(); }catch(e){ return; } const me=U.me(), dt=V.addDays(new Date(),1), k2=V.iso(dt);
   const ev=(MA.astroEvents||[]).find(e=>e[0]===k2), hr=t.at?Math.round(t.at.getHours()+t.at.getMinutes()/60)%24:0;
   /* il calcolo della Luna ha un margine di mezz'ora: si dice l'ora intera */
   const verso=hr===0?"Verso mezzanotte":hr===1?"Verso l'una":hr===12?"Verso mezzogiorno":"Verso le "+hr;
   const tit=t.at?`${verso} la Luna entra ${IN[t.z.id]}`:`La Luna resta ${IN[t.z.id]}`;
   const per=me&&me.z?(me.z.id===t.z.id?"È il tuo segno: sentirai tutto un po' più vicino.":me.z.element===t.z.element?"È "+(t.z.element==="fuoco"?"fuoco":t.z.element)+" come te: ti verrà naturale seguirla.":""):"";
   foot.insertAdjacentHTML("beforebegin",`<section class="fl-dom"><small>Domani nel tuo cielo</small><h2>${tit}</h2><p>Quando è lì, ${esc(ASK[t.z.id])}. ${esc(per)}${ev?` E arriva: ${esc(X.clean?X.clean(ev[2]):ev[2])}.`:""}</p></section>`);
   MA.lingua&&MA.lingua.walk&&MA.lingua.walk($(".fl-dom",host)); };
  /* il calcolo del cielo di domani aspetta che la home sia già sullo schermo */
  window.requestIdleCallback?requestIdleCallback(draw,{timeout:1500}):setTimeout(draw,400); }

/* ---------- menu, immagine, musica ---------- */
const g=U.NAV.find(x=>x[0]==="Il tuo cielo")||U.NAV[0]; if(!g[1].some(x=>x[0]==="cammino")){ const i=g[1].findIndex(x=>x[0]==="guida"); g[1].splice(i<0?1:i+1,0,["cammino","","I cammini"]); }
MA.IMG.cammino=(X.abs||(u=>u))("img/bg2/anima.jpg");
MA.FEATX=Object.assign(MA.FEATX||{},{cammino:["Il tuo cielo, un pianeta al giorno|","Sette sere con la Luna|","Sette giorni per il cuore|","Sette giorni di quiete|","Sette carte, sette porte|"]});
if(MA.audio&&MA.audio.moodFor){ const mf=MA.audio.moodFor; MA.audio.moodFor=p=>p==="cammino"?"meditazione":mf(p); }

/* ---------- account: due telefoni, un cammino solo ---------- */
const reg=MA.CONTO_UNISCI=MA.CONTO_UNISCI||{}, KEY="myastro.v1#vv", m0=reg[KEY]||((a,b)=>a||b);
function mergeCm(a,b){ if(!a||!b) return a||b; const o={cur:a.cur||b.cur,p:{}}; new Set([...Object.keys(a.p||{}),...Object.keys(b.p||{})]).forEach(id=>{ const x=(a.p||{})[id], y=(b.p||{})[id]; if(!x||!y){ o.p[id]=x||y; return; }
    const n=q=>Object.values(q.d||{}).filter(z=>z&&z.k).length, hi=n(y)>n(x)?y:x, r=Object.assign({},hi,{d:{}}); if(x.pr||y.pr) r.pr=1;
    new Set([...Object.keys(x.d||{}),...Object.keys(y.d||{})]).forEach(i=>{ const u=(x.d||{})[i]||{}, v=(y.d||{})[i]||{}, e=Object.assign({},v,u); const t=[u.a||"",v.a||""].sort((p,q)=>q.length-p.length)[0]; if(t) e.a=t; const k=[u.k,v.k].filter(Boolean).sort()[0]; if(k) e.k=k; r.d[i]=e; }); o.p[id]=r; });
  return o; }
V.mergeCammini=mergeCm;
reg[KEY]=function(a,b){ const o=m0(a,b), c=mergeCm(a&&a.cm,b&&b.cm); if(o&&c) o.cm=JSON.parse(JSON.stringify(c)); return o; };

/* una riga nella notifica del giorno, solo se c'è un cammino aperto */
(MA.AVVISO_RIGHE=MA.AVVISO_RIGHE||[]).push(function(data,ctx){ try{ if(ctx&&ctx.lingua&&String(ctx.lingua).slice(0,2)!=="it") return ""; const s=cm(), w=s.cur?where(s.cur):null, p=s.cur&&prog(s.cur); if(!w||w.end||!p.t) return "";
  /* i testi si preparano per molti giorni: il titolo vale solo per il prossimo passo */
  const d=new Date(data||Date.now()), dd=Math.round((V.parse(V.iso(d))-V.parse(V.day()))/864e5); return dd===(w.wait?1:0)||dd===1?`Giorno ${w.i+1} del tuo cammino. ${p.t}.`:""; }catch(e){ return ""; } });

/* ---------- le parole dell'interfaccia nelle altre lingue ---------- */
if(MA.lingua&&MA.lingua.add) MA.lingua.add({"E adesso":["What now","Und jetzt"],"I cammini":["The paths","Die Wege"],"Sette giorni":["Seven days","Sieben Tage"],"Comincia oggi":["Start today","Heute beginnen"],"I sette giorni":["The seven days","Die sieben Tage"],"Leggi":["Read","Lies"],"Vivi":["Live it","Erlebe"],"Fatto":["Done","Erledigt"],"Apri":["Open","Öffnen"],"Compiuto":["Completed","Vollendet"],"La strada fatta":["The road so far","Der bisherige Weg"],"Per oggi è tutto":["That's all for today","Das war's für heute"],"Domani nel tuo cielo":["Tomorrow in your sky","Morgen an deinem Himmel"],"Un cammino di sette giorni":["A seven day path","Ein Weg von sieben Tagen"],"Una lettura, una pratica, una domanda. Comincia da te.":["A reading, a practice, a question. Start with yourself.","Eine Lektüre, eine Übung, eine Frage. Beginne bei dir."],"Torna al tuo cammino":["Back to your path","Zurück zu deinem Weg"],"Scrivi per te":["Write for yourself","Schreib für dich"],"Scegli un altro cammino":["Choose another path","Wähle einen anderen Weg"],"Cammino di sette giorni":["Seven day path","Weg von sieben Tagen"]});

const ar=MA.afterRoute;
MA.afterRoute=function(page,arg){ ar&&ar(page,arg); try{ if(!U.S().profile) return; if(page==="home") home(); else next(page,arg); if(page==="cammino"&&V.vesti){ V.vesti($("#view")); $$(".fl-card").forEach(c=>V.cornice(c)); } }catch(e){ console.warn("filo",e); } };
V.filo={where,cm,load,tomorrow,fill};
})();
