// Pianeti: dati astronomici reali + significato astrologico tradizionale
MA.planets = [
 {id:"sole",name:"Sole",glyph:"☉",color:"#ffcc4d",rules:"Leone",day:"Domenica",metal:"Oro",cycle:"~1 anno per percorrere lo zodiaco (≈1° al giorno)",
  astro:"Stella di tipo G2V, 4,6 miliardi di anni, diametro 1,39 milioni di km; contiene il 99,86% della massa del Sistema Solare.",
  meaning:"Identità, volontà, vitalità, il padre, l'ego cosciente. Il 'segno zodiacale' comune è la posizione del Sole alla nascita.",keys:["Io","Vitalità","Creatività","Autorità"]},
 {id:"luna",name:"Luna",glyph:"☽",color:"#e6e9ff",rules:"Cancro",day:"Lunedì",metal:"Argento",cycle:"~27,3 giorni (siderale), 29,53 giorni da Luna nuova a Luna nuova",
  astro:"Satellite naturale della Terra, a ~384.400 km. Provoca le maree e mostra sempre la stessa faccia (rotazione sincrona).",
  meaning:"Emozioni, istinto, bisogni, la madre, il passato, il corpo e i ritmi. Nell'astrologia vedica è importante quanto il Sole.",keys:["Emozioni","Casa","Memoria","Nutrimento"]},
 {id:"mercurio",name:"Mercurio",glyph:"☿",color:"#b9c2d0",rules:"Gemelli, Vergine",day:"Mercoledì",metal:"Mercurio (argento vivo)",cycle:"88 giorni attorno al Sole; ~3 retrogradazioni apparenti l'anno",
  astro:"Il pianeta più piccolo e più vicino al Sole; escursione termica da −180 °C a +430 °C.",
  meaning:"Mente, linguaggio, scambi, commercio, viaggi brevi, fratelli. 'Mercurio retrogrado' è un effetto ottico prospettico.",keys:["Pensiero","Parola","Scambio","Apprendimento"]},
 {id:"venere",name:"Venere",glyph:"♀",color:"#ff9ccf",rules:"Toro, Bilancia",day:"Venerdì",metal:"Rame",cycle:"225 giorni; ciclo sinodico di 584 giorni che disegna un pentagramma in 8 anni",
  astro:"Atmosfera di CO₂ con nubi di acido solforico; 465 °C in superficie: il pianeta più caldo. Ruota al contrario.",
  meaning:"Amore, attrazione, bellezza, piacere, denaro, valori, armonia. Centrale nella sinastria di coppia.",keys:["Amore","Bellezza","Valori","Piacere"]},
 {id:"marte",name:"Marte",glyph:"♂",color:"#ff5a3c",rules:"Ariete (e Scorpione trad.)",day:"Martedì",metal:"Ferro",cycle:"687 giorni",
  astro:"Il pianeta rosso per l'ossido di ferro; ospita l'Olympus Mons, il vulcano più alto del Sistema Solare (~22 km).",
  meaning:"Energia, desiderio, azione, sessualità, competizione, coraggio, conflitto.",keys:["Azione","Desiderio","Forza","Conflitto"]},
 {id:"giove",name:"Giove",glyph:"♃",color:"#e0b27a",rules:"Sagittario (e Pesci trad.)",day:"Giovedì",metal:"Stagno",cycle:"~11,86 anni: circa un anno per segno",
  astro:"Gigante gassoso, 318 masse terrestri; la Grande Macchia Rossa è una tempesta più grande della Terra.",
  meaning:"Espansione, fortuna, fede, saggezza, viaggi lunghi, abbondanza. Il 'Grande Benefico'.",keys:["Fortuna","Crescita","Saggezza","Fiducia"]},
 {id:"saturno",name:"Saturno",glyph:"♄",color:"#d8c48e",rules:"Capricorno (e Acquario trad.)",day:"Sabato",metal:"Piombo",cycle:"~29,5 anni: il famoso 'ritorno di Saturno' verso i 29 anni",
  astro:"Anelli di ghiaccio larghi fino a 280.000 km ma spessi spesso meno di 1 km; densità inferiore all'acqua.",
  meaning:"Tempo, limiti, struttura, disciplina, responsabilità, maturità, karma. Il 'Grande Malefico' e grande maestro.",keys:["Disciplina","Tempo","Limite","Maturità"]},
 {id:"urano",name:"Urano",glyph:"♅",color:"#7fe3ff",rules:"Acquario (mod.)",day:"—",metal:"Uranio",cycle:"84 anni",
  astro:"Scoperto da William Herschel nel 1781, primo pianeta trovato col telescopio. Ruota 'coricato' (inclinazione 98°).",
  meaning:"Rivoluzione, libertà, originalità, tecnologia, cambiamenti improvvisi.",keys:["Libertà","Innovazione","Sorpresa","Ribellione"]},
 {id:"nettuno",name:"Nettuno",glyph:"♆",color:"#5b8cff",rules:"Pesci (mod.)",day:"—",metal:"—",cycle:"~165 anni",
  astro:"Scoperto nel 1846 grazie ai calcoli matematici di Le Verrier e Adams; venti fino a 2.100 km/h.",
  meaning:"Sogno, spiritualità, ispirazione, compassione, illusione, dissoluzione dei confini.",keys:["Sogno","Intuizione","Arte","Illusione"]},
 {id:"plutone",name:"Plutone",glyph:"♇",color:"#b46bff",rules:"Scorpione (mod.)",day:"—",metal:"Plutonio",cycle:"~248 anni",
  astro:"Scoperto nel 1930 da Clyde Tombaugh; dal 2006 classificato 'pianeta nano' dall'Unione Astronomica Internazionale.",
  meaning:"Trasformazione profonda, potere, morte e rinascita, inconscio, crisi rigeneratrici.",keys:["Trasformazione","Potere","Rinascita","Profondità"]},
 {id:"chirone",name:"Chirone",glyph:"⚷",color:"#9be2b5",rules:"—",day:"—",metal:"—",cycle:"~50 anni",
  astro:"Corpo minore (centauro) tra Saturno e Urano, scoperto nel 1977 da Charles Kowal.",
  meaning:"La 'ferita che guarisce': dove soffriamo e dove possiamo diventare guaritori per gli altri.",keys:["Ferita","Guarigione","Insegnamento"]},
 {id:"nodi",name:"Nodi lunari",glyph:"☊",color:"#f0d9a0",rules:"—",day:"—",metal:"—",cycle:"~18,6 anni (moto retrogrado)",
  astro:"Punti in cui l'orbita lunare interseca l'eclittica: lì avvengono le eclissi. In India: Rahu (nord) e Ketu (sud).",
  meaning:"Nodo Nord: direzione evolutiva, destino. Nodo Sud: talenti passati, zona di comfort, karma.",keys:["Destino","Karma","Evoluzione"]}
];
MA.houses = [
 ["I","Ascendente: il sé, l'aspetto, l'inizio"],["II","Denaro, beni, valori, autostima"],["III","Comunicazione, fratelli, studi brevi"],["IV","Casa, famiglia, radici (Fondo Cielo)"],
 ["V","Amore, creatività, figli, gioco"],["VI","Lavoro quotidiano, salute, routine"],["VII","Coppia, matrimonio, soci (Discendente)"],["VIII","Trasformazione, sessualità, eredità"],
 ["IX","Viaggi, filosofia, fede, studi superiori"],["X","Carriera, reputazione, vocazione (Medio Cielo)"],["XI","Amicizie, gruppi, ideali, progetti"],["XII","Inconscio, spiritualità, ritiro, prove nascoste"]
];
MA.aspects = [
 {n:"Congiunzione",a:"0°",s:"☌",d:"Fusione di energie: intensità, inizio."},{n:"Sestile",a:"60°",s:"⚹",d:"Opportunità, collaborazione facile."},
 {n:"Quadratura",a:"90°",s:"□",d:"Tensione, sfida, attrito che spinge a crescere."},{n:"Trigono",a:"120°",s:"△",d:"Armonia, talento naturale, fluidità."},
 {n:"Opposizione",a:"180°",s:"☍",d:"Polarità, specchio, bisogno di equilibrio."}
];
