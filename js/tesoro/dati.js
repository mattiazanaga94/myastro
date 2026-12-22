/* ===== MyAstro · Tesoro: dati =====
   Rarità, raccolte, oggetti e bauli. Qui non c'è logica: solo ciò che esiste nel gioco.
   Ogni oggetto: { id, set, r (0 comune, 1 raro, 2 epico, 3 leggendario), n (nome), el (elemento),
                   d (che cos'è), u (come si usa), link (dove leggere di più), segni (a chi appartiene) }.
   Altri file possono aggiungere oggetti e bauli con MA.tz.addItems() e MA.tz.addChest(). */
(function () {
  const T = (MA.tz = MA.tz || {});

  /* ---------- rarità ---------- */
  T.RAR = [
    { k: "comune", n: "Comune", pts: 1, dup: 4, col: "#b9c0dc", glow: "185,192,220" },
    { k: "raro", n: "Raro", pts: 3, dup: 12, col: "#6fc3ff", glow: "111,195,255" },
    { k: "epico", n: "Epico", pts: 8, dup: 40, col: "#c08bff", glow: "192,139,255" },
    { k: "leggendario", n: "Leggendario", pts: 25, dup: 150, col: "#ffcf8a", glow: "255,200,130" }
  ];
  /* copie possedute -> livello dell'oggetto (stelle) */
  T.LEVELS = [1, 2, 4, 7, 11];

  /* ---------- raccolte ---------- */
  T.SETS = [
    { id: "zodiaco", n: "Talismani dei segni", say: "I dodici sigilli dello zodiaco: uno è il tuo.", hue: 266, link: "#/zodiaco" },
    { id: "costellazioni", n: "Le 88 costellazioni", say: "Tutto il cielo, figura per figura.", hue: 232, link: "#/notte" },
    { id: "pianeti", n: "Luminari e pianeti", say: "Sole, Luna e i mondi che ti governano.", hue: 38, link: "#/pianeti" },
    { id: "arcani", n: "Arcani maggiori", say: "Le ventidue porte dei tarocchi.", hue: 312, link: "#/tarocchi" },
    { id: "cristalli", n: "Cristalli", say: "Pietre da tenere vicino, ognuna con la sua voce.", hue: 172, link: "#/cristalli" },
    { id: "rune", n: "Rune", say: "I ventiquattro segni dell'antico Futhark.", hue: 205, link: "#/rune" },
    { id: "amuleti", n: "Amuleti del mondo", say: "I simboli che i popoli portano addosso da millenni.", hue: 62, link: "#/fortuna" },
    { id: "capodanno", n: "Capodanno 2027", say: "I riti con cui il mondo saluta l'anno nuovo.", hue: 8, link: "#/eventi", event: true },
    { id: "speciali", n: "Doni", say: "Oggetti che arrivano da un momento preciso.", hue: 48, link: "#/tesoro", special: true }
  ];

  const ITEMS = (T.ITEMS = []);
  const add = (o) => ITEMS.push(o);
  const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);

  /* ---------- talismani dei segni ---------- */
  const DAY = (m) => String(m[1]) + "/" + String(m[0]);
  const PREP = { ariete: "dell'Ariete", toro: "del Toro", gemelli: "dei Gemelli", cancro: "del Cancro", leone: "del Leone", vergine: "della Vergine", bilancia: "della Bilancia", scorpione: "dello Scorpione", sagittario: "del Sagittario", capricorno: "del Capricorno", acquario: "dell'Acquario", pesci: "dei Pesci" };
  (MA.zodiac || []).forEach((z) =>
    add({
      id: "zod-" + z.id, set: "zodiaco", r: 1, n: "Talismano " + (PREP[z.id] || z.name), el: z.element, glyph: z.glyph, segni: [z.id],
      d: z.myth + " " + z.traits,
      u: "È il sigillo di chi è nato tra il " + DAY(z.from) + " e il " + DAY(z.to) + ". Giorno: " + low(z.day) + ". Colore: " + low(z.color) + ". Pietre: " + low(z.stone) + ". Tienilo in vetrina se è il tuo segno, o quello di chi ami.",
      link: "#/zodiaco/" + z.id
    })
  );

  /* ---------- costellazioni: [sigla IAU, rarità, testo] ---------- */
  const ZC = { Ari: "ariete", Tau: "toro", Gem: "gemelli", Cnc: "cancro", Leo: "leone", Vir: "vergine", Lib: "bilancia", Sco: "scorpione", Sgr: "sagittario", Cap: "capricorno", Aqr: "acquario", Psc: "pesci" };
  const CO = [
    ["And", 2, "La principessa incatenata allo scoglio e liberata da Perseo. Custodisce la galassia M31: la cosa più lontana che puoi vedere a occhio nudo."],
    ["Ant", 0, "La Macchina Pneumatica: la disegnò Lacaille nel Settecento in onore della pompa ad aria. Stelle discrete del cielo del sud."],
    ["Aps", 0, "L'Uccello del Paradiso vola vicino al polo sud celeste. Lo portarono sulle carte i navigatori olandesi alla fine del Cinquecento."],
    ["Aqr", 1, "Il portatore d'acqua versa il suo vaso sul cielo d'autunno. È la figura di chi immagina il futuro prima degli altri."],
    ["Aql", 0, "L'aquila di Zeus, che portava i suoi fulmini. Altair, la sua stella, è un vertice del Triangolo estivo."],
    ["Ara", 0, "L'altare su cui gli dèi dell'Olimpo giurarono alleanza prima di sfidare i Titani."],
    ["Ari", 1, "Il montone dal vello d'oro. Duemila anni fa l'equinozio di primavera cadeva qui: per questo lo zodiaco comincia da lui."],
    ["Aur", 0, "Il cocchiere che porta una capretta sulle spalle: è Capella, la sesta stella più luminosa del cielo."],
    ["Boo", 0, "Il guardiano dell'Orsa. Arturo, la sua stella arancione, è la più luminosa dell'emisfero celeste nord."],
    ["Cae", 0, "Il Bulino, lo scalpello dell'incisore: una piccola costellazione australe disegnata da Lacaille."],
    ["Cam", 0, "La Giraffa: vasta e pallida, riempie il cielo tra la Stella Polare e Capella."],
    ["Cnc", 1, "Il granchio che morse Ercole durante la lotta con l'Idra. Al centro brilla il Presepe, un alveare di stelle."],
    ["CVn", 0, "I due cani da caccia di Boote. In questa direzione ruota la galassia Vortice."],
    ["CMa", 2, "Il cane fedele di Orione. Sirio, al suo collo, è la stella più luminosa di tutto il cielo notturno."],
    ["CMi", 0, "Il cane minore, con Procione: uno dei tre vertici del Triangolo invernale."],
    ["Cap", 1, "La capra con la coda di pesce: una delle figure più antiche del cielo, arrivata da Babilonia."],
    ["Car", 0, "La chiglia della nave Argo. Canopo, la sua stella, è la seconda più luminosa del cielo."],
    ["Cas", 2, "La regina che si credeva più bella delle ninfe. La sua W gira per sempre attorno alla Stella Polare."],
    ["Cen", 2, "Il centauro sapiente. Alfa Centauri è il sistema di stelle più vicino al Sole: la nostra prima vicina di casa."],
    ["Cep", 0, "Il re d'Etiopia, marito di Cassiopea: una casetta dal tetto a punta vicino al polo."],
    ["Cet", 0, "Il mostro marino mandato contro Andromeda. Ospita Mira, la stella «meravigliosa» che cambia luce nel corso dei mesi."],
    ["Cha", 0, "Il Camaleonte, piccolo e discreto, nascosto vicino al polo sud."],
    ["Cir", 0, "Il Compasso del disegnatore, accanto ad Alfa Centauri."],
    ["Col", 0, "La Colomba di Noè, che torna con il ramoscello d'ulivo. Vola sotto la Lepre."],
    ["Com", 0, "La chioma che la regina Berenice offrì agli dèi perché il suo sposo tornasse vivo dalla guerra."],
    ["CrA", 0, "La Corona Australe: un piccolo arco di stelle posato ai piedi del Sagittario."],
    ["CrB", 0, "La corona di Arianna, che Dioniso lanciò in cielo il giorno delle nozze."],
    ["Crv", 0, "Il corvo di Apollo, punito per una bugia e messo in cielo a guardare la Coppa senza poter bere."],
    ["Crt", 0, "La coppa di Apollo, posata sul dorso dell'Idra."],
    ["Cru", 2, "La più piccola delle 88 costellazioni e la più amata del sud: da secoli indica la rotta ai naviganti."],
    ["Cyg", 2, "Il cigno che vola lungo la Via Lattea. È anche la Croce del Nord, con Deneb sulla coda."],
    ["Del", 0, "Il delfino che salvò il poeta Arione dal mare: un piccolo rombo di stelle."],
    ["Dor", 0, "Il Pesce Dorato. Contiene gran parte della Grande Nube di Magellano, una galassia compagna della nostra."],
    ["Dra", 0, "Il drago che custodiva le mele d'oro delle Esperidi. Si snoda tra le due Orse."],
    ["Equ", 0, "Il Cavallino: la seconda costellazione più piccola del cielo."],
    ["Eri", 0, "Il fiume celeste: nasce ai piedi di Orione e scende fino ad Achernar, «la fine del fiume»."],
    ["For", 0, "La Fornace del chimico, nel cielo australe."],
    ["Gem", 1, "Castore e Polluce, i fratelli che non vollero separarsi nemmeno nella morte."],
    ["Gru", 0, "La Gru, uccello sacro a Ermes, alta nei cieli del sud."],
    ["Her", 0, "L'eroe inginocchiato. Custodisce M13, un globo di centinaia di migliaia di stelle."],
    ["Hor", 0, "L'Orologio a pendolo: l'omaggio di Lacaille allo strumento che misura il tempo."],
    ["Hya", 0, "Il serpente d'acqua: la più grande di tutte le costellazioni."],
    ["Hyi", 0, "Il piccolo serpente d'acqua del sud, disteso tra le due Nubi di Magellano."],
    ["Ind", 0, "L'Indiano, figura aggiunta dai navigatori olandesi che per primi mapparono il cielo australe."],
    ["Lac", 0, "La Lucertola: uno zig-zag di stelle tra il Cigno e Andromeda."],
    ["Leo", 1, "Il leone di Nemea. Regolo, il suo cuore, è una delle quattro stelle regali degli antichi Persiani."],
    ["LMi", 0, "Il Leone Minore, accucciato sopra la testa del Leone."],
    ["Lep", 0, "La Lepre, nascosta ai piedi di Orione."],
    ["Lib", 1, "La Bilancia: l'unico oggetto tra i segni. Un tempo queste stelle erano le chele dello Scorpione."],
    ["Lup", 0, "Il Lupo, che il Centauro porta in offerta all'Altare."],
    ["Lyn", 0, "La Lince. «Servono occhi di lince per vederla», disse Hevelius quando la disegnò."],
    ["Lyr", 2, "La lira di Orfeo. Vega, la sua stella, sarà la stella polare fra circa dodicimila anni."],
    ["Men", 0, "La Mensa: la Montagna della Tavola di Città del Capo. È l'unica costellazione dedicata a un luogo della Terra."],
    ["Mic", 0, "Il Microscopio, nel cielo australe."],
    ["Mon", 0, "L'Unicorno, nascosto nella Via Lattea accanto a Orione."],
    ["Mus", 0, "La Mosca, ai piedi della Croce del Sud."],
    ["Nor", 0, "La Squadra del carpentiere."],
    ["Oct", 0, "L'Ottante: contiene il polo sud celeste."],
    ["Oph", 1, "Il guaritore che regge il serpente: Asclepio. Il Sole lo attraversa tra fine novembre e dicembre."],
    ["Ori", 3, "Il cacciatore. La Cintura, Betelgeuse rossa sulla spalla, Rigel azzurra al piede: la figura più riconoscibile del cielo, la stessa per ogni popolo della Terra."],
    ["Pav", 0, "Il pavone di Era, che porta sulla coda i cento occhi di Argo."],
    ["Peg", 2, "Il cavallo alato nato dal sangue di Medusa. Il suo Grande Quadrato domina le notti d'autunno."],
    ["Per", 0, "L'eroe che uccise Medusa. Algol, «la stella del demone», è l'occhio che si spegne e si riaccende."],
    ["Phe", 0, "La Fenice, che rinasce dalle sue ceneri."],
    ["Pic", 0, "Il cavalletto del Pittore."],
    ["Psc", 1, "Due pesci legati da un nastro: Afrodite ed Eros in fuga, uniti per non perdersi."],
    ["PsA", 0, "Il Pesce Australe, con Fomalhaut: la stella solitaria delle sere d'autunno."],
    ["Pup", 0, "La poppa della nave Argo."],
    ["Pyx", 0, "La bussola della nave Argo."],
    ["Ret", 0, "Il Reticolo: lo strumento con cui Lacaille misurava le posizioni delle stelle."],
    ["Sge", 0, "La Freccia: la terza costellazione più piccola."],
    ["Sgr", 1, "L'arciere, che punta la freccia verso il centro della nostra Galassia."],
    ["Sco", 1, "Lo scorpione che punse Orione. Antares, il suo cuore rosso, è «la rivale di Marte»."],
    ["Scl", 0, "Lo studio dello Scultore. In questa direzione si apre il polo sud della Galassia."],
    ["Sct", 0, "Lo scudo del re Sobieski, difensore di Vienna."],
    ["Ser", 0, "Il Serpente: l'unica costellazione divisa in due parti, la testa e la coda."],
    ["Sex", 0, "Il Sestante di Hevelius."],
    ["Tau", 1, "Il toro in cui si mutò Zeus. Aldebaran è il suo occhio; le Pleiadi viaggiano sul suo dorso."],
    ["Tel", 0, "Il Telescopio."],
    ["Tri", 0, "Il Triangolo. Accanto, la galassia M33."],
    ["TrA", 0, "Il Triangolo Australe: tre stelle nette vicino ad Alfa Centauri."],
    ["Tuc", 0, "Il Tucano. Ospita la Piccola Nube di Magellano."],
    ["UMa", 2, "La Grande Orsa. Le due stelle in fondo al suo Grande Carro indicano sempre la Stella Polare."],
    ["UMi", 2, "La Piccola Orsa. In punta alla coda c'è la Stella Polare: il punto fermo attorno a cui gira il cielo."],
    ["Vel", 0, "Le vele della nave Argo."],
    ["Vir", 1, "La fanciulla con la spiga in mano: Spica. Dea del raccolto e della giustizia."],
    ["Vol", 0, "Il Pesce Volante."],
    ["Vul", 0, "La Volpetta. Qui, nel 1967, fu scoperta la prima pulsar."]
  ];
  const CL = MA.CONSTL || {};
  const CN = { Cae: "Bulino", Cas: "Cassiopea", Equ: "Cavallino", Eri: "Eridano", Hya: "Idra", Hyi: "Idra Maschio", Oph: "Ofiuco", Vol: "Pesce Volante", Dra: "Drago" };
  CO.forEach(([iau, r, d]) => {
    const c = CL[iau]; if (!c) return;
    const sign = ZC[iau], z = sign && (MA.zodiac || []).find((x) => x.id === sign);
    add({
      id: "cos-" + iau, set: "costellazioni", r, n: CN[iau] || c.n, iau, el: z ? z.element : "", segni: sign ? [sign] : [],
      d, u: sign ? "È la figura in cielo del tuo segno, se sei " + (z ? z.name : "") + ": cercala nelle notti limpide e salutala. In vetrina ricorda da dove vieni." : "Cercala in una notte senza Luna, lontano dalle luci. Chi la trova da solo non la dimentica più.",
      link: "#/notte"
    });
  });

  /* ---------- luminari e pianeti ---------- */
  const PL = { sole: [3, "fuoco"], luna: [3, "acqua"], mercurio: [1, "aria"], venere: [2, "terra"], marte: [2, "fuoco"], giove: [2, "fuoco"], saturno: [2, "terra"], urano: [1, "aria"], nettuno: [1, "acqua"], plutone: [1, "acqua"] };
  (MA.planets || []).forEach((p) => {
    const k = PL[p.id]; if (!k) return;
    add({
      id: "pia-" + p.id, set: "pianeti", r: k[0], n: p.name, el: k[1], img: "img/tz/pianeti/" + p.id + ".jpg", planet: p.id,
      d: p.meaning + " " + p.astro,
      u: "Governa " + p.rules + ". Il suo giorno è " + low(p.day) + ", il suo metallo " + low(p.metal) + ". Sceglilo come talismano nel suo giorno, quando vuoi che la sua forza ti accompagni.",
      link: "#/pianeti"
    });
  });

  /* ---------- arcani maggiori ---------- */
  const AR = [2, 2, 2, 2, 1, 1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 3, 2, 3, 2, 3];
  const AE = ["aria", "aria", "acqua", "terra", "fuoco", "terra", "aria", "acqua", "fuoco", "terra", "fuoco", "aria", "acqua", "acqua", "fuoco", "terra", "fuoco", "aria", "acqua", "fuoco", "fuoco", "terra"];
  const AS = { 4: "ariete", 5: "toro", 6: "gemelli", 7: "cancro", 8: "leone", 9: "vergine", 11: "bilancia", 13: "scorpione", 14: "sagittario", 15: "capricorno", 17: "acquario", 18: "pesci" };
  const ROM = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];
  (MA.tarotMajor || []).forEach((t) => {
    const i = t[0];
    add({
      id: "arc-" + i, set: "arcani", r: AR[i], n: t[1], el: AE[i], img: "img/tarot/M" + i + ".jpg", tall: true, num: ROM[i], segni: AS[i] ? [AS[i]] : [],
      d: "Arcano " + ROM[i] + (t[3] ? ", legato a " + t[3] : "") + ". Quando esce diritto parla di: " + low(t[4]) + ". Rovesciato avverte: " + low(t[5]) + ".",
      u: "Mettilo in vetrina nei giorni in cui ti serve la sua lezione. Guardalo un momento prima di una scelta: ti ricorda cosa cercare e cosa evitare.",
      link: "#/tarocchi"
    });
  });

  /* ---------- cristalli: [id, nome, rarità, forma, tinta, saturazione, luce, elemento, segni, cos'è, come usarlo] ---------- */
  [
    ["quarzo", "Quarzo ialino", 0, "punta", 210, 22, 86, "aria", [], "Il cristallo di rocca, limpido come acqua ferma. Per molte tradizioni è il maestro: amplifica ciò che gli affidi.", "Tienilo in mano mentre formuli un'intenzione, poi lascialo accanto agli altri cristalli: ne rafforza la voce."],
    ["ametista", "Ametista", 0, "drusa", 275, 55, 56, "aria", ["acquario", "pesci"], "Quarzo viola, colorato dal ferro. I Greci la chiamavano «colei che non si ubriaca»: tiene la mente lucida.", "Sul comodino accompagna il sonno e calma i pensieri che girano. Stringila quando senti arrivare l'ansia."],
    ["quarzorosa", "Quarzo rosa", 0, "burattata", 345, 55, 80, "acqua", ["toro", "bilancia"], "La pietra del cuore: un quarzo dal rosa tenue, da sempre legato a Venere e alla tenerezza.", "Portalo vicino al petto quando vuoi perdonare qualcuno, o te stesso. In camera invita la dolcezza."],
    ["citrino", "Citrino", 0, "punta", 42, 85, 60, "fuoco", ["gemelli", "leone"], "Quarzo color miele: la pietra dei mercanti, che la tenevano nella cassa perché richiamasse abbondanza.", "Mettilo dove lavori o dove tieni i soldi. Guardalo al mattino: è un pezzo di sole da tasca."],
    ["occhiotigre", "Occhio di tigre", 0, "burattata", 32, 72, 40, "fuoco", ["leone", "capricorno"], "Quarzo dorato attraversato da una luce che si muove come una pupilla. I soldati romani lo portavano in battaglia.", "Tienilo in tasca prima di un colloquio o di una prova: dà coraggio senza togliere prudenza."],
    ["corniola", "Corniola", 0, "burattata", 16, 82, 50, "fuoco", ["ariete", "vergine"], "Calcedonio rosso-arancio. Gli Egizi la chiamavano «il sole al tramonto» e la mettevano negli amuleti dei vivi e dei morti.", "Quando ti manca la spinta per cominciare: tienila nella mano sinistra e fai il primo passo, anche piccolo."],
    ["avventurina", "Avventurina", 0, "burattata", 140, 45, 48, "terra", ["toro", "vergine"], "Quarzo verde punteggiato di scaglie che brillano. È la pietra della fortuna che arriva a chi osa.", "Portala con te quando tenti la sorte o cominci qualcosa di nuovo. Sfiorala prima di decidere."],
    ["diaspro", "Diaspro rosso", 0, "burattata", 5, 66, 38, "terra", ["ariete", "scorpione"], "Quarzo opaco color sangue, tinto dal ferro. «Madre di tutte le pietre» per i nativi americani: radica e sostiene.", "Nei giorni in cui ti senti senza terra sotto i piedi: tienilo in tasca e respira lento, contando fino a quattro."],
    ["ossidiana", "Ossidiana", 0, "burattata", 250, 10, 12, "terra", ["scorpione", "capricorno"], "Vetro nato dal vulcano, nero e lucido. Gli Aztechi ne facevano specchi per guardare oltre il visibile.", "È uno scudo: mettila vicino alla porta di casa. Guardarci dentro mostra ciò che non vuoi vedere; fallo quando sei pronto."],
    ["ematite", "Ematite", 0, "burattata", 230, 8, 36, "terra", ["ariete", "acquario"], "Ossido di ferro dal riflesso d'acciaio. Il nome viene dal greco «sangue»: polverizzata diventa rossa.", "Stringila quando i pensieri volano troppo: riporta al corpo e al presente."],
    ["lapis", "Lapislazzuli", 1, "burattata", 225, 78, 34, "aria", ["sagittario", "bilancia"], "Roccia blu notte con pagliuzze d'oro di pirite. Per gli Egizi era il cielo stellato fatto pietra; da lei nasceva il blu oltremare dei pittori.", "Tienilo sulla gola o accanto a te quando devi dire una verità difficile. Aiuta a parlare con calma."],
    ["pietraluna", "Pietra di luna", 1, "burattata", 215, 28, 86, "acqua", ["cancro", "pesci"], "Feldspato lattiginoso con una luce azzurra che scivola sotto la superficie. In India è sacra e si regala agli sposi.", "Esponila alla Luna piena e portala nei giorni di cambiamento: accompagna i nuovi inizi e i viaggi."],
    ["giada", "Giada", 1, "burattata", 150, 46, 54, "terra", ["toro", "bilancia"], "La pietra del cielo per la Cina, più preziosa dell'oro: purezza, lunga vita, armonia in famiglia.", "Tienila in casa, nel punto dove vi riunite. Da regalare a chi nasce e a chi si sposa."],
    ["turchese", "Turchese", 1, "burattata", 178, 68, 54, "acqua", ["sagittario", "acquario"], "Fosfato di rame color cielo. Persiani, Tibetani e Navajo lo portano da millenni come protezione per chi viaggia.", "Addosso, quando parti. La tradizione dice che cambia colore per avvisarti di un pericolo."],
    ["labradorite", "Labradorite", 1, "burattata", 200, 60, 40, "aria", ["scorpione", "acquario"], "Feldspato grigio che, girato alla luce, si accende di blu e oro. Per gli Inuit è l'aurora boreale rimasta intrappolata nella roccia.", "Tienila con te quando ti senti svuotato dagli altri: custodisce la tua energia. Guardarla risveglia l'intuito."],
    ["tormalina", "Tormalina nera", 1, "punta", 260, 8, 14, "terra", ["capricorno", "scorpione"], "Schorl: bacchette nere e rigate. È considerata la più forte tra le pietre di protezione.", "Agli angoli della stanza o accanto al telefono e al computer. Assorbe ciò che pesa: sciacquala spesso sotto l'acqua."],
    ["smeraldo", "Smeraldo", 2, "taglio-smeraldo", 150, 78, 42, "terra", ["toro", "cancro"], "Berillo verde, colorato dal cromo. Pietra di Venere e di Cleopatra: amore fedele, vista chiara, rinascita.", "Si dona per un amore che deve durare. Guardarlo riposa gli occhi e il cuore, dicevano i Romani."],
    ["zaffiro", "Zaffiro", 2, "taglio-ovale", 225, 82, 46, "aria", ["vergine", "bilancia"], "Corindone blu. Pietra dei re e dei sapienti: protegge dall'invidia e tiene fede alle promesse.", "Per chi deve giudicare, scegliere o guidare: portalo quando ti serve mente limpida e parola giusta."],
    ["rubino", "Rubino", 2, "taglio-cuscino", 350, 88, 46, "fuoco", ["ariete", "leone"], "Corindone rosso, colorato dal cromo. In sanscrito è «il re delle gemme»: sangue, coraggio, passione che non si spegne.", "Nei momenti in cui devi difendere ciò che ami. Si porta a sinistra, dal lato del cuore."],
    ["diamante", "Diamante", 3, "taglio-brillante", 200, 16, 92, "fuoco", ["ariete", "leone"], "Carbonio puro, nato nel profondo della Terra. Niente lo scalfisce: il suo nome greco significa «invincibile». Ogni luce che lo attraversa esce moltiplicata.", "È la pietra delle promesse che non si rompono. In vetrina ricorda ciò che in te non si piega."]
  ].forEach(([id, n, r, shape, h, s, l, el, segni, d, u]) => add({ id: "cri-" + id, set: "cristalli", r, n, el, gem: { shape, h, s, l }, segni, d, u, link: "#/cristalli" }));

  /* ---------- rune: tratti su una griglia 0-4 × 0-8 ---------- */
  const RU = [
    ["1,0 1,8;1,5 4,2;1,3 3.2,.8", 1, "fuoco"], ["1,8 1,0 4,3 4,8", 0, "terra"], ["1,0 1,8;1,2.5 3.5,4 1,5.5", 0, "fuoco"], ["1,0 1,8;1,0 3.5,2.5;1,2.5 3.5,5", 1, "aria"],
    ["1,8 1,0 3.5,2 1,4 3.5,8", 1, "aria"], ["3.5,1.5 1,4 3.5,6.5", 0, "fuoco"], [".5,1 4,7;4,1 .5,7", 0, "aria"], ["1,8 1,0 3.5,2 1,4", 0, "terra"],
    ["1,0 1,8;3.5,0 3.5,8;1,3 3.5,5", 0, "acqua"], ["2.25,0 2.25,8;1,3 3.5,5", 0, "fuoco"], ["2.25,0 2.25,8", 0, "acqua"], ["2.5,1 .8,3 2.5,5;2,3 3.7,5 2,7", 0, "terra"],
    ["2.25,0 2.25,8;2.25,0 3.8,1.5;2.25,8 .7,6.5", 0, "terra"], ["1,0 1,8;1,0 2.4,1.4 3.8,0;1,8 2.4,6.6 3.8,8", 0, "acqua"], ["2.25,0 2.25,8;.5,0 2.25,3;4,0 2.25,3", 2, "aria"], ["3.5,0 1,2.7 3.5,5.3 1,8", 2, "fuoco"],
    ["2.25,0 2.25,8;.5,2.2 2.25,0 4,2.2", 1, "aria"], ["1,0 1,8;1,0 3.5,2 1,4 3.5,6 1,8", 0, "terra"], [".8,8 .8,0 2.25,2.5 3.7,0 3.7,8", 0, "terra"], [".8,8 .8,0 3.7,3;3.7,8 3.7,0 .8,3", 0, "aria"],
    ["1.5,0 1.5,8;1.5,0 3.8,2.5", 0, "acqua"], ["2.25,1.5 4,4 2.25,6.5 .5,4 2.25,1.5", 0, "terra"], [".5,1.5 .5,6.5 4,1.5 4,6.5 .5,1.5", 1, "fuoco"], [".6,8 3.6,3.2 2.25,1 .9,3.2 3.9,8", 1, "terra"]
  ];
  (MA.runes || []).forEach((r, i) => {
    const k = RU[i]; if (!k) return;
    add({
      id: "run-" + r[1].toLowerCase(), set: "rune", r: k[1], n: r[1], el: k[2], rune: k[0], segni: [],
      d: "Runa del suono " + r[2] + " nell'antico Futhark, l'alfabeto sacro dei popoli del Nord. " + r[3] + ".",
      u: "Disegnala su un foglio o incidila nel legno quando chiami nella tua vita ciò che rappresenta. Gli antichi la tracciavano tre volte, in silenzio.",
      link: "#/rune"
    });
  });

  /* ---------- amuleti e doni: [id, nome, rarità, elemento, cos'è, come usarlo] ---------- */
  const AM = [
    ["quadrifoglio", "Quadrifoglio", 0, "terra", "Uno ogni diecimila trifogli. Per i Celti le quattro foglie erano speranza, fede, amore e fortuna.", "Vale di più se lo trovi tu, o se te lo regalano. Tienilo tra le pagine di un libro che ami."],
    ["ferro", "Ferro di cavallo", 0, "fuoco", "Ferro forgiato nel fuoco, a forma di luna crescente: da secoli si appende alle porte per tenere fuori la malasorte.", "Sopra la porta, con le punte in alto: così la fortuna resta dentro come in una coppa."],
    ["cornetto", "Cornetto", 0, "fuoco", "Il corno rosso di Napoli, erede dei corni che già i Romani appendevano per la fertilità e contro il malocchio.", "Deve essere rosso, a punta, cavo, e soprattutto regalato: comprarlo per sé non vale."],
    ["chiave", "Chiave antica", 0, "aria", "Simbolo di Giano e di Ecate, custodi delle soglie. Una chiave apre e chiude: è il potere di scegliere.", "Portala quando stai per aprire un capitolo nuovo: una casa, un lavoro, un amore."],
    ["nazar", "Nazar", 1, "acqua", "L'occhio blu di vetro del Mediterraneo e dell'Anatolia. Rimanda indietro lo sguardo invidioso.", "All'ingresso di casa, in auto o addosso. Se si rompe ha fatto il suo dovere: ringrazialo e sostituiscilo."],
    ["hamsa", "Mano di Fatima", 1, "acqua", "La Hamsa: cinque dita aperte che fermano il male. La portano ebrei e musulmani, dal Marocco al Levante.", "Con le dita in giù accoglie le benedizioni, con le dita in su protegge. Scegli il verso secondo ciò che ti serve."],
    ["acchiappasogni", "Acchiappasogni", 1, "aria", "La rete degli Ojibwe: i sogni buoni passano dal foro al centro, quelli cattivi restano impigliati e svaniscono all'alba.", "Sopra il letto, dove lo tocca la prima luce del mattino."],
    ["triquetra", "Triquetra", 1, "terra", "Tre archi intrecciati senza inizio né fine. Per i Celti: terra, mare e cielo; fanciulla, madre e anziana.", "Per ciò che deve restare unito: una famiglia, un patto, le tue tre età."],
    ["yinyang", "Yin e Yang", 1, "acqua", "Il Taijitu: buio e luce che si rincorrono, ognuno con un seme dell'altro. Niente è solo una cosa.", "Guardalo quando giudichi troppo duramente, te stesso o un altro. Ricorda che anche questo momento sta già cambiando."],
    ["salomone", "Sigillo di Salomone", 1, "fuoco", "Due triangoli intrecciati: il fuoco che sale e l'acqua che scende. L'anello con cui, dice la leggenda, re Salomone comandava gli spiriti.", "Come in alto, così in basso. Tienilo vicino quando cerchi equilibrio tra ciò che desideri e ciò che devi."],
    ["ankh", "Ankh", 2, "aria", "La chiave della vita dell'antico Egitto. Gli dèi la avvicinano alle labbra dei faraoni per donare il respiro eterno.", "È un augurio di vita lunga e piena. Si regala a chi guarisce e a chi ricomincia."],
    ["udjat", "Occhio di Horus", 2, "fuoco", "L'Udjat: l'occhio che Horus perse in battaglia e che Thot ricompose. Simbolo di ciò che torna intero.", "Protegge chi è stato ferito e si sta ricostruendo. Gli Egizi lo dipingevano sulle barche perché vedessero la rotta."],
    ["scarabeo", "Scarabeo", 2, "terra", "Khepri, il dio che ogni mattina spinge il Sole oltre l'orizzonte. Per l'Egitto è la rinascita quotidiana.", "Per chi deve ricominciare da capo. Mettilo dove lo vedi appena sveglio."],
    ["fiorevita", "Fiore della vita", 2, "aria", "Cerchi che si intrecciano in una rosa perfetta: inciso ad Abido, disegnato da Leonardo. La geometria da cui nasce ogni forma.", "Posaci sopra l'acqua che berrai o i cristalli da ricaricare. Guardarlo a lungo mette ordine nei pensieri."],
    ["alberovita", "Albero della vita", 2, "terra", "Radici nella terra, rami nel cielo: Yggdrasill per i Norreni, le dieci Sephirot per la Kabbalah.", "Per ricordare da chi vieni e verso dove cresci. È il dono giusto per una famiglia."],
    ["uroboro", "Uroboro", 3, "acqua", "Il serpente che si morde la coda: l'eterno ritorno. «Uno è il tutto», scrissero gli alchimisti accanto a lui. Ogni fine è già l'inizio di qualcos'altro.", "Tienilo in vetrina quando qualcosa finisce. Guardalo e chiediti: che cosa sta cominciando?"]
  ];
  AM.forEach(([id, n, r, el, d, u]) => add({ id: "amu-" + id, set: "amuleti", r, n, el, sym: id, segni: [], d, u, link: "#/fortuna" }));

  [
    ["lenticchie", "Lenticchie di mezzanotte", 0, "terra", "In Italia si mangiano allo scoccare dell'anno: ogni lenticchia è una moneta che arriverà. L'usanza viene dai Romani, che le regalavano in una borsa di cuoio.", "Un cucchiaio a mezzanotte, pensando a ciò che vuoi far crescere."],
    ["uva", "Dodici chicchi d'uva", 0, "acqua", "In Spagna si mangia un chicco a ogni rintocco di mezzanotte: dodici chicchi, dodici mesi fortunati.", "Un desiderio per ogni chicco, uno per ogni mese dell'anno che arriva."],
    ["vischio", "Vischio", 0, "aria", "La pianta sacra dei druidi, che cresce sospesa tra cielo e terra. Baciarsi sotto il vischio porta amore per tutto l'anno.", "Appendilo sopra la porta fino all'Epifania. E sotto, bacia chi ami."],
    ["melograno", "Melograno", 1, "fuoco", "In Grecia, a Capodanno, si rompe un melograno sulla soglia di casa: più chicchi si spargono, più fortuna entra.", "È il frutto dell'abbondanza. Tienine uno in casa nei primi giorni dell'anno."],
    ["campana", "Campana di mezzanotte", 1, "aria", "In Giappone, la notte di Capodanno, i templi suonano 108 rintocchi: uno per ogni desiderio che ci tiene legati. È il Joya no Kane.", "Ascolta un suono fino a che svanisce del tutto. Con lui, lascia andare una cosa dell'anno passato."],
    ["giano", "Porta di Giano", 2, "aria", "Giano, il dio con due volti: uno guarda indietro, uno avanti. Da lui viene il nome di gennaio. Custodisce ogni soglia e ogni inizio.", "Prima di attraversare l'anno: ringrazia ciò che è stato, poi nomina a voce alta ciò che vuoi trovare."],
    ["capra", "Capra di Fuoco", 2, "fuoco", "Il 6 febbraio 2027 comincia in Cina l'anno della Capra di Fuoco: mitezza e arte, accese da una fiamma. Un anno per creare e prendersi cura.", "È il segno dell'anno: portalo se vuoi un 2027 gentile ma vivo."],
    ["primosole", "Il primo Sole del 2027", 3, "fuoco", "L'alba del primo gennaio. In Giappone si chiama Hatsuhinode e si aspetta in silenzio, sulla riva o in cima a un monte: chi la vede comincia l'anno benedetto.", "È tuo perché c'eri. Guardalo quando ti serve ricordare che ogni giorno ricomincia."]
  ].forEach(([id, n, r, el, d, u]) => add({ id: "cap-" + id, set: "capodanno", r, n, el, sym: id, segni: [], d, u, link: "#/eventi" }));

  add({ id: "spe-primaluce", set: "speciali", r: 3, n: "Prima luce", el: "fuoco", sym: "primaluce", segni: [], special: true,
    d: "La prima stella che si è accesa per te qui dentro. Non si trova nei bauli: arriva una volta sola, il giorno in cui entri.",
    u: "Tienila in vetrina: dice a tutti che il tuo viaggio è cominciato.", link: "#/tesoro" });
  add({ id: "spe-amicizia", set: "speciali", r: 2, n: "Nodo dell'amicizia", el: "aria", sym: "nodo", segni: [], special: true,
    d: "Due anelli che non si possono separare. Nasce solo quando due persone si invitano qui e si ringraziano.",
    u: "È il segno di un legame vero. Ogni amico che entra con te lo fa crescere di livello.", link: "#/tesoro" });

  /* ---------- bauli ----------
     odds: percentuali per rarità (somma 100). sets: da quali raccolte pesca.
     n: quanti oggetti. min: rarità minima garantita per almeno un oggetto. */
  T.CHESTS = {
    alba: { n: "Scrigno dell'alba", kind: "scrigno", skin: "alba", count: 3, odds: [70, 22, 7, 1], sets: ["zodiaco", "costellazioni", "pianeti", "arcani", "cristalli", "rune", "amuleti"], say: "Il dono di ogni giorno. Dentro può esserci qualunque oggetto." },
    radioso: { n: "Scrigno radioso", kind: "scrigno", skin: "oro", count: 5, odds: [50, 32, 14, 4], min: 1, sets: ["zodiaco", "costellazioni", "pianeti", "arcani", "cristalli", "rune", "amuleti"], say: "Il premio del settimo giorno di fila: cinque oggetti, almeno uno Raro." },
    geode: { n: "Geode", kind: "geode", price: 120, count: 3, odds: [62, 28, 8.5, 1.5], sets: ["cristalli", "rune", "amuleti"], say: "Una pietra da spaccare: cristalli, rune e amuleti." },
    nebulosa: { n: "Nebulosa", kind: "nebulosa", price: 200, count: 4, odds: [55, 30, 12, 3], sets: ["costellazioni", "pianeti", "zodiaco"], say: "Una nube che sta per accendersi: costellazioni, pianeti e talismani dei segni." },
    sigillo: { n: "Sigillo arcano", kind: "sigillo", price: 320, count: 3, odds: [0, 60, 32, 8], sets: ["arcani", "amuleti"], say: "Una lettera chiusa con la ceralacca: arcani maggiori e amuleti, mai comuni." },
    capodanno: { n: "Baule 2027", kind: "razzo", count: 3, odds: [55, 30, 12, 3], sets: ["zodiaco", "costellazioni", "pianeti", "arcani", "cristalli", "rune", "amuleti"], first: { set: "capodanno", odds: [50, 30, 15, 5] }, event: "capodanno", say: "Solo nei giorni di Capodanno: il primo oggetto viene sempre dalla raccolta Capodanno 2027." },
    amicizia: { n: "Scrigno dell'amicizia", kind: "scrigno", skin: "rosa", count: 4, odds: [40, 38, 18, 4], min: 2, sets: ["zodiaco", "costellazioni", "pianeti", "arcani", "cristalli", "rune", "amuleti"], say: "Per te e per chi hai invitato: quattro oggetti, almeno uno Epico." },
    dono: { n: "Il dono del tuo cielo", kind: "scrigno", skin: "oro", count: 4, scripted: true, say: "Il primo scrigno: dentro c'è ciò che ti appartiene per nascita." }
  };
  /* garanzie, valide per tutti i bauli */
  T.PITY = { epico: 40, leggendario: 200 };

  /* ---------- evento di Capodanno ---------- */
  T.EVENTS = { capodanno: { n: "Capodanno 2027", from: "2026-12-26", to: "2027-01-06", teaser: "2026-12-20", chest: "capodanno", gift: { day: "2027-01-01", item: "cap-primosole" } } };

  /* ---------- cammino delle stelle: punteggio -> premio ---------- */
  T.TRACK = [
    [10, "dust", 60], [30, "geode"], [60, "dust", 100], [100, "nebulosa"], [150, "dust", 150], [220, "sigillo"], [300, "geode"], [400, "dust", 250],
    [520, "nebulosa"], [660, "sigillo"], [820, "dust", 400], [1000, "radioso"], [1250, "sigillo"], [1500, "nebulosa"], [1800, "radioso"], [2200, "sigillo"], [2600, "radioso"], [3000, "radioso"]
  ];
  T.TITLES = [[0, "Viandante"], [60, "Occhi al cielo"], [220, "Custode dei segni"], [520, "Interprete del cielo"], [1000, "Sentinella dell'alba"], [1800, "Guida delle costellazioni"], [3000, "Voce del firmamento"]];

  /* ---------- missioni del giorno: si completano visitando o usando una sezione ---------- */
  T.MISSIONS = [
    { id: "oroscopo", t: "Leggi il tuo oroscopo di oggi", page: "oroscopo" },
    { id: "tarocchi", t: "Chiedi una risposta ai tarocchi", page: "tarocchi" },
    { id: "luna", t: "Guarda la Luna di stasera", page: "luna" },
    { id: "sapere", t: "Leggi una pagina del Sapere", page: "sapere", arg: true },
    { id: "notte", t: "Ascolta una storia della buonanotte", page: "notte" },
    { id: "rune", t: "Estrai una runa", page: "rune" },
    { id: "iching", t: "Consulta l'I Ching", page: "iching" },
    { id: "sogni", t: "Apri il diario dei sogni", page: "sogni" },
    { id: "test", t: "Fai un test su di te", page: "test", arg: true },
    { id: "suoni", t: "Ascolta un suono che ti calma", page: "suoni" },
    { id: "cristalli", t: "Scegli il cristallo di oggi", page: "cristalli" },
    { id: "zodiaco", t: "Rileggi il tuo segno", page: "zodiaco", arg: true },
    { id: "numerologia", t: "Guarda i tuoi numeri", page: "numerologia" },
    { id: "eventi", t: "Controlla cosa accade in cielo", page: "eventi" },
    { id: "live", t: "Apri una stanza per giocare con qualcuno", page: "live" },
    { id: "vetrina", t: "Sistema la tua vetrina", page: "vetrina" },
    { id: "collezione", t: "Leggi la storia di un tuo oggetto", event: "leggi" },
    { id: "apri", t: "Apri un baule", event: "open" }
  ];
  T.ECON = { mission: 25, missionAll: 40, visit: 4, visitCap: 40, dailyBase: 20, dailyStep: 5, dailyCapDays: 10, talisman: [5, 10, 15, 25], affinity: 5 };
})();
