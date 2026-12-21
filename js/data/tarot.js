// Tarocchi: 22 Arcani Maggiori + 56 Arcani Minori (tradizione Rider-Waite-Smith / Marsigliese)
MA.tarotMajor = [
 [0,"Il Matto","🃏","Urano","Inizio, libertà, salto nel vuoto, innocenza","Imprudenza, caos, paura di partire"],
 [1,"Il Bagatto","🪄","Mercurio","Volontà, abilità, manifestare, iniziativa","Manipolazione, talento sprecato, inganno"],
 [2,"La Papessa","📜","Luna","Intuizione, segreti, sapere nascosto, silenzio","Segreti rivelati, chiusura, intuito ignorato"],
 [3,"L'Imperatrice","👑","Venere","Abbondanza, fertilità, natura, creatività","Blocco creativo, dipendenza, trascuratezza"],
 [4,"L'Imperatore","🏛️","Ariete","Struttura, autorità, stabilità, protezione","Rigidità, controllo, tirannia"],
 [5,"Il Papa","🔑","Toro","Tradizione, insegnamento, fede, istituzioni","Ribellione, dogmi, consigli sbagliati"],
 [6,"Gli Amanti","💞","Gemelli","Amore, scelta, unione, valori","Disarmonia, scelta sbagliata, squilibrio"],
 [7,"Il Carro","🏇","Cancro","Vittoria, determinazione, controllo, viaggio","Perdita di direzione, aggressività"],
 [8,"La Forza","🦁","Leone","Coraggio, dolcezza, padronanza di sé","Insicurezza, debolezza, istinti fuori controllo"],
 [9,"L'Eremita","🏮","Vergine","Ricerca interiore, saggezza, solitudine","Isolamento, rifiuto dell'aiuto"],
 [10,"La Ruota della Fortuna","☸️","Giove","Destino, cicli, svolte, fortuna","Sfortuna, resistenza al cambiamento"],
 [11,"La Giustizia","⚖️","Bilancia","Equità, verità, causa ed effetto","Ingiustizia, disonestà, evitare responsabilità"],
 [12,"L'Appeso","🙃","Nettuno","Sospensione, nuova prospettiva, sacrificio","Stallo, sacrificio inutile, vittimismo"],
 [13,"La Morte","🦋","Scorpione","Fine e rinascita, trasformazione, chiusura","Paura del cambiamento, stagnazione"],
 [14,"La Temperanza","🏺","Sagittario","Equilibrio, pazienza, moderazione, guarigione","Eccesso, squilibrio, fretta"],
 [15,"Il Diavolo","⛓️","Capricorno","Attaccamento, tentazione, ombra, materialità","Liberazione, rottura delle catene"],
 [16,"La Torre","⚡","Marte","Crollo improvviso, rivelazione, risveglio","Disastro evitato, paura del cambiamento"],
 [17,"La Stella","⭐","Acquario","Speranza, ispirazione, guarigione, fiducia","Sconforto, perdita di fede"],
 [18,"La Luna","🌕","Pesci","Illusione, inconscio, sogni, paure","Chiarezza dopo la confusione, paure svelate"],
 [19,"Il Sole","☀️","Sole","Gioia, successo, vitalità, verità","Ottimismo eccessivo, gioia temporaneamente oscurata"],
 [20,"Il Giudizio","🎺","Plutone","Risveglio, chiamata, rinascita, bilancio","Autocritica eccessiva, rimpianti"],
 [21,"Il Mondo","🌍","Saturno","Compimento, integrazione, viaggio, successo","Incompiutezza, chiusura rimandata"]
];
MA.tarotSuits = {
 bastoni:{n:"Bastoni",ico:"🔥",el:"Fuoco",theme:"energia, progetti, passione, lavoro creativo"},
 coppe:{n:"Coppe",ico:"🏆",el:"Acqua",theme:"emozioni, amore, relazioni, intuizione"},
 spade:{n:"Spade",ico:"⚔️",el:"Aria",theme:"mente, conflitti, verità, decisioni"},
 denari:{n:"Denari",ico:"🪙",el:"Terra",theme:"denaro, corpo, lavoro, beni materiali"}
};
MA.tarotRanks = ["Asso","Due","Tre","Quattro","Cinque","Sei","Sette","Otto","Nove","Dieci","Fante","Cavaliere","Regina","Re"];
MA.tarotMinorMeaning = {
 bastoni:["Nuova ispirazione, scintilla","Pianificare, scegliere la strada","Espansione, prime conferme","Festa, stabilità, casa","Competizione, conflitti","Vittoria, riconoscimento","Difendere le proprie idee","Velocità, notizie in arrivo","Resilienza, ultima prova","Peso eccessivo, troppe responsabilità","Entusiasmo, messaggi, esplorazione","Azione, avventura, viaggio","Sicurezza, calore, carisma","Visione, leadership, imprenditorialità"],
 coppe:["Amore nuovo, apertura del cuore","Unione, attrazione reciproca","Amicizia, celebrazione","Apatia, rimuginare","Perdita, rimpianto","Nostalgia, ricordi d'infanzia","Illusioni, troppe scelte","Abbandonare ciò che non nutre","Desiderio esaudito","Felicità familiare, armonia","Messaggio d'amore, sensibilità","Romanticismo, proposta","Compassione, intuito","Equilibrio emotivo, saggezza"],
 spade:["Chiarezza, verità, svolta mentale","Indecisione, stallo","Dolore, cuore spezzato","Riposo, recupero","Conflitto, vittoria amara","Transizione, lasciarsi alle spalle","Strategia, astuzia","Sentirsi intrappolati","Ansia, notti insonni","Fine dolorosa, chiusura","Curiosità, vigilanza","Azione rapida, ambizione","Lucidità, indipendenza","Autorità intellettuale, giudizio"],
 denari:["Opportunità materiale, nuovo inizio","Equilibrio, gestire più cose","Collaborazione, maestria","Risparmio, controllo","Difficoltà, sentirsi esclusi","Generosità, dare e ricevere","Pazienza, investimento","Impegno, apprendistato","Indipendenza, lusso meritato","Eredità, ricchezza duratura","Studio, nuove competenze","Costanza, lavoro metodico","Prosperità, cura pratica","Successo, abbondanza, sicurezza"]
};
MA.buildDeck = function(){
  const d = MA.tarotMajor.map(m=>({id:"M"+m[0],num:m[0],name:m[1],sym:m[2],astro:m[3],up:m[4],rev:m[5],major:true}));
  const roman=["0","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI"];
  d.forEach(c=>c.roman=roman[c.num]);
  Object.entries(MA.tarotSuits).forEach(([k,s])=>{
    MA.tarotRanks.forEach((r,i)=>{
      const up = MA.tarotMinorMeaning[k][i];
      d.push({id:k+i,num:i+1,roman:i<10?String(i+1):["Fante","Cav.","Regina","Re"][i-10],name:r+" di "+s.n,sym:s.ico,astro:s.el,up:up,rev:"Energia bloccata o in eccesso: "+up.toLowerCase(),major:false,suit:k});
    });
  });
  return d;
};
MA.spreads = {
 one:{n:"Carta del giorno",pos:["Il messaggio di oggi"]},
 three:{n:"Passato · Presente · Futuro",pos:["Passato","Presente","Futuro"]},
 love:{n:"Stesa dell'amore",pos:["Tu","L'altro","La relazione","Ostacolo","Potenziale"]},
 couple:{n:"Stesa della coppia (7)",pos:["Cosa porto io","Cosa porta l'altro","Cosa ci unisce","Cosa ci divide","Lezione comune","Consiglio","Direzione futura"]},
 celtic:{n:"Croce Celtica",pos:["Situazione","Sfida","Radice","Passato","Obiettivo","Futuro prossimo","Tu","Ambiente","Speranze e paure","Esito"]}
};
MA.tarotHistory = "I tarocchi nascono nell'Italia del Nord intorno al 1440 (Milano, Ferrara) come gioco di carte di corte, i 'trionfi': il mazzo Visconti-Sforza è il più antico sopravvissuto. Solo nel 1781 il francese Antoine Court de Gébelin li collegò (senza prove) all'antico Egitto, e da allora divennero strumento esoterico. Nel 1909 Arthur E. Waite e l'illustratrice Pamela Colman Smith pubblicarono il mazzo Rider-Waite-Smith, il più diffuso al mondo. In Italia il gioco dei tarocchi (es. Tarocco Piemontese, Bolognese, Siciliano) si gioca ancora oggi.";
