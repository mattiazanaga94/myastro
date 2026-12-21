// Generatore deterministico di oroscopi, previsioni e frasi (milioni di combinazioni)
MA.rng = function(seedStr){ // mulberry32 su hash della stringa
  let h=1779033703^seedStr.length; for(let i=0;i<seedStr.length;i++){h=Math.imul(h^seedStr.charCodeAt(i),3432918353);h=h<<13|h>>>19;}
  let a=h>>>0; return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
};
MA.pick=(r,arr)=>arr[Math.floor(r()*arr.length)];
MA.P = {
 open:["Oggi il cielo ti invita a","Le stelle suggeriscono di","È il momento giusto per","L'energia del giorno ti spinge a","Un vento nuovo ti chiede di","L'universo ti sussurra di","Ascolta il tuo intuito e prova a","La Luna ti accompagna mentre impari a","Una porta si apre se scegli di","Il destino ti offre l'occasione di","Questa fase ti chiede coraggio per","Il tuo pianeta guida ti incoraggia a","Senza fretta, comincia a","Con il cuore aperto, prova a","Una sincronicità ti spingerà a"],
 action:["lasciare andare ciò che pesa","fidarti di una sensazione","dire una verità che tieni dentro","rallentare e respirare","iniziare un progetto rimandato","riavvicinarti a una persona cara","mettere ordine nei tuoi pensieri","prenderti cura del tuo corpo","osare una scelta fuori dagli schemi","chiedere aiuto senza vergogna","perdonare un vecchio torto","celebrare un piccolo successo","imparare qualcosa di nuovo","rivedere le tue priorità","seguire la curiosità","proteggere la tua energia","esprimere la tua creatività","chiudere un capitolo con gratitudine","aprire il cuore a un incontro","risparmiare forze per domani"],
 area:{amore:["In amore","Nel cuore","Nelle relazioni","Con il partner","Negli affetti"],lavoro:["Nel lavoro","Nella carriera","Nei progetti","Con i colleghi","Negli studi"],soldi:["Nelle finanze","Con il denaro","Negli investimenti","Negli acquisti","Nel bilancio"],salute:["Nella salute","Per il benessere","Nel corpo","Nell'energia vitale","Nel riposo"],spirito:["Nello spirito","Nell'anima","Nella crescita interiore","Nella meditazione","Nei sogni"]},
 tone:["un incontro inatteso porterà luce","una conversazione chiarirà un dubbio","serve pazienza: i frutti arriveranno","una piccola sorpresa ti farà sorridere","è tempo di ascoltare più che parlare","qualcosa si sblocca dopo una lunga attesa","attenzione alle decisioni impulsive","la tua sensibilità sarà una forza","un'idea brillante merita di essere scritta","la costanza batterà il talento","sarà utile dire qualche 'no'","una persona del passato potrebbe tornare","la gentilezza aprirà porte inaspettate","il tuo fascino sarà particolarmente forte","un consiglio saggio arriverà da chi non ti aspetti","ti accorgerai di essere più forte di quanto credi","un cambiamento di programma si rivelerà fortunato","la tua intuizione vedrà prima degli altri","è un buon momento per chiarire gli equivoci","una piccola rinuncia oggi porta un grande dono domani"],
 advice:["Indossa qualcosa di {color}.","Porta con te un {stone}.","Il tuo momento migliore sarà {time}.","Bevi più acqua e cammina all'aperto.","Scrivi tre cose per cui sei grato.","Evita le discussioni dopo il tramonto.","Accendi una candela e formula un'intenzione.","Ascolta la musica che amavi da bambino.","Medita cinque minuti sul respiro.","Fai un complimento sincero a qualcuno.","Riordina un cassetto: libererai anche la mente.","Spegni il telefono un'ora prima di dormire."],
 color:["oro","viola","blu notte","rosso","verde smeraldo","bianco","argento","rosa","turchese","arancione","nero","lilla"],
 stone:["quarzo rosa","ametista","occhio di tigre","citrino","ossidiana","pietra di luna","lapislazzuli","giada","corniola","turchese"],
 time:["all'alba","a metà mattina","all'ora di pranzo","nel primo pomeriggio","al tramonto","in serata","a tarda notte"],
 close:["Fidati del processo.","Tutto accade al momento giusto.","Sii la luce che cerchi.","Le stelle orientano, tu scegli.","Il futuro si costruisce oggi.","Ogni fine è un nuovo inizio.","Sei esattamente dove devi essere.","Coraggio: la strada si apre camminando."]
};
MA.horoscope = function(signId,dateKey,period){
  const r=MA.rng(signId+"|"+dateKey+"|"+period), P=MA.P, out={};
  out.intro=MA.pick(r,P.open)+" "+MA.pick(r,P.action)+".";
  out.areas={};
  Object.keys(P.area).forEach(k=>{ out.areas[k]={txt:MA.pick(r,P.area[k])+" "+MA.pick(r,P.tone)+".",score:1+Math.floor(r()*5)}; });
  out.advice=MA.pick(r,P.advice).replace("{color}",MA.pick(r,P.color)).replace("{stone}",MA.pick(r,P.stone)).replace("{time}",MA.pick(r,P.time));
  out.lucky={num:1+Math.floor(r()*90),color:MA.pick(r,P.color),stone:MA.pick(r,P.stone),time:MA.pick(r,P.time)};
  out.close=MA.pick(r,P.close);
  return out;
};
MA.combos = function(){ const P=MA.P; const a=Object.values(P.area).reduce((x,v)=>x*v.length*P.tone.length*5,1);
  return P.open.length*P.action.length*a*P.advice.length*P.color.length*P.stone.length*P.close.length*90; };
MA.oracle = {
 yesno:["Sì, senza dubbio.","Le stelle dicono sì.","Molto probabile.","Sì, ma con pazienza.","Non ancora: aspetta.","La risposta è dentro di te.","Chiedi di nuovo dopo la luna nuova.","Meglio di no, per ora.","No: cerca un'altra strada.","Il destino è ancora aperto."],
 cookie:["Un viaggio inatteso ti cambierà la prospettiva.","Chi semina gentilezza raccoglie amore.","La fortuna aiuta gli audaci, ma premia i costanti.","Presto riceverai una notizia che aspettavi.","La persona giusta ti vede già.","Il tuo sorriso è un talismano.","Una porta chiusa ne apre una migliore.","Quest'anno imparerai a dire di sì a te stesso.","Il sogno che hai rimandato sta bussando.","La tua energia attirerà le persone giuste.","Un piccolo gesto di oggi diventerà un grande ricordo.","Sei più vicino alla meta di quanto pensi."]
};
// Coppia & gruppo
MA.elementCompat = {"fuoco-fuoco":82,"fuoco-aria":90,"fuoco-terra":55,"fuoco-acqua":48,"terra-terra":80,"terra-acqua":88,"terra-aria":50,"aria-aria":78,"aria-acqua":52,"acqua-acqua":84};
MA.compatScore = function(a,b){ // a,b profili con sign e lifePath
  const k=[a.el,b.el].sort((x,y)=>["fuoco","terra","aria","acqua"].indexOf(x)-["fuoco","terra","aria","acqua"].indexOf(y)).join("-");
  let base=MA.elementCompat[k]|| MA.elementCompat[k.split("-").reverse().join("-")] || 60;
  const za=MA.zodiac.findIndex(z=>z.id===a.sign), zb=MA.zodiac.findIndex(z=>z.id===b.sign);
  const dist=Math.min(Math.abs(za-zb),12-Math.abs(za-zb));
  const aspect={0:6,1:-4,2:8,3:-6,4:10,5:-8,6:4}[dist];
  const lp=(a.lp===b.lp)?5:([1,5,7].includes(a.lp%9)&&[1,5,7].includes(b.lp%9))||([2,4,8].includes(a.lp%9)&&[2,4,8].includes(b.lp%9))||([3,6,9].includes(a.lp%9||9)&&[3,6,9].includes(b.lp%9||9))?6:0;
  // attrazione Venere–Marte: un segno governato da Venere e l'altro da Marte (principio astrologico classico)
  const ven=["toro","bilancia"], mar=["ariete","scorpione"]; const vm=(ven.includes(a.sign)&&mar.includes(b.sign))||(ven.includes(b.sign)&&mar.includes(a.sign));
  const adj=(dist===1)?6:0; // segni vicini: si completano come stagioni consecutive
  return Math.max(30,Math.min(99,base+aspect+lp+(vm?32:0)+adj));
};
MA.aspectName = d=>["Congiunzione: siete simili, specchio l'uno dell'altro","Semisestile: segni vicini come due stagioni consecutive. Uno porta ciò che all'altro manca e insieme formano un passaggio naturale: crescita continua","Sestile: amicizia, complicità, stimolo reciproco","Quadratura: attrazione e attrito, crescita attraverso le sfide","Trigono: armonia naturale, ci si capisce senza parole","Quinconce: serve adattamento continuo, fascino misterioso","Opposizione: gli opposti si attraggono e si completano"][d];
MA.coupleQuiz = [
 ["Come preferite passare una domenica?",["Avventura all'aperto","Divano e film","Cena con amici","Ognuno i suoi spazi"]],
 ["In una lite, tu…",["Ne parlo subito","Ho bisogno di tempo","Faccio una battuta","Cedo per amore"]],
 ["Il vostro viaggio ideale?",["Zaino in spalla","Città d'arte","Spiaggia e relax","Ritiro spirituale"]],
 ["Il tuo linguaggio dell'amore?",["Parole","Tempo insieme","Regali","Contatto fisico","Gesti di servizio"]],
 ["Come gestite i soldi?",["Tutto in comune","Metà e metà","Ognuno il suo","Chi ha di più paga"]],
 ["Il futuro tra 5 anni?",["Casa e famiglia","Viaggiare il mondo","Carriera","Vivere giorno per giorno"]],
 ["Cosa ti fa sentire amato?",["Essere ascoltato","Sorprese","Sicurezza","Libertà"]],
 ["Il tuo ritmo?",["Mattiniero","Nottambulo","Dipende","Senza orari"]]
];
MA.coupleActivities = [
 "Scrivetevi una lettera da aprire tra un anno","Fate insieme la stesa dei tarocchi della coppia e discutete ogni carta","Guardate le stelle e cercate i vostri segni in cielo","Cucinate un piatto del paese del vostro sogno di viaggio","Fate le 36 domande di Arthur Aron (1997) per innamorarsi","Guardatevi negli occhi per 4 minuti in silenzio","Create la mappa dei vostri sogni con ritagli di riviste","Raccontatevi il ricordo più bello di quando eravate bambini","Meditate insieme sul chakra del cuore per 10 minuti","Scrivete 10 cose che amate l'uno dell'altra","Rito della luna nuova: un'intenzione comune scritta e conservata","Ballate la canzone del vostro primo incontro","Scambiatevi i ruoli per un giorno","Pianificate un viaggio senza budget, solo per sognare","Leggete insieme il profilo dei vostri segni e dite cosa è vero","Disegnate il ritratto dell'altro a occhi chiusi","Fate una passeggiata senza telefono","Create una playlist che racconti la vostra storia","Piantate qualcosa insieme e curatelo","Fate il test dei linguaggi dell'amore e confrontate i risultati","Preparate una colazione a sorpresa","Raccontatevi un sogno ricorrente e interpretatelo con il dizionario","Fate una lista di 'prime volte' da vivere insieme","Massaggio ai piedi a turno con un olio profumato","Scrivete la vostra storia come una fiaba","Fate una sessione di yoga di coppia","Ognuno sceglie una carta del giorno per l'altro","Giocate a 'due verità e una bugia' sul vostro passato","Visitate un luogo dove nessuno dei due è mai stato","Fatevi un regalo da meno di 5 euro con significato","Ricreate il vostro primo appuntamento","Leggete l'oroscopo dell'altro e trovate le coincidenze","Fate insieme il calcolo della numerologia di coppia","Scrivete un patto di coppia con 5 regole d'oro","Osservate l'alba insieme","Fate un pic-nic con cibo di un solo colore (il colore fortunato del giorno)","Raccontatevi la vostra paura più grande, senza giudicare","Inventate un rituale solo vostro per i giorni difficili","Guardate un documentario sull'universo e parlatene","Conservate un 'barattolo dei ricordi' con un biglietto a settimana"
];
MA.groupGames = ["Ognuno pesca una carta per la persona alla sua destra e la interpreta","Indovina il segno: descrivete una persona famosa con 3 parole astrologiche","La ruota degli elementi: dividetevi per elemento e scoprite chi domina il gruppo","Oracolo collettivo: fate una domanda comune e lanciate l'I Ching","Il cerchio dei complimenti: ognuno dice una qualità 'zodiacale' dell'altro","Sfida dei numeri: calcolate tutti il percorso di vita e formate le coppie più affini","Notte dei sogni: ognuno racconta un sogno, il gruppo lo interpreta","Rune al buio: ognuno estrae una runa e racconta una storia legata a essa"];
MA.dreams = [
 ["Acqua","Emozioni. Limpida: serenità; torbida: confusione o paure."],["Volare","Libertà, desiderio di superare i limiti, nuove prospettive."],["Cadere","Insicurezza, perdita di controllo, paura di fallire."],
 ["Denti che cadono","Ansia per l'aspetto, paura di invecchiare o di perdere potere. Il sogno più comune al mondo."],["Serpente","Trasformazione, guarigione (il caduceo), oppure un pericolo nascosto."],
 ["Casa","Il sé: le stanze sono parti della personalità. Stanze nuove: potenzialità scoperte."],["Esame","Sentirsi giudicati, paura di non essere pronti."],["Essere inseguiti","Evitare un problema o un'emozione che chiede attenzione."],
 ["Morte","Fine di una fase e rinascita, quasi mai morte reale."],["Bambino","Nuovi inizi, innocenza, il proprio bambino interiore."],["Matrimonio","Unione, impegno, integrazione di parti di sé."],
 ["Fuoco","Passione, rabbia, purificazione, trasformazione."],["Gatto","Indipendenza, femminilità, intuito."],["Cane","Lealtà, amicizia, protezione."],["Lupo","Istinto, solitudine, forza selvaggia."],
 ["Luna","Intuizione, femminile, cicli, inconscio."],["Sole","Successo, vitalità, chiarezza."],["Stelle","Speranza, guida, desideri."],["Soldi","Valore personale, energia, autostima."],
 ["Nudità","Vulnerabilità, paura di essere scoperti, o desiderio di autenticità."],["Ponte","Transizione, collegamento tra due fasi della vita."],["Porta","Opportunità; chiusa: blocco; aperta: invito."],
 ["Mare","L'inconscio vasto; tempesta: emozioni travolgenti."],["Treno","Il percorso di vita; perderlo: paura di perdere occasioni."],["Specchio","Identità, come ci vediamo, verità su di sé."],
 ["Sangue","Vitalità, passione, oppure ferite emotive."],["Ragno","Creatività e pazienza, oppure sentirsi intrappolati."],["Uccelli","Libertà, messaggi, spiritualità."],["Pioggia","Purificazione, tristezza che lava, rinnovamento."],["Ex partner","Emozioni non risolte o qualità che quella persona rappresentava."]
];
MA.dreamInfo = "Freud (L'interpretazione dei sogni, 1899) vedeva il sogno come 'via regia all'inconscio'; Jung come messaggio simbolico che compensa la coscienza. La neuroscienza moderna collega i sogni soprattutto alla fase REM, all'elaborazione delle emozioni e al consolidamento della memoria. Il significato dei simboli è personale: il dizionario è un punto di partenza. La Smorfia napoletana trasforma invece i sogni in numeri del Lotto.";
MA.doshaQuiz = [
 ["Corporatura",["Snella, leggera","Media, muscolosa","Robusta, solida"]],["Pelle",["Secca, fredda","Calda, arrossata","Grassa, morbida"]],
 ["Sonno",["Leggero, interrotto","Medio, regolare","Profondo, lungo"]],["Appetito",["Irregolare","Forte, non salto i pasti","Costante, lento"]],
 ["Sotto stress divento…",["Ansioso","Irritabile","Chiuso, apatico"]],["Clima preferito",["Caldo e umido","Fresco","Caldo e secco"]],
 ["Memoria",["Impara veloce, dimentica veloce","Precisa","Lenta ma duratura"]],["Ritmo",["Rapido, vario","Deciso, competitivo","Calmo, costante"]]
];
MA.doshas = [
 {n:"Vata",e:"Aria + Etere",d:"Creatività, movimento, leggerezza. Quando squilibrato: ansia, insonnia, secchezza.",tip:"Routine regolari, cibi caldi e oleosi, calore, massaggi con olio di sesamo."},
 {n:"Pitta",e:"Fuoco + Acqua",d:"Intelligenza, trasformazione, leadership. Quando squilibrato: irritabilità, acidità, infiammazione.",tip:"Cibi freschi, evitare piccante ed eccessi, natura, acqua, moderazione."},
 {n:"Kapha",e:"Terra + Acqua",d:"Stabilità, forza, dolcezza. Quando squilibrato: pesantezza, letargia, attaccamento.",tip:"Movimento quotidiano, cibi leggeri e speziati, novità, alzarsi presto."}
];
MA.doshaInfo = "L'Ayurveda è la medicina tradizionale indiana (testi Charaka e Sushruta Samhita, circa II sec. a.C.–III sec. d.C.). I tre dosha descrivono costituzioni psicofisiche. Utile come riflessione su stile di vita; non sostituisce la medicina: alcuni preparati ayurvedici venduti online sono risultati contaminati da metalli pesanti (JAMA, 2008).";
MA.badges = [["primo","🌱","Primo passo","Hai creato il profilo"],["tarot","🃏","Lettore di carte","Hai fatto una stesa"],["coppia","💞","Anime gemelle","Hai fatto un test di coppia"],["sogno","🌙","Sognatore","Hai scritto un sogno"],["streak3","🔥","Costanza","3 giorni di fila"],["streak7","⭐","Stella fissa","7 giorni di fila"],["rune","ᚱ","Runemaster","Hai estratto le rune"],["iching","☯️","Saggio","Hai consultato l'I Ching"],["gruppo","👥","Cerchio magico","Hai creato un gruppo"],["diario","📖","Cronista lunare","Hai scritto nel diario"]];
