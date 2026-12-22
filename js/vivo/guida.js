/* ===== MyAstro · Vivo: la tua guida =====
   Uno spirito animale fatto di luce di stelle. Non si sceglie: si lascia riconoscere con un piccolo rito.
   Cresce con ciò che fai per te (leggere, respirare, giocare, tornare) e cambia aspetto con le vesti e con gli oggetti. */
(function(){
const U=MA.ui, esc=U.esc, V=MA.vivo, $=V.$, $$=V.$$, F=V.FORME||{};

/* ---------- le dodici guide ---------- */
const SP=[
 {id:"lupo",n:"Lupo",el:"terra",hab:"bosco",ora:"notte",dono:"protezione",h:250,key:"Lealtà, istinto, branco",
  say:"Il lupo non cammina mai davvero solo: anche quando si allontana, sa dov'è il suo branco. Viene da chi ha bisogno di fidarsi di nuovo del proprio fiuto, e di scegliere con cura a chi restare fedele.",
  voce:["Fidati del fiuto: di solito ha già capito.","Non sei senza branco. Guarda meglio."],
  ins:[["Geri e Freki","Nei miti norreni due lupi, Geri e Freki, siedono ai piedi di Odino e mangiano dalla sua mano. Il dio più sapiente tiene accanto a sé l'istinto: ricordalo quando la testa vuole decidere tutto da sola."],
   ["La lupa di Roma","Roma si racconta nata da una lupa che allatta due gemelli abbandonati. Il selvatico che nutre invece di divorare: la tua forza più antica è anche quella che sa prendersi cura."],
   ["L'ululato","I lupi ululano per ritrovarsi a distanza, e ogni voce resta riconoscibile nel coro. Dire dove sei e come stai non è debolezza: è il modo in cui il branco ti raggiunge."],
   ["Il passo nella neve","D'inverno il branco cammina in fila, ognuno nell'orma di chi lo precede, per risparmiare le forze di tutti. Chiediti oggi chi sta aprendo la strada per te, e per chi la stai aprendo tu."]]},
 {id:"civetta",n:"Civetta",el:"aria",hab:"bosco",ora:"notte",dono:"chiarezza",h:285,key:"Saggezza, visione notturna, silenzio",
  say:"La civetta vede dove gli altri vedono solo buio. Arriva nei momenti in cui serve guardare una cosa per com'è, senza fretta e senza paura di ciò che si scopre.",
  voce:["Guarda una volta in più prima di decidere.","Nel buio vedo io per te."],
  ins:[["L'uccello di Atena","La civetta era sacra ad Atena, dea della sapienza, e compariva sulle monete d'argento di Atene. Il suo nome scientifico la ricorda ancora: Athene noctua. Saggezza, per i Greci, era prima di tutto saper vedere."],
   ["Il volo senza rumore","Le penne dei rapaci notturni hanno un bordo sfrangiato che spegne il fruscio dell'aria. C'è una forza che non fa rumore: oggi prova ad ascoltare un momento in più prima di rispondere."],
   ["Guardare da ogni lato","Una civetta ruota la testa per quasi tre quarti di giro, perché i suoi occhi non si muovono nelle orbite. Per vedere davvero, a volte, lo sguardo non basta: bisogna girarsi."],
   ["La nottola di Minerva","Hegel scrisse che la nottola di Minerva spicca il volo al crepuscolo: una giornata si capisce solo quando finisce. Stasera, prima di dormire, chiediti che cosa hai capito di oggi."]]},
 {id:"cervo",n:"Cervo",el:"terra",hab:"bosco",ora:"alba",dono:"tenerezza",h:140,key:"Grazia, rinnovamento, ascolto",
  say:"Il cervo attraversa il bosco senza spezzare un ramo. Viene da chi sta ricominciando, e insegna una forza gentile: quella che non ha bisogno di alzare la voce.",
  voce:["Oggi cammina piano: arriverai lo stesso.","La gentilezza è la tua strada più corta."],
  ins:[["Le corna che tornano","Ogni anno il cervo perde i palchi e li ricresce più grandi. Molte culture vi hanno visto il segno della rinascita. Quello che lasci cadere fa spazio a qualcosa di più ampio."],
   ["Cernunno","Sul calderone di Gundestrup, opera celtica di circa duemila anni fa, un dio dalle corna di cervo siede tra gli animali: è chiamato Cernunno, signore del selvatico. La dolcezza, lì, è regale."],
   ["La cerva di Artemide","Una delle fatiche di Eracle fu inseguire per un anno intero la cerva di Cerinea, sacra ad Artemide, senza ferirla. Alcune cose preziose si raggiungono solo con la pazienza."],
   ["Le orecchie tese","Un cervo sente prima di vedere, e resta immobile finché non capisce. Fermarsi non è perdere tempo: è il modo in cui il bosco ti dice dove andare."]]},
 {id:"volpe",n:"Volpe",el:"fuoco",hab:"bosco",ora:"crepuscolo",dono:"chiarezza",h:35,key:"Astuzia, adattamento, gioco",
  say:"La volpe trova sempre un passaggio, anche dove sembra non esserci. Arriva quando serve leggerezza d'ingegno: guardare il problema di lato, e sorridere mentre lo si aggira.",
  voce:["C'è sempre un passaggio di lato. Cercalo.","Sorridi: il problema si confonde."],
  ins:[["Le kitsune di Inari","In Giappone le volpi, kitsune, sono le messaggere di Inari, divinità del riso e della prosperità: le loro statue custodiscono migliaia di santuari. Si dice che più vivano, più code e saggezza abbiano."],
   ["La volpe di Esopo","Nelle favole di Esopo la volpe vince con la testa, non con i denti. Ma è anche quella dell'uva: attenzione a non chiamare acerbo ciò che desideri e non hai ancora raggiunto."],
   ["Il salto nella neve","D'inverno la volpe ascolta i piccoli movimenti sotto la neve e poi salta, a colpo sicuro. Prepararsi in silenzio e muoversi una volta sola: è così che si fa centro."],
   ["Tra giorno e notte","La volpe esce soprattutto all'alba e al crepuscolo, le ore di confine. Anche tu hai ore in cui vedi meglio: scopri quali sono e proteggile."]]},
 {id:"corvo",n:"Corvo",el:"aria",hab:"cielo",ora:"crepuscolo",dono:"chiarezza",h:265,key:"Messaggi, memoria, magia",
  say:"Il corvo porta notizie tra un mondo e l'altro. Viene da chi sta cercando un segno e gli insegna a riconoscerlo: quasi sempre è già passato due volte.",
  voce:["Un segno è già passato due volte. Alla terza, fermati.","Ricorda una cosa bella di ieri: te la riporto io."],
  ins:[["Pensiero e Memoria","Odino ha due corvi, Huginn e Muninn, Pensiero e Memoria. Ogni mattina volano sul mondo e ogni sera tornano a raccontargli ciò che hanno visto. Che cosa ti riportano oggi i tuoi?"],
   ["Il corvo di Apollo","Per i Greci il corvo era l'uccello di Apollo, dio degli oracoli, e una costellazione porta ancora il suo nome. Chi porta messaggi impara presto una regola: dire il vero, con garbo."],
   ["Un'intelligenza rara","I corvidi usano strumenti, riconoscono i volti e ricordano a lungo chi è stato gentile con loro. La magia del corvo comincia dall'attenzione: nulla gli sfugge perché tutto gli interessa."],
   ["I corvi della Torre","Una leggenda inglese vuole che il regno cada se i corvi lasciano la Torre di Londra, e ancora oggi qualcuno li accudisce. Ci sono presenze piccole che tengono in piedi cose grandi."]]},
 {id:"balena",n:"Balena",el:"acqua",hab:"mare",ora:"crepuscolo",dono:"tenerezza",h:215,key:"Profondità, memoria, canto",
  say:"La balena custodisce ciò che sta in fondo. Arriva quando è tempo di scendere piano dentro un'emozione, sapendo che si risale sempre a respirare.",
  voce:["Scendi pure in fondo: ti aspetto in superficie.","Dillo cantando, anche solo dentro."],
  ins:[["Il canto","Le megattere cantano frasi che si ripetono e cambiano nel tempo, e il canto viaggia per chilometri sott'acqua. Ciò che dici con il cuore arriva più lontano di quanto pensi."],
   ["Paikea","I Maori raccontano di Paikea, l'antenato giunto in Nuova Zelanda sul dorso di una balena. Lasciarsi portare, a volte, è il modo più sicuro di arrivare."],
   ["Giona","Nella Bibbia Giona resta tre giorni nel ventre di un grande pesce e ne esce cambiato. Il buio in cui ti senti al chiuso può essere un passaggio, non una fine."],
   ["Il respiro","Una balena può restare sott'acqua a lungo, ma torna sempre in superficie per respirare. Qualunque profondità tu stia attraversando, ricordati di risalire: un respiro, e poi di nuovo giù."]]},
 {id:"serpente",n:"Serpente",el:"fuoco",hab:"monte",ora:"giorno",dono:"coraggio",h:150,key:"Rinascita, guarigione, energia",
  say:"Il serpente cambia pelle e non si volta a guardarla. Viene da chi è pronto a lasciare una versione di sé, e gli ricorda che guarire è spesso questo: diventare nuovi.",
  voce:["Quella pelle vecchia ti sta stretta. Lasciala.","Scaldati al sole un minuto: per oggi basta."],
  ins:[["Il bastone di Asclepio","Un serpente attorcigliato a un bastone era il segno di Asclepio, dio greco della medicina: ancora oggi è il simbolo di chi cura. Ciò che fa paura e ciò che guarisce, a volte, hanno la stessa forma."],
   ["La muta","Crescendo, il serpente lascia la vecchia pelle tutta intera, occhi compresi. Per qualche giorno vede velato, poi di nuovo nitido. I momenti confusi vengono spesso subito prima di una pelle nuova."],
   ["Kundalini","Nella tradizione dello yoga l'energia vitale, kundalini, è descritta come un serpente arrotolato alla base della schiena, che si risveglia e sale. La forza che cerchi è già in te, raccolta, in attesa."],
   ["L'uroboro","Il serpente che si morde la coda, l'uroboro, compare già nell'antico Egitto e poi tra gli alchimisti: la fine che nutre l'inizio. Ogni chiusura della tua vita sta già preparando qualcosa."]]},
 {id:"orso",n:"Orso",el:"terra",hab:"monte",ora:"giorno",dono:"protezione",h:60,key:"Forza, riposo, protezione",
  say:"L'orso sa quando combattere e quando ritirarsi nella tana. Arriva per insegnare che la forza vera comprende il riposo, e che proteggere comincia da sé.",
  voce:["Oggi puoi anche riposare. Ti copro io.","Difendi il tuo tempo come una tana."],
  ins:[["L'Orsa in cielo","Il mito greco racconta di Callisto, mutata in orsa e posta da Zeus tra le stelle: è l'Orsa Maggiore, che da millenni aiuta a trovare il nord. Chi ti protegge ti aiuta anche a orientarti."],
   ["Il letargo","D'inverno l'orso rallenta cuore e respiro e vive di ciò che ha messo da parte. Ritirarsi non è sparire: è preparare la primavera. Concediti stagioni di silenzio senza sensi di colpa."],
   ["Artio","Vicino a Berna è stata trovata una statuetta di epoca romana dedicata alla dea Artio, seduta davanti a una grande orsa; e un orso sta ancora sullo stemma della città. La forza può essere il cuore di una casa."],
   ["La madre","Un'orsa difende i piccoli da qualunque cosa. Chiediti che cosa, in te, è ancora piccolo e ha bisogno di essere difeso: un sogno, un confine, un tempo solo tuo."]]},
 {id:"cavallo",n:"Cavallo",el:"fuoco",hab:"cielo",ora:"giorno",dono:"coraggio",h:20,key:"Libertà, viaggio, slancio",
  say:"Il cavallo porta lontano chi sa fidarsi di lui. Viene da chi sente il bisogno di muoversi, e gli insegna che la libertà non è fuggire: è sapere verso dove correre.",
  voce:["Scegli una direzione e andiamo.","Sciogli le spalle: così ti porto più lontano."],
  ins:[["Pegaso","Pegaso, il cavallo alato, fece sgorgare con un colpo di zoccolo la fonte Ippocrene, cara alle Muse. Lo slancio, quando è vero, lascia dietro di sé qualcosa a cui gli altri possono bere."],
   ["Sleipnir","Il cavallo di Odino, Sleipnir, ha otto zampe e attraversa i mondi, compreso quello dei morti. Certi viaggi si fanno dentro di sé, e chiedono un compagno che non abbia paura."],
   ["Epona","I Galli veneravano Epona, protettrice dei cavalli e di chi viaggia: il suo culto arrivò fino a Roma, portato dai cavalieri. Prima di partire, chiedi protezione per la strada."],
   ["Il respiro condiviso","Chi va a cavallo lo sa: l'animale sente ogni tensione di chi lo monta. Per andare lontano non servono speroni, serve calma. Dove vuoi che ti porti, oggi, la tua calma?"]]},
 {id:"lepre",n:"Lepre",el:"acqua",hab:"cielo",ora:"alba",dono:"tenerezza",h:320,key:"Intuizione, Luna, nuovi inizi",
  say:"La lepre appartiene alla Luna. Arriva a chi sente molto e a volte se ne spaventa, per dirgli che la sensibilità è un dono veloce: arriva prima dei pensieri.",
  voce:["Quello che hai sentito per primo era giusto.","Stasera guarda la Luna: ti saluto da lì."],
  ins:[["La lepre nella Luna","In Cina, in Giappone e nell'antico Messico, guardando la Luna piena non si vede un volto: si vede una lepre. In Cina pesta nel mortaio l'elisir dell'immortalità. Stasera cercala anche tu."],
   ["Gli occhi aperti","I leprotti nascono con gli occhi già aperti e il pelo, pronti al mondo. Alcune cose in te non hanno bisogno di altra preparazione: sono pronte, aspettano soltanto il via."],
   ["La corsa a zigzag","Inseguita, la lepre non corre dritta: cambia direzione di colpo. Quando qualcosa ti incalza, la via più breve non è sempre la più sicura. Cambiare idea può essere saggezza."],
   ["Primavera","Nell'Europa del nord la lepre è da secoli il segno della primavera che torna, e da lei discende il coniglio di Pasqua. Ogni tuo inizio, anche il più timido, ha una stagione che lo aspetta."]]},
 {id:"aquila",n:"Aquila",el:"aria",hab:"monte",ora:"giorno",dono:"coraggio",h:80,key:"Visione, altezza, spirito",
  say:"L'aquila guarda dall'alto e vede l'insieme. Viene quando i dettagli ti stanno togliendo il respiro, per riportarti dove le cose tornano della loro misura.",
  voce:["Sali un po' più in alto: da qui è tutto più piccolo.","Guarda una cosa sola, oggi. Quella."],
  ins:[["L'aquila di Zeus","Per i Greci l'aquila era l'uccello di Zeus e portava i suoi fulmini; i Romani la vollero sulle insegne delle legioni. È il segno di chi risponde soltanto al cielo."],
   ["Garuda","Nella tradizione indiana Garuda, re degli uccelli, è la cavalcatura di Vishnu: ali immense e un cuore devoto. La potenza più alta è quella che sa servire."],
   ["La vista","Un'aquila distingue una preda a grande distanza. Non è solo acutezza: è scegliere che cosa guardare. Oggi, tra cento cose, qual è l'unica che merita il tuo sguardo?"],
   ["Le correnti","Le aquile salgono quasi senza battere le ali, lasciandosi portare dall'aria calda che sale. Non tutto si conquista con lo sforzo: alcune altezze si raggiungono trovando la corrente giusta."]]},
 {id:"gatto",n:"Gatto",el:"acqua",hab:"cielo",ora:"notte",dono:"protezione",h:300,key:"Mistero, indipendenza, casa",
  say:"Il gatto sceglie lui a chi stare accanto. Arriva da chi ha bisogno di ritrovare i propri confini, e porta con sé una certezza: si può amare molto restando interi.",
  voce:["Puoi dire di no e restare nel cuore di chi ti ama.","Trova il tuo posto al sole e restaci un po'."],
  ins:[["Bastet","Nell'antico Egitto la dea Bastet aveva testa di gatta e proteggeva la casa, le madri e la gioia. I gatti erano così amati che venivano pianti come familiari. La tua guida veglia sulla tua soglia."],
   ["Il carro di Freyja","La dea norrena Freyja, signora dell'amore, viaggia su un carro trainato da due gatti. L'amore, dice il mito, non si lascia tirare da creature addomesticate del tutto."],
   ["Le fusa","Un gatto fa le fusa quando sta bene, ma anche quando ha bisogno di calmarsi. Trovare un suono, un gesto, un respiro che ti riporta a te: è una piccola magia di ogni giorno."],
   ["Vedere al buio","Agli occhi di un gatto basta pochissima luce. Non devi aspettare che tutto sia chiaro per muovere un passo: fidati del poco che vedi, e della zampa che sa dove posarsi."]]}
];
const byId=id=>SP.find(s=>s.id===id)||SP[0];
const DI={lupo:"del lupo",civetta:"della civetta",cervo:"del cervo",volpe:"della volpe",corvo:"del corvo",balena:"della balena",serpente:"del serpente",orso:"dell'orso",cavallo:"del cavallo",lepre:"della lepre",aquila:"dell'aquila",gatto:"del gatto"};
V.SPECIES=SP;

/* ---------- le cinque età ---------- */
const STAGES=[[1,"Scintilla","È appena arrivata: una manciata di stelle che ti riconosce."],[3,"Costellazione","Le stelle si sono unite: ora ha un contorno, e ti segue."],[6,"Forma di luce","Ha preso corpo. Quando la tocchi, risponde."],[10,"Presenza","La senti anche quando l'app è chiusa. Illumina ciò che le sta attorno."],[15,"Radiosa","È nel pieno della sua luce, e la restituisce a te."]];
const stageOf=L=>{ let s=1; STAGES.forEach((x,i)=>{ if(L>=x[0]) s=i+1; }); return s; };
V.stageOf=stageOf; V.STAGES=STAGES;
const INS_AT=[2,4,7,10];                     /* livello a cui si apre ogni insegnamento */

/* ---------- le vesti: cambiano la luce ---------- */
const VESTI=[{id:"alba",n:"Luce sua",L:1,h:null},{id:"aurora",n:"Aurora",L:3,h:165},{id:"brace",n:"Brace",L:5,h:28},{id:"abisso",n:"Abisso",L:8,h:238},{id:"rosa",n:"Rosa del crepuscolo",L:11,h:350},{id:"oro",n:"Oro lunare",L:14,h:88}];
const ELH={fuoco:28,terra:115,aria:205,acqua:240};
const tzItem=id=>{ try{ return id&&MA.tz&&MA.tz.ITEMS?MA.tz.ITEMS.find(x=>x.id===id&&(!MA.tz.has||MA.tz.has(id))):null; }catch(e){ return null; } };
function hueOf(g){ const it=tzItem(g.eq); if(it&&ELH[it.el]!=null) return ELH[it.el]; const ve=VESTI.find(x=>x.id===(g.ve||g.veste)); if(ve&&ve.h!=null) return ve.h; return byId(g.sp).h; }
V.creatureHue=hueOf;

/* ---------- il disegno ---------- */
let uid=0;
function creature(o){ const sp=byId(o.sp), stg=o.stage||stageOf(o.level||1), hue=hueOf({sp:o.sp,eq:o.eq,ve:o.veste}), id="vvc"+(uid++), it=o.mini?null:tzItem(o.eq);
  let art=""; if(it){ try{ art=MA.tz.art?MA.tz.art(it.id):""; }catch(e){} }
  return `<span class="vv-cr${o.mini?" mini":""}" data-sp="${sp.id}" data-stage="${stg}"${it?` data-r="${it.r}"`:""} style="--h:${hue}">
   <span class="vv-cr-aura"></span>${stg>=5&&!o.mini?`<span class="vv-cr-rays"></span>`:""}${stg>=4&&!o.mini?`<span class="vv-cr-ring"></span>`:""}
   <svg viewBox="-36 -36 584 584" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:oklch(.98 .03 ${hue})"/><stop offset=".5" style="stop-color:oklch(.85 .12 ${hue})"/><stop offset="1" style="stop-color:oklch(.62 .17 ${hue+35})"/></linearGradient></defs>
    <path class="vv-cr-body" d="${F[sp.id]||""}" fill="url(#${id})"/><path class="vv-cr-line" d="${F[sp.id]||""}"/><g class="vv-cr-stars"></g></svg>
   ${it?`<span class="vv-cr-orbit"><span class="vv-cr-item" title="${esc(it.n||"")}">${art||""}</span></span>`:""}</span>`; }
V.creature=creature;
/* le stelle stanno sul contorno vero della sagoma */
const NSTAR=[0,11,20,26,32,40];
V.mountCreatures=function(root){ $$(".vv-cr:not([data-m])",root||document).forEach(el=>{ el.dataset.m=1; const p=$(".vv-cr-body",el), g=$(".vv-cr-stars",el); if(!p||!g||!p.getTotalLength) return;
  let len=0; try{ len=p.getTotalLength(); }catch(e){} if(!len) return; const mini=el.classList.contains("mini"), stg=+el.dataset.stage, n=mini?Math.min(8,NSTAR[stg]):NSTAR[stg], r=V.rng(el.dataset.sp+stg); let h="";
  for(let i=0;i<n;i++){ const pt=p.getPointAtLength(((i+r()*.7)/n)*len), big=r()<.22; h+=`<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${(mini?(big?13:8):(big?6.5:3.6)).toFixed(1)}" style="--d:${(r()*4).toFixed(2)}s;--t:${(2.4+r()*3).toFixed(2)}s"/>`; }
  g.innerHTML=h; }); };

/* ---------- la sua voce ---------- */
const PHASE=["Stanotte la Luna è nuova: il cielo è una pagina bianca.","La Luna cresce, e con lei quello che hai iniziato.","Mezza Luna in cielo: è il momento di scegliere.","La Luna è quasi piena: manca poco, abbi pazienza.","Luna piena: stanotte tutto si vede meglio, anche dentro.","La Luna comincia a calare: è tempo di ringraziare.","Mezza Luna che cala: lascia andare una cosa, una sola.","La Luna si assottiglia: riposa, veglio io."];
const MOONEL={fuoco:"Con la Luna in {s} il cuore ha fretta: muoviti, ma respira.",terra:"Luna in {s}: oggi fa bene toccare cose vere. Pane, terra, mani.",aria:"Luna in {s}: le parole oggi arrivano leggere. Usale.",acqua:"Luna in {s}: senti tutto più forte, ed è giusto così."};
function whisper(n,short){ const v=V.st(), g=v.g; if(!g) return ""; const sp=byId(g.sp), p=U.me(), r=V.rng(V.day()+(p?p.name:"")+g.sp+(n||0)), pick=a=>a[Math.floor(r()*a.length)];
  const h=new Date().getHours(), m=U.moon(), mz=MA.signOf(MA.chart(new Date()).pos.luna).z, d=v.day.n, S=U.S(), run=S.streak?S.streak.count:0;
  const B=[...sp.voce];
  if(d.lettura) B.push("Ho sentito che hai letto: ogni pagina mi fa un po' più luminosa.");
  if(d.meditazione) B.push("Quando respiri piano, io respiro con te.");
  if(d.carta||d.cartag) B.push("La carta di oggi l'ho vista anch'io. Tienila in tasca.");
  if(d.duo) B.push("Hai risposto con il cuore. Si sentiva.");
  if(run>=3) B.push(`Sono ${run} giorni che torni. Me ne accorgo, sai.`);
  B.push(h<5?"È tardi. Io resto sveglia, tu puoi dormire.":h<12?"Buongiorno. Oggi cammino un passo avanti a te.":h<18?"Sono qui. Fai una cosa per volta.":"È sera: raccontami com'è andata, anche solo pensandolo.");
  const b=pick(B); if(short) return b;
  const a=r()<.5?PHASE[m.idx]:MOONEL[mz.element].replace("{s}",mz.name);
  return a+" "+b; }
V.whisper=whisper;
const OMEN=["Una piuma sulla tua strada.","Un numero che si ripete due volte.","Una canzone che torna senza averla cercata.","Qualcuno che pronuncia il tuo nome con dolcezza.","Un profumo che ti riporta a un ricordo.","Un animale che ti guarda negli occhi.","Una porta che si apre prima che tu bussi.","Una parola letta per caso che risponde a un pensiero.","La Luna vista da una finestra dove non te l'aspettavi.","Un bambino che ride.","Un messaggio da qualcuno a cui stavi pensando.","Tre cose dello stesso colore, una dopo l'altra.","Un silenzio improvviso in mezzo al rumore.","Una moneta per terra.","Un sogno che ricordi al risveglio.","Il vento che cambia mentre cammini.","Una luce accesa in una casa al buio.","Una vecchia amicizia che ricompare.","L'ora doppia sull'orologio, come 11:11.","Un uccello che canta quando non te lo aspetti."];
const OMSAY=["sei sulla strada giusta.","puoi fidarti di quello che senti.","non stai camminando senza di me.","è il momento di chiedere.","lascia andare, ci penso io.","quello che aspetti si sta avvicinando.","fermati un attimo: c'è qualcosa da vedere.","di' quella cosa che stai trattenendo.","per oggi va bene così.","puoi ricominciare, senza vergogna."];

/* ---------- la pagina ---------- */
U.P.guida=()=>{ const v=V.st(); return v.g?pageGuide(v):pageRite(); };
U.A.guida=()=>{ const v=V.st(); if(v.g) bindGuide(v); else bindRite(); };

/* --- prima volta: il rito --- */
const Q=[["Chiudi gli occhi un istante. Dove ti porta il respiro?","hab",[["bosco","Tra gli alberi","Ombra, muschio, passi leggeri"],["mare","Vicino all'acqua","Onde, profondità, orizzonte"],["monte","In alto","Roccia, vento, silenzio"],["cielo","In uno spazio aperto","Stelle, tetti, strada libera"]]],
 ["Quale ora senti tua?","ora",[["alba","L'alba","Quando tutto ricomincia"],["giorno","Il pieno giorno","Quando tutto è chiaro"],["crepuscolo","Il crepuscolo","Quando le cose cambiano colore"],["notte","La notte fonda","Quando resti con te"]]],
 ["Di che cosa hai bisogno, adesso?","dono",[["protezione","Protezione","Qualcuno che vegli"],["coraggio","Coraggio","Una spinta per partire"],["chiarezza","Chiarezza","Vedere le cose come sono"],["tenerezza","Tenerezza","Sentirti a casa così come sei"]]]];
const NAMES=["Vega","Sirio","Maia","Altair","Lira","Mira","Nashira","Alya","Elettra","Atria","Adhara","Zosma"];
function pageRite(){ return `${U.hero("Cammina con te","La tua guida","Quasi ogni tradizione parla di uno spirito che accompagna la persona per tutta la vita. Non la scegli tu: si lascia riconoscere. Bastano tre respiri e tre risposte sincere.")}
 <div class="vv-rite" id="vv-rite"></div>${capire()}`; }
function match(ans){ const p=U.me(), moonEl=(()=>{ try{ const [y,m,d]=p.birth.split("-").map(Number); return MA.signOf(MA.chart(new Date(y,m-1,d,12)).pos.luna).z.element; }catch(e){ return null; } })();
  const r=V.rng(p.name+p.birth); return SP.map(s=>({s,sc:(s.el===p.el?3:0)+(s.el===moonEl?1.5:0)+(s.hab===ans.hab?2.5:0)+(s.ora===ans.ora?2.5:0)+(s.dono===ans.dono?3:0)+r()*.9})).sort((a,b)=>b.sc-a.sc)[0].s; }
function bindRite(){ const box=$("#vv-rite"); if(!box) return; const ans={}; let step=-1;
  const draw=()=>{ if(step>=0) setTimeout(()=>box.scrollIntoView({block:"start",behavior:"smooth"}),30);
   if(step<0){ box.innerHTML=`<div class="vv-rite-in"><span class="vv-spark big"></span><p class="vv-lead">Mettiti in un posto tranquillo. Quando te la senti, comincia.</p><button class="btn gold" id="vv-go">Comincia</button></div>`; $("#vv-go").onclick=()=>{ step=0; V.sfx("open"); draw(); }; return; }
   if(step<Q.length){ const [t,k,opts]=Q[step]; box.innerHTML=`<div class="vv-rite-in"><small class="vv-step">${step+1} di ${Q.length}</small><h2>${t}</h2><div class="vv-opts">${opts.map(([id,l,d])=>`<button data-v="${id}"><b>${l}</b><span>${d}</span></button>`).join("")}</div></div>`;
     $$(".vv-opts button",box).forEach(b=>b.onclick=()=>{ ans[k]=b.dataset.v; b.classList.add("on"); V.sfx("drop"); V.buzz(6); setTimeout(()=>{ step++; draw(); },320); }); return; }
   if(step===Q.length){ box.innerHTML=`<div class="vv-rite-in"><h2>Tieni premuto, e respira</h2><p class="vv-lead">Tieni il dito sulla luce finché non si apre. Lei sta già venendo verso di te.</p><button class="vv-hold" id="vv-hold" aria-label="Tieni premuto"><span class="vv-spark big"></span><i></i></button></div>`;
     const hb=$("#vv-hold"); let t0=0, raf=0, done=false;
     const loop=()=>{ const k=Math.min(1,(performance.now()-t0)/2600); hb.style.setProperty("--k",k); if(k>=1){ done=true; V.sfx("magic"); V.buzz(30); step++; draw(); return; } raf=requestAnimationFrame(loop); };
     const up=()=>{ if(done) return; cancelAnimationFrame(raf); hb.style.setProperty("--k",0); hb.classList.remove("on"); };
     hb.addEventListener("pointerdown",e=>{ e.preventDefault(); t0=performance.now(); hb.classList.add("on"); V.sfx("wind"); loop(); }); ["pointerup","pointerleave","pointercancel"].forEach(ev=>hb.addEventListener(ev,up));
     hb.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); done=true; step++; draw(); } }); hb.addEventListener("contextmenu",e=>e.preventDefault()); return; }
   const sp=match(ans), r=V.rng(U.me().name+sp.id), names=U.shuffle(NAMES,r).slice(0,6); let name=names[0];
   box.innerHTML=`<div class="vv-rite-in born"><div class="vv-stage-box">${creature({sp:sp.id,stage:3})}</div><small class="vv-step">Ti ha riconosciuto</small><h2>${sp.n}</h2><p class="vv-key">${sp.key}</p><p class="vv-lead">${sp.say}</p>
     <h3>Come vuoi chiamarla?</h3><div class="vv-chips" id="vv-names">${names.map((n,i)=>`<button data-n="${n}" class="${i?"":"on"}">${n}</button>`).join("")}</div>
     <label class="vv-in"><span>Oppure scrivi tu il nome</span><input id="vv-name" maxlength="14" autocomplete="off" placeholder="Un nome solo vostro"></label>
     <button class="btn gold" id="vv-born">Benvenuta</button></div>`;
   V.mountCreatures(box); const inp=$("#vv-name");
   $$("#vv-names button").forEach(b=>b.onclick=()=>{ name=b.dataset.n; inp.value=""; $$("#vv-names button").forEach(x=>x.classList.toggle("on",x===b)); V.sfx("click"); });
   inp.oninput=()=>{ if(inp.value.trim()) $$("#vv-names button").forEach(x=>x.classList.remove("on")); };
   $("#vv-born").onclick=()=>{ const v=V.st(); v.g={sp:sp.id,name:(inp.value.trim()||name).slice(0,14),born:V.day(),ve:"alba",eq:null,ans}; v.up=null; V.save(); V.log("saluto",1); V.sfx("win"); V.emit("guida",v.g); U.route(); };
  };
  draw(); }

/* --- la guida, ogni giorno --- */
function capire(){ return `<section class="vv-sec vv-capire"><h2>Che cos'è una guida</h2>
 <p>Quasi ogni popolo ha dato un nome a una presenza che accompagna la persona. I Greci parlavano del <b>daimon</b>, che secondo Platone affianca ciascuno per tutta la vita. I Norreni della <b>fylgja</b>, uno spirito che segue la persona e prende spesso forma d'animale. In Mesoamerica il <b>nahual</b> è il doppio animale legato a ciascuno fin dalla nascita. Gli Ojibwe chiamano <b>doodem</b> l'animale del clan: da lì viene la parola totem. La tradizione cristiana conosce l'<b>angelo custode</b>.</p>
 <p>Nomi diversi per la stessa intuizione: non si cammina da soli. Qui la tua guida prende la forma di un animale fatto di stelle, e cresce con ciò che fai per te: leggere, respirare, giocare, tornare.</p></section>`; }
const FEED=[["lettura","Leggi","Ogni minuto di lettura nel Sapere, nel libro, nelle pagine dei segni","#/sapere"],["meditazione","Respira e medita","Le pratiche guidate, i suoni, il respiro insieme a lei","#/suoni"],["carta","Gira una carta","Una stesa di tarocchi, o la carta del giorno","#/tarocchi"],["gioco","Gioca","Test, giochi e domande, da soli o insieme","#/giochi"],["luna","Scrivi","Il diario della Luna e quello dei sogni","#/luna"],["duo","Rispondi in due","La domanda del giorno con chi ami","#/duo"]];
function pageGuide(v){ const g=v.g, sp=byId(g.sp), li=V.levelInfo(), stg=stageOf(li.L), nextStage=STAGES[stg], om=g.om&&g.om.k===V.day()?g.om:null;
  const today=Object.entries(v.day.xp).filter(([k,x])=>x>0&&V.KINDS[k]).map(([k,x])=>`<span>${V.KINDS[k].l}<b>+${x}</b></span>`).join("");
  const owned=(()=>{ try{ return MA.tz&&MA.tz.ITEMS?MA.tz.ITEMS.filter(x=>MA.tz.has(x.id)):[]; }catch(e){ return []; } })();
  return `<div class="vv-guide" style="--h:${hueOf(g)}">
  <div class="vv-g-top">
   <button class="vv-stage-box" id="vv-touch" aria-label="Saluta ${esc(g.name)}">${creature({sp:g.sp,level:li.L,eq:g.eq,veste:g.ve})}</button>
   <h1 class="vv-g-name">${esc(g.name)}</h1>
   <p class="vv-g-sub">${sp.n} · ${STAGES[stg-1][1]} · con te dal ${V.fmt(g.born)}</p>
   <p class="vv-whisper" id="vv-whisper" aria-live="polite">${esc(whisper(0))}</p>
   <div class="vv-lvl"><div class="vv-lvl-h"><b>Livello ${li.L}</b><span>${li.left} di luce al prossimo</span></div><i class="vv-bar"><i style="--p:${li.pct}"></i></i>${nextStage?`<small>Al livello ${nextStage[0]} diventa ${nextStage[1].toLowerCase()}.</small>`:`<small>È nel pieno della sua luce.</small>`}</div>
   <div class="vv-acts"><button class="btn gold" id="vv-breath">Respira con lei</button><button class="btn ghost" id="vv-omen">${om?"Il segno di oggi":"Chiedile un segno"}</button></div>
   <div class="vv-omen" id="vv-omen-out"${om?"":" hidden"}>${om?omenHtml(om):""}</div>
  </div>
  <section class="vv-sec"><h2>Oggi l'hai nutrita così</h2>${today?`<div class="vv-today">${today}</div>`:`<p class="vv-dim">Oggi non ha ancora ricevuto luce. Basta poco: una pagina, un respiro, una carta.</p>`}
   <div class="vv-feed">${FEED.map(([k,l,d,h])=>{ const got=v.day.xp[k]||0, capx=V.KINDS[k].cap; return `<a href="${h}" class="${got>=capx?"full":""}"><b>${l}</b><span>${d}</span><i class="vv-bar"><i style="--p:${Math.min(1,got/capx)}"></i></i></a>`; }).join("")}</div></section>
  <section class="vv-sec"><h2>Gli insegnamenti ${DI[sp.id]}</h2><p class="vv-key">${sp.key}</p><p>${sp.say}</p>
   <div class="vv-ins">${sp.ins.map(([t,x],i)=>li.L>=INS_AT[i]?`<article><small>${i+1}</small><h3>${t}</h3><p>${x}</p></article>`:`<article class="lock"><small>${i+1}</small><h3>${t}</h3><p>Si apre al livello ${INS_AT[i]}.</p></article>`).join("")}</div></section>
  <section class="vv-sec"><h2>Le sue vesti</h2><p class="vv-dim">Ogni veste cambia la sua luce. Le nuove arrivano crescendo insieme.</p>
   <div class="vv-vesti">${VESTI.map(x=>{ const ok=li.L>=x.L, h=x.h==null?sp.h:x.h; return `<button data-ve="${x.id}" class="${(g.ve||"alba")===x.id&&!tzItem(g.eq)?"on":""}${ok?"":" lock"}" style="--h:${h}" ${ok?"":"disabled"}><i></i><b>${x.n}</b><span>${ok?"":"Livello "+x.L}</span></button>`; }).join("")}</div>
   ${MA.tz?`<h3 class="vv-sub">Dalla tua collezione</h3>${owned.length?`<p class="vv-dim">Un oggetto le gira attorno e le dà il colore del suo elemento.</p><div class="vv-items">${owned.slice(0,60).map(it=>`<button data-eq="${esc(it.id)}" class="${g.eq===it.id?"on":""}" title="${esc(it.n||"")}">${(()=>{ try{ return MA.tz.art(it.id)||""; }catch(e){ return ""; } })()}<span>${esc(it.n||"")}</span></button>`).join("")}${g.eq?`<button data-eq="" class="none"><span>Togli l'oggetto</span></button>`:""}</div>`:`<p class="vv-dim">Quando troverai il primo oggetto in un baule, potrai farglielo portare. <a href="#/tesoro">Vai ai bauli</a></p>`}`:""}</section>
  <section class="vv-sec"><h2>Le sue età</h2><ol class="vv-ages">${STAGES.map((s,i)=>`<li class="${stg>i?"on":""}${stg===i+1?" now":""}"><b>${s[1]}</b><span>${stg>i?s[2]:"Dal livello "+s[0]+"."}</span></li>`).join("")}</ol></section>
  ${capire()}
  <p class="vv-foot"><button class="vv-link" id="vv-again">Rifai il rito e lasciati riconoscere di nuovo</button></p></div>`; }
const omenHtml=om=>`<small>Il segno di oggi</small><p>${OMEN[om.i%OMEN.length]}</p><span>Se lo incontri, è il mio modo di dirti: ${OMSAY[om.j%OMSAY.length]}</span>`;
function bindGuide(v){ const g=v.g; V.mountCreatures($("#view")); let taps=0;
  const say=t=>{ const w=$("#vv-whisper"); if(!w) return; w.classList.remove("in"); void w.offsetWidth; w.textContent=t; w.classList.add("in"); };
  $("#vv-touch").onclick=()=>{ taps++; const c=$("#vv-touch .vv-cr"); c.classList.remove("hi"); void c.offsetWidth; c.classList.add("hi"); V.sfx("sparkle"); V.buzz(10); say(whisper(taps)); if(!V.today("saluto")){ V.log("saluto",1); refreshLevel(); } };
  $("#vv-omen").onclick=()=>{ if(!g.om||g.om.k!==V.day()){ const r=V.rng(V.day()+g.name+g.sp+"segno"); g.om={k:V.day(),i:Math.floor(r()*OMEN.length),j:Math.floor(r()*OMSAY.length)}; V.save(); V.log("segno",1); V.sfx("magic"); refreshLevel(); }
    const o=$("#vv-omen-out"); o.innerHTML=omenHtml(g.om); o.hidden=false; $("#vv-omen").textContent="Il segno di oggi"; o.scrollIntoView({block:"nearest",behavior:"smooth"}); };
  $("#vv-breath").onclick=()=>breathe(g);
  $$(".vv-vesti button:not(.lock)").forEach(b=>b.onclick=()=>{ g.ve=b.dataset.ve; g.eq=null; V.save(); V.sfx("swish"); U.route(); });
  $$(".vv-items button").forEach(b=>b.onclick=()=>{ g.eq=b.dataset.eq||null; V.save(); V.sfx("sparkle"); U.route(); });
  $("#vv-again").onclick=()=>{ const b=$("#vv-again"); if(b.dataset.sure){ v.g=null; V.save(); U.route(); } else { b.dataset.sure=1; b.textContent="Sicuro? La luce raccolta resta tua. Tocca ancora per rifare il rito."; } };
  if(v.up){ const L=v.up; v.up=null; V.save(); setTimeout(()=>grown(g,L),450); } }
function refreshLevel(){ const li=V.levelInfo(), b=$(".vv-lvl .vv-bar i"), h=$(".vv-lvl-h"); if(b) b.style.setProperty("--p",li.pct); if(h) h.innerHTML=`<b>Livello ${li.L}</b><span>${li.left} di luce al prossimo</span>`; }

/* --- è cresciuta --- */
function grown(g,L){ const sp=byId(g.sp), stg=stageOf(L), newStage=STAGES[stg-1][0]===L, ins=INS_AT.indexOf(L), ve=VESTI.find(x=>x.L===L&&x.L>1);
  const lines=[newStage?`È diventata <b>${STAGES[stg-1][1].toLowerCase()}</b>. ${STAGES[stg-1][2]}`:"", ins>=0?`Ti apre un insegnamento: <b>${sp.ins[ins][0]}</b>.`:"", ve?`Ha una veste nuova: <b>${ve.n}</b>.`:""].filter(Boolean);
  const ov=document.createElement("div"); ov.className="vv-over vv-grown"; ov.style.setProperty("--h",hueOf(g));
  ov.innerHTML=`<div class="vv-over-in"><div class="vv-stage-box">${creature({sp:g.sp,level:L,eq:g.eq,veste:g.ve})}</div><small>Livello ${L}</small><h2>${esc(g.name)} è cresciuta</h2>${lines.map(l=>`<p>${l}</p>`).join("")||"<p>La sua luce è un po' più forte, grazie a te.</p>"}<button class="btn gold">Continua</button></div>`;
  document.body.appendChild(ov); V.cornice(ov,true); V.mountCreatures(ov); V.sfx("win"); V.buzz(24); requestAnimationFrame(()=>ov.classList.add("on"));
  const close=()=>{ ov.classList.remove("on"); setTimeout(()=>ov.remove(),400); }; ov.querySelector("button").onclick=close; MA.onLeave&&MA.onLeave(close); }
V.on("livello",e=>{ const v=V.st(); if(!v.g) return; const stg=stageOf(e.level), isStage=STAGES[stg-1][0]===e.level;
  V.reward(10+e.level*4,null,"La tua guida è cresciuta"); if(isStage) V.emit("eta",{level:e.level,stage:stg});
  if(MA.v27&&MA.v27.pageOf()==="guida"){ const L=v.up; v.up=null; V.save(); grown(v.g,L||e.level); }
  else U.toast(`${v.g.name} è cresciuta: livello ${e.level}`); });

/* --- un minuto di respiro insieme --- */
function breathe(g){ const ov=document.createElement("div"); ov.className="vv-over vv-breath"; ov.style.setProperty("--h",hueOf(g)); const li=V.levelInfo();
  ov.innerHTML=`<div class="vv-over-in"><div class="vv-stage-box" id="vv-br">${creature({sp:g.sp,level:li.L,eq:g.eq,veste:g.ve})}</div><h2 id="vv-br-t">Preparati</h2><p id="vv-br-s">Cinque respiri insieme a ${esc(g.name)}. Segui la sua luce.</p><button class="btn ghost" id="vv-br-x">Chiudi</button></div>`;
  document.body.appendChild(ov); V.cornice(ov,true); document.documentElement.classList.add("prat-open"); V.mountCreatures(ov); requestAnimationFrame(()=>ov.classList.add("on"));
  const box=$("#vv-br",ov), T=$("#vv-br-t",ov), Ss=$("#vv-br-s",ov); let dead=false, timers=[], cyc=0; const later=(f,ms)=>timers.push(setTimeout(f,ms));
  const close=()=>{ if(dead) return; dead=true; timers.forEach(clearTimeout); ov.classList.remove("on"); document.documentElement.classList.remove("prat-open"); setTimeout(()=>ov.remove(),400); };
  const cycle=()=>{ if(dead) return; if(cyc>=5){ T.textContent="Grazie"; Ss.textContent=`${g.name} ha respirato con te. Portati dietro questa calma.`; box.dataset.ph=""; V.log("meditazione",1); V.sfx("gong"); $("#vv-br-x",ov).textContent="Torna da lei"; $("#vv-br-x",ov).className="btn gold"; return; }
    cyc++; Ss.textContent=`Respiro ${cyc} di 5`; T.textContent="Inspira"; box.dataset.ph="in"; V.sfx("drop"); V.buzz(8);
    later(()=>{ T.textContent="Trattieni"; box.dataset.ph="hold"; },4000);
    later(()=>{ T.textContent="Espira"; box.dataset.ph="out"; V.sfx("swish"); },6000);
    later(cycle,12000); };
  later(cycle,1800); $("#vv-br-x",ov).onclick=()=>{ const end=cyc>=5&&T.textContent==="Grazie"; close(); if(end) U.route(); }; MA.onLeave&&MA.onLeave(close); }
})();
