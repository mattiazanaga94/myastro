/* ===== MyAstro · Chiaro =====
   Ogni strumento dice a cosa serve, cosa toccare e cosa significa il risultato.
   Dadi, moneta e biscotto si vedono; date, ore e città si scelgono con i tocchi;
   il risultato di un tasto non resta mai fuori dallo schermo. */
(function(){
const U=MA.ui, esc=U.esc, $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const QUIET=matchMedia("(prefers-reduced-motion: reduce)").matches||localStorage.getItem("ma27.motion")==="0";
const t=s=>MA.lingua?MA.lingua.t(s):s, sfx=k=>{ try{ MA.audio.sfx(k); }catch(e){} };
const one=a=>a[Math.floor(Math.random()*a.length)];
const C=MA.chiaro={};

/* ---------- a cosa serve ogni strumento: id del tasto -> una frase ---------- */
const G={
 "wf-go":"Tocca il tasto e aspetta che si fermi: lo spicchio sotto la freccia è il tema della tua giornata.",
 "lk-go":"Un punteggio di fortuna da 1 a 100 per ognuno di voi, valido solo oggi. Domani cambia.",
 "cn":"Tocca testa o croce, poi guarda la moneta cadere. Dieci lanci: a caso se ne indovinano cinque.",
 "ca-go":"Una carta a testa. Vince chi ha il numero più alto.",
 "dd-go":"Tre dadi decidono chi, che cosa e quando. Chi esce deve farlo davvero.",
 "cp-go":"Leggete la frase ad alta voce e toccate il nome di chi ci somiglia di più. Dopo dieci frasi, ognuno ha il suo titolo.",
 "dl-go":"Tre dadi scelgono un gesto, dove e come. Uno di voi lo fa, l'altro lo riceve.",
 "sr-go":"Un tocco e la serata è pronta: atmosfera, musica, un gioco e una domanda da farvi.",
 "iqq-go":"Una domanda alla volta, da farvi a voce. Rispondete a turno.",
 "y-go":"Scegli una domanda, poi tocca la sfera: ti risponde sì, no o non ancora.",
 "k-go":"Toccalo per romperlo: dentro c'è un messaggio per te.",
 "l-go":"Sei numeri da 1 a 90 pescati per te. Ogni tocco ne pesca altri sei.",
 "zn-go":"Una carta è nascosta. Tocca il simbolo che senti e scopri subito se è quello. Sono 25 carte: a caso se ne indovinano 5.",
 "pc":"Tocca una delle quattro carte: solo dopo il caso sceglie quella vincente. Se è la tua, l'hai sentita prima.",
 "pd-go":"Scegli una domanda, poi chiedi. Se oscilla è sì, se trema è no, se gira è troppo presto per dirlo.",
 "sc-go":"Fissi una superficie scura e lasci arrivare le immagini. Poi tocchi quello che hai visto e lo conservi nel diario.",
 "fu-go":"Scegli un ambito e un periodo: ricevi una carta guida e che cosa può succedere.",
 "tl-go":"Il tuo futuro in fila, da vicino a lontano: che cosa può arrivare e in quale momento.",
 "dm-go":"Uno sguardo a una vita parallela: chi saresti in un altro mondo.",
 "fg-go":"Una previsione breve per ognuno di voi e una per tutti insieme.",
 "ln-go":"Tre carte da leggere in fila, come una frase: la situazione, che cosa la muove, dove porta.",
 "ge-go":"Un tocco traccia quattro file di punti. Il disegno che ne esce ha un nome e un consiglio.",
 "og-go":"I druidi legavano ogni segno a un albero. Quello che esce è il consiglio di oggi.",
 "md-re":"È il cielo della tua nascita trasformato in disegno: solo tuo. Puoi scaricarlo come sfondo del telefono.",
 "sg-dl":"Scegli un desiderio: le sue lettere diventano un segno da tenere con te.",
 "br-go":"Segui il cerchio: si allarga quando inspiri, si stringe quando espiri. Dura poco più di un minuto.",
 "gg-go":"Non sapete cosa fare insieme? Un tocco e avete un gioco, senza preparare niente.",
 "act-go":"Un tocco e avete un'idea da fare insieme, voi due.",
 "nt-on":"Scegli l'ora: ogni mattina ti ricordiamo la carta e il cielo del giorno.",
 "i-go":"Scegli una domanda e lancia: sei lanci formano un disegno di sei linee, e ogni disegno ha un consiglio antico.",
 "t-go":"Scegli la stesa e tocca il tasto. Poi tocca le carte una a una: ognuna si gira e ti parla.",
 "n-go":"Dal nome e dalla data di nascita escono i tuoi numeri. Ognuno racconta una parte di te.",
 "vp-me":"Un racconto su chi potresti essere stato in un'altra epoca, costruito sul tuo cielo. Ogni tocco ne racconta un'altra.",
 "d-save":"Tocca come ti senti e salva: rileggendo vedrai come cambi con la Luna.",
 "s-save":"Tocca quello che c'era nel sogno: ti diciamo subito che cosa significa.",
 "dq-go":"Una domanda alla volta, da farvi a voce. Non serve scrivere: serve rispondere davvero."};
/* il testo di prima resta, chiuso, per chi vuole sapere da dove viene */
const STORIA={"zn-go":1,"sc-go":1,"dm-go":1};
function guide(root){ Object.keys(G).forEach(id=>{ const b=document.getElementById(id); if(!b||!root.contains(b)||b.dataset.ch) return; b.dataset.ch=1;
  if(id==="cp-go"&&!$("#cp-out")) return; const box=b.closest(".panel")||b.closest(".form-row"); if(!box) return;
  const p=document.createElement("p"); p.className="ch-how"; p.textContent=G[id];
  const h=$("h2,h3",box), old=$$(".muted",box).find(x=>x.tagName==="P"&&!x.id&&h&&x.previousElementSibling===h);
  if(old){ if(STORIA[id]){ const d=document.createElement("details"); d.className="ch-storia"; d.innerHTML=`<summary>Da dove viene</summary>`; old.replaceWith(p); d.appendChild(old); box.appendChild(d); } else old.replaceWith(p); return; }
  if(id==="i-go"||id==="t-go"||id==="n-go"||!h) box.insertAdjacentElement(box.classList.contains("panel")?"afterbegin":"beforebegin",p); else h.insertAdjacentElement("afterend",p); }); }

/* ---------- dadi con le parole ---------- */
C.dice=labels=>`<div class="ch-dice">${labels.map(l=>`<div class="ch-dw"><div class="ch-die"><b>?</b></div><small>${esc(l)}</small></div>`).join("")}</div><div class="ch-say" aria-live="polite"></div>`;
C.roll=(box,faces,picked,say,btn)=>{ const D=$$(".ch-die",box), out=$(".ch-say",box); if(!D.length||box.dataset.go) return; box.dataset.go=1; if(btn) btn.disabled=true; out.textContent=""; sfx("click"); if(navigator.vibrate) try{ navigator.vibrate(14); }catch(e){}
  const end=()=>{ if(!box.isConnected) return; delete box.dataset.go; if(btn) btn.disabled=false; out.innerHTML=say; sfx("win"); };
  if(QUIET){ D.forEach((d,i)=>{ d.firstChild.textContent=picked[i]; }); end(); return; }
  D.forEach((d,i)=>{ const b=d.firstChild, dur=760+i*300; let n=0; b.textContent=one(faces[i]);
    const iv=setInterval(()=>{ if(!box.isConnected){ clearInterval(iv); return; } b.textContent=faces[i][n++%faces[i].length]; },95);
    d.classList.remove("ok"); d.animate([{transform:"none"},{transform:`translateY(-34px) rotate(${150+i*40}deg)`,offset:.35},{transform:`translateY(0) rotate(${300+i*20}deg)`,offset:.7},{transform:"translateY(-9px) rotate(345deg)",offset:.86},{transform:"rotate(360deg)"}],{duration:dur,easing:"cubic-bezier(.3,.6,.3,1)"});
    setTimeout(()=>{ clearInterval(iv); b.textContent=picked[i]; d.classList.add("ok"); sfx("click"); },dur); });
  setTimeout(end,760+(D.length-1)*300+160); };

/* dadi dell'amore: sei facce per dado, ogni combinazione ha senso */
const GE=["Bacio","Carezza","Massaggio","Soffio caldo","Morso leggero","Sfiorare"], GEF=["un bacio","una carezza","un massaggio","un soffio caldo","un morso leggero","un tocco appena sfiorato"],
 DO=["Sul collo","Sulle mani","Sulla schiena","Sulle spalle","Dietro l'orecchio","Sui polsi"], CO=["10 secondi","Un minuto","Pianissimo","A occhi chiusi","In silenzio","Con la musica"], COF=["per dieci secondi","per un minuto intero","pianissimo","a occhi chiusi","senza dire una parola","con la vostra musica"];
let turno=0;
C.amore=(box,btn,chi)=>{ const i=Math.floor(Math.random()*6), j=Math.floor(Math.random()*6), k=Math.floor(Math.random()*6); const a=chi.length>1?chi[turno%2]:"", b=chi.length>1?chi[(turno+1)%2]:""; turno++;
  C.roll(box,[GE,DO,CO],[GE[i],DO[j],CO[k]],`<p class="ch-fr">${a?`<b>${esc(a)}</b> regala a <b>${esc(b)}</b> `:""}${a?GEF[i]:GEF[i][0].toUpperCase()+GEF[i].slice(1)} ${DO[j].toLowerCase()}, ${COF[k]}.</p><p class="muted">${a?`Al prossimo lancio tocca a ${esc(b)}.`:"Al prossimo lancio scambiatevi i ruoli."} Se non vi va, rilanciate.</p>`,btn); };

/* dadi della sfida */
const SF=[["Ballo","balla da solo la prossima canzone"],["Segreto","racconta un segreto che qui nessuno conosce"],["Imitazione","imita una persona del gruppo finché qualcuno la indovina"],["Complimento","fa un complimento sincero a ognuno"],["Canzone","canta il ritornello della sua canzone preferita"],["Ricordo","racconta il suo ricordo più buffo"],
 ["Brindisi","inventa un brindisi con il nome di tutti"],["Storia","racconta una storia di paura in un minuto"],["Verità","risponde con sincerità a una domanda del gruppo"],["Statua","resta immobile come una statua per un minuto"],["Oracolo","predice il futuro alla persona alla sua destra"],["Risata","fa ridere qualcuno senza parlare"],
 ["Abbraccio","abbraccia la persona che conosce da più tempo"],["Poesia","improvvisa una poesia sulla Luna"],["Rivelazione","dice qual è stato il suo primo amore"],["Voce","parla con una voce buffa per cinque minuti"],["Sogno","racconta l'ultimo sogno che ricorda"],["Servizio","porta da bere a tutti"]];
const QU=["Subito","Fra 5 minuti","Al brindisi","Entro stasera","A luci basse","A mezzanotte"], QUF=["subito","entro cinque minuti","al prossimo brindisi","entro stasera","a luci basse","a mezzanotte in punto"];
C.sfida=(box,btn,chi)=>{ const P=chi.length?chi:["Tu"], w=one(P), s=one(SF), q=Math.floor(Math.random()*6);
  C.roll(box,[P,SF.map(x=>x[0]),QU],[w,s[0],QU[q]],`<p class="ch-fr"><b>${esc(w)}</b> ${s[1]}, ${QUF[q]}.</p>`,btn); };

/* ---------- moneta ---------- */
C.coin=()=>`<div class="ch-coin" aria-hidden="true"><div class="ch-cn"><i>Testa</i><i>Croce</i></div></div>`;
let giri=0;
C.flip=(box,croce,done)=>{ const c=$(".ch-cn",box); if(!c){ done(); return; } giri+=(QUIET?0:4)*360; const to=giri+(croce?180:0); c.style.transform=`rotateX(${to}deg)`; if(QUIET){ done(); return; }
  $(".ch-coin",box).animate([{transform:"none"},{transform:"translateY(-46px)"},{transform:"none"}],{duration:1000,easing:"cubic-bezier(.3,0,.5,1)"}); setTimeout(()=>{ if(box.isConnected) done(); },1020); };

/* ---------- biscotto della fortuna ---------- */
C.cookie=()=>`<button type="button" class="ch-cookie" id="k-go" aria-label="Rompi il biscotto"><svg viewBox="0 0 200 124" aria-hidden="true"><defs><linearGradient id="ck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3ad"/><stop offset=".55" stop-color="#dfa659"/><stop offset="1" stop-color="#8d5522"/></linearGradient></defs>
 <g class="ck-l"><path fill="url(#ck)" d="M100 14C62 12 20 34 18 78c-1 24 24 36 42 20 13-12 26-26 40-27l-6-18 7-15z"/><path fill="none" stroke="#fff0cf" stroke-opacity=".55" stroke-width="2" stroke-linecap="round" d="M34 62c8-20 28-32 50-35"/></g>
 <g class="ck-r"><path fill="url(#ck)" d="M100 14c38-2 80 20 82 64 1 24-24 36-42 20-13-12-26-26-40-27l-6-18 7-15z"/><path fill="none" stroke="#6d3f17" stroke-opacity=".4" stroke-width="2" stroke-linecap="round" d="M166 74c-4 14-14 18-22 12"/></g></svg></button>`;

/* ---------- scelta a tocchi: date, ore, città ---------- */
const MES="gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split(" "), p2=n=>String(n).padStart(2,"0");
const loc=()=>({en:"en-GB",de:"de-DE"}[MA.lingua&&MA.lingua.lang]||"it-IT");
const dName=v=>{ const d=new Date(v+"T12:00:00"); return isNaN(d)?"":d.toLocaleDateString(loc(),{day:"numeric",month:"long",year:"numeric"}); };
const mName=m=>new Date(2024,m-1,15).toLocaleDateString(loc(),{month:"long"});
let sheet=null;
function closeSheet(){ if(!sheet) return; const s=sheet; sheet=null; s.el.classList.remove("on"); document.removeEventListener("keydown",s.key,true); setTimeout(()=>s.el.remove(),QUIET?0:260); if(s.from&&s.from.isConnected) s.from.focus({preventScroll:true}); }
function openSheet(from){ closeSheet(); const el=document.createElement("div"); el.className="ch-sheet"; el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true");
  el.innerHTML=`<div class="ch-sh"><div class="ch-shh"><button type="button" class="ch-bk" aria-label="Indietro">${MA.v27.svg("back")}</button><b></b><button type="button" class="ch-x" aria-label="Chiudi">${MA.v27.svg("close")}</button></div><div class="ch-shb"></div></div>`;
  document.body.appendChild(el); requestAnimationFrame(()=>el.classList.add("on"));
  const key=e=>{ if(e.key==="Escape"){ e.preventDefault(); closeSheet(); } }; document.addEventListener("keydown",key,true); sheet={el,key,from};
  el.addEventListener("click",e=>{ if(e.target===el) closeSheet(); }); $(".ch-x",el).onclick=closeSheet; MA.onLeave&&MA.onLeave(closeSheet); return el; }
/* un passo: titolo, voci [valore, testo], quante colonne */
function step(el,title,items,cols,on,back,cur){ el.setAttribute("aria-label",t(title)); $(".ch-shh b",el).textContent=t(title); const bk=$(".ch-bk",el); bk.style.visibility=back?"visible":"hidden"; bk.onclick=back||null;
  const b=$(".ch-shb",el); b.innerHTML=`<div class="ch-grid" style="--c:${cols}">${items.map(([v,l,w])=>`<button type="button" data-v="${esc(v)}" class="${String(v)===String(cur)?"on ":""}${w?"wide":""}">${esc(l)}</button>`).join("")}</div>`; b.scrollTop=0;
  $(".ch-grid",b).onclick=e=>{ const x=e.target.closest("button"); if(!x) return; sfx("click"); on(x.dataset.v); }; const f=$("button.on",b)||$("button",b); if(f) f.focus({preventScroll:true}); return b; }
function range(inp){ const y=new Date().getFullYear(); return inp.id==="cp-d"?[y,y+30]:inp.id==="al-d"?[1940,y]:[1920,y]; }
function pickDate(inp,from,done){ const el=openSheet(from), [a,z]=range(inp), now=new Date(), iso=new Date(now-now.getTimezoneOffset()*6e4).toISOString().slice(0,10), [cy,cm,cd]=(inp.value||"").split("-").map(Number); const fut=inp.id==="cp-d", ok=v=>fut?v>iso:v<=iso;
  const years=(l,back)=>step(el,"Che anno?",l.map(y=>[y,y]),4,y=>months(+y,()=>years(l,back)),back,cy);
  const dec=()=>{ const L=[]; for(let d=Math.floor(z/10)*10;d>=a;d-=10) L.push([d,d+" – "+Math.min(d+9,z)]); step(el,"In quali anni?",L,2,d=>{ const l=[]; for(let y=+d;y<=Math.min(+d+9,z);y++) l.push(y); years(l,dec); },null,cy?Math.floor(cy/10)*10:""); };
  const months=(y,back)=>step(el,"Che mese?",MES.map((_,i)=>i+1).filter(m=>fut?`${y}-${p2(m)}-31`>iso:`${y}-${p2(m)}-01`<=iso).map(m=>[m,mName(m)]),3,m=>days(y,+m,()=>months(y,back)),back,cy===y?cm:"");
  const days=(y,m,back)=>{ const n=new Date(y,m,0).getDate(), L=[]; for(let d=1;d<=n;d++) if(ok(`${y}-${p2(m)}-${p2(d)}`)) L.push([d,d]); step(el,"Che giorno?",L,7,d=>{ closeSheet(); done(`${y}-${p2(m)}-${p2(d)}`); },back,cy===y&&cm===m?cd:""); };
  if(fut){ const l=[]; for(let y=a;y<=z;y++) l.push(y); years(l,null); } else dec(); }
function pickTime(inp,from,done){ const el=openSheet(from), [ch,cm]=(inp.value||"").split(":"); const birth=!/^nt-/.test(inp.id);
  const hours=()=>step(el,"A che ora?",[...(birth?[["","Non lo so",1]]:[]),...Array.from({length:24},(_,h)=>[p2(h),p2(h)])],6,h=>{ if(h===""){ closeSheet(); done(""); return; } mins(h); },null,ch||"-");
  const mins=h=>{ const L=[]; for(let m=0;m<60;m+=5) L.push([p2(m),h+":"+p2(m)]); step(el,"E i minuti?",L,4,m=>birth?fine(h,+m):fin(h,+m),hours,cm); };
  const fin=(h,m)=>{ closeSheet(); done(h+":"+p2(m)); };
  const fine=(h,m)=>step(el,"Più preciso?",[0,1,2,3,4].map(k=>[m+k,h+":"+p2(m+k)]),5,k=>fin(h,+k),()=>mins(h),cm===undefined?"":+cm);
  hours(); }
function pickCity(inp,from,done){ const el=openSheet(from), L=MA.cities.map(c=>c[0]);
  const show=l=>{ const list=l?L.filter(x=>x[0].toUpperCase()===l).sort((a,b)=>a.localeCompare(b)):L.slice(0,24);
    const b=step(el,l?"Quale città?":"Dove?",list.map(x=>[x,x]),2,v=>{ closeSheet(); done(v); },l?()=>show(""):null,inp.value);
    const AZ=[...new Set(L.map(x=>x[0].toUpperCase()))].sort(); b.insertAdjacentHTML("afterbegin",`<div class="ch-az">${AZ.map(x=>`<button type="button" class="${x===l?"on":""}">${x}</button>`).join("")}</div>`);
    b.insertAdjacentHTML("beforeend",`<div class="ch-free"><button type="button" class="ch-link">La mia città non c'è</button></div>`);
    $(".ch-az",b).onclick=e=>{ const x=e.target.closest("button"); if(x) show(x.textContent); };
    $(".ch-link",b).onclick=()=>{ const f=$(".ch-free",b); f.innerHTML=`<p class="muted">Scegli la città più vicina, oppure scrivi il nome.</p><input type="text" placeholder="Nome della città" autocomplete="off"><button type="button" class="btn gold">Usa questo nome</button>`; const i=$("input",f); i.focus(); $(".btn",f).onclick=()=>{ if(!i.value.trim()) return; closeSheet(); done(i.value.trim()); }; }; };
  show(""); }
const HINT={date:"Scegli la data",time:"Scegli l'ora",city:"Scegli la città"};
function pickers(root){ $$("input[type=date],input[type=time],input[list=cities],input[list=o-cities]",root).forEach(inp=>{ if(inp.dataset.pk) return; const k=inp.hasAttribute("list")?"city":inp.type; inp.dataset.pk=k;
  const b=document.createElement("button"); b.type="button"; b.className="ch-pick";
  const lb=inp.previousElementSibling&&inp.previousElementSibling.tagName==="LABEL"?inp.previousElementSibling.textContent.trim():"";
  const draw=()=>{ const v=inp.value; b.classList.toggle("vuoto",!v); b.textContent=v?(k==="date"?dName(v):v):t(HINT[k]); if(lb) b.setAttribute("aria-label",t(lb)+": "+b.textContent); };
  if(k==="city") inp.removeAttribute("list"); inp.type="hidden"; inp.insertAdjacentElement("afterend",b); draw(); inp.addEventListener("change",draw);
  b.onclick=()=>(k==="date"?pickDate:k==="time"?pickTime:pickCity)(inp,b,v=>{ inp.value=v; inp.dispatchEvent(new Event("input",{bubbles:true})); inp.dispatchEvent(new Event("change",{bubbles:true})); draw(); sfx("flip"); }); }); }

/* ---------- il risultato arriva sotto gli occhi ---------- */
const view=$("#view"); let last=0, moved=0;
view.addEventListener("click",e=>{ if(e.target.closest(".btn,.ch-cookie")) last=performance.now(); },true);
["touchmove","wheel"].forEach(k=>addEventListener(k,()=>{ moved=performance.now(); },{passive:true}));
let due=0;
new MutationObserver(ms=>{ const now=performance.now(); if(!last||now-last>6500||moved>last+120) { later(); return; }
  for(const m of ms){ const o=m.target.nodeType===1&&m.target.closest('[id$="-out"]'); if(o&&m.addedNodes.length&&o.textContent.trim()){ clearTimeout(due); due=setTimeout(()=>{ if(!o.isConnected||moved>last+120) return; last=0; const r=o.getBoundingClientRect(), H=innerHeight; if(r.top>H*.62||r.top<56||(r.bottom>H-90&&r.top>H*.3)) scrollTo({top:Math.max(0,scrollY+r.top-Math.max(84,Math.min(H*.28,H-110-r.height))),behavior:QUIET?"auto":"smooth"}); },140); break; } }
  later(); }).observe(view,{childList:true,subtree:true});
let q=0; function later(){ if(q) return; q=setTimeout(()=>{ q=0; dress(); },60); }
/* incolla: il codice o il link arrivano con un tocco */
function paste(root){ const add=(id,f,go)=>{ const i=$(id,root); if(!i||i.dataset.pt||!navigator.clipboard||!navigator.clipboard.readText) return; i.dataset.pt=1; const b=document.createElement("button"); b.type="button"; b.className="btn ghost ch-inc"; b.textContent="Incolla"; i.insertAdjacentElement("afterend",b);
  b.onclick=async e=>{ e.preventDefault(); let v=""; try{ v=await navigator.clipboard.readText(); }catch(x){} v=f(v.trim()); if(!v){ U.toast("Non trovo niente da incollare"); return; } i.value=v; i.dispatchEvent(new Event("input",{bubbles:true})); const g=$(go); if(g) g.click(); }; };
 add("#lv-code",v=>(v.match(/live\/([a-z0-9]{5})\b/i)||v.match(/^([a-z0-9]{5})$/i)||[])[1]||"","#lv-join"); add("#vv-paste",v=>/duo\//.test(v)?v:"","#vv-paste-go"); }
function dress(){ guide(view); pickers(view); paste(view); }
C.dress=dress;
C.G=G;
const ar=MA.afterRoute; MA.afterRoute=(p,a)=>{ last=0; dress(); ar&&ar(p,a); };
})();
