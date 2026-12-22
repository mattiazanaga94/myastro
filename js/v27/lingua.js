/* ===== MyAstro 2027 – Lingua: italiano, inglese, tedesco =====
   Dizionario indicizzato sul testo italiano esatto: "Testo": ["English","Deutsch", "italiano corretto (facoltativo)"].
   Dopo ogni pagina traduce i nodi di testo e gli attributi placeholder / aria-label che coincidono con una chiave.
   I testi lunghi (libro, Sapere, letture) restano in italiano: non hanno chiave e non vengono toccati.
   Altri file aggiungono le proprie stringhe con MA.lingua.add({...}). La lingua si cambia dalle impostazioni nel menu. */
(function(){
"use strict";
const MA=window.MA, U=MA.ui;
const LANGS=["it","en","de"];
let lang=localStorage.getItem("ma27.lang");
if(!LANGS.includes(lang)){ const n=(navigator.language||"it").toLowerCase(); lang=n.startsWith("it")?"it":n.startsWith("de")?"de":"en"; }
document.documentElement.lang=lang;
const ix=lang==="en"?0:lang==="de"?1:2;

const D={
/* --- guscio --- */
"Oggi":["Today","Heute"],"Oracoli":["Oracles","Orakel"],"Giochi":["Games","Spiele"],"Insieme":["Together","Zusammen"],"Coppia":["Couple","Paar"],
"Indietro":["Back","Zurück"],"Musica":["Music","Musik"],"Spegni la musica":["Turn music off","Musik ausschalten"],"Accendi la musica":["Turn music on","Musik einschalten"],
"Apri il menu":["Open menu","Menü öffnen"],"Chiudi il menu":["Close menu","Menü schließen"],"Cerca: mano, amore, Luna, caffè":["Search: palm, love, Moon, coffee","Suche: Hand, Liebe, Mond, Kaffee"],
"Cerca in MyAstro":["Search MyAstro","In MyAstro suchen"],"Mondi":["Worlds","Welten"],"Tutto MyAstro":["All of MyAstro","Ganz MyAstro"],"MyAstro, vai a Oggi":["MyAstro, go to Today","MyAstro, zu Heute"],
"Sezioni":["Sections","Bereiche"],"Nel Sapere":["In Knowledge","Im Wissen"],"Carte, segni e pietre":["Cards, signs and stones","Karten, Zeichen und Steine"],
"Leggi tutto":["Read more","Weiterlesen"],"Chiudi":["Close","Schließen"],"Vedi tutto":["See all","Alle ansehen"],"Entra":["Enter","Eintreten"],"Con la musica: meglio in cuffia":["With music: best with headphones","Mit Musik: am besten mit Kopfhörern"],
/* --- mondi --- */
"Il tuo cielo":["Your sky","Dein Himmel"],"Insieme a distanza":["Together from afar","Zusammen aus der Ferne"],"Coppia e amore":["Couple and love","Paar und Liebe"],"Gruppo, giochi e test":["Group, games and tests","Gruppe, Spiele und Tests"],
"Oracoli e veggenza":["Oracles and clairvoyance","Orakel und Hellsehen"],"Conoscenza":["Knowledge","Wissen"],"Il mondo":["The world","Die Welt"],"Sette mondi":["Seven worlds","Sieben Welten"],
"Oroscopo, tema natale, Luna, eventi":["Horoscope, birth chart, Moon, events","Horoskop, Geburtshoroskop, Mond, Ereignisse"],"Fino a 6 telefoni in diretta":["Up to 6 phones, live","Bis zu 6 Handys, live"],
"Sinastria, sfide, album, intimità":["Synastry, challenges, album, intimacy","Synastrie, Aufgaben, Album, Intimität"],"Test, giochi, fortuna, gruppo":["Tests, games, luck, group","Tests, Spiele, Glück, Gruppe"],
"Tarocchi, rune, I Ching, sogni":["Tarot, runes, I Ching, dreams","Tarot, Runen, I Ging, Träume"],"Zodiaco, pianeti, numeri, chakra":["Zodiac, planets, numbers, chakras","Tierkreis, Planeten, Zahlen, Chakren"],
"Tradizioni, storia, scienza, libri":["Traditions, history, science, books","Traditionen, Geschichte, Wissenschaft, Bücher"],
/* --- sezioni --- */
"Home":["Home","Start"],"Il mio mattino":["My morning","Mein Morgen"],"Oroscopo":["Horoscope","Horoskop"],"Tema natale":["Birth chart","Geburtshoroskop"],"Luna e diario":["Moon and diary","Mond und Tagebuch"],
"Eventi astrali":["Sky events","Himmelsereignisse"],"Modalità notte":["Night mode","Nachtmodus"],"Profilo e badge":["Profile and badges","Profil und Abzeichen"],"Profilo profondo":["Deep profile","Tiefes Profil"],
"Gioca a distanza":["Play from afar","Aus der Ferne spielen"],"Sfida del giorno":["Challenge of the day","Aufgabe des Tages"],"Album della relazione":["Relationship album","Beziehungsalbum"],"Capsula del tempo":["Time capsule","Zeitkapsel"],
"Fiducia e amore":["Trust and love","Vertrauen und Liebe"],"Intimità 18+":["Intimacy 18+","Intimität 18+"],"Centro test":["Test centre","Testzentrum"],"Se fossi…":["If I were…","Wenn ich … wäre"],"Giochi e fortuna":["Games and luck","Spiele und Glück"],
"Fortuna e sfera":["Luck and crystal ball","Glück und Kristallkugel"],"Gruppo e famiglia":["Group and family","Gruppe und Familie"],"Mappa karmica":["Karmic map","Karmische Karte"],"Domande profonde":["Deep questions","Tiefe Fragen"],
"Tarocchi":["Tarot","Tarot"],"Rune":["Runes","Runen"],"I Ching":["I Ching","I Ging"],"Altri oracoli":["Other oracles","Weitere Orakel"],"Veggenza ed ESP":["Clairvoyance and ESP","Hellsehen und ESP"],"Il tuo futuro":["Your future","Deine Zukunft"],
"Vite passate":["Past lives","Frühere Leben"],"Sogni":["Dreams","Träume"],"Il libro di MyAstro":["The MyAstro book","Das MyAstro-Buch"],"Sapere: miti e segreti":["Knowledge: myths and secrets","Wissen: Mythen und Geheimnisse"],"Sapere":["Knowledge","Wissen"],
"Zodiaco":["Zodiac","Tierkreis"],"Pianeti e case":["Planets and houses","Planeten und Häuser"],"Elementi e Cina":["Elements and China","Elemente und China"],"Numerologia":["Numerology","Numerologie"],"Chakra":["Chakras","Chakren"],
"Chiromanzia":["Palmistry","Handlesen"],"Fondi di caffè":["Coffee grounds","Kaffeesatz"],"Archetipi":["Archetypes","Archetypen"],"Cristalli":["Crystals","Kristalle"],"Mandala e sigilli":["Mandalas and sigils","Mandalas und Sigillen"],
"Feng Shui e colori":["Feng Shui and colours","Feng Shui und Farben"],"Salute olistica":["Holistic health","Ganzheitliche Gesundheit"],"Suoni e frequenze":["Sounds and frequencies","Klänge und Frequenzen"],
"Tradizioni":["Traditions","Traditionen"],"Storia":["History","Geschichte"],"Scienza":["Science","Wissenschaft"],"Biblioteca":["Library","Bibliothek"],"Fonti e crediti":["Sources and credits","Quellen und Nachweise"],
/* --- funzioni nel menu --- */
"Carta del giorno":["Card of the day","Karte des Tages"],"La Luna di oggi":["Today's Moon","Der Mond heute"],"Oggi per te":["Today for you","Heute für dich"],"Prossimo evento":["Next event","Nächstes Ereignis"],
"Promemoria del mattino":["Morning reminder","Morgenerinnerung"],"Widget sulla Home":["Home screen widget","Widget für den Startbildschirm"],"Prossimi 30 giorni":["Next 30 days","Nächste 30 Tage"],"Diario lunare":["Moon diary","Mondtagebuch"],
"Calendario degli eventi":["Events calendar","Ereigniskalender"],"Solstizi ed equinozi":["Solstices and equinoxes","Sonnenwenden und Tagundnachtgleichen"],"Eclissi":["Eclipses","Finsternisse"],"Stelle cadenti":["Shooting stars","Sternschnuppen"],
"Orione":["Orion","Orion"],"Orsa Maggiore":["Great Bear","Großer Bär"],"Cassiopea":["Cassiopeia","Kassiopeia"],"Pleiadi":["Pleiades","Plejaden"],"Lira":["Lyra","Leier"],"Cigno":["Swan","Schwan"],
"Badge":["Badges","Abzeichen"],"Carta tarocca personale":["Personal tarot card","Persönliche Tarotkarte"],"I tuoi dati":["Your data","Deine Daten"],"Raccontati in 16 domande":["Tell your story in 16 questions","Erzähl von dir in 16 Fragen"],
"Sinastria e compatibilità":["Synastry and compatibility","Synastrie und Kompatibilität"],"Test d'intesa":["Harmony test","Harmonietest"],"Attività di coppia":["Couple activities","Paaraktivitäten"],"Le vostre capsule":["Your capsules","Eure Kapseln"],
"Chi è più probabile":["Who is most likely","Wer würde am ehesten"],"Quanto mi conosci":["How well do you know me","Wie gut kennst du mich"],"Test insieme":["Tests together","Tests zusammen"],"Telepatia":["Telepathy","Telepathie"],
"Tarocchi condivisi":["Shared tarot","Gemeinsames Tarot"],"Ruota della fortuna":["Wheel of fortune","Glücksrad"],"Dadi e moneta":["Dice and coin","Würfel und Münze"],"Il più fortunato oggi":["Luckiest today","Glückspilz des Tages"],
"Moneta del destino":["Coin of fate","Münze des Schicksals"],"Carta alta del destino":["High card of fate","Hohe Karte des Schicksals"],"Dadi della sfida":["Challenge dice","Würfel der Herausforderung"],
"Palla di cristallo":["Crystal ball","Kristallkugel"],"Biscotto della fortuna":["Fortune cookie","Glückskeks"],"Numeri fortunati":["Lucky numbers","Glückszahlen"],"Superstizioni":["Superstitions","Aberglaube"],
"Membri del gruppo":["Group members","Gruppenmitglieder"],"Giochi di gruppo":["Group games","Gruppenspiele"],"Geomanzia":["Geomancy","Geomantie"],"Tzolk'in maya":["Maya Tzolk'in","Maya-Tzolk'in"],
"Carte Zener":["Zener cards","Zener-Karten"],"Precognizione":["Precognition","Präkognition"],"Il pendolo":["The pendulum","Das Pendel"],"Strumenti dei medium":["Tools of the mediums","Werkzeuge der Medien"],"Ricerca psichica":["Psychical research","Parapsychologische Forschung"],
"Linea del tempo":["Timeline","Zeitlinie"],"Altre dimensioni":["Other dimensions","Andere Dimensionen"],"Futuro di coppia":["Your future as a couple","Zukunft als Paar"],"Diario dei sogni":["Dream diary","Traumtagebuch"],
"Stese e letture":["Spreads and readings","Legungen und Deutungen"],"Enciclopedia delle carte":["Encyclopaedia of the cards","Enzyklopädie der Karten"],"Le 24 rune":["The 24 runes","Die 24 Runen"],
"Nodi lunari":["Lunar nodes","Mondknoten"],"Le 12 case":["The 12 houses","Die 12 Häuser"],"Gli aspetti":["The aspects","Die Aspekte"],"Wu Xing cinese":["Chinese Wu Xing","Chinesisches Wu Xing"],"Zodiaco cinese":["Chinese zodiac","Chinesischer Tierkreis"],
"Lettura guidata":["Guided reading","Geführte Lesung"],"I monti":["The mounts","Die Berge"],"Le rascette":["The bracelet lines","Die Raszetten"],"Enneagramma":["Enneagram","Enneagramm"],"I 12 archetipi":["The 12 archetypes","Die 12 Archetypen"],"Animali guida":["Spirit animals","Krafttiere"],
"Ametista":["Amethyst","Amethyst"],"Quarzo rosa":["Rose quartz","Rosenquarz"],"Ossidiana":["Obsidian","Obsidian"],"Rituali della fortuna":["Rituals for luck","Glücksrituale"],"Il tuo mandala":["Your mandala","Dein Mandala"],"Il tuo sigillo":["Your sigil","Deine Sigille"],
"Colori fortunati":["Lucky colours","Glücksfarben"],"Numero Kua":["Kua number","Kua-Zahl"],"Mappa Bagua":["Bagua map","Bagua-Karte"],"Il tuo dosha":["Your dosha","Dein Dosha"],"Biorritmi":["Biorhythms","Biorhythmen"],
"Frequenze solfeggio":["Solfeggio frequencies","Solfeggio-Frequenzen"],"Campane tibetane":["Tibetan singing bowls","Tibetische Klangschalen"],"Respiro 4-7-8":["4-7-8 breathing","4-7-8-Atmung"],
"Jyotish indiano":["Indian Jyotish","Indisches Jyotish"],"Buddismo":["Buddhism","Buddhismus"],"Taoismo":["Taoism","Taoismus"],"Maya e Aztechi":["Maya and Aztecs","Maya und Azteken"],"Antico Egitto":["Ancient Egypt","Altes Ägypten"],"Celti e Norreni":["Celts and Norse","Kelten und Nordleute"],
"Test di Carlson":["Carlson's test","Carlson-Test"],"Effetto Barnum":["Barnum effect","Barnum-Effekt"],"Precessione":["Precession","Präzession"],"Perché ci crediamo":["Why we believe","Warum wir glauben"],
"Classici dell'astrologia":["Classics of astrology","Klassiker der Astrologie"],"Tarocchi e oracoli":["Tarot and oracles","Tarot und Orakel"],"Testi sacri":["Sacred texts","Heilige Texte"],"Immagini":["Images","Bilder"],"Dati e calcoli":["Data and calculations","Daten und Berechnungen"],
"Riprendi a leggere":["Continue reading","Weiterlesen"],"Indice":["Contents","Inhalt"],"I tuoi segnalibri":["Your bookmarks","Deine Lesezeichen"],
"Test dei talenti":["Talent test","Talenttest"],"Quanto sei fortunato?":["How lucky are you?","Wie viel Glück hast du?"],"I 5 linguaggi dell'amore":["The 5 love languages","Die 5 Sprachen der Liebe"],
/* --- il Sapere --- */
"Cielo e stelle":["Sky and stars","Himmel und Sterne"],"Spiritualità del mondo":["Spirituality of the world","Spiritualität der Welt"],"Magia e mistero":["Magic and mystery","Magie und Geheimnis"],"Pratiche guidate":["Guided practices","Geführte Übungen"],
"Feste e riti":["Festivals and rites","Feste und Riten"],"Sapori, profumi e piante":["Flavours, scents and plants","Aromen, Düfte und Pflanzen"],"Miti delle stelle":["Myths of the stars","Mythen der Sterne"],"La Luna nel mondo":["The Moon around the world","Der Mond in der Welt"],
"Storia dell'astrologia":["History of astrology","Geschichte der Astrologie"],"Per esperti":["For experts","Für Fortgeschrittene"],"India: dei e saggezza":["India: gods and wisdom","Indien: Götter und Weisheit"],"Il Buddha e le sue vie":["The Buddha and his paths","Der Buddha und seine Wege"],
"Islam e mondo arabo":["Islam and the Arab world","Islam und arabische Welt"],"Civiltà antiche":["Ancient civilisations","Alte Kulturen"],"Popoli e sciamani":["Peoples and shamans","Völker und Schamanen"],"Maestri e leggende viventi":["Masters and living legends","Meister und lebende Legenden"],
"Correnti esoteriche":["Esoteric currents","Esoterische Strömungen"],"Segreti dei tarocchi":["Secrets of the tarot","Geheimnisse des Tarot"],"Simboli sacri":["Sacred symbols","Heilige Symbole"],"Leggende e folklore":["Legends and folklore","Legenden und Folklore"],
"Meditazioni guidate":["Guided meditations","Geführte Meditationen"],"Respirazioni":["Breathing","Atemübungen"],"Massaggi e corpo":["Massage and body","Massage und Körper"],"Via lo stress":["Stress relief","Stress abbauen"],
"La ruota dell'anno":["The wheel of the year","Das Jahresrad"],"Feste del mondo":["Festivals of the world","Feste der Welt"],"Rituali e preghiere":["Rituals and prayers","Rituale und Gebete"],"Sapori sacri":["Sacred flavours","Heilige Aromen"],
"Profumi, incensi e oggetti":["Scents, incense and objects","Düfte, Räucherwerk und Gegenstände"],"Piante sacre":["Sacred plants","Heilige Pflanzen"],"Lo sapevi?":["Did you know?","Wusstest du?"],"Leggi":["Read","Lesen"],
"Origine e storia":["Origins and history","Ursprung und Geschichte"],"Miti e cultura":["Myths and culture","Mythen und Kultur"],"Cosa dice la scienza":["What science says","Was die Wissenschaft sagt"],"Per capire":["To understand","Zum Verstehen"],"Continua a esplorare":["Keep exploring","Weiter entdecken"],
/* --- segni, pianeti, elementi, Luna --- */
"Ariete":["Aries","Widder"],"Toro":["Taurus","Stier"],"Gemelli":["Gemini","Zwillinge"],"Cancro":["Cancer","Krebs"],"Leone":["Leo","Löwe"],"Vergine":["Virgo","Jungfrau"],"Bilancia":["Libra","Waage"],"Scorpione":["Scorpio","Skorpion"],
"Sagittario":["Sagittarius","Schütze"],"Capricorno":["Capricorn","Steinbock"],"Acquario":["Aquarius","Wassermann"],"Pesci":["Pisces","Fische"],
"Sole":["Sun","Sonne"],"Luna":["Moon","Mond"],"Mercurio":["Mercury","Merkur"],"Venere":["Venus","Venus"],"Marte":["Mars","Mars"],"Giove":["Jupiter","Jupiter"],"Saturno":["Saturn","Saturn"],"Urano":["Uranus","Uranus"],"Nettuno":["Neptune","Neptun"],"Plutone":["Pluto","Pluto"],
"Fuoco":["Fire","Feuer"],"Terra":["Earth","Erde"],"Aria":["Air","Luft"],"Acqua":["Water","Wasser"],
"Luna nuova":["New Moon","Neumond"],"Luna crescente":["Waxing crescent","Zunehmende Sichel"],"Primo quarto":["First quarter","Erstes Viertel"],"Gibbosa crescente":["Waxing gibbous","Zunehmender Mond"],"Luna piena":["Full Moon","Vollmond"],
"Gibbosa calante":["Waning gibbous","Abnehmender Mond"],"Ultimo quarto":["Last quarter","Letztes Viertel"],"Luna calante":["Waning crescent","Abnehmende Sichel"],
"Percorso di vita":["Life path","Lebensweg"],"amore":["love","Liebe"],"lavoro":["work","Arbeit"],"soldi":["money","Geld"],"salute":["health","Gesundheit"],"spirito":["spirit","Geist"],
"Amore":["Love","Liebe"],"Carriera":["Career","Beruf"],"Salute":["Health","Gesundheit"],"Fortuna":["Luck","Glück"],
/* --- Oggi --- */
"Buonanotte,":["Good night,","Gute Nacht,"],"Buongiorno,":["Good morning,","Guten Morgen,"],"Buon pomeriggio,":["Good afternoon,","Guten Tag,"],"Buonasera,":["Good evening,","Guten Abend,"],
"Trascina la ruota per vedere il cielo degli altri giorni":["Drag the wheel to see the sky on other days","Zieh am Rad, um den Himmel anderer Tage zu sehen"],
"La carta di oggi":["Today's card","Die Karte von heute"],"Le tue aree di oggi":["Your areas today","Deine Bereiche heute"],"La sfida di coppia di oggi":["Today's couple challenge","Die Paaraufgabe von heute"],
"Nasce dalla Luna di stasera. Due minuti, in due.":["Born from tonight's Moon. Two minutes, for two.","Entsteht aus dem Mond von heute Abend. Zwei Minuten, zu zweit."],"In due":["For two","Zu zweit"],"Aggiungi il partner":["Add your partner","Partner hinzufügen"],
"Sinastria, test d'intesa e giochi pensati per la coppia.":["Synastry, harmony tests and games made for couples.","Synastrie, Harmonietests und Spiele für Paare."],"Da telefoni diversi":["From different phones","Von verschiedenen Handys"],
"Crea una stanza, invita con un link: fino a 6 in diretta.":["Create a room, invite with a link: up to 6, live.","Erstelle einen Raum, lade per Link ein: bis zu 6, live."],"Prima di dormire":["Before sleep","Vor dem Schlafen"],
"Una costellazione per la buonanotte":["A constellation for good night","Ein Sternbild zur guten Nacht"],"Storia, musica e voce, a luci basse.":["Story, music and voice, lights low.","Geschichte, Musik und Stimme, bei gedämpftem Licht."],
"Con chi viaggi":["Who you travel with","Mit wem du reist"],"Da solo":["On my own","Allein","Per conto mio"],"In coppia":["As a couple","Als Paar"],"In gruppo":["In a group","In der Gruppe"],
"La Luna stasera":["The Moon tonight","Der Mond heute Abend"],
/* --- benvenuto --- */
"Benvenuto in MyAstro":["Welcome to MyAstro","Willkommen bei MyAstro","Ti diamo il benvenuto in MyAstro"],"Come ti chiami?":["What is your name?","Wie heißt du?"],
"4 domande veloci e si parte. Tutto resta solo su questo dispositivo.":["4 quick questions and off we go. Everything stays on this device only.","4 kurze Fragen, dann geht es los. Alles bleibt nur auf diesem Gerät."],
"Il tuo nome":["Your name","Dein Name"],"Avanti":["Next","Weiter"],"Quando sei nato/a?":["When were you born?","Wann bist du geboren?","Qual è la tua data di nascita?"],"Facoltativo":["Optional","Optional"],
"Ora e luogo di nascita":["Time and place of birth","Geburtszeit und Geburtsort"],"Servono per Ascendente, case e tema natale preciso. Puoi saltare e aggiungerli dopo.":["Needed for your Ascendant, houses and a precise birth chart. You can skip and add them later.","Nötig für Aszendent, Häuser und ein genaues Geburtshoroskop. Du kannst überspringen und später ergänzen."],
"Città di nascita":["City of birth","Geburtsort"],"Salta":["Skip","Überspringen"],"Come vuoi viaggiare?":["How do you want to travel?","Wie möchtest du reisen?"],"Il tuo partner (puoi farlo anche dopo)":["Your partner (you can do this later)","Dein Partner (geht auch später)"],
"Nome del partner":["Partner's name","Name des Partners"],"Entra nel cielo":["Enter the sky","Tritt in den Himmel ein"],"Nome":["Name","Name"],"Data di nascita":["Date of birth","Geburtsdatum"],
/* --- comuni --- */
"Inizia":["Start","Starten"],"Calcola":["Calculate","Berechnen"],"Scopri":["Discover","Entdecken"],"Pesca":["Draw","Ziehen"],"Salva":["Save","Speichern"],"Salva e calcola":["Save and calculate","Speichern und berechnen"],"Condividi":["Share","Teilen"],
"Mescola e distribuisci":["Shuffle and deal","Mischen und auslegen"],"Stesa":["Spread","Legung"],"Gioca in due":["Play as two","Zu zweit spielen"],"Il partner":["Your partner","Dein Partner"],"Pronto":["Ready","Bereit"],
/* --- il libro --- */
"Comincia a leggere":["Start reading","Jetzt lesen"],"Segnalibro":["Bookmark","Lesezeichen"],"Segnalibro messo":["Bookmarked","Lesezeichen gesetzt"],"Provalo adesso":["Try it now","Jetzt ausprobieren"],"Le fonti di questo capitolo":["Sources for this chapter","Quellen dieses Kapitels"],
"Continua a leggere":["Keep reading","Weiterlesen"],"Per andare più a fondo":["To go deeper","Zum Vertiefen"],"Letto":["Read","Gelesen"],"Testo più piccolo":["Smaller text","Kleinerer Text"],"Testo più grande":["Larger text","Größerer Text"],
"Hai finito il libro":["You have finished the book","Du hast das Buch beendet"],"Torna all'indice":["Back to contents","Zurück zum Inhalt"],"Leggi il capitolo":["Read the chapter","Kapitel lesen"],"Rileggi il capitolo":["Read the chapter again","Kapitel erneut lesen"],
"Da dove vengono l'astrologia, i tarocchi, le rune, i sogni e tutto il resto. Perché esistono, a che cosa servono, come viverli ogni giorno. Storie vere, con le fonti, da leggere con calma e riaprire quando vuoi.":["Where astrology, tarot, runes, dreams and all the rest come from. Why they exist, what they are for, how to live them every day. True stories, with sources. The book is in Italian for now.","Woher Astrologie, Tarot, Runen, Träume und alles andere kommen. Warum es sie gibt, wozu sie dienen, wie man sie jeden Tag lebt. Wahre Geschichten, mit Quellen. Das Buch ist vorerst auf Italienisch."]
};
/* parole per le date */
const W={lunedì:["Monday","Montag"],martedì:["Tuesday","Dienstag"],mercoledì:["Wednesday","Mittwoch"],giovedì:["Thursday","Donnerstag"],venerdì:["Friday","Freitag"],sabato:["Saturday","Samstag"],domenica:["Sunday","Sonntag"],
 gennaio:["January","Januar"],febbraio:["February","Februar"],marzo:["March","März"],aprile:["April","April"],maggio:["May","Mai"],giugno:["June","Juni"],luglio:["July","Juli"],agosto:["August","August"],settembre:["September","September"],ottobre:["October","Oktober"],novembre:["November","November"],dicembre:["December","Dezember"],
 oggi:["today","heute"],ieri:["yesterday","gestern"],domani:["tomorrow","morgen"]};
const dateWords=s=>s.replace(/[A-Za-zì]+/g,w=>{ const e=W[w.toLowerCase()]; if(!e) return w; const r=e[ix]; return w[0]===w[0].toUpperCase()?r[0].toUpperCase()+r.slice(1):r; });
const DATE=/^(?:(?:Oggi|Ieri|Domani), )?(?:lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica) \d{1,2} [a-z]+(?: \d{4})?$/i;
const one=s=>{ const e=D[s]; return e&&e[ix]!=null?e[ix]:null; };
const en=ix===0;
/* frasi con parti variabili */
const PAT=[
 [/^(\d+) sezion[ei]$/,m=>en?`${m[1]} section${m[1]==="1"?"":"s"}`:`${m[1]} ${m[1]==="1"?"Bereich":"Bereiche"}`],
 [/^La Luna stasera, illuminata al (\d+)%$/,m=>en?`The Moon tonight, ${m[1]}% lit`:`Der Mond heute Abend, zu ${m[1]} % beleuchtet`],
 [/^In arrivo il (.+)$/,m=>(en?"Coming on ":"Am ")+dateWords(m[1])],
 [/^Con ([^,.]{1,24})$/,m=>(en?"With ":"Mit ")+m[1]],
 [/^Ciao ([^,.]{1,24})$/,m=>(en?"Hello ":"Hallo ")+m[1]],
 [/^(Luna|Sole) in (\S+)$/,m=>(one(m[1])||m[1])+" in "+(one(m[2])||m[2])],
 [/^Capitolo (\d+) di (\d+), (\d+) minuti di lettura$/,m=>en?`Chapter ${m[1]} of ${m[2]}, ${m[3]} min read`:`Kapitel ${m[1]} von ${m[2]}, ${m[3]} Min. Lesezeit`],
 [/^Parte ([IVX]+), (.+)$/,m=>(en?"Part ":"Teil ")+m[1]+", "+m[2]],
 [/^(.+), (\d+) letture$/,m=>(one(m[1])||m[1])+", "+m[2]+(en?" readings":" Texte")],
 [/^(\d+) capitoli, (\d+) letture e circa (\d+) ore da leggere$/,m=>en?`${m[1]} chapters, ${m[2]} readings, about ${m[3]} hours of reading`:`${m[1]} Kapitel, ${m[2]} Texte, etwa ${m[3]} Stunden Lektüre`],
 [/^Hai letto (\d+) capitol[oi] su (\d+)$/,m=>en?`You have read ${m[1]} of ${m[2]} chapters`:`Du hast ${m[1]} von ${m[2]} Kapiteln gelesen`],
 [/^Dal libro, (\d+) minuti$/,m=>en?`From the book, ${m[1]} minutes`:`Aus dem Buch, ${m[1]} Minuten`],
 [/^Il libro di MyAstro, (\d+) capitoli$/,m=>en?`The MyAstro book, ${m[1]} chapters`:`Das MyAstro-Buch, ${m[1]} Kapitel`],
 [/^(Riprendi|Rileggi): (.+)$/,m=>(en?(m[1]==="Riprendi"?"Continue: ":"Read again: "):(m[1]==="Riprendi"?"Weiter: ":"Erneut lesen: "))+m[2]],
 [/^Capitolo precedente: (.+)$/,m=>(en?"Previous chapter: ":"Vorheriges Kapitel: ")+m[1]],
 [/^Per te, (.+)$/,m=>(en?"For you, ":"Für dich, ")+m[1]],
 [/^Mondo (\d) di (\d)$/,m=>en?`World ${m[1]} of ${m[2]}`:`Welt ${m[1]} von ${m[2]}`],
 [/^Lo sapevi\? · oggi$/,()=>en?"Did you know? · today":"Wusstest du? · heute"]];

function tr(core){ let r=one(core); if(r!=null) return r; if(ix===2) return null;
  if(DATE.test(core)) return dateWords(core);
  for(let i=0;i<PAT.length;i++){ const m=core.match(PAT[i][0]); if(m) return PAT[i][1](m); }
  if(core.indexOf(", ")>0&&core.length<=90){ const ps=core.split(", "); let hit=0; const out=ps.map(p=>{ const x=one(p); if(x!=null){ hit++; return x; } return p; }); if(hit&&hit>=ps.length-1) return out.join(", "); }
  return null; }
const cache=new Map();
function t(s){ if(s==null) return s; const str=String(s), core=str.trim(); if(!core) return str; let r=cache.get(core); if(r===undefined){ r=tr(core); cache.set(core,r); } return r==null?str:str.replace(core,r); }

const SKIP=/^(SCRIPT|STYLE|TEXTAREA|CODE|NOSCRIPT)$/;
function walk(root){ if(!root) return; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{ const p=n.parentNode; return p&&!SKIP.test(p.nodeName)&&n.nodeValue.length<=220&&n.nodeValue.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT; }});
  const L=[]; while(w.nextNode()) L.push(w.currentNode);
  for(let i=0;i<L.length;i++){ const n=L[i], v=n.nodeValue, r=t(v); if(r!==v) n.nodeValue=r; }
  const E=root.querySelectorAll?root.querySelectorAll("[placeholder],[aria-label],[title]"):[];
  for(let i=0;i<E.length;i++){ const e=E[i]; ["placeholder","aria-label","title"].forEach(a=>{ const v=e.getAttribute(a); if(v){ const r=t(v); if(r!==v) e.setAttribute(a,r); } }); } }
const NEED=ix!==2||Object.values(D).some(e=>e[2]);
function all(){ if(!NEED) return; ["#x-top","#x-dock","#x-uni",".x-intro","#view"].forEach(s=>{ const e=document.querySelector(s); if(e) walk(e); }); }

MA.lingua={lang,langs:LANGS,t,walk,all,
 add(o){ Object.assign(D,o); cache.clear(); },
 set(l){ if(!LANGS.includes(l)||l===lang) return; localStorage.setItem("ma27.lang",l); location.reload(); },
 names:{it:"Italiano",en:"English",de:"Deutsch"}};

/* dopo ogni pagina, e quando compare contenuto nuovo */
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a); all(); };
let tm=0; const mo=new MutationObserver(ms=>{ if(!NEED) return; clearTimeout(tm); const roots=new Set(); ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.nodeType===1) roots.add(n); else if(n.nodeType===3&&n.parentNode) roots.add(n.parentNode); }));
  tm=setTimeout(()=>{ mo.disconnect(); roots.forEach(r=>{ if(r.isConnected) walk(r); }); watch(); },90); });
function watch(){ ["#view","#x-uni-body","#x-title"].forEach(s=>{ const e=document.querySelector(s); if(e) mo.observe(e,{childList:true,subtree:true,characterData:s==="#x-title"}); }); const b=document.body; if(b) mo.observe(b,{childList:true}); }
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>{ watch(); all(); }); else { watch(); setTimeout(all,0); }
})();
