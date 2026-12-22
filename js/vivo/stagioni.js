/* ===== MyAstro · Vivo: le stagioni del segno =====
   Ogni volta che il Sole cambia segno comincia una stagione nuova: una storia in quattro capitoli
   che si apre tornando, missioni del giorno e della stagione, un sigillo da conquistare.
   Le date non sono fisse: le calcolo dalla posizione vera del Sole. */
(function(){
const U=MA.ui, esc=U.esc, V=MA.vivo, $=V.$, $$=V.$$;
const IAU={ariete:"Ari",toro:"Tau",gemelli:"Gem",cancro:"Cnc",leone:"Leo",vergine:"Vir",bilancia:"Lib",scorpione:"Sco",sagittario:"Sgr",capricorno:"Cap",acquario:"Aqr",pesci:"Psc"};
const ELH={fuoco:28,terra:112,aria:210,acqua:248};

/* ---------- le dodici stagioni ---------- */
const T={
ariete:{t:"Il primo fuoco",k:"Cominciare, osare, fidarsi dello slancio",
 i:"Il Sole entra in Ariete all'equinozio di primavera: giorno e notte sono pari, poi la luce prende il sopravvento. È il capodanno dello zodiaco. Per un mese il cielo ti chiede una cosa sola: comincia.",
 c:[["L'ariete dal vello d'oro","Frisso ed Elle erano due fratelli destinati al sacrificio per l'inganno di una matrigna. La loro madre, Nefele, mandò in soccorso un ariete alato dal vello d'oro, che li prese in groppa e volò verso oriente. Elle guardò in basso, ebbe paura e cadde nel mare che da lei si chiama Ellesponto. Frisso arrivò salvo nella Colchide. L'ariete fu posto tra le stelle, e il suo vello, appeso a una quercia, diventò il tesoro che Giasone e gli Argonauti andarono a cercare."],
  ["Perché viene per primo","Più di duemila anni fa, quando gli astronomi greci fissarono lo zodiaco, il Sole all'equinozio di primavera si trovava tra le stelle dell'Ariete. Quel punto del cielo si chiama ancora punto d'Ariete, anche se la precessione lo ha lentamente spostato. Il primo segno non è il più importante: è quello che apre la porta. Governato da Marte, è il seme che spacca la terra senza sapere che cosa troverà sopra."],
  ["Che cosa chiede a te","Questa stagione non premia chi ha il piano perfetto: premia chi fa il primo passo. Pensa a una cosa che rimandi da mesi: una telefonata, un progetto, una parola da dire. L'Ariete non ti chiede di finirla. Ti chiede di cominciarla oggi, in piccolo, anche male, ma davvero. Il coraggio, in questo mese, non è l'assenza di paura: è Frisso che non guarda giù."],
  ["Come si attraversa","Muovi il corpo ogni giorno, anche per dieci minuti: Marte abita nei muscoli. Accendi una candela la sera e di' ad alta voce una cosa che vuoi iniziare. Quando ti arrabbi, chiediti che cosa sta difendendo quella rabbia: quasi sempre un desiderio. E prima che la stagione finisca, fai una cosa per la prima volta."]],
 r:"Scrivi su un foglio l'inizio che scegli e mettilo dove lo vedi ogni mattina.",
 m:[["giorni",8],["storia",4],["gioca",5],["carte",5],["medita",8],["oroscopo",6]]},
toro:{t:"Il giardino",k:"Radicarsi, gustare, costruire piano",
 i:"La primavera è nel pieno: la terra è tiepida, tutto fiorisce. Dopo lo scatto dell'Ariete, il Sole in Toro rallenta e chiede di dare un corpo a ciò che è cominciato. È il mese dei sensi, della pazienza, delle cose fatte bene.",
 c:[["Europa e il toro bianco","Europa, figlia del re di Tiro, raccoglieva fiori sulla riva quando vide tra le mandrie un toro bianco, mite, con le corna simili a una falce di Luna. Gli si avvicinò, lo inghirlandò, gli salì in groppa. Era Zeus. Il toro entrò in mare e nuotò fino a Creta, dove Europa divenne madre di Minosse. Da lei prende nome un continente intero. In cielo il Toro porta sulla spalla le Pleiadi, e il suo occhio rosso è la stella Aldebaran."],
  ["Una delle figure più antiche","Il toro celeste è tra le figure più antiche del cielo: per i Sumeri era il Toro del Cielo dell'epopea di Gilgamesh, e cinquemila anni fa segnava l'equinozio di primavera. Governato da Venere, è un segno di terra fissa: la terra quando è al massimo della sua generosità. Non corre, non ha bisogno di correre. Quello che tocca, lo fa durare."],
  ["Che cosa chiede a te","Chiede di abitare il corpo. Di mangiare con calma, di toccare la stoffa prima di sceglierla, di sentire il profumo del pane. Chiede anche un'onestà semplice: che cosa ha valore per te, davvero? Non che cosa dovrebbe averne. In questa stagione ogni cosa costruita con pazienza mette radici; ogni cosa strappata in fretta appassisce."],
  ["Come si attraversa","Cucina qualcosa con le tue mani. Cammina a piedi nudi su un prato, almeno una volta. Metti in ordine i conti senza ansia, come si cura un orto. Scegli una sola abitudine buona e ripetila ogni giorno fino alla fine della stagione: il Toro insegna che la magia più potente è la costanza."]],
 r:"Pianta un seme vero in un vaso. Dagli il nome di ciò che vuoi far crescere.",
 m:[["giorni",8],["storia",4],["leggi",30],["medita",12],["luna",3],["guida",7]]},
gemelli:{t:"Le due voci",k:"Curiosità, parola, leggerezza",
 i:"L'ultima luce di primavera è la più lunga e la più mobile. Il Sole in Gemelli moltiplica le strade: incontri, parole, idee che si rincorrono. È il mese in cui il mondo ti parla da ogni parte. Ascolta, e rispondi.",
 c:[["Castore e Polluce","Nacquero dalla stessa madre, Leda, ma da padri diversi: Castore era figlio di un re mortale, Polluce di Zeus. Crebbero inseparabili, uno domatore di cavalli, l'altro pugile invincibile, e navigarono insieme con gli Argonauti. Quando Castore cadde in battaglia, Polluce rifiutò l'immortalità pur di non lasciarlo. Zeus, commosso, permise loro di dividerla: un giorno tra gli dèi, un giorno tra le ombre, sempre insieme. Le due stelle più luminose della costellazione portano ancora i loro nomi."],
  ["I protettori dei naviganti","I marinai antichi invocavano i Dioscuri nelle tempeste, e riconoscevano la loro presenza nei fuochi che danzano sugli alberi delle navi. Governato da Mercurio, messaggero degli dèi, il segno dei Gemelli è aria mutevole: il vento che porta il polline, la voce che passa di bocca in bocca. Il suo dono è collegare ciò che era separato."],
  ["Che cosa chiede a te","Chiede di tenere viva la curiosità. Di fare la domanda in più, di leggere la pagina che non c'entra niente, di parlare con chi non conosci. E chiede di accogliere i tuoi due lati, il mortale e il divino, quello che dubita e quello che sa, senza costringerli a diventare uno solo. Polluce non salvò Castore cambiandolo: lo salvò restandogli accanto."],
  ["Come si attraversa","Scrivi a una persona che non senti da tempo. Impara una parola nuova al giorno, o cinque frasi in una lingua che ti affascina. Cambia strada per tornare a casa. Quando la mente corre troppo, respira contando: Mercurio si calma con il ritmo. E prima che la stagione finisca, racconta a qualcuno una cosa che non hai mai detto."]],
 r:"Scrivi una lettera a mano a qualcuno che ami. Spediscila davvero.",
 m:[["giorni",8],["storia",4],["leggi",40],["gioca",6],["duo",5],["oracoli",4]]},
cancro:{t:"La casa sul mare",k:"Proteggere, ricordare, sentire",
 i:"Il Sole entra in Cancro al solstizio d'estate: è il giorno più lungo dell'anno, e da qui la luce comincia piano a ritirarsi. Il cielo ti chiede di tornare a casa, qualunque cosa voglia dire per te, e di prenderti cura di ciò che ami.",
 c:[["Il piccolo granchio","Mentre Eracle combatteva l'Idra nella palude di Lerna, la dea Era, che gli era nemica, mandò un granchio a mordergli il piede. Era una creatura minuscola contro l'eroe più forte del mondo. Eracle lo schiacciò. Ma Era non dimenticò quel coraggio, e mise il granchio tra le stelle. È la costellazione meno luminosa dello zodiaco, e custodisce al centro un ammasso di stelle che gli antichi chiamavano la Mangiatoia."],
  ["La porta degli uomini","Per alcuni filosofi antichi il Cancro era la porta da cui le anime scendono nel mondo per nascere. È il segno governato dalla Luna, acqua cardinale: la sorgente, la marea, il latte. Il granchio porta la sua casa addosso e cammina di lato: arriva dove deve, ma non per la via più diretta. La sua corazza esiste perché dentro è tenero."],
  ["Che cosa chiede a te","Chiede di sentire, senza vergogna. Le emozioni di questa stagione salgono come maree: non vanno fermate, vanno lasciate arrivare e ritirarsi. Chiede anche di guardare le tue radici: che cosa hai ricevuto, che cosa vuoi tenere, che cosa puoi finalmente posare. E di chiederti chi, oggi, è la tua famiglia."],
  ["Come si attraversa","Guarda la Luna ogni sera: questo è il suo mese. Cucina un piatto della tua infanzia. Chiama chi ti ha cresciuto, o accendi una candela per chi non c'è più. Fai della tua stanza un rifugio: una coperta, una luce bassa, una cosa bella. E concediti un pomeriggio in cui non devi mostrarti forte per nessuno."]],
 r:"Sfoglia le vecchie fotografie e scegline una da tenere vicino al letto.",
 m:[["giorni",8],["storia",4],["luna",4],["sogni",3],["duo",5],["medita",10]]},
leone:{t:"Il cuore al centro",k:"Brillare, creare, donarsi",
 i:"È il cuore dell'estate: il Sole è a casa sua, nel segno che governa. Tutto è maturo, caldo, visibile. Per un mese il cielo ti chiede di non nasconderti: quello che sei, mostralo; quello che ami, dillo forte.",
 c:[["Il leone di Nemea","La prima fatica di Eracle fu uccidere il leone che devastava la valle di Nemea. Nessuna arma poteva ferirlo: la sua pelle respingeva frecce e spade. Eracle lo affrontò a mani nude, lo vinse, e da allora ne indossò la pelle come un mantello. Zeus pose il leone tra le stelle. Il suo cuore è Regolo, il piccolo re: per la tradizione, una delle quattro stelle regali che custodiscono il cielo."],
  ["Il segno del Sole","Fuoco fisso, il Leone è la fiamma che non si spegne: il focolare, il cuore, il sole di mezzogiorno. In Egitto la piena del Nilo arrivava nei giorni del Leone, e si racconta che per questo tante fontane abbiano ancora la bocca di un leone. È il segno della regalità, ma di quella vera: re è chi scalda tutti, non chi si fa guardare."],
  ["Che cosa chiede a te","Chiede di smettere di chiedere permesso. Di fare la cosa che ti accende gli occhi, anche se qualcuno la troverà eccessiva. Eracle non vinse il leone con le armi degli altri: lo vinse con le proprie mani, e poi ne fece la sua forza. La parte di te che hai più paura di mostrare è spesso il tuo mantello."],
  ["Come si attraversa","Crea qualcosa: un disegno, una canzone, una cena, una festa. Fai un complimento sincero al giorno. Indossa un colore che di solito non osi. Resta al sole dieci minuti con gli occhi chiusi e senti il petto scaldarsi. E prima che la stagione finisca, lascia che qualcuno veda la tua gioia."]],
 r:"Fai un regalo senza motivo a qualcuno che non se lo aspetta.",
 m:[["giorni",8],["storia",4],["gioca",6],["carte",5],["guida",8],["duo",4]]},
vergine:{t:"La spiga",k:"Curare, scegliere, mettere in ordine",
 i:"L'estate declina e arriva il tempo del raccolto. Il Sole in Vergine separa il grano dalla pula: ciò che nutre da ciò che non serve più. È un mese silenzioso e prezioso, fatto di gesti piccoli e giusti.",
 c:[["L'ultima a lasciare la Terra","Nell'età dell'oro gli dèi vivevano tra gli uomini. Quando arrivarono l'avidità e la guerra, uno dopo l'altro tornarono in cielo. L'ultima a partire fu Astrea, la dea della giustizia, che resistette finché poté. Divenne la costellazione della Vergine, e tiene in mano una spiga: è Spica, la sua stella più brillante. Altri vedevano in lei Demetra, o sua figlia Persefone, che ogni anno scende sottoterra e ogni anno ritorna con il grano."],
  ["La dea con il grano","La Vergine è la costellazione più grande dello zodiaco, e la sua sola figura di donna. Terra mutevole, governata da Mercurio: è l'intelligenza delle mani, quella dell'erborista, dell'artigiano, di chi sa che cosa fa bene e in quale dose. Vergine, nel senso antico, voleva dire intera: una persona che appartiene a sé stessa."],
  ["Che cosa chiede a te","Chiede di scegliere. Non tutto ciò che hai seminato quest'anno merita di essere portato nell'inverno. Chiede di guardare le tue giornate con onestà e tenerezza insieme: che cosa ti nutre? Che cosa ti consuma? E di ricordare che la cura dei dettagli è una forma d'amore, finché non diventa un modo per non sentirsi mai abbastanza."],
  ["Come si attraversa","Riordina un cassetto, uno solo, fino in fondo. Prepara una tisana e bevila senza fare altro. Scrivi tre cose che hai fatto bene oggi. Sistema una piccola cosa del tuo corpo che trascuri: il sonno, l'acqua, una visita rimandata. E prima che la stagione finisca, perdonati un'imperfezione."]],
 r:"Fai un elenco di ciò che hai raccolto quest'anno. Poi ringrazia, ad alta voce.",
 m:[["giorni",10],["storia",4],["leggi",40],["medita",12],["luna",3],["oroscopo",8]]},
bilancia:{t:"Il punto di equilibrio",k:"Incontrare, armonizzare, scegliere insieme",
 i:"Il Sole entra in Bilancia all'equinozio d'autunno: giorno e notte tornano pari, come due piatti sospesi. Dopo sei segni dedicati a te, lo zodiaco si volta verso l'altro. È il mese delle relazioni, della bellezza, dei patti.",
 c:[["La bilancia di Astrea","È l'unico segno che non è una creatura viva. Per i Greci quelle stelle erano le chele dello Scorpione; furono i Romani a vedervi una bilancia, e a metterla in mano ad Astrea, la dea della giustizia che abita la costellazione accanto. Le sue stelle più luminose hanno ancora nomi arabi che significano chela del sud e chela del nord. Una bilancia ricavata dalle armi di uno scorpione: l'equilibrio nasce dove si depone l'attacco."],
  ["Il segno di Venere","Aria cardinale, la Bilancia è il respiro tra due persone: la conversazione, l'accordo, la danza. È governata da Venere, come il Toro, ma qui Venere non è il piacere dei sensi: è l'armonia, la proporzione, la giusta distanza. Il poeta Manilio scrisse che Roma stessa era nata sotto la Bilancia. È il segno di chi sa che nessuno si salva da solo."],
  ["Che cosa chiede a te","Chiede di guardare le tue relazioni come si guarda una bilancia: senza giudicare, solo per vedere da che parte pende. Dai più di quanto ricevi? Ricevi senza saperlo dire? Chiede anche il coraggio di scegliere: l'equilibrio non è restare immobili nel mezzo, è il piccolo movimento continuo di chi cammina su un filo."],
  ["Come si attraversa","Metti dei fiori in casa. Di' un sì che vuoi dire e un no che devi dire. Ascolta qualcuno fino in fondo senza preparare la risposta. Sistema un angolo perché sia bello, soltanto bello. E prima che la stagione finisca, fai pace: con una persona, o con una decisione che hai preso."]],
 r:"Con chi ami, ditevi una cosa che date e una cosa che vorreste ricevere.",
 m:[["giorni",8],["storia",4],["duo",7],["gioca",5],["carte",4],["leggi",25]]},
scorpione:{t:"La discesa",k:"Trasformare, andare a fondo, rinascere",
 i:"L'autunno si fa buio, le foglie tornano alla terra. Il Sole in Scorpione scende sotto la superficie delle cose: è il mese dei segreti, delle verità che non si possono più rimandare, e di tutto ciò che muore per poter rinascere.",
 c:[["Lo scorpione e il cacciatore","Orione era il più grande cacciatore del mondo, e si vantò di poter uccidere ogni animale della Terra. Gaia, la Terra stessa, mandò allora uno scorpione, che lo punse al tallone. Entrambi furono posti in cielo, ma ai lati opposti: quando lo Scorpione sorge a oriente, Orione tramonta a occidente, e non si incontrano mai. Il cuore dello Scorpione è Antares, una stella rossa immensa, il cui nome significa rivale di Marte."],
  ["Il segno dei tre volti","Acqua fissa: l'acqua profonda del pozzo, del lago di notte. La tradizione dà allo Scorpione tre volti: lo scorpione che punge, l'aquila che vede dall'alto, la fenice che rinasce dalle ceneri. Sono le tre cose che si possono fare con un dolore. Governato da Marte e, per i moderni, da Plutone, è il segno che non teme il buio perché sa che cosa vi cresce."],
  ["Che cosa chiede a te","Chiede sincerità, prima di tutto con te. Che cosa stai trattenendo che è già finito? Un rancore, un'abitudine, una versione di te. Questa stagione coincide con i giorni in cui tante culture ricordano i morti: il confine è sottile, e ciò che lasci andare adesso diventa terra buona. Orione cadde per la superbia; lo scorpione vinse perché era piccolo e vero."],
  ["Come si attraversa","Scrivi ciò che non hai mai detto a nessuno, poi brucia il foglio. Fai un bagno caldo al buio, con una sola candela. Ricorda i tuoi antenati: un nome, una fotografia, un piatto. Di' la verità in una conversazione in cui di solito giri intorno. E prima che la stagione finisca, lascia andare una cosa, davvero."]],
 r:"Scrivi ciò che lasci, brucialo con cura, e affida la cenere alla terra.",
 m:[["giorni",8],["storia",4],["sogni",4],["oracoli",5],["carte",6],["medita",12]]},
sagittario:{t:"La freccia",k:"Cercare, partire, credere",
 i:"Le notti si allungano, e proprio adesso il cielo accende un fuoco. Il Sole in Sagittario punta la freccia oltre l'orizzonte: è il mese dei viaggi, delle grandi domande, della fiducia che una direzione ci sia.",
 c:[["L'arciere del cielo","Il Sagittario è un centauro che tende l'arco. Molti vi riconoscono Chirone, il più saggio dei centauri, maestro di Achille, di Giasone e di Asclepio. Altri vi vedono Croto, figlio di Pan, cresciuto con le Muse: inventò il tiro con l'arco e l'applauso, e furono le Muse a chiedere a Zeus di porlo tra le stelle. La sua freccia punta verso Antares, il cuore dello Scorpione. E in quella regione del cielo, dietro di lui, si trova il centro della nostra galassia."],
  ["Metà terra, metà cielo","Fuoco mutevole: la torcia che si porta in viaggio, il fuoco del bivacco. Governato da Giove, il pianeta più grande, è il segno dell'abbondanza e del senso. Il centauro è metà animale e metà uomo: zoccoli ben piantati e sguardo alle stelle. Non rinnega l'istinto: lo cavalca."],
  ["Che cosa chiede a te","Chiede di alzare lo sguardo. Dopo la discesa dello Scorpione, ti domanda: e adesso, verso dove? Non serve conoscere tutta la strada, serve scegliere una stella. Chiede anche di rivedere ciò in cui credi: quali convinzioni ti hanno portato fin qui, e quali sono diventate troppo strette. La freccia vola solo se l'arco si è teso."],
  ["Come si attraversa","Vai in un posto dove non hai mai messo piede, anche a un'ora da casa. Leggi di una tradizione lontana dalla tua. Guarda il cielo di notte e scegli una stella a cui affidare una domanda. Ridi forte, almeno una volta al giorno. E prima che la stagione finisca, scrivi dove vuoi essere tra un anno."]],
 r:"Scrivi un desiderio grande. Leggilo guardando il cielo, poi conservalo.",
 m:[["giorni",8],["storia",4],["leggi",45],["oracoli",4],["gioca",5],["guida",7]]},
capricorno:{t:"La salita",k:"Costruire, resistere, arrivare in cima",
 i:"Il Sole entra in Capricorno al solstizio d'inverno: è la notte più lunga dell'anno, e da qui la luce ricomincia a crescere. Nel punto più buio nasce la salita. Per un mese il cielo ti chiede pazienza, struttura e una cima da guardare.",
 c:[["La capra con la coda di pesce","Gli dèi banchettavano sulle rive del Nilo quando apparve Tifone, il mostro più terribile mai nato dalla Terra. Fuggirono tutti, ognuno mutando forma. Pan si tuffò nel fiume mentre si trasformava: la parte immersa divenne pesce, quella fuori restò capra. Zeus, grato per l'aiuto che Pan gli diede poi nella battaglia, pose quella creatura tra le stelle. Ma la capra-pesce è molto più antica: per i Babilonesi era il simbolo di Ea, dio delle acque profonde e della sapienza."],
  ["La porta degli dèi","Per alcuni filosofi antichi il Capricorno era la porta da cui le anime risalgono al cielo, di fronte a quella del Cancro da cui scendono. È terra cardinale, governata da Saturno, signore del tempo: la montagna, la pietra, le ossa. La sua coda di pesce ricorda da dove viene: dal mare delle emozioni. La capra sale in alto proprio perché conosce il fondo."],
  ["Che cosa chiede a te","Chiede di prendere sul serio ciò che vuoi. Non il desiderio di una sera, ma quello che tra dieci anni ti farà dire: ne è valsa la pena. Saturno non regala niente e non toglie niente: restituisce esattamente ciò che hai messo. In questa stagione ogni piccolo impegno mantenuto è una pietra posata. E il riposo, nel buio dell'inverno, fa parte della salita."],
  ["Come si attraversa","Scegli una sola cima per l'anno che viene e scrivila. Dividila in passi così piccoli da sembrare ridicoli. Onora chi è venuto prima: un nonno, una maestra, una tradizione di famiglia. Metti ordine in una cosa pratica che ti pesa. E in una di queste lunghe notti, accendi una luce e resta un momento a guardarla: da qui in poi, i giorni crescono."]],
 r:"Accendi una candela per la luce che ritorna e di' ad alta voce la tua cima.",
 m:[["giorni",10],["storia",4],["leggi",30],["medita",15],["luna",3],["carte",4]]},
acquario:{t:"L'acqua per tutti",k:"Liberare, immaginare, appartenere",
 i:"È il cuore dell'inverno, ma i giorni si stanno già allungando. Il Sole in Acquario versa dall'alto un'acqua che non tiene per sé: è per tutti. È il mese delle idee nuove, delle amicizie, del futuro che comincia a prendere forma.",
 c:[["Il coppiere degli dèi","Ganimede era un principe troiano, il più bello tra i mortali. Zeus lo vide pascolare le greggi sul monte Ida e mandò la sua aquila, o si fece aquila lui stesso, per portarlo sull'Olimpo. Lì Ganimede divenne il coppiere degli dèi, colui che versa il nettare. La costellazione lo mostra con l'anfora rovesciata, e poco lontano vola ancora l'Aquila. Altri vi vedevano Deucalione, l'uomo giusto che sopravvisse al diluvio e ripopolò il mondo."],
  ["Chi porta l'acqua","Il suo nome inganna: l'Acquario è un segno d'aria, non d'acqua. Aria fissa: il cielo limpido dell'inverno, il pensiero che vede lontano. Per i Babilonesi era Ea con il vaso traboccante; in Egitto era legato alla piena del Nilo. Governato da Saturno e, per i moderni, da Urano, tiene insieme la regola e la rivoluzione. Quello che versa è conoscenza: e la versa senza scegliere a chi."],
  ["Che cosa chiede a te","Chiede di essere te, anche dove è scomodo. Di guardare quale parte di te hai nascosto per farti accettare, e di riportarla alla luce. E chiede di cercare i tuoi: non chi ti somiglia, ma chi ti lascia la libertà di essere diverso. In questa stagione un'idea che sembra strana può essere semplicemente in anticipo."],
  ["Come si attraversa","Fai una cosa nel modo opposto al solito. Riunisci gli amici senza un motivo. Offri qualcosa che sai fare a chi ne ha bisogno, senza chiedere niente. Passa una sera senza schermi a immaginare come vorresti il mondo tra vent'anni. E prima che la stagione finisca, di' ad alta voce un'idea che hai sempre tenuto per te."]],
 r:"Scrivi una lettera a chi sarai tra un anno e chiudila nella capsula del tempo.",
 m:[["giorni",8],["storia",4],["gioca",6],["leggi",30],["oracoli",4],["duo",4]]},
pesci:{t:"Il mare di tutti i fiumi",k:"Sognare, lasciare, affidarsi",
 i:"L'inverno si scioglie: le acque si mescolano, i confini si fanno morbidi. Il Sole in Pesci chiude il cerchio dello zodiaco. È il mese dei sogni, della compassione, e di tutto ciò che si lascia andare prima della primavera.",
 c:[["I due pesci legati","Quando il mostro Tifone assalì gli dèi, Afrodite e suo figlio Eros si trovavano sulle rive dell'Eufrate. Per salvarsi si gettarono nel fiume e si mutarono in pesci; e per non perdersi nella corrente si legarono l'una all'altro con una corda. La costellazione li mostra così: due pesci che nuotano in direzioni diverse, uniti da un nastro di stelle. Il nodo che li tiene è una stella dal nome arabo: Alrescha, la corda."],
  ["L'ultimo segno","Acqua mutevole: la nebbia, la pioggia, il mare dove finiscono tutti i fiumi. I Pesci vengono per ultimi e contengono un poco di ogni segno che li precede. Governati da Giove e, per i moderni, da Nettuno, sono il segno dei mistici, dei poeti, di chi sente il dolore degli altri come il proprio. Uno dei pesci nuota verso l'alto, l'altro lungo l'orizzonte: lo spirito e la vita di ogni giorno, legati insieme."],
  ["Che cosa chiede a te","Chiede di allentare la presa. Dopo undici mesi passati a volere, fare, decidere, questo è il tempo di affidarsi. Di ascoltare i sogni, perché in questa stagione parlano chiaro. Di perdonare, perché nessuno entra leggero in primavera con i conti aperti. E di ricordare la corda: puoi andare lontanissimo, dentro di te, se c'è qualcuno a cui resti legato."],
  ["Come si attraversa","Tieni un quaderno accanto al letto e scrivi i sogni appena apri gli occhi. Ascolta musica al buio. Passa del tempo vicino all'acqua: un fiume, il mare, anche solo un lungo bagno. Fai un gesto di gentilezza che nessuno verrà a sapere. E prima che la stagione finisca, saluta ciò che si è concluso quest'anno: tra poco tutto ricomincia."]],
 r:"Affida all'acqua corrente un pensiero che vuoi lasciare andare.",
 m:[["giorni",8],["storia",4],["sogni",4],["medita",15],["luna",4],["carte",5]]}
};
V.STAGIONI=T;

/* ---------- le missioni ---------- */
const kind=k=>ss=>ss.n[k]||0;
const POOL={
 giorni:{l:n=>`Torna in ${n} giorni di questa stagione`,v:ss=>Object.keys(ss.d).length,h:"#/home"},
 storia:{l:()=>"Leggi i quattro capitoli della storia",v:ss=>ss.ch.length,h:"#/stagione"},
 leggi:{l:n=>`Leggi per ${n} minuti`,v:kind("lettura"),h:"#/sapere"},
 medita:{l:n=>`Respira o medita per ${n} minuti`,v:kind("meditazione"),h:"#/guida"},
 carte:{l:n=>`Gira ${n} carte dei tarocchi`,v:kind("carta"),h:"#/tarocchi"},
 oracoli:{l:n=>`Interroga ${n} volte un oracolo`,v:kind("oracolo"),h:"#/oracoli"},
 luna:{l:n=>`Scrivi ${n} volte nel diario della Luna`,v:kind("luna"),h:"#/luna"},
 sogni:{l:n=>`Annota ${n} sogni`,v:kind("sogno"),h:"#/sogni"},
 gioca:{l:n=>`Gioca o fai un test ${n} volte`,v:ss=>(ss.n.gioco||0)+(ss.n.test||0),h:"#/giochi"},
 duo:{l:n=>`Rispondi a ${n} domande a due`,v:kind("duo"),h:"#/duo"},
 guida:{l:n=>`Saluta la tua guida in ${n} giorni`,v:kind("saluto"),h:"#/guida"},
 oroscopo:{l:n=>`Leggi l'oroscopo in ${n} giorni`,v:kind("oroscopo"),h:"#/oroscopo"}};
const DAY={
 d_guida:["Saluta la tua guida",d=>d.saluto,"#/guida",0],d_oroscopo:["Leggi il tuo oroscopo",d=>d.oroscopo,"#/oroscopo",0],d_segno:["Chiedi un segno alla tua guida",d=>d.segno,"#/guida",0],d_carta:["Gira una carta",d=>d.carta,"#/tarocchi",0],
 d_leggi:["Leggi per 3 minuti",d=>(d.lettura||0)>=3,"#/sapere",1],d_medita:["Un minuto di respiro con la tua guida",d=>d.meditazione,"#/guida",1],
 d_gioca:["Fai un gioco o un test",d=>(d.gioco||0)+(d.test||0),"#/giochi",2],d_oracolo:["Interroga un oracolo",d=>d.oracolo,"#/oracoli",2],d_luna:["Scrivi una riga nel diario della Luna",d=>d.luna,"#/luna",2],d_duo:["Rispondi alla domanda a due",d=>d.duo,"#/duo",2]};
const XP_DAY=8, XP_FULL=10, XP_SEASON=25, CHEST="nebulosa";
function dayIds(){ const r=V.rng(V.day()+"missioni"), v=V.st(), pick=g=>{ const a=Object.keys(DAY).filter(k=>DAY[k][3]===g&&(k!=="d_duo"||v.duo.cid)); return a[Math.floor(r()*a.length)]; }; return [pick(0),pick(1),pick(2)]; }
V.missions=function(sea){ sea=sea||V.season(); const v=V.st(), ss=V.seasonState(sea.key), t=T[sea.z.id];
  const day=dayIds().map(id=>({id,l:DAY[id][0],ok:!!DAY[id][1](v.day.n),h:DAY[id][2]}));
  const season=t.m.map(([id,n])=>{ const have=Math.min(n,POOL[id].v(ss)); return {id,l:POOL[id].l(n),have,n,ok:have>=n,h:POOL[id].h}; });
  return {day,season,dayDone:day.every(m=>m.ok),seasonDone:season.every(m=>m.ok),seal:ss.seal||null}; };

/* un avviso alla volta */
const queue=[]; let busy=false;
function toast(t){ queue.push(t); if(busy) return; busy=true; const next=()=>{ const x=queue.shift(); if(!x){ busy=false; return; } U.toast(x); V.sfx("sparkle"); setTimeout(next,3600); }; next(); }
V.toast=toast;
let checking=false;
function check(){ if(checking||!U.S().profile) return; checking=true; try{
  const v=V.st(), sea=V.season(), ss=V.seasonState(sea.key), M=V.missions(sea); v.day.done=v.day.done||{};
  M.day.forEach(m=>{ if(m.ok&&!v.day.done[m.id]){ v.day.done[m.id]=1; V.log("missione",1,{xp:XP_DAY}); V.reward(5,null,"Missione del giorno"); toast("Missione compiuta: "+m.l); V.emit("missione",{tipo:"giorno",id:m.id}); } });
  if(M.dayDone&&!v.day.full){ v.day.full=1; V.log("missione",1,{xp:XP_FULL}); V.reward(10,null,"Tutte le missioni del giorno"); toast("Giornata piena: tre missioni su tre"); }
  M.season.forEach(m=>{ if(m.ok&&!ss.done[m.id]){ ss.done[m.id]=V.day(); V.log("missione",1,{xp:XP_SEASON}); V.reward(25,null,"Missione di stagione"); toast("Missione di stagione compiuta: "+m.l); V.emit("missione",{tipo:"stagione",id:m.id}); } });
  if(M.season.every(m=>ss.done[m.id])&&!ss.seal){ ss.seal=V.day(); V.log("missione",1,{xp:60}); V.reward(100,CHEST,"Sigillo "+V.DI[sea.z.id],["sta-"+sea.z.id]); toast("Hai conquistato il sigillo "+V.DI[sea.z.id]); V.emit("stagione",{key:sea.key,sign:sea.z.id}); }
  V.save(); }finally{ checking=false; } }
V.on("log",e=>{ if(e.kind!=="missione") check(); });
V.checkMissions=check;

/* ---------- la ruota: le dodici stagioni a partire da questa ---------- */
function wheel(){ const out=[]; let s=V.season(); for(let i=0;i<12;i++){ out.push(s); s=V.season(V.addDays(s.end,1)); } return out; }
const sealOf=id=>{ const st=V.st().st; return Object.keys(st).filter(k=>k.endsWith("-"+id)&&st[k].seal).sort().pop()||null; };
V.seals=()=>{ const st=V.st().st; return Object.keys(st).filter(k=>st[k].seal).map(k=>({key:k,sign:k.split("-")[1],date:st[k].seal})); };
function sigil(z,on,now){ return `<span class="vv-sigil${on?" on":""}${now?" now":""}" style="--h:${ELH[z.element]}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="39" class="in"/>${Array.from({length:12},(_,i)=>{ const a=i*30*Math.PI/180; return `<line x1="${(50+39*Math.cos(a)).toFixed(1)}" y1="${(50+39*Math.sin(a)).toFixed(1)}" x2="${(50+46*Math.cos(a)).toFixed(1)}" y2="${(50+46*Math.sin(a)).toFixed(1)}"/>`; }).join("")}</svg><i>${z.glyph}\uFE0E</i></span>`; }
V.sigil=sigil;

/* ---------- la pagina ---------- */
const range=s=>`dal ${V.fmt(s.start)} al ${V.fmt(s.end)}`;
const OPEN_AT=[1,2,4,7];                    /* giorni di presenza nella stagione che aprono ogni capitolo */
U.P.stagione=arg=>{ const now=V.season(); let sea=now;
  if(arg&&T[arg]&&arg!==now.z.id) sea=wheel().find(s=>s.z.id===arg)||now;
  const z=sea.z, t=T[z.id], cur=sea===now, ss=cur?V.seasonState(sea.key):null, hue=ELH[z.element];
  MA.IMG.stagione=(MA.v27&&MA.v27.abs?MA.v27.abs:(u=>u))("img/const/"+IAU[z.id]+".jpg");
  if(!cur){ const old=sealOf(z.id);
    return `${U.hero(V.cap(range(sea)),"Stagione "+V.DI[z.id],t.i)}<div class="vv-sea" style="--h:${hue}"><a class="back" href="#/stagione">Stagione di adesso</a>
     <section class="vv-sec"><h2>${t.t}</h2><p class="vv-key">${t.k}</p>${old?`<p>Hai già conquistato questo sigillo. La storia resta tua: puoi rileggerla quando vuoi.</p><div class="vv-chs">${t.c.map(([a,b],i)=>`<details class="vv-ch"><summary><small>${i+1}</small><b>${a}</b></summary><p>${b}</p></details>`).join("")}</div>`:`<p>La storia, le missioni e il sigillo di questa stagione si aprono il ${V.fmt(sea.start,{day:"numeric",month:"long",year:"numeric"})}, quando il Sole entra in ${z.name}.</p><div class="vv-seal-big">${sigil(z,false,false)}</div>`}</section></div>`; }
  ss.d[V.day()]=1; check(); const M=V.missions(sea), days=Object.keys(ss.d).length, nextOpen=OPEN_AT.find((d,i)=>days<d);
  return `${U.hero(`${V.cap(range(sea))} · giorno ${sea.n} di ${sea.total}`,"Stagione "+V.DI[z.id],t.i)}
  <div class="vv-sea" style="--h:${hue}">
   <div class="vv-sea-top"><div class="vv-seal-big">${sigil(z,!!ss.seal,true)}</div><div><h2>${t.t}</h2><p class="vv-key">${t.k}</p><p class="vv-dim">${ss.seal?`Sigillo conquistato il ${V.fmt(ss.seal)}. Fa parte della tua ruota dell'anno.`:sea.left>0?`${sea.left===1?"Manca un giorno":"Mancano "+sea.left+" giorni"} per conquistare il sigillo. ${M.season.filter(m=>m.ok).length} missioni su ${M.season.length}.`:`È l'ultimo giorno per conquistare il sigillo. ${M.season.filter(m=>m.ok).length} missioni su ${M.season.length}.`}</p></div></div>
   <section class="vv-sec"><h2>Missioni di oggi</h2><p class="vv-dim">Tre piccoli gesti, nuovi ogni giorno. Si segnano da soli quando li fai.</p>
    <ul class="vv-mis">${M.day.map(m=>`<li class="${m.ok?"ok":""}"><a href="${m.h}"><i></i><b>${m.l}</b><span>${m.ok?"Fatta":"Vai"}</span></a></li>`).join("")}</ul></section>
   <section class="vv-sec"><h2>Missioni della stagione</h2><p class="vv-dim">Hai tempo fino al ${V.fmt(sea.end)}. Completale tutte e il sigillo ${V.DI[z.id]} è tuo per sempre${MA.tz?", insieme a un baule":""}.</p>
    <ul class="vv-mis long">${M.season.map(m=>`<li class="${m.ok?"ok":""}"><a href="${m.h}"><i></i><b>${m.l}</b><span>${m.have} di ${m.n}</span><em class="vv-bar"><i style="--p:${m.have/m.n}"></i></em></a></li>`).join("")}</ul></section>
   <section class="vv-sec"><h2>La storia ${V.DI[z.id]}</h2><p class="vv-dim">Quattro capitoli che si aprono tornando: il mito, il segno, che cosa chiede a te, come attraversarlo.</p>
    <div class="vv-chs">${t.c.map(([a,b],i)=>days>=OPEN_AT[i]?`<details class="vv-ch${ss.ch.includes(i)?" read":""}" data-i="${i}"><summary><small>${i+1}</small><b>${a}</b><span>${ss.ch.includes(i)?"Letto":"Leggi"}</span></summary><p>${b}</p></details>`:`<div class="vv-ch lock"><small>${i+1}</small><b>${a}</b><span>Si apre al tuo ${["","secondo","quarto","settimo"][i]} giorno in questa stagione</span></div>`).join("")}</div>
    <div class="vv-rito"><small>Il rito della stagione</small><p>${t.r}</p></div></section>
   <section class="vv-sec"><h2>La ruota dell'anno</h2><p class="vv-dim">Dodici stagioni, dodici sigilli. Ogni volta che il Sole cambia segno ne comincia una nuova.</p>
    <div class="vv-wheel">${wheel().map((s,i)=>`<a href="#/stagione/${s.z.id}" class="${i?"":"now"}">${sigil(s.z,!!sealOf(s.z.id),!i)}<b>${s.z.name}</b><span>${i?"dal "+V.fmt(s.start,{day:"numeric",month:"short"}):"adesso"}</span></a>`).join("")}</div></section>
  </div>`; };
U.A.stagione=arg=>{ $$(".vv-ch[data-i]").forEach(d=>d.addEventListener("toggle",()=>{ if(!d.open) return; const i=+d.dataset.i, ss=V.seasonState(); V.sfx("open");
  if(!ss.ch.includes(i)){ ss.ch.push(i); V.save(); d.classList.add("read"); const sp=d.querySelector("summary span"); if(sp) sp.textContent="Letto"; V.log("capitolo",1); } })); };
/* all'avvio: se una missione era già compiuta, la segno */
setTimeout(()=>{ try{ check(); }catch(e){} },2500);
})();
