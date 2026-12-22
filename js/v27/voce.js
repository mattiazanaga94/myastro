/* ===== MyAstro 2027 – La voce: femminile, lenta, profonda =====
   Dà il benvenuto, fa una piccola introduzione la prima volta e ogni tanto dice una frase entrando in una sezione.
   Usa la voce del dispositivo (funziona senza rete, in italiano, inglese e tedesco). Se in audio/voce/<lingua>/<chiave>.mp3
   c'è una registrazione, usa quella. Tace se la musica è spenta o se la voce è disattivata nelle impostazioni. */
(function(){
"use strict";
const MA=window.MA, U=MA.ui, $=U.$;
const SS=window.speechSynthesis, OK=!!(SS&&window.SpeechSynthesisUtterance);
const lang=()=>(MA.lingua&&MA.lingua.lang)||"it";
const on=()=>localStorage.getItem("ma27.voce")!=="0"&&sessionStorage.getItem("myastro.music")!=="0";

/* «…» è una pausa. {n} nome, {luna} fase di stasera, {segno} segno solare */
const T={
it:{
 first:"Benvenuta, anima in cammino. … Fermati un istante. Respira. … Niente accade per caso. Se sei qui, è il momento giusto. … Questo è il tuo spazio. Qui il cielo parla piano, e parla di te. … Troverai le stelle del tuo giorno, le carte, la Luna, e un libro da leggere senza fretta. … Dimmi chi sei, e cominciamo.",
 ready:"{n}. … Il tuo Sole è in {segno}. … Ora il tuo cielo è pronto. Ogni giorno, qui, troverai una carta, una Luna e una parola per te. … Entra. Il cammino comincia adesso.",
 back:["{n}. … Il cielo ti riconosce. … Stasera la Luna è {luna}. Respira, e ascolta che cosa ha da dirti.","Bentornata, anima in cammino. … Ogni giorno è una pagina nuova. Leggiamola insieme, {n}.","{n}. … Lascia andare la giornata. … Quello che cerchi, ti sta già cercando.","Eccoti, {n}. … La Luna è {luna}. Tutto ciò che ti serve oggi è già qui."],
 pg:{tarocchi:"Prima di girare la carta, porta alla mente la tua domanda. … Le carte rispondono a chi chiede con il cuore.",
  luna:"La Luna ti guarda da sempre. … Stanotte, guardala tu.",
  oroscopo:"Le stelle inclinano, non obbligano. … Ascolta, poi scegli tu.",
  tema:"Questo è il cielo del tuo primo respiro. … Nessun altro ne ha uno uguale.",
  coppia:"Due cieli che si incontrano non lo fanno mai per caso.",
  live:"Chiama chi ami. … Le anime vicine si trovano anche da lontano.",
  libro:"Questo libro è tuo. … Leggilo piano. Ogni pagina arriva quando è il suo momento.",
  sogni:"I sogni sono lettere che la notte scrive per te. … Non lasciarle chiuse.",
  iching:"Fai silenzio dentro. … Il libro dei mutamenti risponde a chi sa aspettare.",
  rune:"Segni antichi, incisi nel legno e nella pietra. … Lascia che sia la mano a scegliere.",
  chakra:"Porta l'attenzione al respiro. … Sette luci, dentro di te, aspettano di essere ascoltate.",
  mano:"La tua storia è scritta dove non hai mai guardato. … Nel palmo della tua mano.",
  numerologia:"Ogni nome ha un numero. … Ogni numero, una vibrazione.",
  cristalli:"Scegli la pietra che ti chiama. … Di solito, ha già scelto lei.",
  karma:"Quello che torna, torna per essere compreso.",
  vitepassate:"Forse non è la prima volta che passi di qui.",
  veggenza:"Chiudi gli occhi un momento. … Quello che senti, prima di pensare, è già una risposta.",
  fondi:"Bevi lentamente. … Quello che resta sul fondo, resta per te."}},
en:{
 first:"Welcome, wandering soul. … Pause for a moment. Breathe. … Nothing happens by chance. If you are here, the time is right. … This is your space. Here the sky speaks softly, and it speaks of you. … You will find the stars of your day, the cards, the Moon, and a book to read without hurry. … Tell me who you are, and we begin.",
 ready:"{n}. … Your Sun is in {segno}. … Your sky is ready now. Each day, here, you will find a card, a Moon and a word meant for you. … Come in. The path begins now.",
 back:["{n}. … The sky knows you. … Tonight the Moon is {luna}. Breathe, and listen to what it has to say.","Welcome back, wandering soul. … Every day is a new page. Let us read it together, {n}.","{n}. … Let the day go. … What you seek is already seeking you.","Here you are, {n}. … Everything you need today is already here."],
 pg:{tarocchi:"Before you turn the card, hold your question in mind. … The cards answer those who ask with the heart.",
  luna:"The Moon has always watched you. … Tonight, watch her back.",
  oroscopo:"The stars incline. They do not compel. … Listen, then choose for yourself.",
  tema:"This is the sky of your first breath. … No one else has one like it.",
  coppia:"Two skies never meet by chance.",
  live:"Call the ones you love. … Kindred souls find each other, even from afar.",
  libro:"This book is yours. … Read it slowly. Each page arrives when its time has come.",
  sogni:"Dreams are letters the night writes to you. … Do not leave them unopened.",
  iching:"Grow quiet inside. … The Book of Changes answers those who know how to wait.",
  rune:"Ancient signs, carved in wood and stone. … Let your hand choose.",
  chakra:"Bring your attention to the breath. … Seven lights within you are waiting to be heard.",
  mano:"Your story is written where you have never looked. … In the palm of your hand.",
  numerologia:"Every name has a number. … Every number, a vibration.",
  cristalli:"Choose the stone that calls you. … Usually, it has already chosen you.",
  karma:"What returns, returns to be understood.",
  vitepassate:"Perhaps this is not the first time you have passed this way.",
  veggenza:"Close your eyes for a moment. … What you feel, before you think, is already an answer.",
  fondi:"Drink slowly. … What stays at the bottom, stays for you."}},
de:{
 first:"Willkommen, wandernde Seele. … Halte einen Augenblick inne. Atme. … Nichts geschieht zufällig. Wenn du hier bist, ist es der richtige Moment. … Dies ist dein Raum. Hier spricht der Himmel leise, und er spricht von dir. … Du findest die Sterne deines Tages, die Karten, den Mond, und ein Buch, das du ohne Eile lesen kannst. … Sag mir, wer du bist, und wir beginnen.",
 ready:"{n}. … Deine Sonne steht im Zeichen {segno}. … Dein Himmel ist jetzt bereit. Jeden Tag findest du hier eine Karte, einen Mond und ein Wort für dich. … Tritt ein. Der Weg beginnt jetzt.",
 back:["{n}. … Der Himmel erkennt dich. … Heute Abend ist der Mond {luna}. Atme, und höre, was er dir sagen will.","Willkommen zurück, wandernde Seele. … Jeder Tag ist eine neue Seite. Lesen wir sie gemeinsam, {n}.","{n}. … Lass den Tag los. … Was du suchst, sucht dich bereits.","Da bist du, {n}. … Alles, was du heute brauchst, ist schon hier."],
 pg:{tarocchi:"Bevor du die Karte umdrehst, denke an deine Frage. … Die Karten antworten dem, der mit dem Herzen fragt.",
  luna:"Der Mond sieht dich seit jeher an. … Sieh heute Nacht zu ihm zurück.",
  oroscopo:"Die Sterne machen geneigt, sie zwingen nicht. … Höre zu, dann entscheide selbst.",
  tema:"Dies ist der Himmel deines ersten Atemzugs. … Niemand sonst hat einen wie diesen.",
  coppia:"Zwei Himmel begegnen sich nie zufällig.",
  live:"Ruf die, die du liebst. … Verwandte Seelen finden sich auch aus der Ferne.",
  libro:"Dieses Buch gehört dir. … Lies es langsam. Jede Seite kommt, wenn ihre Zeit da ist.",
  sogni:"Träume sind Briefe, die die Nacht dir schreibt. … Lass sie nicht ungeöffnet.",
  iching:"Werde still in dir. … Das Buch der Wandlungen antwortet dem, der warten kann.",
  rune:"Alte Zeichen, in Holz und Stein geritzt. … Lass deine Hand wählen.",
  chakra:"Richte deine Aufmerksamkeit auf den Atem. … Sieben Lichter in dir warten darauf, gehört zu werden.",
  mano:"Deine Geschichte steht dort, wo du nie hingesehen hast. … In deiner Handfläche.",
  numerologia:"Jeder Name hat eine Zahl. … Jede Zahl eine Schwingung.",
  cristalli:"Wähle den Stein, der dich ruft. … Meist hat er dich schon gewählt.",
  karma:"Was wiederkehrt, kehrt wieder, um verstanden zu werden.",
  vitepassate:"Vielleicht bist du nicht zum ersten Mal hier vorbeigekommen.",
  veggenza:"Schließ für einen Moment die Augen. … Was du fühlst, bevor du denkst, ist schon eine Antwort.",
  fondi:"Trink langsam. … Was am Boden bleibt, bleibt für dich."}}};

/* ---------- scelta della voce: femminile, la migliore installata per la lingua ---------- */
const PREF={it:["federica","alice","elsa","isabella","paola","carla","google italiano"],
 en:["serena","ava","samantha","karen","moira","jenny","aria","sonia","libby","zira","google uk english female","google us english"],
 de:["anna","petra","helena","katja","marlene","vicki","hedda","google deutsch"]};
const MALE=/luca|diego|cosimo|daniel|alex|fred|tom|aaron|arthur|oliver|rishi|markus|yannick|stefan|conrad|killian|guy|ryan|male\b/i;
let voices=[]; function load(){ try{ voices=SS.getVoices()||[]; }catch(e){ voices=[]; } }
if(OK){ load(); try{ SS.addEventListener("voiceschanged",load); }catch(e){ SS.onvoiceschanged=load; } }
function pick(l){ const L=voices.filter(v=>(v.lang||"").toLowerCase().replace("_","-").startsWith(l)); if(!L.length) return null;
  const score=v=>{ const n=v.name.toLowerCase(); let s=0; const i=PREF[l].findIndex(p=>n.includes(p)); if(i>=0) s+=40-i; if(/premium|enhanced|natural|neural|siri/.test(n)) s+=30; if(MALE.test(n)) s-=60; if(v.localService) s+=2; return s; };
  return L.slice().sort((a,b)=>score(b)-score(a))[0]; }

/* ---------- sottotitolo: quello che la voce dice si legge anche ---------- */
const cap=document.createElement("div"); cap.className="vx-cap"; cap.setAttribute("aria-live","polite"); cap.hidden=true; cap.innerHTML="<p></p>"; document.body.appendChild(cap);
let capT=0; function show(t){ clearTimeout(capT); cap.firstChild.textContent=t; cap.hidden=false; void cap.offsetWidth; cap.classList.add("on"); }
function hide(){ cap.classList.remove("on"); clearTimeout(capT); capT=setTimeout(()=>{ cap.hidden=true; },700); }
cap.addEventListener("click",()=>stop());

/* ---------- parlare ---------- */
let run=0, busy=false, audio=null;
function stop(){ run++; busy=false; try{ OK&&SS.cancel(); }catch(e){} if(audio){ try{ audio.pause(); }catch(e){} audio=null; } hide(); }
function fill(t){ let p=null, m=null; try{ p=U.me(); }catch(e){} try{ m=U.moon(); }catch(e){}
  const tr=s=>MA.lingua?MA.lingua.t(s):s;
  return t.replace(/\{n\}/g,p&&p.name?p.name:"").replace(/\{luna\}/g,m?tr(m.name).toLowerCase():"").replace(/\{segno\}/g,p&&p.z?tr(p.z.name):"").replace(/^[\s.…,]+/,"").replace(/,\s*\./g,"."); }
function speak(text,key){ if(!on()||busy) return false; const l=lang(), id=++run, parts=fill(text).split("…").map(s=>s.trim()).filter(Boolean); if(!parts.length) return false; busy=true;
  const done=()=>{ if(id===run){ busy=false; hide(); } };
  const tts=()=>{ if(!OK){ /* nessuna voce sul dispositivo: resta il sottotitolo */ let i=0; (function step(){ if(id!==run) return; if(i>=parts.length) return done(); show(parts[i]); setTimeout(step,1400+parts[i++].length*62); })(); return; }
    const v=pick(l); let i=0; (function step(){ if(id!==run) return; if(i>=parts.length) return done(); const s=parts[i++], u=new SpeechSynthesisUtterance(s); u.lang=v?v.lang:({it:"it-IT",en:"en-GB",de:"de-DE"})[l]; if(v) u.voice=v; u.rate=.8; u.pitch=.82; u.volume=1;
      let ended=false; const next=()=>{ if(ended) return; ended=true; clearTimeout(guard); if(id===run) setTimeout(step,620); }; const guard=setTimeout(next,2500+s.length*130); u.onend=next; u.onerror=next; show(s); try{ SS.speak(u); }catch(e){ next(); } })(); };
  /* una registrazione, se c'è, vince sulla voce del dispositivo */
  if(key&&MA.VOCE_REC&&MA.VOCE_REC[l+"/"+key]){ try{ audio=new Audio("audio/voce/"+l+"/"+key+".mp3"); audio.onended=done; audio.onerror=()=>{ audio=null; tts(); }; show(parts.join(" ")); const pr=audio.play(); if(pr&&pr.catch) pr.catch(()=>{ audio=null; tts(); }); }catch(e){ tts(); } }
  else tts();
  return true; }

const day=()=>new Date().toISOString().slice(0,10);
function seen(k){ let o={}; try{ o=JSON.parse(localStorage.getItem("ma27.voce.d")||"{}"); }catch(e){} if(o.d!==day()) o={d:day()}; if(o[k]) return true; o[k]=1; try{ localStorage.setItem("ma27.voce.d",JSON.stringify(o)); }catch(e){} return false; }

const api={
 say:(t,k)=>speak(t,k), stop,
 /* al tocco di «Entra»: saluto di ritorno, diverso ogni giorno */
 welcome(){ const B=T[lang()].back, d=Math.floor(Date.now()/864e5); return speak(B[d%B.length],"back"+(d%B.length)); },
 first(){ if(localStorage.getItem("ma27.voce.first")) return false; if(speak(T[lang()].first,"first")){ localStorage.setItem("ma27.voce.first","1"); return true; } return false; },
 ready(){ return speak(T[lang()].ready,"ready"); },
 page(p){ const t=T[lang()].pg[p]; if(!t||busy||!on()) return false; if(seen(p)) return false; return speak(t,"pg-"+p); },
 get enabled(){ return localStorage.getItem("ma27.voce")!=="0"; },
 set enabled(v){ localStorage.setItem("ma27.voce",v?"1":"0"); if(!v) stop(); },
 test(){ busy=false; return speak(T[lang()].back[1],"back1"); } };
MA.voce=api;

/* prima visita: la voce comincia al primo tocco sulla pagina di benvenuto (i telefoni non lasciano parlare prima) */
addEventListener("pointerdown",function f(){ let S=null; try{ S=U.S(); }catch(e){} if(S&&S.profile){ removeEventListener("pointerdown",f,true); return; }
  if(api.first()||localStorage.getItem("ma27.voce.first")) removeEventListener("pointerdown",f,true); },true);
/* fine del benvenuto: il cielo è pronto */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("#o-go"); if(!b) return; setTimeout(()=>{ let S=null; try{ S=U.S(); }catch(x){} if(S&&S.profile){ sessionStorage.setItem("ma27.in","1"); stop(); api.ready(); } },700); },true);
/* ogni tanto, entrando in una sezione: una frase sola, una volta al giorno per sezione */
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ ar&&ar(p,a); if(a||!sessionStorage.getItem("ma27.in")) return; setTimeout(()=>{ if(location.hash.slice(2).split("/")[0]===p) api.page(p); },900); };
if(MA.onLeave) MA.onLeave(()=>{ /* la frase di una sezione non segue in un'altra */ });
addEventListener("pagehide",stop);
document.addEventListener("visibilitychange",()=>{ if(document.hidden) stop(); });
})();
