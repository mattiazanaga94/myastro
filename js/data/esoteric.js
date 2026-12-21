// Chakra, numerologia, rune, I Ching, chiromanzia, cristalli
MA.chakras = [
 {n:"Muladhara",it:"Radice",c:"#e53935",loc:"Base della colonna",el:"Terra",mantra:"LAM",petals:4,theme:"Sicurezza, sopravvivenza, radicamento, corpo",block:"Paura, ansia economica, instabilità",tip:"Camminare a piedi nudi, routine, cibo nutriente"},
 {n:"Svadhisthana",it:"Sacrale",c:"#fb8c00",loc:"Basso ventre",el:"Acqua",mantra:"VAM",petals:6,theme:"Piacere, creatività, emozioni, sessualità",block:"Senso di colpa, rigidità emotiva",tip:"Danza, acqua, arte libera"},
 {n:"Manipura",it:"Plesso solare",c:"#fdd835",loc:"Stomaco",el:"Fuoco",mantra:"RAM",petals:10,theme:"Volontà, autostima, potere personale",block:"Insicurezza, bisogno di controllo",tip:"Respiro di fuoco, sole, decisioni piccole e quotidiane"},
 {n:"Anahata",it:"Cuore",c:"#43a047",loc:"Centro del petto",el:"Aria",mantra:"YAM",petals:12,theme:"Amore, compassione, perdono, connessione",block:"Chiusura, gelosia, solitudine",tip:"Gratitudine, abbracci, meditazione metta"},
 {n:"Vishuddha",it:"Gola",c:"#1e88e5",loc:"Gola",el:"Etere (spazio)",mantra:"HAM",petals:16,theme:"Espressione, verità, comunicazione",block:"Non riuscire a dire, mentire",tip:"Cantare, scrivere un diario, parlare con sincerità"},
 {n:"Ajna",it:"Terzo occhio",c:"#3949ab",loc:"Tra le sopracciglia",el:"Luce",mantra:"OM",petals:2,theme:"Intuizione, visione, immaginazione",block:"Confusione, scetticismo rigido",tip:"Visualizzazione, sogni annotati, silenzio"},
 {n:"Sahasrara",it:"Corona",c:"#8e24aa",loc:"Sommità del capo",el:"Pensiero / coscienza",mantra:"Silenzio (o AUM)",petals:1000,theme:"Spiritualità, unità, senso",block:"Vuoto di significato, materialismo",tip:"Meditazione, preghiera, contemplazione"}
];
MA.chakraInfo = "Il sistema dei chakra (in sanscrito 'ruota') nasce nei testi tantrici indiani medievali (es. Ṣaṭ-cakra-nirūpaṇa, 1577). Il modello moderno a 7 chakra con i colori dell'arcobaleno è stato reso popolare in Occidente da Arthur Avalon (The Serpent Power, 1919) e dal New Age del Novecento. Non esistono prove anatomiche dei chakra, ma le pratiche associate (respiro, meditazione, yoga) hanno effetti documentati su stress e benessere.";

MA.numbers = {
 1:{t:"Il Pioniere",d:"Indipendenza, leadership, inizio, volontà. Il Sole."},
 2:{t:"Il Diplomatico",d:"Cooperazione, sensibilità, coppia, pazienza. La Luna."},
 3:{t:"Il Comunicatore",d:"Creatività, gioia, espressione, socialità. Giove."},
 4:{t:"Il Costruttore",d:"Ordine, lavoro, fondamenta, affidabilità. Urano/Terra."},
 5:{t:"L'Avventuriero",d:"Libertà, cambiamento, sensi, viaggio. Mercurio."},
 6:{t:"Il Custode",d:"Amore, famiglia, responsabilità, armonia. Venere."},
 7:{t:"Il Ricercatore",d:"Introspezione, spiritualità, analisi, mistero. Nettuno."},
 8:{t:"Il Potente",d:"Successo materiale, autorità, karma, ambizione. Saturno."},
 9:{t:"L'Umanitario",d:"Compassione, compimento, saggezza universale. Marte."},
 11:{t:"Maestro – L'Illuminato",d:"Intuizione elevata, ispirazione, sensibilità spirituale."},
 22:{t:"Maestro – Il Grande Costruttore",d:"Trasformare i sogni in realtà concrete su larga scala."},
 33:{t:"Maestro – Il Maestro Guaritore",d:"Amore incondizionato, servizio, insegnamento."}
};
MA.numInfo = "La numerologia occidentale moderna si ispira alle idee pitagoriche sul numero come principio del cosmo e alla ghematria ebraica (dove ogni lettera ha un valore). Il 'numero del percorso di vita' si ottiene riducendo la data di nascita a una cifra (mantenendo 11, 22 e 33). Il sistema 'pitagorico' alfabetico (A=1…I=9) è stato codificato nel Novecento, soprattutto da L. Dow Balliett e Juno Jordan.";
MA.reduce = function(n){ while(n>9 && n!==11 && n!==22 && n!==33){ n=String(n).split("").reduce((a,b)=>a+ +b,0);} return n; };
MA.lifePath = function(dateStr){ const [y,m,d]=dateStr.split("-").map(Number); return MA.reduce(MA.reduce(y)+MA.reduce(m)+MA.reduce(d)); };
MA.nameNumber = function(name){ const s=name.toUpperCase().replace(/[^A-Z]/g,""); let t=0; for(const ch of s){ t+=((ch.charCodeAt(0)-65)%9)+1; } return MA.reduce(t); };
MA.soulNumber = function(name){ const s=name.toUpperCase().replace(/[^AEIOU]/g,""); let t=0; for(const ch of s){ t+=((ch.charCodeAt(0)-65)%9)+1; } return MA.reduce(t||0); };

MA.runes = [
 ["ᚠ","Fehu","F","Ricchezza, bestiame, abbondanza che circola"],["ᚢ","Uruz","U","Forza selvaggia, uro, salute"],["ᚦ","Thurisaz","Th","Gigante, spina: difesa, forza reattiva"],
 ["ᚨ","Ansuz","A","Dio (Odino), parola, messaggio, ispirazione"],["ᚱ","Raidho","R","Viaggio, ritmo, giusta direzione"],["ᚲ","Kenaz","K","Torcia, conoscenza, creatività"],
 ["ᚷ","Gebo","G","Dono, scambio, unione, patto"],["ᚹ","Wunjo","W","Gioia, armonia, appartenenza"],["ᚺ","Hagalaz","H","Grandine: crisi improvvisa che purifica"],
 ["ᚾ","Naudiz","N","Necessità, bisogno, resistenza"],["ᛁ","Isa","I","Ghiaccio: stasi, pausa, concentrazione"],["ᛃ","Jera","J","Anno, raccolto, ciclo che si compie"],
 ["ᛇ","Eihwaz","Ei","Tasso: albero della vita e della morte, resistenza"],["ᛈ","Perthro","P","Mistero, destino, sorte, il bossolo dei dadi"],["ᛉ","Algiz","Z","Protezione, alce, difesa sacra"],
 ["ᛊ","Sowilo","S","Sole, vittoria, successo, energia"],["ᛏ","Tiwaz","T","Il dio Týr: giustizia, onore, sacrificio"],["ᛒ","Berkanan","B","Betulla: nascita, fertilità, crescita"],
 ["ᛖ","Ehwaz","E","Cavallo: movimento, fiducia, collaborazione"],["ᛗ","Mannaz","M","Umanità, il sé, comunità"],["ᛚ","Laguz","L","Acqua, intuizione, flusso emotivo"],
 ["ᛜ","Ingwaz","Ng","Il dio Ing: seme, fertilità, gestazione"],["ᛞ","Dagaz","D","Alba: risveglio, svolta, nuovo giorno"],["ᛟ","Othala","O","Eredità, casa ancestrale, radici"]
];
MA.runeInfo = "Il Futhark antico (24 rune) è l'alfabeto dei popoli germanici dal II all'VIII secolo d.C.; il nome deriva dalle prime sei lettere. Le rune erano soprattutto scrittura (iscrizioni su pietre, armi, gioielli); Tacito (Germania, 98 d.C.) descrive però una divinazione con bastoncini segnati. L'uso oracolare moderno è in gran parte una ricostruzione del Novecento (es. Ralph Blum, 1982).";

MA.iching = ["Il Creativo","Il Ricettivo","La difficoltà iniziale","La stoltezza giovanile","L'attesa","Il conflitto","L'esercito","La solidarietà","La forza domatrice del piccolo","Il procedere","La pace","Il ristagno","Comunità con gli uomini","Il possesso grande","La modestia","L'entusiasmo","Il seguire","Il lavoro sul corrotto","L'avvicinamento","La contemplazione","Il morso che spezza","La leggiadria","Lo sgretolamento","Il ritorno","L'innocenza","La forza domatrice del grande","Il nutrimento","La preponderanza del grande","L'abissale","L'aderente (il fuoco)","L'influenza (il corteggiamento)","La durata","La ritirata","La potenza del grande","Il progresso","L'ottenebramento della luce","La famiglia","L'opposizione","L'impedimento","La liberazione","La diminuzione","L'accrescimento","La risolutezza","Il farsi incontro","La raccolta","L'ascendere","L'angustia","Il pozzo","Il sovvertimento (la rivoluzione)","Il crogiolo","L'eccitante (il tuono)","L'arresto (il monte)","Lo sviluppo graduale","La ragazza che si sposa","La pienezza","Il viandante","Il mite (il vento)","Il sereno (il lago)","La dissoluzione","La limitazione","La verità interiore","La preponderanza del piccolo","Dopo il compimento","Prima del compimento"];
MA.ichingAdvice = ["Agisci con forza e perseveranza","Accogli e lasciati guidare","Ogni inizio è caotico: persevera","Impara con umiltà","Aspetta il momento giusto","Evita lo scontro, cerca un mediatore","Organizza le forze con disciplina","Unisciti a chi ti somiglia","Le piccole cose preparano le grandi","Procedi con garbo anche nel pericolo","Armonia tra cielo e terra: tempo propizio","Ritirati e conserva le forze","Collabora apertamente","Grande abbondanza: sii generoso","La modestia porta a compimento","Ispira gli altri con l'entusiasmo","Adattati per guidare","Ripara ciò che è stato trascurato","Qualcosa di buono si avvicina","Osserva prima di agire","Affronta l'ostacolo con decisione","Cura la forma, ma non dimenticare la sostanza","Non opporti al declino: lascia cadere","Un ritorno, un nuovo ciclo","Agisci senza secondi fini","Trattieni e accumula energia","Fa' attenzione a ciò che nutri e dici","Il peso è eccessivo: trova sostegno","Attraversa il pericolo restando fedele a te","Chiarezza e luce: aderisci al giusto","Attrazione reciproca: apriti","Costanza nel tempo","Ritirata strategica","Usa il potere con giustizia","Avanzare alla luce del sole","Proteggi la tua luce in tempi oscuri","Cura i ruoli in famiglia","Nella diversità c'è un'unità nascosta","Fermati, cerca aiuto e cambia strada","Perdona e libera","Semplifica, togli il superfluo","Momento di crescita: approfittane","Prendi una decisione netta","Attenzione a incontri seducenti","Riunisci, celebra insieme","Sali passo dopo passo","Resta fiducioso nelle ristrettezze","Torna alla fonte comune","Il tempo è maturo per cambiare","Trasforma e raffina","Lo shock porta risveglio","Calma la mente","Procedi gradualmente","Accetta il tuo ruolo con pazienza","Pienezza: goditi l'apice","Sii un viandante discreto","Penetra con gentilezza","Gioia condivisa","Dissolvi le rigidità","Poni limiti sani","La sincerità smuove anche i cuori più duri","Fa' le piccole cose con cura","Tutto è a posto: vigila","Quasi compiuto: ultimo sforzo"];
// tabella King Wen: [trigramma superiore][inferiore]; ordine trigrammi: Qian, Zhen, Kan, Gen, Kun, Xun, Li, Dui
MA.kingWen = [[1,25,6,33,12,44,13,10],[34,51,40,62,16,32,55,54],[5,3,29,39,8,48,63,60],[26,27,4,52,23,18,22,41],[11,24,7,15,2,46,36,19],[9,42,59,53,20,57,37,61],[14,21,64,56,35,50,30,38],[43,17,47,31,45,28,49,58]];
MA.trigrams = {"111":[0,"☰ Cielo"],"100":[1,"☳ Tuono"],"010":[2,"☵ Acqua"],"001":[3,"☶ Monte"],"000":[4,"☷ Terra"],"011":[5,"☴ Vento"],"101":[6,"☲ Fuoco"],"110":[7,"☱ Lago"]};
MA.ichingInfo = "L'I Ching (Yì Jīng, 'Libro dei Mutamenti') è uno dei classici più antichi della Cina: il nucleo risale alla dinastia Zhou occidentale (circa 1000–750 a.C.). Si consulta lanciando tre monete sei volte: ogni lancio dà una linea yang (intera) o yin (spezzata), che può essere 'mobile' e trasformarsi. Carl Gustav Jung ne scrisse la prefazione all'edizione di Richard Wilhelm, parlando di 'sincronicità'.";

MA.palm = {
 shapes:[
  {n:"Mano di Terra",d:"Palmo quadrato, dita corte",r:"Pratica, affidabile, concreta, legata alla natura."},
  {n:"Mano d'Aria",d:"Palmo quadrato, dita lunghe",r:"Intellettuale, comunicativa, curiosa, a volte ansiosa."},
  {n:"Mano di Fuoco",d:"Palmo lungo, dita corte",r:"Energica, impulsiva, carismatica, istintiva."},
  {n:"Mano d'Acqua",d:"Palmo lungo, dita lunghe",r:"Sensibile, intuitiva, creativa, emotiva."}],
 lines:[
  {n:"Linea della Vita",q:"Com'è la curva della linea che gira attorno al pollice?",o:[["Ampia e profonda","Vitalità forte, entusiasmo, energia fisica."],["Stretta, vicina al pollice","Prudenza, energia da dosare, bisogno di riposo."],["Spezzata o con isole","Cambiamenti importanti di vita, trasferimenti, svolte."]]},
  {n:"Linea della Testa",q:"Come scorre la linea centrale orizzontale?",o:[["Dritta","Pensiero logico, pratico, razionale."],["Curva verso il polso","Immaginazione, creatività, mente artistica."],["Corta","Rapidità di decisione, pensiero concreto."]]},
  {n:"Linea del Cuore",q:"Dove finisce la linea più alta del palmo?",o:[["Sotto l'indice","Amore idealista, alte aspettative, fedeltà."],["Sotto il medio","Amore passionale, a volte egocentrico."],["Tra indice e medio","Equilibrio tra cuore e ragione, amore generoso."]]},
  {n:"Linea del Destino",q:"C'è una linea verticale al centro del palmo?",o:[["Sì, netta","Forte senso di direzione e vocazione."],["Debole o spezzata","Percorso flessibile, più cambi di carriera."],["Assente","Libertà di costruirsi il destino da sé."]]}],
 mounts:[["Venere","Base del pollice","Amore, sensualità, vitalità"],["Giove","Sotto l'indice","Ambizione, leadership"],["Saturno","Sotto il medio","Saggezza, responsabilità"],["Apollo","Sotto l'anulare","Arte, successo, fama"],["Mercurio","Sotto il mignolo","Comunicazione, affari"],["Luna","Bordo esterno, in basso","Immaginazione, intuito, viaggi"],["Marte","Centro e lati","Coraggio, resistenza"]],
 wrist:"Le 'rascette' (o braccialetti) sono le linee orizzontali del polso. Nella chiromanzia tradizionale ognuna rappresenterebbe circa 25-30 anni di vita: tre linee nitide = lunga vita e salute; la prima linea arcuata verso il palmo nelle donne era letta (nell'antica Grecia) come segno di possibili difficoltà nel parto.",
 info:"La chiromanzia ha radici in India (Samudrika Shastra), Cina e Grecia: Aristotele ne accenna nella Historia Animalium. In Europa fiorì nel Rinascimento e nell'Ottocento con il 'Cheiro' (William John Warner). Le linee della mano (pieghe di flessione) si formano nel feto tra la 7ª e la 14ª settimana; non c'è prova che predicano il futuro, ma alcune pieghe anomale (es. piega palmare unica) hanno valore medico."
};

MA.crystals = [
 ["Ametista","💜","Calma, intuizione, sonno, protezione dalle dipendenze","Quarzo (SiO₂) colorato da ferro e irradiazione"],
 ["Quarzo rosa","🩷","Amore, autostima, riconciliazione","Quarzo con microfibre di dumortierite"],
 ["Citrino","💛","Abbondanza, ottimismo, creatività","Quarzo giallo, spesso ametista riscaldata"],
 ["Ossidiana","🖤","Protezione, verità, radicamento","Vetro vulcanico naturale"],
 ["Lapislazzuli","💙","Verità, saggezza, comunicazione","Roccia di lazurite: era il blu oltremare dei pittori"],
 ["Occhio di tigre","🟤","Coraggio, concentrazione, fiducia","Quarzo con fibre di crocidolite alterata"],
 ["Pietra di luna","🤍","Intuizione, femminilità, cicli","Feldspato con effetto 'adularescenza'"],
 ["Giada","💚","Fortuna, armonia, longevità (sacra in Cina)","Nefrite o giadeite"],
 ["Turchese","🩵","Protezione nei viaggi (Persia, Navajo, Tibet)","Fosfato di rame e alluminio"],
 ["Corniola","🧡","Energia, creatività, coraggio","Calcedonio arancione"]
];
MA.crystalNote = "Nessuno studio controllato ha dimostrato proprietà curative dei cristalli: gli esperimenti di Christopher French (Goldsmiths, 1999 e 2001) mostrarono sensazioni identiche con cristalli veri e falsi; uno studio randomizzato del 2025 su 138 adulti (quarzo rosa vs placebo, CNS Spectrums, doi:10.1017/S1092852925100515) ha trovato riduzioni d'ansia solo in chi ci credeva, con cristallo vero o finto (effetto aspettativa). Restano oggetti bellissimi e simbolicamente potenti.";
