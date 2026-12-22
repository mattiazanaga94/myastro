/* ===== MyAstro · fotografie vere, una per soggetto =====
   MA.FOTO: nome del file in img/c (senza estensione) -> titoli delle card a cui corrisponde esattamente.
   MA.SAPFOTO: lettura del Sapere -> foto. MA.LIBFOTO: capitolo del libro -> [foto, didascalia]. */
(function(){
const MA=window.MA=window.MA||{};
MA.FOTO={
 lupo:"Lupo",orso:"Orso",cervo:"Cervo",serpente:"Serpente",farfalla:"Farfalla",delfino:"Delfino",leone:"Leone",corvo:"Corvo",
 gattonero:"Gatto|Gatto nero",cavallo:"Cavallo|Cavaliere",tartaruga:"Tartaruga",colibri:"Colibrì",balena:"Balena",ape:"Ape",ragno:"Ragno",cigno:"Cigno",
 tigre:"Tigre",elefante:"Elefante",lince:"Lince",aquila:"Aquila",topo:"Topo|Topi",bue:"Bue",coniglio:"Coniglio",capra:"Capra",scimmia:"Scimmia",gallo:"Gallo",
 cane:"Cane",maiale:"Maiale",gazza:"Gazze (Regno Unito)",cicogna:"Cicogna",gufo:"Gufo",pesce:"Pesce|Pesci",uccelli:"Uccelli|Volare",volpe:"Volpe",drago:"Drago",
 ametista:"Ametista",quarzorosa:"Quarzo rosa",giada:"Giada",turchese:"Turchese",lapislazzuli:"Lapislazzuli",citrino:"Citrino",ossidiana:"Ossidiana",occhiotigre:"Occhio di tigre",corniola:"Corniola",pietraluna:"Pietra di luna",
 oceano:"Mare|Acqua|Acqua (水 shuǐ)",casa:"Casa",anelli:"Matrimonio|Anello|Gioielli|Sposarsi",fuoco:"Fuoco|San Giovanni",camino:"Fuoco (火 huǒ)|Notte di Valpurga / Beltane",
 ponte:"Ponte",porta:"Porta",treno:"Treno",angelo:"Angelo",bosco:"Bosco|Legno (木 mù)",chiave:"Chiave",chiesa:"Chiesa/Tempio|Ognissanti",
 pane:"Pane capovolto (Francia)|Cibo",lotolago:"Fiore",lettera:"Lettera",montagna:"Montagna",neve:"Neve|Yule",nave:"Nave",corona:"Re/Regina|Il Sovrano",
 scale:"Scale|Cadere",aula:"Scuola",nido:"Uovo|Nascita",aereo:"Aereo",arcobaleno:"Arcobaleno",fiume:"Fiume",cascata:"Il bagno rituale",giardino:"Giardino",torre:"Torre",deserto:"Perdersi",
 vulcano:"Vulcano",fulmine:"Tempesta",nuvole:"Nuvole|Aria",lunapiena:"Luna",sole:"Sole|Solstizio d'estate",orologio:"Orologio",candela:"Candelora / Imbolc|I rituali riducono l'ansia",
 ombrello:"Ombrello aperto in casa",vino:"Brindare con l'acqua (Germania)",pioggia:"Pioggia",monete:"Soldi",cimitero:"Morte",sale:"Sale versato|Non passarsi il sale di mano",
 ferro:"Ferro di cavallo|Toccare ferro",trifoglio:"Trifoglio",scala:"Passare sotto una scala",limone:"Limone e peperoncini (India)",funghi:"Fate e cerchi di funghi (Irlanda)",
 scopa:"Scopa sui piedi",teatro:"Teatro|Il Giullare",candeline:"Spegnere le candeline",fuochi:"San Silvestro",uva:"Lenticchie e uva a Capodanno",
 buddha:"Buddismo|Vesak|Dhammapada",tempioindu:"Induismo – Jyotish",moschea:"Islam|Eid al-Fitr",vetrata:"Cristianesimo",tempiocinese:"Cina – Taoismo e tradizione",maya:"Maya e Aztechi|Popol Vuh",
 piramide:"Antico Egitto|Libro dei Morti egizio",tempiogreco:"Grecia e Roma",megaliti:"Celti e Norreni",drakkar:"Edda poetica",torii:"Giappone – Shinto",totem:"Nativi americani",sinagoga:"Ebraismo e Kabbalah",
 eclissiluna:"Eclissi penumbrale di Luna",eclissisole:"ECLISSI TOTALE DI SOLE|Eclissi anulare di Sole",perseidi:"Perseidi|Stella cadente",solstizio:"Solstizio d'inverno",
 vialattea:"Stelle",natale:"Natale",lanterne:"Festa delle Lanterne",capodannocinese:"Capodanno cinese – Anno della Capra di Fuoco",labirinto:"Labirinto",haftsin:"Nowruz",diwali:"Diwali",pasqua:"Pasqua",zucca:"Samhain / Halloween",muertos:"Ognissanti e Día de Muertos",
 primavera:"Equinozio di primavera",autunno:"Equinozio d'autunno",mooncake:"",albero:"Albero|L'Orfano",rosa:"L'Amante|Amore e relazioni",giglio:"Gigli",ancora:"Àncora",bouquet:"Bouquet",sentiero:"Bivio|Strada",croce:"Croce",castello:"Prigione",
 telescopio:"NASA – Sistema solare",bussola:"L'Esploratore|Aiuti e viaggi",scacchi:"Il Costruttore",pennelli:"Il Creatore|Creatività e figli",maschera:"Maschera",piuma:"",biblioteca:"Internet Archive|Conoscenza",
 macchina:"Project Gutenberg",telefono:"Telefono",libro:"Libro|Il Saggio|Tao Te Ching",soffione:"L'Innocente",mongolfiera:"L'Avventuriero",fabbro:"Metallo (金 jīn)",canyon:"Terra|Terra (土 tǔ)",girasole:"Ferragosto",
 mani:"Bacio",nebbia:"Fantasma",melograno:"",astrolabio:"Tolomeo – Tetrabiblos (trad. inglese 1822)|La precessione degli equinozi",aurora:"Il Mago"
};
MA.SAPFOTO={coniglio:"lunapiena",thoth:"piramide",ixchel:"maya","st-tolomeo":"astrolabio","st-moderna":"macchina","st-india":"tempioindu","m-agrippa":"biblioteca","m-levi":"candela","e-alchimia":"fabbro","e-kabbalah":"sinagoga","e-rune":"runestone",
 "l-benevento":"scopa","s-caduceo":"serpente","f-ostara":"primavera","f-samhain":"zucca","f-wicca":"megaliti","in-om":"lotolago","bu-verita":"buddha","bu-bodhisattva":"pagoda","is-maometto":"moschea","an-odino":"corvo","an-yggdrasil":"albero","an-normanni":"drakkar",
 "fm-holi":"holi","fm-capodanno-cinese":"capodannocinese","fm-nowruz":"haftsin","fm-obon":"lanterne","po-sciamano":"fuoco","po-sami":"aurora","po-huichol":"cervo","po-shipibo":"fiume","po-siberia":"neve","pi-cannabis":"canapa","pi-coca":"coca","pi-caffe-te":"caffe",
 "pr-metta":"mani","pr-bodyscan":"yoga","pr-candela":"diwali","pr-camminata":"sentiero","pr-chakra":"gong","rs-box":"nebbia","rs-coerenza":"cascata","rs-ujjayi":"oceano","rs-leone":"leone","rs-energia":"alba","rs-nadi":"soffione","rs-478":"nuvole",
 "ri-lunanuova":"vialattea","ri-gratitudine":"girasole","ri-coppia":"anelli","ri-acqua":"giardino","cp-testa":"massaggio","cp-piedi":"massaggiopiedi","cp-salutosole":"sole","ss-54321":"bosco","ss-scrittura":"lettera","ss-freddo":"ghiaccio",
 "sa-cibi-feste":"pane","sa-spezie":"spezie","sa-pietanze-luna":"mooncake","pf-profumi":"profumo","pf-profumo-segno":"rosa","pf-oli":"lavanda","x-ore":"orologio","x-profezioni":"clessidra","x-tropicale":"solstizio","x-setta":"eclissisole","x-vuota":"eclissiluna","x-fortuna":"monete"};
MA.LIBFOTO={
 perche:[["vialattea","La Via Lattea a occhio nudo: il primo libro che abbiamo letto."],["megaliti","Pietre in cerchio al tramonto. Molti popoli hanno costruito per seguire il cielo."]],
 astrologia:[["astrolabio","Un astrolabio: il cielo intero, da tenere in una mano."],["telescopio","Lo stesso cielo, con gli strumenti di oggi."]],
 segni:[["perseidi","La fascia della Via Lattea in una notte di stelle cadenti."]],
 pianeti:[["sole","Il Sole, da cui prende nome il primo giorno della settimana in molte lingue."]],
 luna:[["lunapiena","Luna piena: accade ogni ventinove giorni e mezzo."],["eclissiluna","Le fasi di un'eclissi di Luna, riunite in una sola immagine."]],
 tema:[["alba","L'alba: l'ascendente è il segno che sorge a est quando nasci."]],
 costellazioni:[["aurora","Aurora boreale: per i popoli del nord, il cielo che si muove."]],
 sogni:[["nebbia","Alberi nella nebbia. I sogni hanno spesso questa luce."],["mongolfiera","Volare è uno dei sogni più raccontati al mondo."]],
 tarocchi:[["carte","Carte da gioco: i tarocchi nascono qui, come passatempo."]],
 rune:[["runestone","Una pietra runica in Svezia: parole incise per restare."],["drakkar","La prua di una nave vichinga."]],
 iching:[["tempiocinese","Architettura cinese: tetti, simmetria, equilibrio."]],
 oracoli:[["caffe","Caffè nelle tazzine decorate: sul fondo resta il disegno da leggere."]],
 mano:[["mani","Due mani, una sull'altra."]],
 numeri:[["girasole","Girasoli: i semi si dispongono in spirali che si possono contare."]],
 chakra:[["lotolago","Il loto, il fiore con cui l'India disegna i chakra."],["campana","Campane tibetane."]],
 cristalli:[["ametista","Ametista."],["quarzo","Cristalli di quarzo."]],
 coppia:[["anelli","Due anelli: un cerchio non ha inizio né fine."]],
 giocare:[["dadi","I dadi, tra i giochi più antichi che conosciamo."],["scacchi","Scacchi, prima della prima mossa."]],
 sincronicita:[["farfalla","Una farfalla si posa: a volte sembra un messaggio."]],
 intuizione:[["gufo","Il gufo, da sempre simbolo di chi vede nel buio."]],
 rituali:[["candela","Candele accese: un gesto uguale in quasi ogni cultura."],["incenso","Incenso in un tempio."]],
 respiro:[["yoga","Equilibrio e respiro, davanti al mare."]],
 india:[["tempioindu","Un tempio indù nel sud dell'India."],["diwali","Le lampade di Diwali."]],
 cina:[["capodannocinese","Lanterne rosse per il Capodanno cinese."],["drago","Il drago, l'unico animale immaginario dello zodiaco cinese."]],
 maya:[["maya","Tikal, in Guatemala: una piramide maya nella foresta."]],
 usare:[["sentiero","Un sentiero nel bosco. Il passo resta il tuo."]]};
})();
