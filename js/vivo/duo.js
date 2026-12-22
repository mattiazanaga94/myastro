/* ===== MyAstro · Vivo: la domanda a due =====
   Una domanda al giorno, la stessa per tutti e due, anche a distanza. Ognuno risponde dal suo telefono:
   la risposta dell'altro resta chiusa finché non rispondi anche tu. Ogni giorno completato da entrambi allunga la serie.
   Non c'è nessun server: la risposta viaggia dentro al link che vi mandate (WhatsApp, messaggi), da telefono a telefono. */
(function(){
const U=MA.ui, esc=U.esc, V=MA.vivo, $=V.$, $$=V.$$;

/* ---------- le domande ---------- */
const O=["Qual è il primo ricordo che hai di me?","Che cosa hai pensato la prima volta che mi hai visto?","In quale momento hai capito che per te ero importante?","Qual è una piccola cosa che faccio e che ti fa sentire a casa?","Che cosa ti manca di più quando siamo lontani?","Qual è il ricordo di noi a cui torni più spesso?","Che cosa vorresti che facessimo insieme entro la fine dell'anno?","Di che cosa hai avuto paura oggi, anche solo un poco?","Che cosa ti ha fatto sorridere oggi?","C'è una cosa che non mi hai mai detto e che oggi vuoi dirmi?",
"Qual è il posto del mondo dove vorresti portarmi?","Quale canzone ti fa pensare a noi?","Che cosa hai imparato da me?","Che cosa pensi che io abbia imparato da te?","Qual è stato il momento in cui hai sentito di più il mio amore?","Che cosa posso fare questa settimana per alleggerirti le giornate?","Qual è un sogno che non hai ancora avuto il coraggio di dire ad alta voce?","Come immagini una nostra domenica tra dieci anni?","Qual è una mia qualità che gli altri non notano e tu sì?","Che cosa ti fa sentire al sicuro?",
"Quale parte della tua giornata vorresti condividere con me, se potessi?","Che profumo ti ricorda me?","Qual è la cosa più coraggiosa che abbiamo fatto insieme?","Qual è la cosa di noi due che ti riempie di orgoglio?","Che cosa ti piacerebbe che ti chiedessi più spesso?","Qual è un gesto d'amore che per te vale più di mille parole?","In che cosa siamo cambiati, da quando ci conosciamo?","Che cosa di te vorresti che io capissi meglio?","Qual è stata la risata più bella che ci siamo fatti?","Se domani potessimo partire, dove andremmo?",
"Che cosa ti ha insegnato l'amore, finora?","Quale abitudine vorresti che diventasse solo nostra?","Qual è una paura che con me è diventata più piccola?","Che cosa ti aiuta quando hai una giornata storta?","C'è un momento di questa settimana in cui avresti voluto avermi lì?","Qual è il regalo più bello che ti ho fatto, anche senza saperlo?","Che cosa stai aspettando con impazienza?","Qual è un ricordo d'infanzia che vorresti raccontarmi?","Che cosa ti rende difficile chiedere aiuto?","In quale stagione dell'anno ci vedi più felici?",
"Che cosa vorresti che ricordassimo di questo periodo, tra qualche anno?","Qual è la cosa più bella che qualcuno ti abbia mai detto?","Che cosa ti piace del modo in cui discutiamo, e che cosa cambieresti?","Qual è un piccolo lusso che ti concederesti con me?","Da che cosa capisci che ti sto ascoltando davvero?","Quale film, libro o serie vorresti vivere per la prima volta insieme a me?","Qual è una tradizione di famiglia che vorresti portare tra noi?","Che cosa ti toglie il sonno, in questo periodo?","Qual è stata la decisione migliore che abbiamo preso insieme?","Che cosa ti piacerebbe imparare con me?",
"Se dovessi descrivermi con tre parole a chi non mi conosce, quali useresti?","Qual è il complimento che non ti stanchi di ricevere?","Che cosa ti ha sorpreso di me, conoscendomi meglio?","In che momento della giornata pensi di più a me?","Qual è una cosa che vorresti perdonarti?","Che cosa, tra noi, ti dà un senso di libertà?","Qual è il prossimo traguardo che vuoi festeggiare con me?","Che cosa hai capito di te stando con me?","Quale foto di noi guarderesti per ricordarti chi siamo?","Che sapore ha, per te, un giorno perfetto?",
"Qual è una cosa che fai per me e che forse non noto abbastanza?","Che cosa ti commuove, anche se di solito non lo dici?","Chi è una persona che vorresti che io conoscessi meglio, e perché?","Di quale nostra piccola abitudine non potresti fare a meno?","Che cosa vorresti dirmi prima di dormire, stasera?","Qual è una promessa piccola che vuoi farmi oggi?","Che cosa ti dà pace?","Qual è l'ultima cosa di me che ti ha lasciato a bocca aperta?","Che cosa stai imparando in questo periodo della tua vita?","Se potessi rivivere un nostro giorno, quale sceglieresti?",
"Qual è una cosa che abbiamo rimandato troppo?","Che cosa ti piacerebbe che gli altri vedessero di noi?","Come ti accorgi che ho bisogno di te, anche quando non lo dico?","Qual è una parola che descrive come ti senti oggi?","Che cosa vorresti che ci dicessimo più spesso?","Qual è il tuo modo preferito di ricevere affetto?","Che cosa significa, per te, casa?","Qual è una paura che hai sul futuro, e come posso starti vicino?","Che cosa ti ha fatto bene questa settimana?","Qual è una cosa di me che all'inizio non capivi e adesso ami?",
"Se il nostro amore fosse un luogo, che luogo sarebbe?","Se fossimo una canzone, quale saremmo?","Che cosa ti piacerebbe costruire con le tue mani, per noi?","Qual è il messaggio più bello che ti ho scritto?","Che cosa vorresti che non cambiasse mai, tra noi?","Qual è una cosa nuova che vorresti provare questo mese?","Per che cosa vuoi dire grazie, oggi?","Qual è un tuo lato che mostri solo a me?","Che cosa accende il tuo desiderio di starmi vicino?","Qual è il ricordo più tenero che hai di noi?",
"Che cosa ti ha insegnato la distanza?","Qual è la prima cosa che farai la prossima volta che ci vediamo?","In che cosa vorresti che ti sostenessi di più?","Qual è il tuo desiderio per noi, alla prossima Luna piena?","Che cosa hai visto oggi che avresti voluto mostrarmi?","Qual è la cosa più semplice che ti rende felice?","Che cosa pensi che il cielo stia cercando di dirci, in questo periodo?","Qual è un segno, un numero o una coincidenza che per te parla di noi?","Se potessi chiedere una cosa alle stelle per noi due, che cosa chiederesti?","Che cosa vuoi lasciare andare prima della prossima Luna nuova?"];
const T=[["Mare d'inverno","Montagna d'estate"],["L'alba insieme","Il tramonto insieme"],["Una lettera scritta a mano","Una sorpresa sotto casa"],["Ballare in cucina","Camminare sotto la pioggia"],["Una città sconosciuta","Una casa nel bosco"],["Parlare fino a tardi","Stare in silenzio, vicini"],["Colazione a letto","Cena a lume di candela"],["Un viaggio lungo","Tanti fine settimana"],["Tornare nel nostro posto","Scoprirne uno nuovo"],["Cucinare insieme","Farsi portare la cena"],
["Un film sul divano","Un concerto sotto le stelle"],["Conoscere il futuro","Lasciarsi sorprendere"],["Un abbraccio lungo","Un bacio a sorpresa"],["La Luna piena","Un cielo pieno di stelle"],["Un'estate senza fine","Il primo freddo sotto la coperta"],["Dire subito tutto","Aspettare il momento giusto"],["Un treno di notte","La strada in macchina con la musica"],["Una casa piccola piena di libri","Una casa grande piena di amici"],["Fare una follia","Fare un progetto serio"],["Il messaggio del buongiorno","Il messaggio della buonanotte"],
["Ricevere un regalo","Avere un'intera giornata insieme"],["Mani che si cercano","Sguardi che si capiscono"],["Un picnic nel prato","Un tavolino in una piazza"],["Perdersi in un mercato","Perdersi in un museo"],["Ridere fino alle lacrime","Commuoversi insieme"],["Una foto stampata","Un video da riguardare"],["Una giornata di sole al lago","Un temporale visto dalla finestra"],["Un tatuaggio insieme","Un albero piantato insieme"],["Imparare a ballare, in due","Imparare una lingua, in due"],["Il fuoco del camino","Un falò sulla spiaggia"],
["Svegliarsi presto per partire","Dormire fino a tardi abbracciati"],["Una promessa sussurrata","Una dichiarazione davanti a tutti"],["Rivivere il nostro primo incontro","Vedere un nostro giorno tra vent'anni"],["Una tazza di tè caldo","Un bicchiere di vino rosso"],["La neve, per il prossimo viaggio","Il mare, per il prossimo viaggio"],["Seguire la testa","Seguire il cuore"],["Un segreto condiviso","Una sorpresa preparata"],["Le stelle cadenti","Le lucciole"],["Parlare del passato","Immaginare il futuro"],["Una canzone dedicata","Una poesia scritta per te"],
["Restare a casa tutto il giorno","Uscire senza meta"],["Scrivere i nostri sogni","Leggere le carte insieme"],["Tenersi per mano","Camminare abbracciati"],["Il silenzio dell'alba","Le voci della sera"],["Giocare una partita","Guardare il cielo"],["Un fine settimana senza telefono","Una notte intera a parlare"],["Cantare in macchina","Ballare un lento"],["Qualcosa di dolce, per festeggiare","Qualcosa di salato, per festeggiare"],["Chiedere un segno al cielo","Decidere noi"],["Dire grazie","Dire mi manchi"]];
const N=O.length+T.length;
V.DUO={O,T};
const MILE=[3,7,14,30,60,100,200,365];

/* ---------- stato ---------- */
const D=()=>V.st().duo;
const myName=()=>{ const p=U.S().profile; return p&&p.name?p.name:"Io"; };
const otherName=()=>{ const d=D(), S=U.S(); return d.other||(S.partner&&S.partner.name)||""; };
const newCid=()=>Array.from({length:8},()=>"abcdefghjkmnpqrstuvwxyz23456789"[Math.floor(Math.random()*31)]).join("");
const dayNum=date=>Math.round((V.parse(date)-new Date(2026,0,1,12))/864e5);
/* l'ordine delle domande è uguale per tutti: così chi riceve il link vede sempre la stessa domanda di chi l'ha mandato */
let ORD=null;
function question(date){ ORD=ORD||U.shuffle(Array.from({length:N},(_,i)=>i),V.rng("la domanda a due")); const i=ORD[((dayNum(date)%N)+N)%N]; return i<O.length?{i,type:"o",q:O[i]}:{i,type:"t",q:"Oggi scegliete. Che cosa preferisci?",opt:T[i-O.length]}; }
const has=x=>x!==undefined&&x!==null&&x!=="";
const complete=e=>e&&has(e.a)&&has(e.b);
function run(){ const d=D().d, C=Object.keys(d).filter(k=>complete(d[k])).sort(); if(!C.length) return {run:0,best:0,last:null};
  const last=C[C.length-1], yest=V.iso(V.addDays(new Date(),-1)); let n=0;
  if(last>=yest){ let x=V.parse(last); while(complete(d[V.iso(x)])){ n++; x=V.addDays(x,-1); } }
  return {run:n,best:Math.max(V.bestRun(C),D().best||0),last,total:C.length}; }
V.duoRun=run;
V.duoToday=function(){ const d=D(), e=d.d[V.day()]||{}, r=run(), o=otherName();
  const label=complete(e)?`Fatta. Serie di ${r.run} ${r.run===1?"giorno":"giorni"}`:has(e.a)?"In attesa della sua risposta":has(e.b)?"Ti ha risposto: tocca a te":d.cid?"La domanda di oggi vi aspetta":"Una domanda al giorno, per due";
  return {run:r.run,other:o,label,cid:d.cid||null}; };

/* ---------- il link che porta la risposta ---------- */
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const dec=s=>{ try{ s=s.replace(/-/g,"+").replace(/_/g,"/"); while(s.length%4) s+="="; return JSON.parse(decodeURIComponent(escape(atob(s)))); }catch(e){ return null; } };
const base=()=>location.href.split("#")[0];
function link(date,withAnswer){ const d=D(), e=d.d[date]||{}, o={c:d.cid,d:date,n:myName().slice(0,20)}; if(withAnswer&&has(e.a)) o.a=e.a; return base()+"#/duo/"+enc(o); }
function valid(o){ return o&&typeof o.c==="string"&&/^[a-z0-9]{6,12}$/.test(o.c)&&typeof o.d==="string"&&/^\d{4}-\d\d-\d\d$/.test(o.d)&&typeof o.n==="string"&&o.n.length<=24&&(o.a===undefined||o.a===0||o.a===1||(typeof o.a==="string"&&o.a.length<=320)); }
let notice=null, pending=null;
function take(o){ const d=D();
  if(d.cid&&d.cid!==o.c){ const same=d.other&&d.other.toLowerCase()===o.n.toLowerCase();
    if(!d.other) d.cid=o.c<d.cid?o.c:d.cid;            /* due telefoni partiti ognuno per conto suo: scelgono lo stesso codice */
    else if(same) d.cid=o.c;                            /* la stessa persona, da un telefono nuovo */
    else { pending=o; notice={k:"altro",n:o.n}; return; } }
  if(!d.cid){ d.cid=o.c; d.since=V.day(); }
  d.other=o.n;
  if(has(o.a)){ const today=V.day(), yest=V.iso(V.addDays(new Date(),-1)), q=question(o.d); if((q.type==='t')!==(typeof o.a==='number')){ notice={k:'rotto'}; V.save(); return; } if(o.d>today){ notice={k:"futuro"}; V.save(); return; }
    const e=d.d[o.d]||(d.d[o.d]={}), was=complete(e); if(!has(e.b)){ e.b=o.a; e.tb=Date.now(); }
    if(o.d<yest&&!has(e.a)){ notice={k:"vecchia",n:o.n,d:o.d}; }
    else notice={k:has(e.a)?"completa":"arrivata",n:o.n,d:o.d};
    if(!was&&complete(e)) done(o.d); }
  else notice={k:"invito",n:o.n};
  V.save(); }
function done(date){ const d=D(), r=run(); if(r.run>(d.best||0)) d.best=r.run; V.log("duo2",1);
  const m=MILE.filter(x=>x<=r.run).pop(); if(m&&m>(d.mil||0)){ d.mil=m; V.log("missione",1,{xp:10+m}); V.reward(20+m*2,m>=30?"radioso":m>=7?"alba":null,"Serie a due di "+m+" giorni"); (V.toast||U.toast)(`Serie a due: ${m} giorni di fila`); }
  V.save(); V.emit("duo",{date,run:r.run}); }

/* ---------- con l'account: le risposte si scambiano da sole ----------
   Se tutti e due hanno l'account attivo, le risposte passano da una stanza condivisa e cifrata (MA.conto.stanza),
   aperta dal codice di coppia che conoscono solo i due telefoni. Il link serve solo la prima volta, per conoscersi. */
const conto=()=>{ try{ const c=MA.conto; return c&&c.stanza&&c.stato&&c.stato().disponibile?c:null; }catch(e){ return null; } };
V.duoConto=()=>!!conto();
const okAns=(k,a)=>{ const q=question(k); return q.type==="t"?(a===0||a===1):(typeof a==="string"&&a.length>0&&a.length<=320); };
let syncing=false, lastSync=0;
async function sync(force){ const d=D(), c=conto(); if(!c||!d.cid||syncing) return false; if(!force&&Date.now()-lastSync<20000) return false;
  syncing=true; lastSync=Date.now(); let changed=false;
  try{ const room=c.stanza("myastro-duo-"+d.cid), me=d.me||(d.me=newCid()), nome=myName().slice(0,20), from=V.iso(V.addDays(new Date(),-45));
    const mine={}; Object.keys(d.d).forEach(k=>{ if(k>=from&&has(d.d[k].a)) mine[k]=d.d[k].a; });
    let doc=await room.leggi(); if(!doc||typeof doc!=="object") doc=null;
    const need=!doc||!doc.p||!doc.p[me]||doc.p[me].n!==nome||Object.keys(mine).some(k=>!doc.d||!doc.d[k]||doc.d[k][me]===undefined);
    if(need) await room.scrivi(old=>{ const o=old&&typeof old==="object"?old:{}; o.v=1; o.p=o.p||{}; o.p[me]={n:nome}; o.d=o.d||{};
      Object.keys(mine).forEach(k=>{ (o.d[k]=o.d[k]||{})[me]=mine[k]; }); Object.keys(o.d).forEach(k=>{ if(k<from) delete o.d[k]; }); doc=o; return o; });
    if(doc&&doc.d){ const ou=Object.keys(doc.p||{}).filter(x=>x!==me&&doc.p[x]&&!(d.mie||[]).includes(x))[0];
      if(ou){ const on=String(doc.p[ou].n||"").slice(0,24); if(on&&d.other!==on){ d.other=on; changed=true; }
        Object.keys(doc.d).sort().forEach(k=>{ const a=doc.d[k]&&doc.d[k][ou]; if(a===undefined||k>V.day()||!/^\d{4}-\d\d-\d\d$/.test(k)||!okAns(k,a)) return;
          const e=d.d[k]||(d.d[k]={}); if(has(e.b)) return; const was=complete(e); e.b=a; e.tb=Date.now(); changed=true; if(!was&&complete(e)) done(k); }); } }
    if(changed||need) V.save();
  }catch(e){ console.warn("vivo duo",e); }
  syncing=false; return changed; }
V.duoSync=sync;
V.on("pagina",e=>{ if(e.page==="home"||e.page==="coppia") sync(); });

/* ---------- la pagina ---------- */
U.P.duo=arg=>{ if(arg&&arg!=="diario"){ const o=dec(arg); if(valid(o)) take(o); else notice={k:"rotto"}; try{ history.replaceState(null,"",base()+"#/duo"); }catch(e){} }
  const d=D(), today=V.day(), yest=V.iso(V.addDays(new Date(),-1)), r=run(), o=otherName(), ey=d.d[yest]||{};
  const openY=d.cid&&!complete(ey)&&(has(ey.a)||has(ey.b));
  const diary=Object.keys(d.d).filter(k=>complete(d.d[k])).sort().reverse();
  return `${U.hero(o?"Tu e "+esc(o):"Anche da lontano","La domanda a due","Ogni giorno una domanda, la stessa per tutti e due. Ognuno risponde dal suo telefono: la risposta dell'altro si apre solo quando hai risposto anche tu.")}
  <div class="vv-duo">
   ${note()}
   <div class="vv-run"><div class="vv-run-n${r.run?" on":""}"><b>${r.run}</b><span>${r.run===1?"giorno":"giorni"} di fila</span></div>
    <div class="vv-run-t"><p>${r.run?(complete(d.d[today])?"La serie di oggi è al sicuro. A domani.":"Per tenerla viva, rispondete tutti e due entro domani sera."):"La serie comincia il primo giorno in cui rispondete tutti e due."}</p><small>${r.best>1?`La vostra serie più lunga: ${r.best} giorni. `:""}${r.total?`${r.total} ${r.total===1?"domanda":"domande"} nel vostro diario.`:""}</small>
    <div class="vv-week">${Array.from({length:7},(_,i)=>{ const dt=V.iso(V.addDays(new Date(),i-6)), e=d.d[dt]; return `<i class="${complete(e)?"ok":e&&(has(e.a)||has(e.b))?"half":""}${dt===today?" now":""}" title="${V.fmt(dt)}"></i>`; }).join("")}</div></div></div>
   ${card(today,true)}
   ${openY?`<h2 class="vv-sub2">Ieri è rimasta aperta</h2>${card(yest,false)}`:""}
   <details class="vv-paste"><summary>Hai ricevuto un link e non si è aperto qui?</summary><p class="vv-dim">Succede se l'app è installata sulla schermata del telefono. Copia il link ricevuto e incollalo qui sotto.</p><label class="vv-in"><textarea id="vv-paste" placeholder="Incolla qui il link"></textarea></label><button class="btn ghost" id="vv-paste-go">Apri la risposta</button></details>
   <section class="vv-sec"><h2>Il vostro diario</h2>${diary.length?`<p class="vv-dim">Le domande a cui avete risposto tutti e due, dalla più recente.</p><div class="vv-diary">${diary.slice(0,60).map(k=>entry(k)).join("")}</div>`:`<p class="vv-dim">Qui restano, giorno dopo giorno, le vostre risposte: tra un anno sarà una delle cose più belle da rileggere insieme.</p>`}</section>
   <section class="vv-sec vv-capire"><h2>Come funziona</h2><p>Rispondi, poi manda il link che compare: su WhatsApp o dove preferite. Chi lo apre vede la stessa domanda e risponde a sua volta, poi ti rimanda il suo link. Quando ci sono tutte e due, le risposte si aprono e il giorno entra nella serie.</p><p>Per completare un giorno avete tempo fino alla sera del giorno dopo: così la serie regge anche con fusi orari e turni diversi. ${V.duoConto()?"Con l'account attivo su tutti e due i telefoni, dopo il primo link le risposte si scambiano da sole: viaggiano cifrate, e solo i vostri due telefoni possono leggerle.":"Le risposte viaggiano dentro al link, da un telefono all'altro: non vengono inviate a nessun server."}</p>${d.cid?`<p><button class="vv-link" id="vv-unlink">Sciogli questo legame e ricomincia con un'altra persona</button></p>`:""}</section>
  </div>`; };
function note(){ const n=notice; if(!n) return ""; const who=esc(n.n||"");
  const t={altro:`Questo link arriva da <b>${who}</b>, ma qui hai già una serie aperta${otherName()?" con "+esc(otherName()):""}. <button class="btn ghost" id="vv-switch">Passa a ${who}</button>`,
   rotto:"Il link non è completo. Chiedi di rimandartelo, oppure incollalo qui sotto.",futuro:"Questa risposta porta una data di domani: riaprila domani.",
   vecchia:`La risposta di <b>${who}</b> è del ${V.fmt(n.d||V.day())}: quel giorno ormai è passato, ma la trovi nel diario se avevi risposto.`,
   completa:`<b>${who}</b> ha risposto. Ora potete leggervi.`,arrivata:`<b>${who}</b> ha già risposto. La sua risposta si apre appena rispondi tu.`,invito:`<b>${who}</b> ti invita: una domanda al giorno, per voi due.`}[n.k]||"";
  return `<div class="vv-note ${n.k}" role="status">${t}</div>`; }
function ansHtml(q,a){ return q.type==="t"?esc(q.opt[+a]||""):esc(String(a)); }
function card(date,isToday){ const d=D(), q=question(date), e=d.d[date]||{}, o=otherName()||"l'altra persona", mz=MA.signOf(MA.chart(new Date()).pos.luna).z;
  const head=`<div class="vv-q-h"><small>${isToday?"Oggi, "+V.fmt(date)+" · Luna in "+mz.name:V.cap(V.fmt(date))}</small><h2>${q.type==="t"?esc(q.opt[0])+" o "+esc(q.opt[1].toLowerCase())+"?":esc(q.q)}</h2></div>`;
  if(complete(e)){ const same=q.type==="t"&&+e.a===+e.b;
    return `<article class="vv-q done" data-date="${date}">${head}<div class="vv-two"><div><small>${esc(myName())}</small><p>${ansHtml(q,e.a)}</p></div><div><small>${esc(o)}</small><p>${ansHtml(q,e.b)}</p></div></div>${q.type==="t"?`<p class="vv-same">${same?"Stessa scelta: oggi siete in sintonia.":"Scelte diverse: raccontatevi il perché."}</p>`:""}
     <div class="vv-send"><p class="vv-dim">Dall'altra parte non si vede ancora la tua? Rimanda il link.</p>${sendBtns(date)}</div></article>`; }
  if(has(e.a)) return `<article class="vv-q wait" data-date="${date}">${head}<div class="vv-two"><div><small>${esc(myName())}</small><p>${ansHtml(q,e.a)}</p></div><div class="att"><small>${esc(o)}</small><p>In attesa</p></div></div>
     <div class="vv-send">${V.duoConto()&&d.other?`<p><b>La tua risposta è partita.</b> Quella di ${esc(o)} arriva qui da sola appena risponde. Se vuoi, avvisa con il link.</p>`:`<p><b>Manda la tua risposta.</b> ${d.other?esc(o)+" la vedrà":"Chi riceve il link la vedrà"} solo dopo aver risposto.</p>`}${sendBtns(date)}</div></article>`;
  return `<article class="vv-q ask" data-date="${date}">${head}${has(e.b)?`<p class="vv-got">${esc(o)} ha già risposto. La sua risposta si apre appena rispondi tu.</p>`:""}
    ${q.type==="t"?`<div class="vv-ab">${q.opt.map((x,i)=>`<button data-a="${i}">${esc(x)}</button>`).join("")}</div>`
    :`<label class="vv-in wide"><span>La tua risposta, con parole tue</span><textarea maxlength="280" placeholder="Scrivi qui"></textarea></label><button class="btn gold" data-send>Rispondi</button>`}</article>`; }
function sendBtns(date){ return `<div class="vv-send-b"><a class="btn gold" data-wa="${date}" target="_blank" rel="noopener">Manda su WhatsApp</a><button class="btn ghost" data-share="${date}">Condividi</button><button class="btn ghost" data-copy="${date}">Copia il link</button></div>`; }
function entry(k){ const d=D(), e=d.d[k], q=question(k), o=otherName()||"L'altra persona";
  return `<details class="vv-ch"><summary><small>${V.parse(k).getDate()}</small><b>${q.type==="t"?esc(q.opt[0])+" o "+esc(q.opt[1].toLowerCase())+"?":esc(q.q)}</b><span>${V.fmt(k,{month:"short",year:"numeric"})}</span></summary><div class="vv-two in"><div><small>${esc(myName())}</small><p>${ansHtml(q,e.a)}</p></div><div><small>${esc(o)}</small><p>${ansHtml(q,e.b)}</p></div></div></details>`; }
const shareText=date=>{ const d=D(), e=d.d[date]||{}; return has(e.a)?`${myName()} ha risposto alla domanda di oggi su MyAstro. La sua risposta si apre quando rispondi anche tu:`:`${myName()} ti invita su MyAstro: una domanda al giorno, per voi due.`; };

U.A.duo=()=>{ const d=D(); notice=null;
  sync().then(ch=>{ if(ch&&/^#\/duo/.test(location.hash)&&!document.querySelector(".vv-q.ask textarea:focus")){ const ta=document.querySelector(".vv-q.ask textarea"); if(!ta||!ta.value) U.route(); } });
  const answer=(date,a)=>{ if(!d.cid){ d.cid=newCid(); d.since=V.day(); } const e=d.d[date]||(d.d[date]={}); if(has(e.a)) return; e.a=a; e.ta=Date.now(); V.save(); V.log("duo",1); V.sfx("magic"); V.buzz(12); if(complete(e)){ done(date); V.burst(); } U.route(); sync(true).then(ch=>{ if(ch&&/^#\/duo/.test(location.hash)) U.route(); }); };
  $$(".vv-q.ask").forEach(c=>{ const date=c.dataset.date;
    $$(".vv-ab button",c).forEach(b=>b.onclick=()=>answer(date,+b.dataset.a));
    const s=$("[data-send]",c), ta=$("textarea",c); if(s) s.onclick=()=>{ const t=ta.value.trim(); if(t.length<2){ U.toast("Scrivi almeno una parola: è per chi ami"); ta.focus(); return; } answer(date,t.slice(0,280)); }; });
  $$("[data-wa]").forEach(a=>a.href=V.wa(shareText(a.dataset.wa),link(a.dataset.wa,true)));
  $$("[data-share]").forEach(b=>b.onclick=async()=>{ const dt=b.dataset.share, r=await V.share({title:"MyAstro",text:shareText(dt),url:link(dt,true)}); if(r==="fallback"){ (await V.copy(shareText(dt)+" "+link(dt,true)))?U.toast("Link copiato: incollalo nel messaggio"):U.toast("Non riesco a condividere da qui: usa WhatsApp"); } });
  $$("[data-copy]").forEach(b=>b.onclick=async()=>{ (await V.copy(link(b.dataset.copy,true)))?U.toast("Link copiato"):U.toast("Copia non riuscita: tieni premuto sul tasto WhatsApp"); });
  const pg=$("#vv-paste-go"); if(pg) pg.onclick=()=>{ const t=$("#vv-paste").value.trim(), m=t.match(/#\/duo\/([A-Za-z0-9_-]+)/)||t.match(/^([A-Za-z0-9_-]{20,})$/); if(!m){ U.toast("Qui dentro non trovo un link di MyAstro"); return; } location.hash="#/duo/"+m[1]; };
  const sw=$("#vv-switch"); if(sw) sw.onclick=()=>{ const o=pending; if(!o) return; const S=V.st(); S.duo={d:{}}; pending=null; take(o); U.route(); };
  const un=$("#vv-unlink"); if(un) un.onclick=()=>{ if(un.dataset.sure){ const S=V.st(); S.duo={d:{}}; V.save(); U.route(); } else { un.dataset.sure=1; un.textContent="Sicuro? Serie e diario su questo telefono verranno cancellati. Tocca ancora per confermare."; } };
};
})();
