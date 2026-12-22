/* ===== MyAstro · Trova =====
   Un solo elenco di tutto ciò che si può fare, con nomi comuni, diviso in sei gruppi. Da qui nascono:
   il menu, le voci in basso, le pagine dei gruppi (#/m/<gruppo>), l'elenco dalla A alla Z (#/m/az),
   e i sei tasti rapidi della Home, che imparano da ciò che si apre più spesso (o si scelgono in #/m/scelti).
   Per aggiungere una funzione basta una riga in G: [chiave, pagina, icona, "nome|en|de", "a che cosa serve|en|de", "titolo del riquadro a cui saltare"]. */
(function(){
"use strict";
const MA=window.MA, U=MA.ui, V=MA.v27, LG=MA.lingua, esc=U.esc;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const t=s=>LG?LG.t(s):s, FERMO=V.REDUCE?"auto":"smooth";

/* ---------- icone: un tratto solo, tutte dello stesso peso ---------- */
const I={
 mano:'<path d="M7.6 13V6.4a1.3 1.3 0 012.6 0V11M10.2 11V4.6a1.3 1.3 0 012.6 0V11M12.8 11V5.4a1.3 1.3 0 012.6 0V12M15.4 12V8a1.3 1.3 0 012.6 0v6.6c0 3.8-2.3 6.4-5.6 6.4-2.8 0-4.2-1.3-5.4-3.4l-2.6-4.4c-.9-1.6 1-2.8 2.1-1.5L7.6 13"/>',
 polso:'<path d="M7 3v5.5c0 2 .8 3.4.8 5.5V21M17 3v5.5c0 2-.8 3.4-.8 5.5V21M7.6 12.2c2.8 1.2 6 1.2 8.8 0M7.8 15c2.7 1.1 5.7 1.1 8.4 0M7.8 17.8c2.7 1.1 5.7 1.1 8.4 0"/>',
 tazza:'<path d="M5 9.5h11.5v3.8a5.75 5.2 0 01-11.5 0zM16.5 10.5h1.6a2.2 2.2 0 010 4.4h-1.9M3.5 20.5h14.5M8.8 6.6c-1-1.2 1-2 0-3.4M12.6 6.6c-1-1.2 1-2 0-3.4"/>',
 carta:'<rect x="6.5" y="3" width="11" height="18" rx="1.6"/><path d="M12 7.6l1.2 3.2 3.2 1.2-3.2 1.2L12 16.4l-1.2-3.2L7.600 12l3.2-1.200z"/>',
 carte:'<rect x="9" y="4" width="10" height="15" rx="1.5" transform="rotate(9 14 11.500)"/><path d="M8 6.200L5.400 6.600a1.500 1.500 0 00-1.200 1.700l1.800 11a1.500 1.500 0 001.700 1.200l5-.8"/>',
 runa:'<path d="M8 3.500h8l3 5.500-1.500 9.500-5.500 2.500-5.500-2.500L5 9zM10.500 7.500v9M10.500 8l3.500 2.500-3.500 2.500"/>',
 linee:'<path d="M5 6h14M5 9.600h5.500M13.500 9.600H19M5 13.200h14M5 16.800h5.500M13.500 16.800H19"/>',
 occhio:'<path d="M2.800 12C5.300 7.800 8.400 5.700 12 5.700s6.700 2.100 9.200 6.300c-2.500 4.200-5.600 6.300-9.200 6.300S5.300 16.200 2.800 12z"/><circle cx="12" cy="12" r="3"/>',
 sfera:'<circle cx="12" cy="10" r="6.800"/><path d="M7.500 16l-1.700 4.500h12.400L16.500 16M8.600 9.200a3.700 3.700 0 012.400-2.700"/>',
 luna:'<path d="M19.500 14.300A8 8 0 019.700 4.500a8 8 0 109.800 9.800z"/>',
 fasi:'<circle cx="12" cy="12" r="4.600"/><path d="M12 7.400a7 7 0 010 9.200M5.500 8.500a5.500 5.500 0 000 7M18.500 8.500a5.500 5.500 0 010 7"/>',
 sole:'<circle cx="12" cy="12" r="3.800"/><path d="M12 3v2.600M12 18.400V21M3 12h2.600M18.400 12H21M5.600 5.600l1.900 1.900M16.500 16.500l1.900 1.900M5.600 18.400l1.900-1.900M16.500 7.500l1.900-1.900"/>',
 alba:'<path d="M3 18h18M6.500 18a5.500 5.500 0 0111 0M12 6v3M5 10.500l1.800 1.800M19 10.500l-1.800 1.800M6 21h12"/>',
 stella:'<path d="M12 3.500l2 6.500 6.500 2-6.500 2-2 6.500-2-6.500L3.500 12l6.500-2z"/>',
 cometa:'<path d="M15.500 12.500l1.100 2.900 2.900 1.100-2.900 1.100-1.100 2.900-1.100-2.900-2.900-1.100 2.900-1.100zM12.500 12L4 3.500M9.500 14.500L4 9M15 9.500L9 3.500"/>',
 notte:'<path d="M5 5l4.500 3L14 6l4 4.500-3 5 3.500 4M14 6l1-3"/><circle cx="5" cy="5" r="1.100"/><circle cx="9.500" cy="8" r="1.100"/><circle cx="14" cy="6" r="1.100"/><circle cx="18" cy="10.500" r="1.100"/><circle cx="15" cy="15.500" r="1.100"/><circle cx="18.500" cy="19.500" r="1.100"/>',
 sogno:'<path d="M7 17.500a3.800 3.800 0 01-.3-7.600 5.300 5.300 0 0110.200.6 3.500 3.500 0 01.1 7zM9 21h.01M13 21h.01"/>',
 pendolo:'<path d="M7 3h10M12 3l3.500 10.500"/><path d="M15.500 13.500l2.500 2.600-1.200 4.400-3.400-2.900z"/><path d="M5 18.500c1.500 1 3 1.500 4.500 1.500" stroke-dasharray="1.500 2"/>',
 clessidra:'<path d="M6.500 3.500h11M6.500 20.500h11M8 3.500c0 4.500 4 5.500 4 8.500s-4 4-4 8.500M16 3.500c0 4.500-4 5.500-4 8.500s4 4 4 8.500M10 18.500h4"/>',
 porta:'<path d="M5 21h14M7 21V9a5 5 0 0110 0v12M10 21v-9.500a2 2 0 014 0V21"/>',
 ruota:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><path d="M12 3.500V8M12 16v4.500M3.500 12H8M16 12h4.500M6 6l3.200 3.200M14.800 14.800L18 18M6 18l3.200-3.200M14.800 9.200L18 6"/>',
 numeri:'<path d="M5 8.200L7.500 6v12M11.500 8.500a2.800 2.800 0 015.500.6c0 3-5.500 5-5.500 8.900h6"/>',
 elementi:'<path d="M12 3.500c3.500 4 5.300 6.800 5.300 9.700a5.300 5.300 0 01-10.600 0c0-2.900 1.800-5.700 5.300-9.700zM12 18.400a2.600 2.600 0 01-2.600-2.600c0-1.300.9-2.500 2.600-4.300 1.700 1.800 2.600 3 2.600 4.300a2.600 2.600 0 01-2.600 2.600z"/>',
 nodo:'<path d="M12 12c-2-3.300-3.700-4.700-5.500-4.700a4.700 4.700 0 000 9.400c1.800 0 3.500-1.400 5.500-4.700zm0 0c2 3.300 3.700 4.700 5.500 4.700a4.700 4.700 0 000-9.400c-1.800 0-3.500 1.400-5.500 4.700z"/>',
 cuore:'<path d="M12 20C6.500 16 3.800 12.800 3.800 9.300A4.300 4.300 0 0112 7.500a4.300 4.300 0 018.200 1.800C20.200 12.800 17.500 16 12 20z"/>',
 anelli:'<circle cx="9" cy="13" r="5.200"/><circle cx="15" cy="13" r="5.200"/><path d="M7.500 5h3L9 7.500z"/>',
 domanda:'<path d="M4 5h16v11.500h-8L7.500 20v-3.500H4z"/><path d="M10 9.200a2 2 0 113 1.700c-.7.4-1 .8-1 1.500M12 14.300h.01"/>',
 domande:'<path d="M3.500 4.500h12v8.500H9L6 15.700V13H3.500zM18 8.500h2.500V17H18v2.700L15 17h-4"/>',
 maschera:'<path d="M4 6c5 1.600 11 1.600 16 0v6c0 4.500-3.500 8.500-8 8.500S4 16.500 4 12zM7.300 11c1-.8 2.200-.8 3.200 0M13.500 11c1-.8 2.200-.8 3.200 0M9 15.500c1.800 1.300 4.200 1.300 6 0"/>',
 lista:'<path d="M9.500 6.500H20M9.500 12H20M9.500 17.500H20M4 6.500l1.200 1.200L7.300 5.400M4 12l1.200 1.200 2.100-2.300M4 17.500l1.200 1.200 2.100-2.300"/>',
 loto:'<path d="M12 18.500c-2.500-2.300-3.700-4.800-3.700-7.300S9.500 6.500 12 4.500c2.500 2 3.700 4.200 3.700 6.700s-1.200 5-3.700 7.300zM12 18.500c-4.500 0-7.500-2.500-8.500-7.500 1.800-.2 3.400.2 4.900 1.200M12 18.500c4.500 0 7.500-2.500 8.500-7.500-1.800-.2-3.400.2-4.900 1.200"/>',
 onda:'<path d="M3 12c1.500-5 3-5 4.500 0s3 5 4.500 0 3-5 4.500 0 3 5 4.500 0M3 18.500h18"/>',
 mandala:'<circle cx="12" cy="12" r="2.200"/><path d="M12 9.800c-2-2.500-2-4.500 0-6.300 2 1.800 2 3.800 0 6.300zM12 14.200c-2 2.500-2 4.500 0 6.300 2-1.800 2-3.800 0-6.300zM9.800 12c-2.500-2-4.500-2-6.300 0 1.800 2 3.800 2 6.300 0zM14.200 12c2.500-2 4.500-2 6.300 0-1.800 2-3.800 2-6.300 0z"/><circle cx="12" cy="12" r="6" stroke-dasharray=".5 2.200"/>',
 colori:'<path d="M12 3.500a8.500 8.500 0 100 17c1.500 0 2-.9 1.600-2-.6-1.600.3-2.700 2-2.700h2c1.800 0 2.900-1.300 2.900-3.300 0-5-3.700-9-8.500-9z"/><path d="M8 11h.01M11 7.500h.01M15.500 8.500h.01"/>',
 dadi:'<rect x="3.500" y="9.500" width="10" height="10" rx="2"/><path d="M11 6.500l1-2.300a1.500 1.500 0 012-.8l6 2.700a1.500 1.500 0 01.8 2l-2.700 6a1.500 1.500 0 01-1.600.9M6.500 12.500h.01M10.500 16.500h.01M8.500 14.500h.01"/>',
 moneta:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="6"/><path d="M12 8.500l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z"/>',
 biscotto:'<path d="M3.500 13.500C4 8 8 5 12 5s8 3 8.500 8.500c-2.500 2.500-5 2.500-6.500.5-1 2-3 2-4 0-1.500 2-4 2-6.500-.5zM10.500 15.500v5h5M12 5c-.7 1.800-.7 3.300 0 5"/>',
 trifoglio:'<path d="M12 12c-3.500 1-6.500 0-6.500-2.500S8.500 7 9 7.500C8 5.500 9.500 3.500 12 3.500S16 5.500 15 7.500c.5-.5 3.500-.5 3.500 2S15.500 13 12 12zm0 0c0 3.500-1 6-3 8.500"/>',
 corona:'<path d="M4 17.500L3 8l5 3.500L12 5l4 6.500L21 8l-1 9.500zM4 20.500h16"/>',
 persone:'<circle cx="8.500" cy="8.500" r="3"/><circle cx="16.500" cy="9.500" r="2.400"/><path d="M3 19.500c.6-3.600 2.700-5.500 5.500-5.500s4.900 1.900 5.500 5.500M15 14.200c3-.6 5.300 1 6 4.300"/>',
 telefoni:'<rect x="3.500" y="6" width="7" height="13" rx="1.500"/><rect x="13.500" y="6" width="7" height="13" rx="1.500"/><path d="M6 16.500h2M16 16.500h2M8.500 3.500c2.200-1 4.800-1 7 0"/>',
 baule:'<path d="M3.500 11V9a4 4 0 014-4h9a4 4 0 014 4v2zM3.500 11h17v8.500h-17zM10.300 11v3.500h3.400V11"/>',
 gemma:'<path d="M7.500 4.500h9L21 9.500l-9 11-9-11zM3 9.500h18M9 9.500l3 11 3-11-3-5z"/>',
 cristallo:'<path d="M9.500 20.500L7 9l3.500-5.500L14 9l-1 11.500zM13.500 20.500l3.200-8.500 2.800-1.500L20 14l-2.500 6.500zM7 9h7M4 20.500h17M7.700 13L4.500 14.500 6 20.500"/>',
 vetrina:'<path d="M4 20.500h16M5.500 20.500v-10a6.500 6.500 0 0113 0v10M12 9.500l1.100 2.900 2.900 1.100-2.900 1.100-1.100 2.900-1.100-2.900L8 13.500l2.900-1.100z"/>',
 libro:'<path d="M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20"/>',
 libri:'<path d="M4 4.500h4v15H4zM8 7h4v12.500H8zM13.200 6.300l3.800-1 3.700 14-3.800 1zM4 8h4M8 16h4"/>',
 lampada:'<path d="M8.500 15.500a6 6 0 117 0c-.6.500-.9 1.200-.9 2H9.400c0-.8-.3-1.500-.9-2zM10 20.500h4M12 14v-3.500M10 9.500l2 1 2-1"/>',
 pianeta:'<circle cx="12" cy="12" r="5"/><path d="M7.800 14.700C4.600 17 2.800 18.700 3.300 19.600c.8 1.300 5.500-.8 10.500-4.400s8.300-7.400 7.500-8.700c-.5-.9-2.800-.2-5.900 1.400"/>',
 casa:'<path d="M3.500 11.500L12 4l8.500 7.500M6 9.500v10.500h12V9.500M10 20v-5.500h4V20"/>',
 mondo:'<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3 2.500 4.200 5.300 4.200 8.500S15 18 12 20.500C9 18 7.800 15.200 7.800 12S9 6 12 3.500z"/>',
 tempio:'<path d="M3.500 9L12 4l8.500 5zM3.500 20.500h17M5 17.500h14M6.500 9v8.500M10.200 9v8.500M13.800 9v8.500M17.500 9v8.500"/>',
 scienza:'<path d="M4 15.500l11-6.500 2 3.500-11 6.500zM15 9l2.500-1.500 2 3.500L17 12.500M11 16.500l2.500 4.500M11 16.500L8.500 21"/><path d="M6 4.500h.01M10 6h.01"/>',
 suono:'<path d="M4 11h16c0 4.500-3.500 8-8 8s-8-3.500-8-8zM8 21.500h8M17 8l3.500-4M9 7.500c-1-1.200 1-2 0-3.500M13 7.500c-1-1.200 1-2 0-3.500"/>',
 diario:'<path d="M6 3.500h12.500v17H6zM6 7.500H4M6 12H4M6 16.500H4M9.500 8.500H15M9.500 12H15"/>',
 foto:'<rect x="3.500" y="5" width="17" height="14" rx="1.500"/><path d="M3.500 16l5-5 4 4 2.500-2.500 5.500 5"/><circle cx="15.500" cy="9" r="1.300"/>',
 capsula:'<path d="M4 7.500h16V19H4zM4 7.500l8 6 8-6"/>',
 fiamma:'<path d="M12 21c-4 0-6.500-2.600-6.500-6.200 0-3 2-5 3.300-6.800.3 1.500 1 2.300 2 2.700C10.500 7.500 11.500 5 13.500 3c.2 3 5 5.800 5 11 0 4.200-2.500 7-6.500 7z"/>',
 mira:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><path d="M12 12h.01"/>',
 persona:'<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20.500c.7-4.500 3.500-6.500 7.500-6.500s6.800 2 7.500 6.500"/>',
 nuvola:'<path d="M7 18.500a4 4 0 01-.4-8 5.500 5.500 0 0110.600.7 3.700 3.700 0 01.3 7.300M12 20.500v-7M9.500 15.500L12 13l2.500 2.500"/>',
 scudo:'<path d="M12 3.500l7.500 2.700v5.300c0 4.500-3 7.500-7.500 9-4.500-1.500-7.500-4.500-7.500-9V6.200zM9 12l2.200 2.200L15.200 10"/>',
 spirito:'<path d="M12 3.500c4 3 6 6 6 9.500a6 6 0 01-12 0c0-3.500 2-6.500 6-9.500z"/><path d="M12 9.500l.9 2.600 2.600.9-2.600.9-.9 2.600-.9-2.600-2.600-.9 2.600-.9z"/>',
 cammino:'<path d="M6 20.500c6 0 11-1.500 11-4.500s-9-2.500-9-5.500 4-3.500 8-3.500"/><path d="M16 3.500v7M16 3.500l4 1.700-4 1.800"/>',
 calendario:'<rect x="4" y="5.500" width="16" height="15" rx="1.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M12 12.500l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
 info:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.800h.01"/>',
 az:'<path d="M4 16l3.500-9L11 16M5.200 13h4.600M14 7h6l-6 9h6M4 20.500h16"/>',
 cursori:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'};
const ico=k=>`<svg class="tv-i" viewBox="0 0 24 24" aria-hidden="true">${I[k]||I.stella}</svg>`;

/* ---------- l'elenco ---------- */
const G=[
["oggi","img/c/alba.webp","Oggi|Today|Heute","Il tuo oroscopo, la Luna, la buonanotte|Your horoscope, the Moon, goodnight|Dein Horoskop, der Mond, gute Nacht",[
 ["Il tuo giorno|Your day|Dein Tag",[
  ["oroscopo","oroscopo","sole","Oroscopo|Horoscope|Horoskop","Che giorno ti aspetta, segno per segno|What the day holds, sign by sign|Was der Tag bringt, Zeichen für Zeichen"],
  ["luna","luna","luna","La Luna di oggi|Today's Moon|Der Mond heute","Che fase è e i prossimi trenta giorni|Its phase and the next thirty days|Mondphase und die nächsten dreißig Tage"],
  ["eventi","eventi","calendario","Che cosa succede in cielo|What is happening in the sky|Was am Himmel passiert","Eclissi, solstizi e stelle cadenti|Eclipses, solstices and shooting stars|Finsternisse, Sonnenwenden und Sternschnuppen"],
  ["mattino","mattino","alba","Il mio mattino|My morning|Mein Morgen","Il messaggio del giorno e la notifica|The message of the day and the reminder|Die Botschaft des Tages und die Erinnerung"]]],
 ["Per fermarti un momento|Take a moment|Ein Moment für dich",[
  ["notte","notte","notte","Storie della buonanotte|Bedtime stories|Gutenachtgeschichten","Una costellazione da ascoltare a luci basse|A constellation to enjoy with the lights low|Ein Sternbild bei gedämpftem Licht"],
  ["suoni","suoni","suono","Suoni per rilassarti|Relaxing sounds|Klänge zum Entspannen","Campane tibetane, frequenze, respiro|Tibetan bowls, frequencies, breathing|Klangschalen, Frequenzen, Atmung"],
  ["diario","luna","diario","Diario della Luna|Moon diary|Mondtagebuch","Come ti senti, notte dopo notte|How you feel, night after night|Wie du dich fühlst, Nacht für Nacht","Il tuo diario lunare"]]],
 ["Giorno dopo giorno|Day by day|Tag für Tag",[
  ["guida","guida","spirito","La tua guida|Your guide|Dein Begleiter","Lo spirito che cresce insieme a te|The spirit that grows with you|Der Geist, der mit dir wächst"],
  ["cammino","cammino","cammino","Cammini di sette giorni|Seven-day paths|Sieben-Tage-Wege","Una lettura, una pratica, una domanda al giorno|One reading, one practice, one question a day|Täglich ein Text, eine Übung, eine Frage"],
  ["stagione","stagione","ruota","La stagione del segno|The season of the sign|Die Zeit des Zeichens","Le missioni di questo mese|This month's missions|Die Aufgaben dieses Monats"]]]]],
["futuro","img/tarot/M10.jpg","Futuro|Future|Zukunft","Foto della mano, tarocchi, caffè, sogni|Palm photo, tarot, coffee, dreams|Handfoto, Tarot, Kaffee, Träume",[
 ["Con una foto|With a photo|Mit einem Foto",[
  ["mano","mano","mano","Foto della mano|Palm photo|Foto deiner Hand","Fotografa il palmo e leggi le tue linee|Take a photo of your palm and read its lines|Fotografiere deine Handfläche und lies die Linien","Leggi la mano dalla foto"],
  ["polso","mano","polso","Foto del polso|Wrist photo|Foto des Handgelenks","Le pieghe del polso e che cosa dicono|The wrist lines and what they say|Die Linien am Handgelenk und ihre Bedeutung","@.pc-wr"],
  ["caffe","fondi","tazza","Foto del caffè|Coffee cup photo|Foto der Kaffeetasse","Le figure nascoste in fondo alla tazza|The shapes hidden at the bottom of the cup|Die Figuren am Boden deiner Tasse","Leggi la tua tazza"],
  ["manotavole","mano","lista","Mano senza foto|Palm without a photo|Hand ohne Foto","Guarda il palmo e tocca il disegno che somiglia|Look at your palm and tap the matching drawing|Schau auf deine Hand und tippe das passende Bild an","Guarda la tua mano"]]],
 ["Con carte e simboli|With cards and symbols|Mit Karten und Zeichen",[
  ["tarocchi","tarocchi","carta","Tarocchi|Tarot|Tarot","Pesca le carte e leggi la risposta|Draw the cards and read the answer|Zieh Karten und lies die Antwort"],
  ["rune","rune","runa","Rune|Runes|Runen","Le pietre incise dei popoli del Nord|The carved stones of the North|Die geritzten Steine des Nordens"],
  ["iching","iching","linee","I Ching|I Ching|I Ging","Lancia tre monete, risponde un libro antico|Toss three coins, an ancient book replies|Wirf drei Münzen, ein altes Buch antwortet"],
  ["sfera","fortuna","sfera","Palla di cristallo|Crystal ball|Kristallkugel","Pensa una domanda e toccala|Think of a question and tap it|Denk an eine Frage und tippe sie an","Palla di cristallo"],
  ["oracoli","oracoli","carte","Altri oracoli|More oracles|Weitere Orakel","Lenormand, geomanzia, Ogham, calendario maya|Lenormand, geomancy, Ogham, Maya calendar|Lenormand, Geomantie, Ogham, Maya-Kalender"]]],
 ["Sogni e intuito|Dreams and intuition|Träume und Intuition",[
  ["sogni","sogni","sogno","Che cosa ho sognato|What did I dream|Was habe ich geträumt","Tocca ciò che hai visto e scopri il significato|Tap what you saw and find its meaning|Tippe an, was du gesehen hast, und finde die Bedeutung"],
  ["pendolo","veggenza","pendolo","Il pendolo|The pendulum|Das Pendel","Un sì o un no alla tua domanda|A yes or a no to your question|Ein Ja oder Nein auf deine Frage","Il pendolo"],
  ["veggenza","veggenza","occhio","Prova il tuo sesto senso|Test your sixth sense|Teste deinen sechsten Sinn","Carte Zener, precognizione, specchio nero|Zener cards, precognition, black mirror|Zener-Karten, Präkognition, schwarzer Spiegel"],
  ["futuro","futuro","clessidra","I prossimi anni|The years ahead|Die nächsten Jahre","La tua linea del tempo|Your timeline|Deine Zeitlinie"],
  ["vitepassate","vitepassate","porta","Vite passate|Past lives|Frühere Leben","Chi eri, prima di questa vita|Who you may have been|Wer du gewesen sein könntest"]]]]],
["chisei","@segno","Chi sei|Who you are|Wer du bist","Tema natale, numeri, test, energia|Birth chart, numbers, tests, energy|Geburtshoroskop, Zahlen, Tests, Energie",[
 ["Dalla tua nascita|From your birth|Aus deiner Geburt",[
  ["tema","tema","ruota","Tema natale|Birth chart|Geburtshoroskop","Il cielo nel momento della tua nascita|The sky at the moment you were born|Der Himmel im Moment deiner Geburt"],
  ["numerologia","numerologia","numeri","I tuoi numeri|Your numbers|Deine Zahlen","Che cosa dicono nome e data di nascita|What your name and birth date say|Was Name und Geburtsdatum sagen"],
  ["cinese","elementi","elementi","Elementi e zodiaco cinese|Elements and Chinese zodiac|Elemente und chinesisches Tierkreiszeichen","Il tuo elemento e il tuo animale|Your element and your animal|Dein Element und dein Tier"],
  ["karma","karma","nodo","Mappa karmica|Karmic map|Karmische Karte","Da dove vieni e dove vai|Where you come from and where you are going|Woher du kommst und wohin du gehst"],
  ["cartatua","profilo","carta","La tua carta personale|Your personal card|Deine persönliche Karte","Un tarocco solo tuo, da condividere|A tarot card of your own, to share|Eine eigene Tarotkarte zum Teilen","La tua carta tarocca personale"]]],
 ["Test|Tests|Tests",[
  ["sefossi","sefossi","maschera","Se fossi un animale, un dio, un colore|If you were an animal, a god, a colour|Wenn du ein Tier, ein Gott, eine Farbe wärst","Poche domande e lo scopri|A few questions and you know|Ein paar Fragen und du weißt es"],
  ["anima","anima","persona","Raccontati in 16 domande|Yourself in 16 questions|Du in 16 Fragen","Così ogni lettura parla più di te|So every reading is more about you|So spricht jede Deutung mehr von dir"],
  ["archetipi","archetipi","maschera","Enneagramma e archetipi|Enneagram and archetypes|Enneagramm und Archetypen","Il tuo carattere e il tuo animale guida|Your character and spirit animal|Dein Charakter und dein Krafttier"],
  ["test","test","lista","Tutti i test|All tests|Alle Tests","L'elenco completo, uno per uno|The full list, one by one|Die vollständige Liste"]]],
 ["Corpo ed energia|Body and energy|Körper und Energie",[
  ["chakra","chakra","loto","Chakra|Chakras|Chakren","I sette centri dell'energia|The seven energy centres|Die sieben Energiezentren"],
  ["dosha","olistica","elementi","Il tuo dosha|Your dosha|Dein Dosha","La costituzione secondo l'Ayurveda|Your constitution in Ayurveda|Deine Konstitution im Ayurveda","dosha"],
  ["bioritmi","olistica","onda","Bioritmi di oggi|Today's biorhythms|Biorhythmus heute","Energia, umore e mente|Energy, mood and mind|Energie, Stimmung und Geist","Biorritmi"],
  ["mandala","mandala","mandala","Il tuo mandala|Your mandala|Dein Mandala","Disegnato con i tuoi dati, con il tuo sigillo|Drawn from your data, with your sigil|Aus deinen Daten gezeichnet, mit deinem Siegel"]]]]],
["giochi","img/c/dadi.webp","Giochi|Games|Spiele","Con altri telefoni, in compagnia, fortuna|On other phones, in company, luck|Mit anderen Handys, in Gesellschaft, Glück",[
 ["In compagnia|In company|In Gesellschaft",[
  ["live","live","telefoni","Gioca a distanza|Play from afar|Aus der Ferne spielen","Ognuno dal suo telefono, con un link, fino a 6|Each on their own phone, with one link, up to 6|Jeder am eigenen Handy, per Link, bis zu 6"],
  ["probabile","giochi","persone","Chi è più probabile che…|Who is most likely to…|Wer würde am ehesten…","Votate e ridete|Vote and laugh|Abstimmen und lachen","Chi è più probabile"],
  ["conosci","giochi","mira","Quanto mi conosci?|How well do you know me?|Wie gut kennst du mich?","Indovina le risposte dell'altro|Guess the other person's answers|Errate die Antworten des anderen","Quanto mi conosci"],
  ["domande","domande","domande","Domande profonde|Deep questions|Tiefe Fragen","Per parlare davvero, a turno|To really talk, taking turns|Um wirklich zu reden, abwechselnd"],
  ["gruppo","gruppo","persone","Gruppo e famiglia|Group and family|Gruppe und Familie","Aggiungi le persone e scoprite l'intesa|Add people and see how you match|Füge Menschen hinzu und seht, wie ihr passt"]]],
 ["Fortuna|Luck|Glück",[
  ["ruota","giochi","ruota","Ruota della fortuna|Wheel of fortune|Glücksrad","La giri e decide lei|Spin it and let it decide|Drehen und entscheiden lassen","Ruota della fortuna"],
  ["dadi","giochi","dadi","Dadi|Dice|Würfel","Chi fa il numero più alto|Highest number wins|Die höchste Zahl gewinnt","Dadi della sfida"],
  ["moneta","giochi","moneta","Testa o croce|Heads or tails|Kopf oder Zahl","La moneta del destino|The coin of destiny|Die Schicksalsmünze","Moneta del destino"],
  ["cartaalta","giochi","carte","Carta alta|High card|Hohe Karte","Una carta a testa, vince la più alta|One card each, the highest wins|Eine Karte pro Person, die höchste gewinnt","Carta alta del destino"],
  ["fortunato","giochi","corona","Chi ha più fortuna oggi|Who is luckiest today|Wer hat heute am meisten Glück","La classifica del giorno|Today's ranking|Die Rangliste des Tages","più fortunato"],
  ["biscotto","fortuna","biscotto","Biscotto della fortuna|Fortune cookie|Glückskeks","Aprilo e leggi il biglietto|Open it and read the note|Öffnen und Zettel lesen","Biscotto della fortuna"],
  ["numerifortuna","fortuna","trifoglio","Numeri fortunati|Lucky numbers|Glückszahlen","I tuoi, per oggi|Yours, for today|Deine für heute","Numeri fortunati"]]],
 ["Il tuo tesoro|Your treasure|Dein Schatz",[
  ["tesoro","tesoro","baule","Apri il baule|Open the chest|Truhe öffnen","Un regalo ogni giorno|A gift every day|Jeden Tag ein Geschenk"],
  ["collezione","collezione","gemma","La tua collezione|Your collection|Deine Sammlung","Gli oggetti trovati e quelli che mancano|What you have found and what is missing|Was du gefunden hast und was noch fehlt"],
  ["vetrina","vetrina","vetrina","La tua vetrina|Your showcase|Deine Vitrine","I pezzi migliori, da mostrare|Your best pieces, on display|Deine besten Stücke zum Zeigen"]]]]],
["coppia","img/c/anelli.webp","Coppia|Couple|Paar","Quanto siete compatibili, sfide, ricordi|How compatible you are, challenges, memories|Wie gut ihr passt, Aufgaben, Erinnerungen",[
 ["Ogni giorno|Every day|Jeden Tag",[
  ["duo","duo","domanda","La domanda di oggi|Today's question|Die Frage von heute","Rispondete in due, anche da lontano|Both answer, even from afar|Beide antworten, auch aus der Ferne"],
  ["sfide","sfide","fiamma","La sfida di oggi|Today's challenge|Die Aufgabe von heute","Due minuti da fare insieme|Two minutes to do together|Zwei Minuten zu zweit"],
  ["liveduo","live","telefoni","Giocate a distanza|Play from afar|Aus der Ferne spielen","Ognuno dal suo telefono, in diretta|Each on your own phone, live|Jeder am eigenen Handy, live"]]],
 ["Quanto siete uniti|How close you are|Wie nah ihr euch seid",[
  ["coppia","coppia","anelli","Siete compatibili?|Are you compatible?|Passt ihr zusammen?","Segni, pianeti e numeri a confronto|Signs, planets and numbers compared|Zeichen, Planeten und Zahlen im Vergleich"],
  ["intesa","coppia","mira","Test d'intesa|Chemistry test|Harmonie-Test","Rispondete entrambi e confrontate|Both answer, then compare|Beide antworten und vergleichen","Test d'intesa"],
  ["fiducia","fiducia","cuore","Fiducia e amore|Trust and love|Vertrauen und Liebe","Quanto vi fidate, che cosa vi serve|How much you trust, what you need|Wie sehr ihr vertraut, was ihr braucht"],
  ["linguaggi","test/amore","cuore","I 5 linguaggi dell'amore|The 5 love languages|Die 5 Sprachen der Liebe","Come dai amore e come lo vuoi ricevere|How you love and want to be loved|Wie du liebst und geliebt werden willst"],
  ["futuroduo","futuro","clessidra","Il vostro futuro|Your future together|Eure Zukunft","Che cosa vi aspetta|What lies ahead for you two|Was euch erwartet","Futuro di coppia"]]],
 ["La vostra storia|Your story|Eure Geschichte",[
  ["attivita","coppia","stella","Idee da fare in due|Things to do together|Ideen zu zweit","Attività scelte per voi|Activities chosen for you|Für euch ausgesuchte Aktivitäten","Attività di coppia"],
  ["album","album","foto","Il vostro album|Your album|Euer Album","I ricordi, uno dopo l'altro|Your memories, one by one|Eure Erinnerungen, eine nach der anderen"],
  ["capsula","capsula","capsula","Capsula del tempo|Time capsule|Zeitkapsel","Un messaggio che si apre più avanti|A message that opens later|Eine Botschaft für später"],
  ["intimita","intimita","fiamma","Intimità, 18+|Intimacy, 18+|Intimität, 18+","Desiderio e giochi per adulti|Desire and games for adults|Lust und Spiele für Erwachsene"]]]]],
["impara","img/c/biblioteca.webp","Impara|Learn|Lernen","Il libro, i segni, le pietre, i popoli|The book, the signs, the stones, the peoples|Das Buch, die Zeichen, die Steine, die Völker",[
 ["Da leggere|To read|Zum Lesen",[
  ["libro","libro","libro","Il libro di MyAstro|The MyAstro book|Das MyAstro-Buch","Da dove viene tutto questo, con calma|Where all this comes from, at your pace|Woher das alles kommt, in Ruhe"],
  ["sapere","sapere","lampada","Miti e segreti|Myths and secrets|Mythen und Geheimnisse","Storie brevi da tutto il mondo|Short stories from all over the world|Kurze Geschichten aus aller Welt"],
  ["biblioteca","biblioteca","libri","Libri gratuiti|Free books|Kostenlose Bücher","I testi antichi, da aprire subito|The ancient texts, ready to open|Die alten Texte, sofort zu öffnen"]]],
 ["Segni e simboli|Signs and symbols|Zeichen und Symbole",[
  ["zodiaco","zodiaco","stella","I dodici segni|The twelve signs|Die zwölf Zeichen","Carattere, amore e lavoro di ognuno|Character, love and work for each|Charakter, Liebe und Arbeit für jedes"],
  ["pianeti","pianeti","pianeta","Pianeti e case|Planets and houses|Planeten und Häuser","Che cosa governa ognuno|What each one rules|Was jeder regiert"],
  ["cristalli","cristalli","cristallo","Pietre e rituali|Stones and rituals|Steine und Rituale","A che cosa serve ogni cristallo|What each crystal is for|Wofür jeder Kristall steht"],
  ["fengshui","fengshui","casa","Feng Shui e colori|Feng Shui and colours|Feng Shui und Farben","La casa e i colori fortunati di oggi|Your home and today's lucky colours|Dein Zuhause und die Glücksfarben von heute"],
  ["superstizioni","fortuna","trifoglio","Superstizioni|Superstitions|Aberglaube","Gatto nero, numero 17, ferro di cavallo|Black cat, number 17, horseshoe|Schwarze Katze, Zahl 17, Hufeisen","Superstizioni"]]],
 ["Popoli e tempo|Peoples and time|Völker und Zeiten",[
  ["tradizioni","tradizioni","mondo","Tradizioni del mondo|Traditions of the world|Traditionen der Welt","India, Cina, Egitto, Maya, Celti|India, China, Egypt, Maya, Celts|Indien, China, Ägypten, Maya, Kelten"],
  ["storia","storia","tempio","Storia dell'astrologia|History of astrology|Geschichte der Astrologie","Da Babilonia a oggi|From Babylon to today|Von Babylon bis heute"],
  ["scienza","scienza","scienza","Che cosa dice la scienza|What science says|Was die Wissenschaft sagt","Gli studi, spiegati bene|The studies, clearly explained|Die Studien, gut erklärt"]]]]],
["tu","","Il tuo spazio|Your space|Dein Bereich","Profilo, dati e salvataggio|Profile, data and backup|Profil, Daten und Sicherung",[
 ["|",[
  ["profilo","profilo","persona","Il tuo profilo|Your profile|Dein Profil","Nome, nascita e badge|Name, birth and badges|Name, Geburt und Abzeichen"],
  ["anno","anno","calendario","Il tuo anno|Your year|Dein Jahr","Tutto quello che hai fatto, da rivivere|Everything you did, to relive|Alles, was du gemacht hast, zum Wiedererleben"],
  ["conto","conto","nuvola","Salva i tuoi dati|Save your data|Daten sichern","Per ritrovarli su un altro telefono|To find them on another phone|Damit du sie auf einem anderen Handy findest"],
  ["privacy","privacy","scudo","Privacy|Privacy|Datenschutz","Che cosa salviamo e come cancellarlo|What we save and how to delete it|Was wir speichern und wie du es löschst"],
  ["crediti","crediti","info","Fonti e crediti|Sources and credits|Quellen und Credits","Da dove vengono immagini e dati|Where images and data come from|Woher Bilder und Daten stammen"]]]]]];

/* ---------- dalle righe agli oggetti, e le traduzioni al dizionario ---------- */
const DZ={}, parla=s=>{ const [it,en,de]=s.split("|"); if(en&&en!==it||de&&de!==it) DZ[it]=[en,de]; return it; };
const GR=G.map(([k,img,n,d,sez])=>({k,img,n:parla(n),d:parla(d),sez:sez.map(([tt,its])=>({t:parla(tt),its:its.map(([id,pg,ic,nm,ds,j])=>({id,pg,ic,n:parla(nm),d:parla(ds),j:j||"",g:k}))}))}));
const TUTTI=GR.flatMap(g=>g.sez.flatMap(s=>s.its)), DI={}; TUTTI.forEach(x=>DI[x.id]=x);
Object.assign(DZ,{"Trova":["Find","Finden"],"Cambia questi tasti":["Change these buttons","Diese Tasten ändern"],"Giorno dopo giorno":["Day by day","Tag für Tag"],"Tutto MyAstro":["All of MyAstro","Ganz MyAstro"],
 "Tutto, dalla A alla Z":["Everything, A to Z","Alles von A bis Z"],"Scorri e tocca":["Scroll and tap","Scrollen und antippen"],"Impostazioni":["Settings","Einstellungen"],"Lingua, musica, animazioni":["Language, music, animations","Sprache, Musik, Animationen"],
 "Cerca una parola":["Search for a word","Nach einem Wort suchen"],"Torna al menu":["Back to the menu","Zurück zum Menü"],
 "Scegli i tuoi sei tasti":["Choose your six buttons","Wähle deine sechs Tasten"],"Tocca quelli che usi di più: li trovi subito in Home.":["Tap the ones you use most: they will be right on the home page.","Tippe an, was du am meisten nutzt: Du findest es direkt auf der Startseite."],
 "Fatto":["Done","Fertig"],"Lascia scegliere a MyAstro":["Let MyAstro choose","MyAstro wählen lassen"],"Sono già sei: toccane uno per toglierlo.":["You already have six: tap one to remove it.","Es sind schon sechs: Tippe eine an, um sie zu entfernen."],
 "Vai a":["Go to","Gehe zu"],"Futuro":["Future","Zukunft"],"Chi sei":["Who you are","Wer du bist"]});
if(LG) LG.add(DZ);
const vis=x=>!(x.id==="intimita"&&MA.legale&&MA.legale.minore&&MA.legale.minore())&&!!U.P[x.pg.split("/")[0]];
const gruppo=pg=>{ const x=TUTTI.find(y=>y.pg.split("/")[0]===pg); return x?x.g:""; };

/* ---------- i sei tasti rapidi ---------- */
const BASE=["mano","tarocchi","oroscopo","live","caffe","luna"], K1="ma27.rapidi", K2="ma27.usi";
const leggi=(k,d)=>{ try{ return JSON.parse(localStorage.getItem(k))||d; }catch(e){ return d; } };
const scrivi=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
function rapidi(){ const p=leggi(K1,null); if(Array.isArray(p)){ const s=p.map(i=>DI[i]).filter(x=>x&&vis(x)); if(s.length) return s.slice(0,6); }
  /* senza una scelta fatta a mano: ciò che si apre almeno tre volte prende il posto dell'ultimo tasto mai usato */
  const u=leggi(K2,{}), out=BASE.slice(), piu=Object.keys(u).filter(i=>u[i]>=3&&DI[i]&&!out.includes(i)).sort((a,b)=>u[b]-u[a]).slice(0,6);
  piu.forEach(i=>{ let m=-1; for(let q=out.length-1;q>=0;q--) if((u[out[q]]||0)<u[i]&&(m<0||(u[out[q]]||0)<(u[out[m]]||0))) m=q; if(m>=0) out[m]=i; });
  return out.map(i=>DI[i]).filter(vis); }

/* ---------- pezzi di pagina ---------- */
const lk=x=>`href="#/${x.pg}" data-tv="${x.id}"${x.j?` data-j="${esc(x.j)}"`:""}`;
const riga=x=>`<a class="tv-r" ${lk(x)}><span class="tv-ic">${ico(x.ic)}</span><span class="tv-tx"><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span></a>`;
const tasto=x=>`<a class="tv-q" ${lk(x)}><span class="tv-ic">${ico(x.ic)}</span><b>${esc(x.n)}</b></a>`;
function foto(g){ if(g.img!=="@segno") return V.abs(g.img); let z=null; try{ z=U.me().z; }catch(e){} return V.abs(z?"img/tavole/"+z.id+".jpg":"img/bg/s/tema.jpg"); }
const porta=g=>`<a class="tv-g" href="#/m/${g.k}"><img src="${foto(g)}" alt="" loading="lazy" decoding="async"><b>${esc(g.n)}</b><small>${esc(g.d)}</small></a>`;
const porte=()=>`<div class="tv-gs">${GR.slice(0,6).map(porta).join("")}</div>`;
const testa=(n,d)=>{ let f=""; try{ f=MA.fregi?MA.fregi.fregio({w:200}).replace(/class="fregio/,'class="fregio fg-now fg-go'):""; }catch(e){} return `<header class="tv-h"><h1>${esc(n)}</h1>${d?`<p>${esc(d)}</p>`:""}${f?`<div class="fg-box" aria-hidden="true">${f}</div>`:""}</header>`; };

function az(){ const L=TUTTI.filter(x=>vis(x)&&x.id!=="liveduo").map(x=>({x,n:t(x.n)})).sort((a,b)=>a.n.localeCompare(b.n,LG?LG.lang:"it")); let c="", h="";
  L.forEach(o=>{ const i=o.n[0].normalize("NFD")[0].toUpperCase(); if(i!==c){ h+=(c?"</div></section>":"")+`<section class="tv-s" data-l="${i}"><h2>${i}</h2><div class="tv-l">`; c=i; } h+=riga(o.x); });
  const lt=[...new Set(L.map(o=>o.n[0].normalize("NFD")[0].toUpperCase()))];
  return testa("Tutto, dalla A alla Z","")+`<nav class="tv-az" aria-label="A Z">${lt.map(l=>`<button type="button" data-l="${l}">${l}</button>`).join("")}</nav>`+h+"</div></section>"; }
function scelti(){ const s=rapidi().map(x=>x.id);
  return testa("Scegli i tuoi sei tasti","Tocca quelli che usi di più: li trovi subito in Home.")+GR.map(g=>`<section class="tv-s"><h2>${esc(g.n)}</h2><div class="tv-chs">${g.sez.flatMap(z=>z.its).filter(x=>vis(x)&&x.id!=="liveduo").map(x=>`<button type="button" class="tv-ch" data-id="${x.id}" aria-pressed="${s.includes(x.id)}">${ico(x.ic)}<span>${esc(x.n)}</span></button>`).join("")}</div></section>`).join("")+
  `<div class="tv-fine"><button type="button" class="btn ghost" id="tv-auto">Lascia scegliere a MyAstro</button><a class="btn gold" href="#/home">Fatto</a></div>`; }
U.P.m=k=>{ if(k==="az") return `<div class="tv">${az()}</div>`; if(k==="scelti") return `<div class="tv">${scelti()}</div>`;
  const g=GR.find(x=>x.k===k); if(!g) return `<div class="tv">${testa("Tutto MyAstro","")}${porte()}</div>`;
  return `<div class="tv">${testa(g.n,g.d)}${g.sez.map(s=>{ const i=s.its.filter(vis); return i.length?`<section class="tv-s">${s.t?`<h2>${esc(s.t)}</h2>`:""}<div class="tv-l">${i.map(riga).join("")}</div></section>`:""; }).join("")}</div>`; };
U.A.m=k=>{
  if(k==="az") $(".tv-az").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const s=$(`.tv-s[data-l="${b.dataset.l}"]`); if(s) scrollTo({top:s.getBoundingClientRect().top+scrollY-$("#x-top").offsetHeight-$(".tv-az").offsetHeight-6,behavior:FERMO}); };
  if(k==="scelti"){ let s=rapidi().map(x=>x.id); $$(".tv-ch").forEach(b=>b.onclick=()=>{ const i=b.dataset.id, su=s.includes(i); if(!su&&s.length>=6){ U.toast(t("Sono già sei: toccane uno per toglierlo.")); return; }
      s=su?s.filter(x=>x!==i):s.concat(i); b.setAttribute("aria-pressed",String(!su)); scrivi(K1,s); });
    $("#tv-auto").onclick=()=>{ localStorage.removeItem(K1); location.hash="#/home"; }; } };

/* ---------- il menu ---------- */
const uni=$("#x-uni"), body=$("#x-uni-body"), q=$("#x-q"), mbtn=$("#x-menu"), root=document.documentElement; let ultimo=null;
function vista(v){ uni.dataset.v=v; body.scrollTop=0; const l=$("#x-cerca"), b=$("#x-uni-back"); l.hidden=v!=="menu"; b.hidden=v==="menu"; if(v!=="cerca") q.value=""; risultati(q.value); if(v==="cerca") q.focus(); }
function disegna(){ let m=$("#tv-menu"); if(!m){ body.insertAdjacentHTML("beforeend",`<div class="tv tv-m" id="tv-menu"></div><div class="tv tv-m" id="x-results"></div>`); m=$("#tv-menu"); }
  const rig=(a,ic,n,d)=>`<${a} class="tv-r"><span class="tv-ic">${ico(ic)}</span><span class="tv-tx"><b>${n}</b><small>${d}</small></span></${a.split(" ")[0]}>`;
  m.innerHTML=porte()+`<div class="tv-l tv-piede">${rig('a href="#/m/az"',"az","Tutto, dalla A alla Z","Scorri e tocca")}${rig('a href="#/m/tu"',"persona","Il tuo spazio","Profilo, dati e salvataggio")}${rig('button type="button" id="tv-set"',"cursori","Impostazioni","Lingua, musica, animazioni")}</div>`;
  $("#tv-set").onclick=()=>vista("set"); if(LG) LG.walk(m); }
function risultati(v){ const R=$("#x-results"); if(!R) return; v=v.trim(); R.hidden=uni.dataset.v!=="cerca"; if(v.length<2){ R.innerHTML=""; return; } const n=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""), w=n(v);
  const qui=TUTTI.filter(x=>vis(x)&&n(t(x.n)+" "+t(x.d)+" "+x.n+" "+x.pg).includes(w)).slice(0,8), pg=new Set(qui.map(x=>"#/"+x.pg)), r=(MA.search?MA.search(v):[]).filter(x=>x.e.k!=="sez"||!pg.has(x.e.h));
  const blk=(tt,h)=>h?`<section class="x-res"><h3>${tt}</h3>${h}</section>`:"";
  const hit=(k,m)=>r.filter(x=>x.e.k===k).slice(0,m).map(x=>`<a class="x-hit" href="${x.e.h}" data-j="${esc(x.e.j||v)}"><b>${esc(x.e.t)}</b><small>${esc(V.clean(x.e.g))}</small>${x.sn?`<p>${x.sn}</p>`:""}</a>`).join("");
  R.innerHTML=(blk("Vai a",qui.length?`<div class="tv-l">${qui.map(riga).join("")}</div>`:"")+blk("Sezioni",hit("sez",8))+blk("Nel Sapere",hit("sap",14))+blk("Carte, segni e pietre",hit("obj",14)))||`<p class="x-none">Niente per «${esc(v)}». Prova con una parola sola: mano, amore, Luna, caffè, Shiva.</p>`; }
function apri(){ if(uni.classList.contains("on")) return; ultimo=document.activeElement; disegna(); uni.hidden=false; vista("menu"); void uni.offsetWidth; uni.classList.add("on"); root.classList.add("x-lock"); mbtn.setAttribute("aria-expanded","true");
  try{ MA.audio.sfx&&MA.audio.sfx("open"); }catch(e){} setTimeout(()=>$("#x-close").focus({preventScroll:true}),60); }
function chiudi(){ if(!uni.classList.contains("on")) return; uni.classList.remove("on"); root.classList.remove("x-lock"); mbtn.setAttribute("aria-expanded","false"); q.blur();
  setTimeout(()=>{ if(!uni.classList.contains("on")) uni.hidden=true; },V.REDUCE?0:420); if(ultimo&&ultimo.focus) try{ ultimo.focus({preventScroll:true}); }catch(e){} }
MA.menu={open:apri,close:chiudi,impostazioni:()=>{ apri(); vista("set"); }};
mbtn.onclick=apri; $("#x-close").onclick=chiudi; $("#x-cerca").onclick=()=>vista("cerca"); $("#x-uni-back").onclick=()=>vista("menu"); q.addEventListener("input",()=>risultati(q.value));
addEventListener("keydown",e=>{ const su=uni.classList.contains("on"); if(e.key==="Escape"&&su){ e.stopPropagation(); uni.dataset.v==="menu"?chiudi():vista("menu"); return; }
  if(su&&e.key==="Tab"){ const f=$$("button,[href],input",uni).filter(x=>x.offsetParent!==null); if(!f.length) return; const a=f[0], z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } }
  if((e.key==="m"||e.key==="M"||e.key==="/")&&!su&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!e.metaKey&&!e.ctrlKey){ e.preventDefault(); apri(); if(e.key==="/") vista("cerca"); } },true);

/* ---------- ogni collegamento dell'elenco porta dritto al riquadro giusto ---------- */
let scelto=null;
document.addEventListener("click",e=>{ const a=e.target.closest("a[data-j],a[data-tv],#x-uni a[href^='#']"); if(!a) return; const j=a.dataset.j; scelto=a.dataset.tv||null;
  if(j) sessionStorage.setItem("ma.jump",j); else sessionStorage.removeItem("ma.jump"); chiudi();
  if(a.getAttribute("href")===location.hash){ e.preventDefault(); if(j) MA.jump(); else scrollTo({top:0,behavior:FERMO}); } });

const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a);
  const x=scelto?DI[scelto]:TUTTI.find(y=>y.pg===p); scelto=null; if(x&&p!=="home"&&p!=="m"){ const u=leggi(K2,{}); u[x.id]=(u[x.id]||0)+1; scrivi(K2,u); } };

MA.trova={GR,TUTTI,rapidi,gruppo,tasto,porte,vis};
})();
