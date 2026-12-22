/* ===== MyAstro – Il libro, parte prima (capitoli 1–9) =====
   Ogni capitolo: da dove viene, perché esiste, a cosa serve, cosa ne dice la ricerca, come usarlo qui.
   Solo fatti documentati; le fonti sono in fondo a ogni capitolo. */
(function(){
const L=window.MA.LIBRO=window.MA.LIBRO||{parts:[],ch:[]};
L.parts=[
 ["Perché","Da dove nasce il bisogno di leggere i segni"],
 ["Il cielo","L'astrologia, i segni, i pianeti, la Luna"],
 ["La notte","Le storie scritte tra le stelle e quelle che sogniamo"],
 ["Le carte e i segni","Tarocchi, rune, I Ching e gli altri oracoli"],
 ["Il corpo come mappa","Mani, numeri, chakra e pietre"],
 ["In due, in tanti","L'amore, il gioco, lo stare insieme"],
 ["Il cuore e la mente","Sincronicità, intuizione, riti e respiro: che cosa succede dentro di noi"],
 ["Il mondo","India, Cina, Maya: altri cieli, altre letture"],
 ["Alla fine","Come vivere tutto questo ogni giorno"]];
const C=o=>L.ch.push(o);

C({id:"perche",p:0,img:"home",t:"Perché guardiamo il cielo",k:"Un animale che cerca segni, da sempre",
sec:["home","profilo"],go:[["oroscopo","Il tuo cielo di oggi"],["sapere","Tutto il Sapere"]],
x:`Molto prima di saper scrivere, qualcuno ha inciso su un osso una fila di tacche. Alcuni studiosi ci leggono il conto dei giorni tra una Luna e l'altra. Non sappiamo se sia davvero così, ma sappiamo che appena abbiamo potuto lasciare un segno lo abbiamo usato per tenere il tempo, e che il tempo lo abbiamo letto in alto.

Il cielo era l'unico orologio e l'unico calendario. Diceva quando seminare, quando il fiume sarebbe salito, quando partire e quando restare. In Egitto la prima apparizione di Sirio all'alba annunciava la piena del Nilo. Chi sapeva leggere il cielo sapeva che cosa stava per succedere sulla terra, e da qui a pensare che il cielo parlasse anche di noi il passo è stato breve.

## Il bisogno che c'è sotto

Ogni cultura conosciuta ha inventato un modo per interrogare il futuro: ossa bruciate in Cina, fegati di pecora in Mesopotamia, il volo degli uccelli a Roma, conchiglie in Africa occidentale, carte, sabbia, fondi di caffè. Tecniche diversissime, stesso gesto: prendere qualcosa che non controlliamo e chiedergli una forma.

L'antropologo Bronisław Malinowski lo osservò tra i pescatori delle isole Trobriand. Nella laguna, dove la pesca era sicura, nessun rito. In mare aperto, dove si rischiava la vita e non si sapeva se si sarebbe tornati con qualcosa, riti a ogni passo. La divinazione nasce lì: dove finisce quello che sappiamo e comincia quello che temiamo.

## A cosa serve davvero

Un oracolo non parla come un bollettino. Fa una cosa più profonda: ti chiede di fare la domanda. Per tirare una carta devi decidere che cosa vuoi sapere, e spesso è la prima volta nella giornata che lo metti in parole. Poi ti consegna un'immagine, e guardandola scopri che cosa speravi di vedere.

È lo stesso motivo per cui queste pratiche sono sopravvissute alla scienza moderna senza farsi scalfire. Non competono con la meteorologia. Rispondono a un'altra domanda: non «che cosa succederà» ma «che cosa conta per me adesso».

## Come leggere questo libro

Che tu ci creda da sempre o che abbia appena cominciato, questo libro è scritto per te. Ogni capitolo racconta una pratica: da dove viene, chi l'ha tramandata, a che cosa serve, come viverla. Niente è inventato. Dove una storia famosa è leggenda lo diciamo, perché di solito la storia vera è ancora più bella. E dove la ricerca di oggi ha dato ragione a un'intuizione antica, lo raccontiamo.

Puoi leggerlo dall'inizio alla fine o aprirlo dove ti porta la curiosità. In fondo a ogni capitolo trovi le fonti e la porta per provare subito quello di cui hai letto.`,
s:["B. Malinowski, Magic, Science and Religion, 1948","A. Marshack, The Roots of Civilization, 1972 (le tacche lunari restano un'ipotesi discussa)","S. Iles Johnston, Ancient Greek Divination, 2008","E. C. Krupp, Echoes of the Ancient Skies, 1983"]});

C({id:"astrologia",p:1,img:"oroscopo",t:"L'astrologia, quattromila anni in venti minuti",k:"Dai presagi dei re di Babilonia all'oroscopo sul giornale",
sec:["oroscopo","storia"],go:[["oroscopo","Leggi il tuo oroscopo"],["storia","La storia per epoche"]],
x:`L'astrologia non nasce per parlare di te. Nasce per parlare del re.

In Mesopotamia, nel secondo millennio avanti Cristo, gli scribi compilarono una raccolta di circa settemila presagi celesti su una settantina di tavolette, nota come Enuma Anu Enlil. Il tono è quello di un bollettino: se la Luna è circondata da un alone e dentro c'è Giove, il re sarà assediato. Il cielo era una lettera degli dei indirizzata allo Stato, e gli astronomi di corte erano pagati per leggerla.

## Quando il cielo diventa personale

La svolta arriva intorno al quinto secolo avanti Cristo. I Babilonesi dividono la fascia del cielo percorsa dal Sole in dodici parti uguali di trenta gradi: nasce lo zodiaco. Il più antico oroscopo di nascita arrivato fino a noi è babilonese e riguarda un bambino nato nel 410 avanti Cristo.

Poi Alessandro Magno mescola i mondi. Ad Alessandria d'Egitto l'astronomia babilonese incontra la geometria greca e la tradizione egizia, e tra il secondo e il primo secolo avanti Cristo prende forma l'astrologia che conosciamo: l'ascendente, le dodici case, gli aspetti tra i pianeti. Nel secondo secolo dopo Cristo Claudio Tolomeo la ordina nel Tetrabiblos, che resterà il manuale di riferimento per millecinquecento anni.

## Il lungo viaggio

Con la fine del mondo antico l'astrologia non scompare: cambia lingua. Gli studiosi di Baghdad la traducono, la correggono e la ampliano; Abu Ma'shar, nel nono secolo, è letto per secoli in tutta Europa. Dal dodicesimo secolo i testi arabi vengono tradotti in latino e l'astrologia entra nelle università, dove si insegna insieme alla medicina. Keplero, che scoprì le leggi del moto dei pianeti, calcolava oroscopi per vivere e invitava a non buttare il bambino con l'acqua sporca.

Il distacco arriva tra Sei e Settecento. Con la nuova fisica i pianeti diventano corpi che obbediscono alla gravità, e l'astrologia esce dalle università.

## Come è tornata

Torna alla fine dell'Ottocento con un altro vestito. L'inglese Alan Leo la semplifica e la sposta dalla previsione al carattere. Nell'agosto del 1930 il Sunday Express pubblica l'oroscopo della principessa Margaret appena nata, firmato da R. H. Naylor: il successo è tale che nasce la rubrica fissa basata sul solo segno solare. Negli stessi anni Carl Gustav Jung la studia come linguaggio di simboli, e nel 1936 Dane Rudhyar ne fa una psicologia.

L'oroscopo che leggi oggi ha quindi meno di cent'anni. Dietro ha quattromila anni di osservazioni, e il suo uso è cambiato tre volte: avviso per i re, strumento dei medici, specchio per chiunque.

## Che cosa porti con te

Quando leggi il tuo oroscopo compi un gesto che ha quattromila anni. Prima di te lo hanno fatto re, medici, navigatori, poeti. Chi pratica l'astrologia la vive come un linguaggio: il cielo descrive, e sta a te rispondere. È il senso di un detto caro agli astrologi di ogni epoca: le stelle inclinano, non obbligano.`,
s:["F. Rochberg, The Heavenly Writing, 2004","N. Campion, A History of Western Astrology, 2 voll., 2008–2009","C. Tolomeo, Tetrabiblos, II sec. d.C.","J. Kepler, Tertius Interveniens, 1610","A. Sachs, Babylonian Horoscopes, Journal of Cuneiform Studies, 1952"]});

C({id:"segni",p:1,img:"zodiaco",t:"Il tuo segno non è la tua costellazione",k:"La Terra oscilla, e lo zodiaco si è spostato di un mese",
sec:["zodiaco"],go:[["zodiaco","I dodici segni"],["tema","Il tuo tema natale"]],
x:`Ogni tanto torna la notizia: «La NASA ha cambiato i segni, ora sei di un altro segno». Non è vera, ma nasconde una storia vera e molto più antica.

## Segni e costellazioni

Le costellazioni sono disegni di stelle, grandi e piccoli, dai confini irregolari. I segni sono un'altra cosa: dodici fette uguali di trenta gradi, contate a partire dal punto in cui si trova il Sole all'equinozio di primavera. Quando lo zodiaco fu fissato, più di duemila anni fa, le fette e i disegni coincidevano più o meno. Oggi non più.

## La trottola

Il motivo è che l'asse della Terra non sta fermo: disegna un cerchio lentissimo, come una trottola che rallenta. Lo scoprì Ipparco nel secondo secolo avanti Cristo, confrontando le sue misure con quelle di chi lo aveva preceduto. Il movimento si chiama precessione degli equinozi: un grado ogni settantadue anni circa, un giro completo in quasi ventiseimila.

In duemila anni fa quasi un segno intero. Per questo chi nasce «in Ariete» secondo l'astrologia occidentale ha in realtà il Sole davanti alle stelle dei Pesci.

## Due zodiaci

L'astrologia occidentale ha scelto di seguire le stagioni: l'Ariete comincia con l'equinozio di primavera, dovunque siano le stelle. Si chiama zodiaco tropicale. L'astrologia indiana ha scelto di seguire le stelle: è lo zodiaco siderale, oggi sfasato di circa ventiquattro gradi rispetto al nostro. Per questo molti scoprono di avere in India un segno diverso.

Nessuno dei due è un errore. Sono due convenzioni, come misurare in metri o in piedi.

## E il tredicesimo segno?

Nel 1930 l'Unione Astronomica Internazionale ha fissato i confini ufficiali delle ottantotto costellazioni. Con quei confini il Sole attraversa anche Ofiuco, il Serpentario, tra fine novembre e metà dicembre. Gli astronomi lo sanno da sempre, e lo sapevano anche i Babilonesi, che scelsero dodici perché dodici sono le lunazioni in un anno. Lo zodiaco è un calendario, non una fotografia.

## Perché ti serve saperlo

Perché sposta la domanda. Se il segno non è la costellazione, allora quello che l'astrologia descrive è un momento dell'anno: la luce che cresce, il caldo pieno, il raccolto, il buio. Nascere in Bilancia vuol dire nascere quando il giorno e la notte sono pari. È un simbolo delle stagioni prima ancora che delle stelle, ed è così che conviene leggerlo.`,
s:["J. Evans, The History and Practice of Ancient Astronomy, 1998","Unione Astronomica Internazionale, The Constellations (confini di E. Delporte, 1930)","NASA, Constellations and the Calendar, 2016","D. Pingree, From Astral Omens to Astrology, 1997"]});

C({id:"pianeti",p:1,img:"pianeti",t:"Perché la settimana ha sette giorni",k:"Sette luci erranti e un ordine che usiamo ancora ogni mattina",
sec:["pianeti"],go:[["pianeti","Pianeti e case"],["eventi","Gli eventi del cielo"]],
x:`Lunedì, martedì, mercoledì, giovedì, venerdì. Luna, Marte, Mercurio, Giove, Venere. Pronunci i nomi dei pianeti ogni giorno, e l'ordine in cui lo fai è un calcolo astrologico di duemila anni fa.

## Le sette erranti

A occhio nudo quasi tutte le stelle restano ferme l'una rispetto all'altra. Sette luci invece si spostano: il Sole, la Luna, Mercurio, Venere, Marte, Giove e Saturno. I Greci le chiamarono planetes, «erranti». Sette era tutto quello che si poteva vedere, e sette rimasero fino al 1781, quando William Herschel puntò il telescopio su Urano.

Gli antichi le ordinarono dalla più lenta alla più veloce: Saturno, Giove, Marte, Sole, Venere, Mercurio, Luna. Ne dedussero, giustamente, che la più lenta fosse la più lontana.

## Il trucco delle ore

A ogni ora del giorno fu assegnato un pianeta, seguendo quell'ordine e ricominciando da capo. Il giorno prendeva il nome dal pianeta della sua prima ora. Ventiquattro ore diviso sette dà resto tre: quindi ogni giorno comincia tre posti più avanti nella lista. Se la prima ora di oggi è di Saturno, quella di domani è del Sole, poi della Luna, di Marte, di Mercurio, di Giove, di Venere.

Sabato, domenica, lunedì, martedì, mercoledì, giovedì, venerdì. È esattamente la nostra settimana. Lo storico Cassio Dione lo spiegava già nel terzo secolo.

In italiano il sabato ha preso il nome dallo Shabbat ebraico e la domenica dal «giorno del Signore», ma l'inglese ha conservato l'originale: Saturday, Sunday. Le lingue germaniche hanno sostituito gli dei romani con i propri: Thursday è il giorno di Thor, che come Giove porta il fulmine.

## I caratteri dei pianeti

I significati astrologici nascono da ciò che si vedeva. Marte è rossastro: sangue, guerra. Venere è la luce più bella dell'alba e del tramonto: desiderio. Mercurio corre e non si allontana mai dal Sole: il messaggero. Saturno è lento e pallido: il tempo, il limite, la vecchiaia. Giove è grande e regolare: l'ordine, la fortuna.

Urano, Nettuno e Plutone sono stati aggiunti dopo le loro scoperte, e i loro significati riflettono l'epoca in cui furono trovati: le rivoluzioni per il primo, scoperto pochi anni prima di quella francese.

## A cosa serve

I pianeti in un tema natale sono sette verbi: volere, sentire, pensare, amare, agire, crescere, limitare. Chiederti a quale di questi dai più spazio, e quale trascuri, è il primo passo per leggere il tuo cielo.`,
s:["Cassio Dione, Storia romana, XXXVII, 18–19","E. Zerubavel, The Seven Day Circle, 1985","Vettio Valente, Antologie, II sec. d.C.","O. Neugebauer, The Exact Sciences in Antiquity, 1957"]});

C({id:"luna",p:1,img:"luna",t:"La Luna, il primo calendario",k:"Ventinove giorni e mezzo che hanno ordinato il tempo di tutti",
sec:["luna","mattino"],go:[["luna","La Luna di oggi"],["notte","La modalità notte"]],
x:`La parola «mese» e la parola «misura» hanno la stessa radice, e la radice è la Luna. Prima di qualunque orologio c'era lei: sparisce, cresce, si riempie, cala, sparisce. Ventinove giorni e mezzo, sempre.

## Il tempo contato a lune

I primi calendari sono lunari quasi ovunque. Il problema è che dodici lunazioni fanno trecentocinquantaquattro giorni, undici meno dell'anno del Sole. Ogni civiltà ha risolto a modo suo. Il calendario islamico resta fedele alla Luna, e per questo il Ramadan attraversa tutte le stagioni in trentatré anni. Quelli ebraico e cinese aggiungono ogni tanto un tredicesimo mese. Il nostro ha rinunciato alla Luna, con un'eccezione: la Pasqua cade la prima domenica dopo il primo plenilunio di primavera, e per questo cambia data ogni anno.

## Che cosa fa davvero

La Luna solleva gli oceani. La sua gravità, insieme a quella del Sole, produce le maree, più forti a Luna piena e nuova. Questo è certo, misurato, quotidiano.

Che la Luna piena muova anche noi è una convinzione antichissima: «lunatico» viene da lì. Sul comportamento gli studi non sono concordi. Sul sonno, invece, la ricerca ha dato ragione alle nonne. Nel 2013 un gruppo di Basilea guidato da Christian Cajochen riesaminò i dati di trentatré volontari che avevano dormito in laboratorio senza finestre: nei giorni vicini al plenilunio impiegavano più tempo ad addormentarsi e dormivano circa venti minuti in meno. Nel 2021 uno studio su comunità argentine senza luce elettrica e su studenti di Seattle ha trovato lo stesso andamento: nelle notti che precedono la Luna piena si va a letto più tardi e si dorme meno. Sono studi ancora piccoli, e la ricerca continua.

## Perché le fasi hanno un significato

Luna nuova per cominciare, crescente per costruire, piena per raccogliere, calante per lasciare andare. È un ritmo antico quanto l'agricoltura. Dividere il mese in quattro tempi dà un momento per fare progetti e uno per chiudere i conti, come fanno le settimane, i trimestri, gli anni scolastici. La differenza è che questo ritmo lo vedi alzando la testa.

## A cosa serve qui

Il diario lunare funziona come qualunque diario: annoti come stai e dopo qualche mese hai dati tuoi. Se scopri che dormi peggio col plenilunio, lo saprai per esperienza e non per sentito dire. In ogni caso avrai passato qualche sera in più a guardare il cielo, e la Luna ti sarà diventata familiare.`,
s:["J. Rotton, I. W. Kelly, Much ado about the full moon, Psychological Bulletin, 1985","C. Cajochen e altri, Evidence that the lunar cycle influences human sleep, Current Biology, 2013","L. Casiraghi e altri, Moonstruck sleep, Science Advances, 2021","E. G. Richards, Mapping Time: The Calendar and Its History, 1998"]});

C({id:"tema",p:1,img:"tema",t:"Come si legge un tema natale",k:"Una fotografia del cielo, e le tre cose da guardare per prime",
sec:["tema","anima"],go:[["tema","Calcola il tuo tema"],["profilo","Completa il profilo"]],
x:`Un tema natale è un disegno del cielo visto dal luogo in cui sei nato, nel minuto in cui sei nato. Niente di più. Tutto il resto è interpretazione, e conoscere il disegno aiuta a capire che cosa si sta interpretando.

## Che cosa c'è nel cerchio

Il cerchio esterno è lo zodiaco, diviso in dodici segni. Dentro ci sono i pianeti, ciascuno nel punto in cui si trovava. La linea orizzontale è l'orizzonte: a sinistra l'est, dove le cose sorgono. Il segno che stava sorgendo in quel momento è l'ascendente. Cambia ogni due ore circa, ed è per questo che serve l'ora di nascita: due persone nate lo stesso giorno possono avere ascendenti opposti.

Dall'ascendente partono le dodici case, dodici settori del cielo che gli astrologi hanno associato agli ambiti della vita: il corpo, il denaro, i fratelli, la casa, i figli, il lavoro quotidiano, la coppia, e così via. Esistono diversi sistemi per calcolarle, e ogni scuola ha il suo.

## Le tre cose da guardare

Per tradizione si comincia da tre punti. Il Sole è ciò che vuoi diventare, la direzione. La Luna è ciò di cui hai bisogno per sentirti al sicuro, l'abitudine. L'ascendente è il modo in cui entri in una stanza, la prima impressione. Molte persone non si riconoscono nel proprio segno solare e si ritrovano invece nella combinazione dei tre.

Poi vengono gli aspetti, cioè gli angoli tra i pianeti. Due pianeti vicini agiscono insieme. A novanta gradi si ostacolano. A centoventi si aiutano. A centottanta si fronteggiano. È geometria prima che simbolo: Keplero, astronomo e astrologo, li considerava il cuore di tutto.

## Perché serve tempo

Un tema contiene decine di elementi, e ognuno parla con gli altri. Nessuno lo esaurisce in una sera. Gli astrologi dicono che un tema si legge per tutta la vita, perché certe sue parti diventano chiare solo quando le attraversi.

## Come usarlo bene

Leggi il tuo tema come leggeresti un ritratto. Dove ti riconosci, chiediti perché. Dove non ti riconosci, chiediti se è sbagliato il ritratto o se è una parte di te che non frequenti. In entrambi i casi stai facendo la cosa per cui il tema esiste: conoscerti.

E se non sai a che ora sei nato, chiedilo a chi c'era. È una bella domanda da fare, e spesso arriva insieme a una storia.`,
s:["R. Hand, Horoscope Symbols, 1981","C. Brennan, Hellenistic Astrology: The Study of Fate and Fortune, 2017","J. D. North, Horoscopes and History, 1986"]});

C({id:"costellazioni",p:2,img:"notte",t:"Storie scritte tra le stelle",k:"Perché tutti i popoli hanno disegnato il cielo, e perché nessuno lo ha fatto uguale",
sec:["notte"],go:[["notte","Una costellazione per stanotte"],["sapere","I miti delle stelle"]],
x:`Le stelle di una costellazione non hanno niente in comune. Quelle di Orione stanno a distanze diversissime da noi e sembrano vicine solo viste da qui. Una costellazione è un disegno che esiste soltanto dal nostro punto di vista, come una figura in una nuvola. Eppure tutti i popoli ne hanno tracciate.

## A che cosa servivano

Prima di tutto a orientarsi nel tempo. Il più antico catalogo stellare che conosciamo, il babilonese MUL.APIN, è un elenco di stelle con le date in cui sorgono: un calendario agricolo. Esiodo, nell'ottavo secolo avanti Cristo, dice ai contadini greci di mietere quando sorgono le Pleiadi e di arare quando tramontano.

Poi a orientarsi nello spazio. I navigatori polinesiani attraversavano migliaia di chilometri di oceano tenendo a memoria la sequenza di stelle che sorgono in un certo punto dell'orizzonte.

E qui entrano le storie. Un elenco di duecento stelle non si ricorda. La storia di un cacciatore inseguito da uno scorpione sì, e ti dice anche che quando sorge l'uno tramonta l'altro. Il mito è una tecnica di memoria.

## Lo stesso cielo, disegni diversi

Le quarantotto costellazioni classiche furono elencate da Tolomeo nel secondo secolo. Oggi sono ottantotto: quelle del cielo australe furono aggiunte dai navigatori europei tra Cinque e Settecento, e per questo laggiù trovi un Microscopio e una Bussola accanto agli eroi greci.

Ma altrove il cielo è diviso in tutt'altro modo. L'astronomia cinese lo organizza in ventotto «case lunari» e lo popola di funzionari, mercati e palazzi: una corte imperiale. Molti popoli aborigeni australiani leggono le macchie scure della Via Lattea: l'Emù nel cielo è fatto di buio, e la sua posizione nell'anno indica quando raccogliere le uova.

Alcune figure invece ricorrono in luoghi lontanissimi. Le Pleiadi sono quasi ovunque un gruppo di sorelle o di ragazze. L'Orsa Maggiore è un orso in Grecia e presso diversi popoli nativi del Nord America. C'è chi ne deduce un'origine comune antichissima, ma resta un'ipotesi.

## Perché leggerle di notte

Le storie delle stelle erano storie della sera, raccontate quando non c'era altro da guardare. La modalità notte di questa app fa la stessa cosa: una costellazione, la sua storia, una voce bassa. Addormentarsi con un racconto non è un'abitudine da bambini: è il modo in cui abbiamo chiuso le giornate per quasi tutta la nostra storia.`,
s:["H. Hunger, D. Pingree, MUL.APIN: An Astronomical Compendium in Cuneiform, 1989","Esiodo, Le opere e i giorni, vv. 383–387","C. Tolomeo, Almagesto, libri VII–VIII","R. P. Norris, Dawes Review 5: Australian Aboriginal astronomy and navigation, 2016","I. Ridpath, Star Tales, 2ª ed. 2018"]});

C({id:"sogni",p:2,img:"sogni",t:"Che cosa sono i sogni",k:"Da messaggi degli dei a lavoro notturno del cervello",
sec:["sogni"],go:[["sogni","Il diario dei sogni"],["notte","La modalità notte"]],
x:`Sogni circa due ore ogni notte, e al risveglio ne ricordi pochi minuti. Per quasi tutta la storia umana quelle ore sono state considerate il momento in cui qualcuno ti parla.

## I libri dei sogni

Un papiro egizio del tredicesimo secolo avanti Cristo, oggi al British Museum, elenca più di cento sogni con la loro lettura: «Se un uomo si vede in sogno guardare da una finestra, bene: il suo grido sarà udito dal dio». In Grecia i malati dormivano nei santuari di Asclepio aspettando un sogno che indicasse la cura.

Il manuale più celebre è l'Oneirocritica di Artemidoro di Daldi, del secondo secolo dopo Cristo. Artemidoro è sorprendentemente moderno: sostiene che lo stesso sogno significhi cose diverse per persone diverse, e che per interpretarlo si debba sapere il mestiere, l'età e la situazione di chi lo ha fatto.

## Freud, Jung e dopo

Alla fine del 1899 Sigmund Freud pubblica L'interpretazione dei sogni e rovescia la prospettiva: il sogno non viene da fuori ma da te, ed è un desiderio travestito. Carl Gustav Jung, suo allievo e poi rivale, lo vede in modo diverso: il sogno non nasconde, mostra. Compensa ciò che di giorno trascuri e usa immagini che ricorrono in tutte le culture.

Nel 1953, a Chicago, Eugene Aserinsky e Nathaniel Kleitman scoprono che durante il sonno gli occhi a tratti si muovono rapidamente, e che chi viene svegliato in quei momenti quasi sempre stava sognando. È la fase REM. Da lì i sogni entrano in laboratorio.

## Le ipotesi di oggi

Nel 1977 Hobson e McCarley propongono che il sogno sia il tentativo della corteccia di dare senso a segnali casuali che salgono dal tronco encefalico. Altri hanno mostrato che il sonno aiuta a consolidare i ricordi e a smorzare la carica emotiva di quelli difficili. Il finlandese Antti Revonsuo ha suggerito che sognare sia una palestra: molti sogni sono inseguimenti e pericoli perché ci alleniamo ad affrontarli.

Nessuna ipotesi ha vinto. Probabilmente il sogno fa più cose insieme. E i simboli non valgono uguale per tutti: l'acqua di un marinaio non è l'acqua di chi ha paura di nuotare. Su questo aveva ragione Artemidoro.

## Perché tenere un diario

Perché funziona, in senso molto pratico. Chi annota i sogni appena sveglio ne ricorda di più nel giro di poche settimane. E rileggendoli a distanza si notano i temi che tornano: un luogo, una persona, un tipo di situazione. Non serve un interprete. Serve chiedersi che cosa, nella tua vita di adesso, somiglia a quella scena.`,
s:["Artemidoro di Daldi, Il libro dei sogni (Oneirocritica), II sec. d.C.","S. Freud, L'interpretazione dei sogni, 1899","E. Aserinsky, N. Kleitman, Science, 1953","J. A. Hobson, R. McCarley, The brain as a dream state generator, American Journal of Psychiatry, 1977","A. Revonsuo, The reinterpretation of dreams, Behavioral and Brain Sciences, 2000","Papiro Chester Beatty III, British Museum (EA 10683)"]});

C({id:"tarocchi",p:3,img:"tarocchi",t:"I tarocchi: la vera storia",k:"Un gioco di carte del Quattrocento italiano, e come è diventato un oracolo",
sec:["tarocchi"],go:[["tarocchi","Fai una stesa"],["sapere","I segreti dei tarocchi"]],
x:`I tarocchi non vengono dall'antico Egitto. Vengono da Milano e da Ferrara, e all'inizio servivano per giocare.

## Un gioco di corte

Le carte da gioco arrivano in Europa nel Trecento, probabilmente dal mondo islamico. Intorno al 1440, nelle corti dell'Italia del Nord, qualcuno aggiunge al mazzo normale una serie di figure allegoriche: l'Imperatore, la Ruota, la Morte, il Mondo. Si chiamano «trionfi», e battono tutte le altre carte. Un registro della corte estense di Ferrara li nomina nel 1442. I mazzi dipinti per i Visconti e gli Sforza, con il fondo d'oro, sono i più antichi arrivati fino a noi.

Le figure non avevano nulla di segreto. Erano le immagini che un italiano del Quattrocento vedeva ovunque: le virtù sui portali delle chiese, la Ruota della Fortuna, il corteo della Morte. Il gioco, il tarocchino, si gioca ancora oggi a Bologna, e in Francia il tarot è un gioco di carte popolarissimo.

## L'invenzione dell'Egitto

Per tre secoli nessuno usa i tarocchi per predire il futuro, o almeno nessuno lo scrive. Poi, nel 1781, lo studioso parigino Antoine Court de Gébelin vede un mazzo in un salotto e annuncia che si tratta del libro perduto dei sacerdoti egizi. Non aveva alcuna prova, e i geroglifici sarebbero stati decifrati solo quarant'anni dopo. Ma l'idea era irresistibile.

Pochi anni più tardi un indovino che si firmava Etteilla pubblica il primo mazzo pensato apposta per la divinazione. A metà Ottocento Éliphas Lévi collega i ventidue trionfi alle ventidue lettere dell'alfabeto ebraico. Alla fine del secolo l'Ordine ermetico della Golden Dawn, a Londra, ne fa il centro del proprio sistema.

## Il mazzo che conosci

Nel 1909 esce a Londra il mazzo ideato da Arthur Edward Waite e disegnato da Pamela Colman Smith, un'illustratrice che lavorava per il teatro. La scelta decisiva: dare una scena anche alle cinquantasei carte minori, che di norma mostravano solo i semi. Lo aveva fatto un raro mazzo italiano del Quattrocento, il Sola Busca; con lei diventa la regola, e ogni carta racconta qualcosa a colpo d'occhio. Quasi tutti i mazzi moderni discendono da quello.

## A cosa servono davvero

Settantotto immagini che coprono più o meno tutte le situazioni umane: partire, perdere, aspettare, scegliere, ricominciare. Ne estrai una a caso e ti chiedi che cosa c'entra con te. Il caso fa una cosa che da soli riusciamo male: ci mette davanti un punto di vista che non avremmo scelto.

Chi legge le carte da anni lo dice così: il mazzo non decide per te, ti fa vedere. Settantotto figure nate in una corte italiana sono diventate, in sei secoli, uno degli specchi più usati al mondo. Ogni volta che ne giri una entri in quella storia.`,
s:["M. Dummett, The Game of Tarot, 1980","R. Decker, T. Depaulis, M. Dummett, A Wicked Pack of Cards: The Origins of the Occult Tarot, 1996","A. Court de Gébelin, Le Monde primitif, vol. VIII, 1781","S. R. Kaplan, The Encyclopedia of Tarot, 1978","H. Farley, A Cultural History of Tarot, 2009"]});
})();
