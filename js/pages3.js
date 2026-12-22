/* ===== MyAstro – v2: accesso veloce, profilo profondo, centro test, "Se fossi…", giochi, fiducia, intimità 18+, veggenza, futuro, biblioteca ===== */
(function(){
const U=MA.ui, {$,esc,today,fmt,hero,shuffle,toast,badge,P,A,person}=U;
const S=()=>U.S(), save=()=>U.save();
const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
const LIK=["Per nulla","Poco","Così così","Abbastanza","Del tutto"];
const TR=["Energia","Mente","Cuore","Radici","Spirito","Mistero"];
const TRN=["il fuoco dell'azione","la luce della mente","la forza del cuore","la solidità delle radici","il respiro dello spirito","il richiamo del mistero"];
const TRD=["dal fuoco dell'azione","dalla luce della mente","dalla forza del cuore","dalla solidità delle radici","dal respiro dello spirito","dal richiamo del mistero"];
const EL2TR={fuoco:0,aria:1,acqua:2,terra:3};
const MAJ=U.deck.filter(c=>c.major);
MA.v2={pick,LIK,TR,TRN};

/* ---------- giocatori ---------- */
function allPeople(){ const s=S(); const a=[]; if(s.profile) a.push({...s.profile,_me:1}); if(s.partner) a.push({...s.partner,_partner:1}); (s.group||[]).forEach(g=>a.push(g)); return a; }
function defaultPlayers(){ const a=allPeople(), m=S().mode; if(m==="coppia") return a.filter(p=>p._me||p._partner).map(p=>p.name); if(m==="gruppo") return a.slice(0,6).map(p=>p.name); return [a[0].name]; }
const temp=[]; // giocatori rapidi (solo nome) della sessione
function playersPicker(id,min=1){ const names=[...new Set([...allPeople().map(p=>p.name),...temp])]; const def=defaultPlayers();
  return `<div class="panel ch-who" style="margin:14px 0"><b>Chi gioca?</b> <small class="muted">Tocca i nomi. Il telefono passa di mano in mano.</small>
  <div id="${id}" style="margin-top:8px">${names.map(n=>`<span class="chip ${def.includes(n)?"on":""}" data-n="${esc(n)}">${esc(n)}</span>`).join("")}<button type="button" class="chip ch-plus" id="${id}-plus" aria-expanded="false">Aggiungi</button></div>
  <div class="ch-guest" id="${id}-g" hidden><small class="muted">Chi si unisce?</small><div class="sugg">${GUEST.map(n=>`<button type="button">${n}</button>`).join("")}</div><div class="form-row"><input id="${id}-new" placeholder="Oppure un nome" autocomplete="off"><button class="btn ghost" id="${id}-add">Aggiungi</button></div></div></div>`; }
const GUEST=["Partner","Amica","Amico","Mamma","Papà","Sorella","Fratello","Nonna","Nonno","Ospite"];
function bindPicker(id){ const box=$("#"+id); if(!box) return; const full=()=>{ if(box.querySelectorAll(".chip.on").length>=6){ toast("Massimo 6 giocatori"); return true; } return false; };
  box.onclick=e=>{const c=e.target.closest(".chip[data-n]"); if(!c) return; if(!c.classList.contains("on")&&full()) return; c.classList.toggle("on"); MA.audio.sfx("hover");};
  const plus=$("#"+id+"-plus"), g=$("#"+id+"-g"); plus.onclick=()=>{ g.hidden=!g.hidden; plus.setAttribute("aria-expanded",String(!g.hidden)); };
  const add=v=>{ v=v.trim(); if(!v||full()) return; const has=[...box.querySelectorAll("[data-n]")].map(x=>x.dataset.n); let n=v,k=2; while(has.includes(n)) n=v+" "+k++; temp.push(n); plus.insertAdjacentHTML("beforebegin",`<span class="chip on" data-n="${esc(n)}">${esc(n)}</span>`); MA.audio.sfx("click"); };
  g.querySelector(".sugg").onclick=e=>{ const b=e.target.closest("button"); if(b) add(b.textContent); };
  $("#"+id+"-add").onclick=()=>{ const i=$("#"+id+"-new"); if(!i.value.trim()){ i.focus(); return; } add(i.value); i.value=""; }; }
const chosen=id=>[...document.querySelectorAll("#"+id+" .chip.on")].map(c=>c.dataset.n);
const pByName=n=>{ const p=allPeople().find(x=>x.name===n); return p&&p.birth?person(p):{name:n}; };

/* ---------- runner a schermo intero (domande una alla volta, passa-il-telefono) ---------- */
function runner(seq,done,opt={}){ const page=(location.hash.replace(/^#\/?/,"")||"home").split("/")[0];
  const TH={coppia:"rose",fiducia:"rose",intimita:"ember",sfide:"rose",capsula:"rose",album:"rose",test:"gold",sefossi:"lilac",anima:"lilac",giochi:"azure",gruppo:"azure",fortuna:"azure",veggenza:"mist",futuro:"mist",vitepassate:"mist",karma:"lilac"}; const th=TH[page]||"gold";
  const img=new URL((MA.IMG&&(MA.IMG[page]||MA.IMG.default))||"img/bg2/default.jpg",location.href).href;
  const el=document.createElement("div"); el.className="runner rn2 th-"+th; el.innerHTML=`<div class="rn-bg" style="background-image:url('${img}')"></div><div class="rn-veil"></div><div class="rn-stage"></div>`; document.body.appendChild(el); requestAnimationFrame(()=>el.classList.add("on"));
  const stage=el.querySelector(".rn-stage"); let i=0,prev=null,busy=false; const ans=[]; const multi=new Set(seq.map(s=>s.who)).size>1;
  const X='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  let shut=false; const close=()=>{ if(shut) return; shut=true; el.classList.remove("on"); setTimeout(()=>el.remove(),450); }; MA.onLeave&&MA.onLeave(close); /* tornando indietro il gioco si chiude, non resta sopra le altre pagine */ MA.audio.sfx("magic");
  const swap=html=>{ const old=stage.querySelector(".rn-card"); const n=document.createElement("div"); n.className="rn-card in"; n.innerHTML=html; if(old){ old.classList.add("out"); setTimeout(()=>old.remove(),420); } stage.appendChild(n); return n; };
  const head=()=>`<div class="rn-top"><div class="rn-seg">${seq.length<=24?seq.map((_,k)=>`<i class="${k<i?"done":k===i?"now":""}"></i>`).join(""):`<b style="width:${i/seq.length*100}%"></b>`}</div><span class="rn-n">${i+1}/${seq.length}</span><button class="rn-x" aria-label="Chiudi">${X}</button></div>`;
  const show=()=>{ if(shut) return; busy=false; if(i>=seq.length){ close(); MA.audio.sfx("win"); done(ans); return; } const s=seq[i];
    if(multi&&s.who!==prev){ prev=s.who; const c=swap(`<div class="rn-top"><span></span><button class="rn-x" aria-label="Chiudi">${X}</button></div><div class="rn-pass"><div class="rn-av">${esc(String(s.who||"?").trim()[0]||"?")}</div><div class="rn-who">Passa il telefono a</div><h2>${esc(s.who)}</h2><p>${opt.secret?"Non sbirciate: le risposte restano segrete fino alla fine.":"Rispondi d'istinto, non c'è giusto o sbagliato."}</p><button class="rn-go">Inizio</button><a class="rn-far" href="#/live">Siete lontani? Giocate ognuno dal suo telefono</a></div>`);
      c.querySelector(".rn-x").onclick=close; c.querySelector(".rn-go").onclick=show; c.querySelector(".rn-far").onclick=close; return; }
    prev=s.who; const long=s.opts.some(o=>String(o[0]).length>26);
    const c=swap(`${head()}<div class="rn-meta">${esc(s.who||"")}${opt.title?`<span>${esc(opt.title)}</span>`:""}</div><div class="rn-q">${esc(s.q)}</div>
      ${s.lik?`<div class="rn-lik">${s.opts.map((o,k)=>`<button class="opt" data-k="${k}" style="--k:${k}" aria-label="${esc(o[0])}"><i></i></button>`).join("")}</div><div class="rn-likl"><span>${esc(s.opts[0][0])}</span><span>${esc(s.opts[s.opts.length-1][0])}</span></div>`
      :`<div class="rn-opts ${long||s.opts.length<3?"one":""}">${s.opts.map((o,k)=>`<button class="opt" data-k="${k}" style="--k:${k}"><em>${"ABCDEFGHIJ"[k]}</em><span>${esc(o[0])}</span></button>`).join("")}</div>`}`);
    c.querySelector(".rn-x").onclick=close;
    c.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ if(busy) return; busy=true; b.classList.add("pick"); ans.push({who:s.who,v:s.opts[+b.dataset.k][1],q:s.q,label:s.opts[+b.dataset.k][0]}); MA.audio.sfx("click"); i++; setTimeout(show,340); }); };
  show(); }
MA.v2.runner=runner;

/* ---------- radar a 6 tratti (disegno SVG) ---------- */
function radar(v,size=240,col="#e8c374"){ const c=size/2,R=size/2-34,mx=Math.max(1,...v); const pt=(i,r)=>[c+Math.cos(-Math.PI/2+i*Math.PI/3)*r,c+Math.sin(-Math.PI/2+i*Math.PI/3)*r];
  let s=`<svg viewBox="0 0 ${size} ${size}" style="width:${size}px;max-width:100%">`;
  [1,.66,.33].forEach(f=>s+=`<polygon points="${[0,1,2,3,4,5].map(i=>pt(i,R*f).join(",")).join(" ")}" fill="none" stroke="#ffffff22"/>`);
  s+=`<polygon points="${v.map((x,i)=>pt(i,R*Math.max(.08,x/mx)).join(",")).join(" ")}" fill="${col}33" stroke="${col}" stroke-width="2"><animate attributeName="opacity" from="0" to="1" dur="1.2s"/></polygon>`;
  TR.forEach((t,i)=>{const [x,y]=pt(i,R+18); s+=`<text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" fill="#d9d2f5">${t}</text>`;}); return s+"</svg>"; }
MA.v2.radar=radar;
function traitsOf(p,answers){ const v=[0,0,0,0,0,0]; answers.forEach(a=>a.forEach((x,i)=>v[i]+=x));
  if(p&&p.el!=null&&EL2TR[p.el]!=null) v[EL2TR[p.el]]+=3; if(p&&p.lp){ if([11,22,33,7].includes(p.lp)) v[5]+=2; if([9,6].includes(p.lp)) v[2]+=1; if([1,8].includes(p.lp)) v[0]+=1; if([4].includes(p.lp)) v[3]+=1; if([3,5].includes(p.lp)) v[1]+=1; if([2].includes(p.lp)) v[2]+=1; }
  const d=S().deep; if(d&&d.traits&&p&&S().profile&&p.name===S().profile.name) d.traits.forEach((x,i)=>v[i]+=x*.5); return v; }
MA.v2.traitsOf=traitsOf;
const cos=(a,b)=>{let d=0,na=0,nb=0;a.forEach((x,i)=>{d+=x*b[i];na+=x*x;nb+=b[i]*b[i];});return d/(Math.sqrt(na*nb)||1);};
function nearest(cat,v,seed=""){ const r=MA.rng(seed); return cat.items.map(it=>[it,cos(v,it[3])+r()*.015]).sort((a,b)=>b[1]-a[1])[0][0]; }

/* ---------- testi profondi combinatori ---------- */
const GIFT=[["accendi le persone intorno a te come una scintilla","trasformi le idee in azione prima che gli altri finiscano di parlarne","hai il coraggio di aprire strade dove gli altri vedono muri","porti calore e movimento ovunque entri","sai rialzarti più forte dopo ogni caduta"],
 ["vedi i collegamenti nascosti tra le cose","sai trovare le parole giuste nel momento giusto","risolvi problemi che bloccano gli altri","impari in fretta e ami capire il perché di tutto","porti chiarezza dove c'è confusione"],
 ["senti le emozioni degli altri prima che le dicano","sai far sentire a casa chi ti sta accanto","ami in modo profondo e leale","curi le ferite con la tua presenza","crei legami che durano tutta la vita"],
 ["sei la roccia su cui gli altri si appoggiano","costruisci cose che durano","hai una pazienza che vince sul tempo","dai concretezza ai sogni","sai godere delle cose semplici e vere"],
 ["percepisci il sacro anche nella vita di tutti i giorni","porti pace dove c'è agitazione","cerchi il senso profondo delle cose","sai guardare oltre le apparenze","hai una saggezza che sembra più antica di te"],
 ["vedi ciò che gli altri non vedono","hai un intuito che spesso anticipa i fatti","custodisci segreti e profondità","attraversi le trasformazioni senza paura","porti magia nelle cose ordinarie"]];
const SHADOW=[["a volte corri così veloce da lasciare indietro chi ami","l'impazienza può bruciare ciò che stai costruendo","rischi di combattere battaglie che non sono tue"],
 ["a volte pensi troppo e senti troppo poco","rischi di nasconderti dietro la logica","il bisogno di avere ragione può allontanarti"],
 ["a volte ti dimentichi di te per prenderti cura degli altri","la paura di perdere può diventare gelosia","prendi tutto molto a cuore, anche ciò che non lo merita"],
 ["a volte la prudenza diventa paura del cambiamento","rischi di restare troppo a lungo dove non stai bene","la testardaggine può chiuderti porte"],
 ["a volte ti stacchi dal mondo concreto","rischi di cercare altrove ciò che è già qui","la ricerca della perfezione interiore può pesarti"],
 ["a volte ti chiudi in un silenzio che gli altri non capiscono","rischi di vedere segni ovunque e fidarti poco","il bisogno di controllo può nascondere vulnerabilità"]];
const GROW=[["concediti di iniziare qualcosa senza aspettare il momento perfetto","fai una cosa coraggiosa a settimana","muovi il corpo: l'energia segue il movimento"],
 ["scrivi i tuoi pensieri ogni sera per fare ordine","impara qualcosa di nuovo ogni mese","fai domande invece di dare risposte"],
 ["lascia entrare qualcuno nel tuo mondo emotivo","di' 'ti voglio bene' più spesso","ascolta le emozioni senza giudicarle"],
 ["crea un piccolo rituale quotidiano che ti radichi","cammina scalzo sull'erba o tocca la terra","porta a termine un progetto, anche piccolo"],
 ["dedica dieci minuti al giorno al silenzio","osserva il cielo di notte","coltiva la gratitudine: tre cose belle ogni sera"],
 ["tieni un diario dei sogni e dei segni","fidati di più del tuo intuito","esplora un simbolo o una tradizione che ti incuriosisce"]];
const LPL={1:"ti chiede di guidare e aprire strade",2:"ti chiede di unire e armonizzare",3:"ti chiede di esprimerti e creare",4:"ti chiede di costruire con pazienza",5:"ti chiede libertà e avventura",6:"ti chiede di amare e proteggere",7:"ti chiede di cercare la verità",8:"ti chiede di manifestare potere e abbondanza",9:"ti chiede di donare e chiudere cicli",11:"è un numero maestro: intuizione e ispirazione",22:"è un numero maestro: costruire grandi visioni",33:"è un numero maestro: amore che guarisce"};
const ELL={fuoco:"il Fuoco amplifica la tua spinta",terra:"la Terra ti dà forma e costanza",aria:"l'Aria ti rende curioso e comunicativo",acqua:"l'Acqua ti rende profondo e sensibile"};
function deepText(item,v,p,seed){ const r=MA.rng(seed+item[0]); const ord=v.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]); const d1=ord[0][1],d2=ord[1][1],w=ord[5][1];
  let t=`<p>Sei <b>${esc(item[0])}</b> ${item[1]}: ${esc(item[2].toLowerCase())}. In te domina ${TRN[d1]}, sostenuto ${TRD[d2]}: ${pick(GIFT[d1],r)}, e ${pick(GIFT[d2],r)}.</p><p><b>La tua ombra:</b> ${pick(SHADOW[d1],r)}.</p><p><b>Per crescere</b> ti serve più ${TRN[w]}: ${pick(GROW[w],r)}.</p>`;
  if(p&&p.z) t+=`<p class="muted">Come ${p.z.name} ${p.z.glyph}&#xFE0E;, ${ELL[p.el]}; il tuo numero ${p.lp} ${LPL[p.lp]||""}.</p>`; return t; }
MA.v2.deepText=deepText;
const ROLE=["il Condottiero che trascina tutti","lo Stratega che vede tre mosse avanti","il Cuore che tiene unito il gruppo","la Roccia su cui contare","il Saggio che porta pace","il Mago che vede l'invisibile"];

/* ================= ACCESSO VELOCE (3-4 domande) ================= */
P.benvenuto=()=>`<div class="onb" id="onb"></div>`;
A.benvenuto=()=>{ const s=S(), d={...(s.profile||{}),mode:s.mode||"singolo"}; let step=0; const box=$("#onb");
  const dots=()=>`<div class="dots">${[0,1,2,3].map(i=>`<i class="${i===step?"on":""}"></i>`).join("")}</div>`;
  const steps=[
   ()=>`${dots()}<div class="big-glyph">✦</div><div class="eyebrow">Ti diamo il benvenuto in MyAstro</div><h1>Come ti chiami?</h1><p class="muted">4 domande veloci e si parte. Tutto resta solo su questo dispositivo.</p><input id="o-v" placeholder="Il tuo nome" value="${esc(d.name||"")}" autocomplete="given-name"><div class="row"><button class="btn gold" id="o-next">Avanti ✦</button></div>`,
   ()=>`${dots()}<div class="big-glyph" id="o-g">${d.birth?person({name:"x",birth:d.birth}).z.glyph+"&#xFE0E;":"☉"}</div><div class="eyebrow">Ciao ${esc(d.name)}</div><h1>Qual è la tua data di nascita?</h1><input id="o-v" type="date" value="${esc(d.birth||"")}"><p id="o-sign" class="muted"></p><div class="row"><button class="btn ghost" id="o-back">←</button><button class="btn gold" id="o-next">Avanti ✦</button></div>`,
   ()=>`${dots()}<div class="big-glyph">🪐</div><div class="eyebrow">Facoltativo</div><h1>Ora e luogo di nascita</h1><p class="muted">Servono per Ascendente, case e tema natale preciso. Puoi saltare e aggiungerli dopo.</p><input id="o-t" type="time" value="${esc(d.time||"")}"><input id="o-p" list="o-cities" placeholder="Città di nascita" value="${esc(d.place||"")}"><datalist id="o-cities">${MA.cities.map(c=>`<option value="${esc(c[0])}">`).join("")}</datalist><div class="row"><button class="btn ghost" id="o-back">←</button><button class="btn ghost" id="o-skip">Salta</button><button class="btn gold" id="o-next">Avanti ✦</button></div>`,
   ()=>`${dots()}<div class="big-glyph">💫</div><h1>Come vuoi viaggiare?</h1><div class="modes">${[["singolo","✦","Da solo"],["coppia","💞","In coppia"],["gruppo","👥","In gruppo"]].map(([id,i,t])=>`<div class="mode ${d.mode===id?"on":""}" data-m="${id}"><b>${i}</b>${t}</div>`).join("")}</div>
     <div id="o-pp" style="display:${d.mode==="coppia"?"block":"none"}"><p class="muted">Il tuo partner (puoi farlo anche dopo)</p><input id="o-pn" placeholder="Nome del partner" value="${esc((s.partner||{}).name||"")}"><input id="o-pb" type="date" value="${esc((s.partner||{}).birth||"")}"></div>
     <div class="row"><button class="btn ghost" id="o-back">←</button><button class="btn gold" id="o-go">Entra nel cielo ✦</button></div>`];
  const render=()=>{ box.innerHTML=`<div class="step">${steps[step]()}</div>`; MA.audio.sfx("flip"); const v=$("#o-v"); if(v){ v.focus(); v.onkeydown=e=>{if(e.key==="Enter")$("#o-next").click();}; }
    const bk=$("#o-back"); if(bk) bk.onclick=()=>{step--;render();};
    if(step===1){ const upd=()=>{ if(!v.value) return; const z=person({name:"x",birth:v.value}).z; $("#o-g").innerHTML=z.glyph+"&#xFE0E;"; $("#o-sign").innerHTML=`<b style="color:var(--gold-2)">${z.name}</b> · elemento ${z.element} · governato da ${z.ruler}`; $("#o-g").animate([{transform:"scale(.4) rotate(-90deg)",opacity:0},{transform:"none",opacity:1}],{duration:700,easing:"cubic-bezier(.2,.8,.2,1)"}); MA.audio.sfx("magic"); }; v.onchange=upd; v.oninput=upd; if(v.value) upd(); }
    const nx=$("#o-next"); if(nx) nx.onclick=()=>{ if(step===0){ if(!v.value.trim()){toast("Scrivi il tuo nome");return;} d.name=v.value.trim(); }
      if(step===1){ if(!v.value){toast("Inserisci la data di nascita");return;} d.birth=v.value; }
      if(step===2){ d.time=$("#o-t").value; d.place=$("#o-p").value.trim(); } step++; render(); };
    const sk=$("#o-skip"); if(sk) sk.onclick=()=>{step++;render();};
    if(step===3){ document.querySelectorAll(".onb .mode").forEach(m=>m.onclick=()=>{ d.mode=m.dataset.m; document.querySelectorAll(".onb .mode").forEach(x=>x.classList.toggle("on",x===m)); $("#o-pp").style.display=d.mode==="coppia"?"block":"none"; MA.audio.sfx("click"); });
      $("#o-go").onclick=()=>{ const st=S(); st.profile={name:d.name,birth:d.birth,time:d.time||"",place:d.place||"",tz:(st.profile||{}).tz}; st.mode=d.mode;
        if(d.mode==="coppia"){ const pn=$("#o-pn").value.trim(),pb=$("#o-pb").value; if(pn&&pb){ st.partner={...(st.partner||{}),name:pn,birth:pb}; badge("coppia"); } }
        save(); badge("primo"); const b=document.createElement("div"); b.className="burst"; document.body.appendChild(b); setTimeout(()=>b.remove(),1200); MA.audio.sfx("win");
        const af=sessionStorage.getItem("myastro.after"); if(af){ sessionStorage.removeItem("myastro.after"); location.hash=af; return; } location.hash= d.mode==="coppia"&&!st.partner?"#/coppia": d.mode==="gruppo"?"#/gruppo":"#/home"; }; } };
  render(); };

/* ================= PROFILO PROFONDO (facoltativo) ================= */
const DEEPQ=[["Oggi la tua vita sentimentale è…",["Single e libero/a","Single ma cerco","In coppia","Sposato/a o convivente","È complicato"],"status"],
 ["Cosa cerchi soprattutto qui?",["Amore e coppia","Conoscermi meglio","Divertimento con amici","Spiritualità","Previsioni e futuro"],"intent"],
 ["Quanto credi a astrologia e oracoli?",["Scettico ma curioso","Aperto a tutto","Ci credo molto"],"belief"],
 ["Genere (serve solo per il numero Kua del Feng Shui)",["Uomo","Donna","Preferisco non dirlo"],"gender"]];
P.anima=()=>{ const d=S().deep, p=U.me(); return `${hero("Facoltativo · 2 minuti","Il tuo profilo profondo","Rispondi a qualche domanda su di te: i giochi, i test, il \"Se fossi…\", le vite passate e le previsioni diventano più personali. Puoi rifarlo quando vuoi.")}
 ${d?`<div class="two"><div class="reveal"><div class="eyebrow">Il tuo ritratto interiore</div>${radar(d.traits,280)}<p>${deepText(MA.SEFOSSI.tarocco.items.slice().sort((a,b)=>cos(d.traits,b[3])-cos(d.traits,a[3]))[0],d.traits,p,p.name)}</p></div>
   <div class="panel"><h2>Cosa sappiamo di te</h2><div class="kv">${DEEPQ.map(q=>`<div><span>${q[0].split("(")[0]}</span><b>${esc(d[q[2]]||"–")}</b></div>`).join("")}<div><span>Una parola per te</span><b>${esc(d.word||"–")}</b></div><div><span>Tratto dominante</span><b>${TR[d.traits.indexOf(Math.max(...d.traits))]}</b></div></div><button class="btn gold" id="an-go" style="margin-top:14px">Rifai il profilo ✦</button></div></div>`
 :`<div class="reveal"><div class="rg">🪞</div><h2>Raccontati in 16 domande</h2><p class="muted">Nessuna risposta giusta: scegli d'istinto.</p><input id="an-w" placeholder="Una parola che ti descrive (facoltativo)" style="max-width:360px;width:100%;margin:8px 0 14px"><br><button class="btn gold" id="an-go">Inizia ✦</button></div>`}`; };
A.anima=()=>{ $("#an-go").onclick=()=>{ const w=($("#an-w")||{}).value||(S().deep||{}).word||""; const p=U.me();
  const seq=[...DEEPQ.map(q=>({who:p.name,q:q[0],opts:q[1].map(o=>[o,{k:q[2],v:o}])})),...MA.TRAITQ.map(q=>({who:p.name,q:q[0],opts:shuffle(q[1]).map(o=>[o[0],{t:o[1]}])}))];
  runner(seq,ans=>{ const d={word:w,traits:[0,0,0,0,0,0],date:today()}; ans.forEach(a=>{ if(a.v.k) d[a.v.k]=a.v.v; if(a.v.t) a.v.t.forEach((x,i)=>d.traits[i]+=x); }); S().deep=d; save(); badge("primo"); toast("✨ Profilo profondo salvato"); U.route(); },{title:"Profilo profondo"}); }; };

/* ================= CENTRO TEST ================= */
const EXTRA=[["sefossi","🦋","Se fossi…","Animale, divinità, albero, pianeta, cristallo, creatura, carta, colore, luogo: 9 ritratti in un solo gioco"],["giochi","🎲","Giochi di gruppo e fortuna","Chi è più probabile che…, Quanto mi conosci, Ruota, Moneta, Carta alta"],["fiducia","🤝","Fiducia e amore","Il test di coppia ispirato alle ricerche di Gottman"],["intimita","🔥","Intimità di coppia 18+","Quiz, desideri condivisi, giochi"],["veggenza","👁️","Test ESP e veggenza","Carte Zener con statistica vera, precognizione, pendolo"],["futuro","⏳","Il tuo futuro","Previsioni, linea del tempo, altre dimensioni"],["vitepassate","🏺","Vite passate","Chi eri in un'altra epoca"],["archetipi","🎭","Enneagramma e archetipi","Il tuo tipo e il tuo animale guida"]];
P.test=(id)=>{ const t=id&&MA.TESTS.find(x=>x.id===id); if(t) return testPage(t);
  return `${hero("Talenti, personalità, fortuna, amore","Centro test",`${MA.TESTS.length} test basati su modelli reali (Gardner, Big Five, Wiseman, Chapman, Horne-Östberg) più decine di giochi. Ogni volta le domande cambiano. Da soli, in coppia o in gruppo fino a 6.`)}
  <div class="section"><h2>Test scientifici e di riflessione</h2><div class="grid" style="--min:240px">${MA.TESTS.map(t=>`<a class="card click" href="#/test/${t.id}" style="text-decoration:none;color:inherit"><div class="glyph">${t.ico}</div><div class="eyebrow">${t.cat}</div><h3>${t.n}</h3><small>${t.take||t.q.length} domande a caso su ${t.q.length}</small></a>`).join("")}</div></div>
  <div class="section"><h2>Giochi e test profondi</h2><div class="grid" style="--min:240px">${EXTRA.map(([id,i,n,d])=>`<a class="card click" href="#/${id}" style="text-decoration:none;color:inherit"><div class="glyph">${i}</div><h3>${n}</h3><small>${d}</small></a>`).join("")}</div></div>`; };
function testPage(t){ const res=(S().results||{})[t.id];
  return `${hero(t.cat,t.ico+" "+t.n,t.info)}${playersPicker("tp")}<button class="btn gold" id="tp-go">Inizia il test ✦</button> <a class="btn ghost" href="#/test">← Tutti i test</a>
  <div id="tp-out" style="margin-top:22px">${res?renderResults(t,res):""}</div>`; }
function balanced(t,r){ if(t.type!=="likert") return shuffle(t.q,r).slice(0,t.take||t.q.length); const by={}; shuffle(t.q,r).forEach(q=>(by[q[1]]=by[q[1]]||[]).push(q)); const out=[]; const keys=Object.keys(by); let k=0;
  while(out.length<(t.take||t.q.length)&&keys.some(x=>by[x].length)){ const kk=keys[k%keys.length]; if(by[kk].length) out.push(by[kk].pop()); k++; } return shuffle(out,r); }
function seqFor(t,name){ return balanced(t,Math.random).map(q=>t.type==="likert"?{who:name,q:q[0],lik:1,opts:LIK.map((l,k)=>[l,{d:q[1],v:q[2]?5-k:k+1}])}:{who:name,q:q[0],opts:shuffle(q[1]).map(o=>[o[0],{d:o[1],v:1}])}); }
function scoreT(t,ans){ const sc={},cnt={}; Object.keys(t.dims).forEach(k=>{sc[k]=0;cnt[k]=0;}); ans.forEach(a=>{sc[a.v.d]+=a.v.v;cnt[a.v.d]++;});
  const tot=ans.length||1, pct={}; Object.keys(sc).forEach(k=>pct[k]=t.type==="likert"?(cnt[k]?Math.round((sc[k]/cnt[k]-1)/4*100):50):Math.round(sc[k]/tot*100)); return pct; }
function renderResults(t,res){ const names=Object.keys(res); const D=t.dims;
  let h=`<div class="grid" style="--min:300px">`+names.map(n=>{ const pct=res[n].pct; const ord=Object.entries(pct).sort((a,b)=>b[1]-a[1]); const top=D[ord[0][0]];
    return `<div class="reveal" style="text-align:left"><div class="eyebrow">${esc(n)} · ${fmt(res[n].date)}</div><h2>${top[0]}</h2><p>${top[1]}${top[2]?`<br><small class="muted">💡 ${top[2]}</small>`:""}</p>
    ${ord.map(([k,v])=>`<div style="display:flex;justify-content:space-between"><small>${D[k][0]}</small><small>${v}%</small></div><div class="meter"><i data-w="${v}"></i></div>`).join("")}</div>`; }).join("")+`</div>`;
  if(names.length>1){ const keys=Object.keys(D); const sim=[]; for(let i=0;i<names.length;i++) for(let j=i+1;j<names.length;j++){ const a=res[names[i]].pct,b=res[names[j]].pct; const diff=keys.reduce((s,k)=>s+Math.abs(a[k]-b[k]),0)/keys.length;
      const meet=keys.map(k=>[k,Math.min(a[k],b[k])]).sort((x,y)=>y[1]-x[1])[0][0], comp=keys.map(k=>[k,Math.abs(a[k]-b[k])]).sort((x,y)=>y[1]-x[1])[0][0];
      sim.push(`<div class="card"><h3>${esc(names[i])} & ${esc(names[j])}</h3><div class="big-num">${Math.max(55,Math.round(100-diff))}%</div><small>somiglianza</small><p><b>Punto d'incontro:</b> ${D[meet][0]}. <b>Dove vi completate:</b> ${D[comp][0]} – ${esc(a[comp]>b[comp]?names[i]:names[j])} può insegnarlo all'altro.</p></div>`); }
    h+=`<div class="section"><h2>Confronto</h2><div class="grid" style="--min:260px">${sim.join("")}</div></div>`; }
  return h; }
A.test=(id)=>{ const t=id&&MA.TESTS.find(x=>x.id===id); if(!t){ return; } bindPicker("tp"); setTimeout(()=>document.querySelectorAll(".meter i").forEach(i=>i.style.width=i.dataset.w+"%"),80);
  $("#tp-go").onclick=()=>{ const ps=chosen("tp"); if(!ps.length){toast("Scegli almeno un giocatore");return;} const seq=ps.flatMap(n=>seqFor(t,n));
    runner(seq,ans=>{ const st=S(); st.results=st.results||{}; const res={}; ps.forEach(n=>res[n]={pct:scoreT(t,ans.filter(a=>a.who===n)),date:today()}); st.results[t.id]=res; save(); badge("primo");
      $("#tp-out").innerHTML=renderResults(t,res); $("#tp-out").scrollIntoView({behavior:"smooth"}); setTimeout(()=>document.querySelectorAll(".meter i").forEach(i=>i.style.width=i.dataset.w+"%"),120); },{title:t.n}); }; };

/* ================= SE FOSSI… ================= */
P.sefossi=()=>`${hero("Il gioco dei ritratti","Se fossi…","Rispondi a 8 domande simboliche: il tuo profilo a 6 tratti (energia, mente, cuore, radici, spirito, mistero) si fonde con segno, elemento, numero del destino e profilo profondo. Ne escono 9 ritratti personali, ogni volta con parole diverse. In coppia scoprite anche cosa siete insieme; in gruppo, il ruolo di ognuno.")}
 ${playersPicker("sf")}<div class="panel"><b>Cosa vuoi scoprire?</b><div id="sf-cat" style="margin-top:6px">${Object.entries(MA.SEFOSSI).map(([k,c])=>`<span class="chip on" data-k="${k}">${c.ico} ${c.n.replace("Se fossi ","")}</span>`).join("")}</div></div>
 <button class="btn gold" id="sf-go" style="margin-top:12px">Gioca ✦</button><div id="sf-out" style="margin-top:22px"></div>`;
A.sefossi=()=>{ bindPicker("sf"); $("#sf-cat").onclick=e=>{const c=e.target.closest(".chip"); if(c) c.classList.toggle("on");};
  $("#sf-go").onclick=()=>{ const ps=chosen("sf"), cats=[...document.querySelectorAll("#sf-cat .chip.on")].map(c=>c.dataset.k); if(!ps.length||!cats.length){toast("Scegli giocatori e ritratti");return;}
    const qs=shuffle(MA.TRAITQ).slice(0,8); const seq=ps.flatMap(n=>qs.map(q=>({who:n,q:q[0],opts:shuffle(q[1]).map(o=>[o[0],o[1]])})));
    runner(seq,ans=>{ const seed=Date.now()+""; const V={}; ps.forEach(n=>V[n]=traitsOf(pByName(n),ans.filter(a=>a.who===n).map(a=>a.v)));
      let h=ps.map(n=>{ const p=pByName(n); const v=V[n]; const dom=v.indexOf(Math.max(...v));
        const its=cats.map(k=>[k,nearest(MA.SEFOSSI[k],v,seed+n+k)]); const ord=v.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]);
        return `<div class="section"><h2>${esc(n)} ${p.z?p.z.glyph+"&#xFE0E;":""}</h2><div class="two"><div class="reveal">${radar(v,260)}<p>Tratto dominante: <b>${TR[dom]}</b>${ps.length>2?`<br>Nel gruppo sei <b>${ROLE[dom]}</b>`:""}</p></div>
        <div class="reveal" style="text-align:left"><div class="eyebrow">${MA.SEFOSSI[its[0][0]].n}</div><div class="rg" style="text-align:center">${its[0][1][1]}</div>${deepText(its[0][1],v,p,seed+n)}</div></div>
        <div class="grid" style="--min:220px;margin-top:16px">${its.slice(1).map(([k,it],j)=>{const r=MA.rng(seed+n+k); const t=ord[j%3][1]; return `<div class="card" style="text-align:center"><div class="eyebrow">${MA.SEFOSSI[k].n}</div><div style="font-size:3rem;animation:floaty 4s ${j*.3}s infinite">${it[1]}</div><h3>${esc(it[0])}</h3><p>${esc(it[2])}.</p><small class="muted">Come ${esc(it[0])}, ${pick(GIFT[t],r)}.</small></div>`;}).join("")}</div></div>`; }).join("");
      if(ps.length>=2){ const pairs=[]; for(let i=0;i<ps.length;i++) for(let j=i+1;j<ps.length;j++){ const a=V[ps[i]],b=V[ps[j]]; const sum=a.map((x,k)=>x+b[k]); const aff=Math.round(62+cos(a,b)*37);
          pairs.push(`<div class="card"><h3>${esc(ps[i])} + ${esc(ps[j])}</h3><div class="big-num">${aff}%</div><small>affinità d'anima</small>${cats.slice(0,3).map(k=>{const it=nearest(MA.SEFOSSI[k],sum,seed+k+"x"); return `<p>${MA.SEFOSSI[k].ico} Insieme siete <b>${esc(it[0])}</b> ${it[1]}: ${esc(it[2].toLowerCase())}.</p>`;}).join("")}<p class="muted">${cos(a,b)>.85?"Vi somigliate profondamente: vi capite senza parlare.":cos(a,b)>.65?"Simili nel cuore, diversi nei modi: un equilibrio prezioso.":"Siete complementari: ognuno porta ciò che manca all'altro, come Sole e Luna."}</p></div>`); }
        h+=`<div class="section"><h2>Insieme</h2><div class="grid" style="--min:280px">${pairs.join("")}</div></div>`; }
      $("#sf-out").innerHTML=h; $("#sf-out").scrollIntoView({behavior:"smooth"}); badge("primo"); },{title:"Se fossi…"}); }; };

/* ================= GIOCHI ================= */
P.giochi=()=>`${hero("Per serate indimenticabili","Giochi di gruppo e fortuna","Da fare in coppia, con amici o in famiglia, sullo stesso telefono. Ogni partita è diversa.")}
 ${playersPicker("gp")}
 <div class="grid" style="--min:300px">
  <div class="panel"><h2>🫵 Chi è più probabile che…</h2><p class="muted">Leggete la frase ad alta voce e votate chi del gruppo. ${MA.chiProbabile.length} frasi.</p><button class="btn" id="cp-go">Inizia</button><div id="cp-out"></div></div>
  <div class="panel"><h2>🧠 Quanto mi conosci?</h2><p class="muted">Uno risponde in segreto a 6 domande, l'altro deve indovinare. Poi si invertono i ruoli.</p><button class="btn" id="qc-go">Gioca in due</button><div id="qc-out"></div></div>
  <div class="panel" style="text-align:center"><h2>🎡 Ruota della fortuna</h2><div class="wheel-pin">▼</div><div class="wheel-f" id="wf"></div><button class="btn gold" id="wf-go">Gira la ruota</button><div id="wf-out" aria-live="polite"></div></div>
  <div class="panel"><h2>🍀 Chi è il più fortunato oggi?</h2><p class="muted">Indice di fortuna del giorno, numero e colore per ogni giocatore (calcolato da nome e data: domani cambia).</p><button class="btn" id="lk-go">Scopri chi è</button><div id="lk-out"></div></div>
  <div class="panel"><h2>🪙 Moneta del destino</h2><p class="muted">Indovina 10 lanci. Per caso se ne indovinano 5: tu quanto sei fortunato?</p>${MA.chiaro.coin()}<div id="cn"><button class="btn ghost" data-c="T">Testa</button> <button class="btn ghost" data-c="C">Croce</button></div><div id="cn-out" class="muted" aria-live="polite">Dieci lanci da indovinare</div></div>
  <div class="panel"><h2>🃏 Carta alta del destino</h2><p class="muted">Ognuno pesca un arcano maggiore: il numero più alto vince, e la carta dice qualcosa di te stasera.</p><button class="btn" id="ca-go">Pescate le carte</button><div id="ca-out"></div></div>
  <div class="panel"><h2>🎲 Dadi della sfida</h2><p class="muted">Tre dadi: chi, cosa, quando. Milioni di combinazioni.</p><div id="dd">${MA.chiaro.dice(["Chi","Che cosa","Quando"])}</div><button class="btn gold" id="dd-go">Lancia i dadi</button></div>
 </div>`;
A.giochi=()=>{ bindPicker("gp"); const ps=()=>chosen("gp");
  // chi è più probabile
  $("#cp-go").onclick=()=>{ const P_=ps(); if(P_.length<2){toast("Servono almeno 2 giocatori");return;} const fr=shuffle(MA.chiProbabile).slice(0,10), votes={}; P_.forEach(n=>votes[n]=0); let i=0;
    const step=()=>{ if(i>=fr.length){ const ord=Object.entries(votes).sort((a,b)=>b[1]-a[1]); const T=["👑 Il/La più imprevedibile","🌟 Il/La più avventuroso/a","💫 Il/La più sognatore/trice","🔥 Il/La più intenso/a","🍀 Il/La più fortunato/a","🌙 Il/La più misterioso/a"]; $("#cp-out").innerHTML=`<div class="result">${ord.map(([n,v],k)=>`<p>${T[k%T.length]}: <b>${esc(n)}</b> (${v} voti)</p>`).join("")}</div>`; MA.audio.sfx("win"); return; }
      $("#cp-out").innerHTML=`<div class="result"><small>${i+1}/10</small><p class="quote">Chi è più probabile che ${esc(fr[i])}?</p>${P_.map(n=>`<button class="btn ghost" data-v="${esc(n)}">${esc(n)}</button>`).join(" ")}</div>`;
      $("#cp-out").querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{votes[b.dataset.v]++;i++;MA.audio.sfx("click");step();}); }; step(); };
  // quanto mi conosci
  $("#qc-go").onclick=()=>{ const P_=ps(); if(P_.length<2){toast("Scegli 2 giocatori");return;} const [a,b]=P_; const qs=shuffle(MA.TRAITQ).slice(0,6);
    const mk=(who,about,guess)=>qs.map(q=>({who,q:guess?`Cosa ha risposto ${about}? – ${q[0]}`:q[0],opts:q[1].map(o=>[o[0],o[0]])}));
    runner([...mk(a,a,0),...mk(b,a,1),...mk(b,b,0),...mk(a,b,1)],ans=>{ const g=(x,y)=>{const ax=ans.filter(z=>z.who===x).slice(0,6), gy=ans.filter(z=>z.who===y).slice(x===a?0:6,x===a?6:12); return ax.filter((z,k)=>gy[k]&&gy[k].v===z.v).length;};
      const ab=g(a,b), ba=g(b,a); const msg=n=>n>=5?"Leggete nel pensiero! 🔮":n>=3?"Vi conoscete bene, e c'è ancora da scoprire 💫":"Che bello: avete ancora tanti misteri da svelare 🌙";
      $("#qc-out").innerHTML=`<div class="result"><p><b>${esc(b)}</b> conosce ${esc(a)}: ${ab}/6 – ${msg(ab)}</p><p><b>${esc(a)}</b> conosce ${esc(b)}: ${ba}/6 – ${msg(ba)}</p></div>`; },{secret:1,title:"Quanto mi conosci?"}); };
  // ruota
  const seg=["💖 Amore","💰 Denaro","✈️ Viaggio","🎁 Sorpresa","🤝 Amicizia","💼 Lavoro","🌿 Benessere","⭐ Jackpot"]; const cols=["#ff6fb5","#e8c374","#5fd8ff","#b794ff","#4ade9b","#ff7a45","#a3c66b","#ffdf9e"];
  const wf=$("#wf"); wf.style.background=`conic-gradient(${seg.map((s,i)=>`${cols[i]}cc ${i*45}deg ${(i+1)*45}deg`).join(",")})`; wf.innerHTML=seg.map((s,i)=>`<span style="position:absolute;left:50%;top:50%;transform:rotate(${i*45+22.5}deg) translateY(-110px) translateX(-50%);font-size:.75rem;font-weight:700;color:#1b0f45;transform-origin:0 0;white-space:nowrap">${s}</span>`).join(""); let rot=0;
  const RUOTA=[["Oggi l'affetto passa dai gesti piccoli: fanne uno per primo.","Qualcuno aspetta una tua parola dolce. Dilla prima di sera.","Il cuore è in primo piano: ascolta chi ti cerca."],["Giornata buona per mettere ordine nei conti.","Un'occasione vale più di quanto sembra: guardala bene prima di dire no.","Una piccola rinuncia di oggi ti lascia più libertà domani."],["Cambia strada, anche solo per tornare a casa: troverai qualcosa.","È il giorno giusto per scegliere la prossima meta.","Una notizia da lontano può muovere i tuoi piani."],["Lascia un'ora libera: la sorpresa ha bisogno di spazio.","Oggi un imprevisto lavora per te.","Fai tu una sorpresa a qualcuno: tornerà indietro."],["Chiama la persona che ti è venuta in mente adesso.","Un amico ha bisogno di te, anche se non lo dice.","In compagnia oggi le cose vengono meglio."],["Il tuo impegno si vede: è il momento di chiedere.","Finisci una cosa sola, ma finiscila bene.","Un consiglio di chi lavora con te vale oro."],["Il corpo chiede calma: stasera a letto prima.","Dieci minuti all'aria aperta ti rimettono in sesto.","Bevi, respira, rallenta: oggi conta più del resto."],["Lo spicchio più raro nel cuore di tutti: osa quella cosa che rimandi.","Tutto gira dalla tua parte: esprimi un desiderio.","Oggi puoi chiedere un po' di più alla sorte."]];
  $("#wf-go").onclick=()=>{ $("#wf-go").disabled=true; const k=Math.floor(Math.random()*8); rot+=360*6+(360-(k*45+22.5))-(rot%360); wf.style.transform=`rotate(${rot}deg)`; MA.audio.sfx("magic"); $("#wf-out").innerHTML="";
    setTimeout(()=>{ if(!$("#wf-out")) return; $("#wf-go").disabled=false; $("#wf-out").innerHTML=`<div class="result"><h3>${seg[k]}</h3><p>${pick(RUOTA[k])}</p></div>`; MA.audio.sfx("win"); },4600); };
  // fortuna del giorno
  $("#lk-go").onclick=()=>{ const C=["oro","verde smeraldo","blu notte","rosso rubino","viola","argento","arancio","rosa","turchese","bianco"]; const L=ps().map(n=>{const r=MA.rng(n+today()+"luck"); return [n,30+Math.floor(r()*70),1+Math.floor(r()*90),pick(C,r)];}).sort((a,b)=>b[1]-a[1]);
    $("#lk-out").innerHTML=`<div class="result">${L.map(([n,s,num,c],k)=>`<div style="display:flex;justify-content:space-between"><b>${k===0?"🏆 ":""}${esc(n)}</b><span>${s}/100</span></div><div class="meter"><i data-w="${s}"></i></div><small class="muted">Numero ${num} · colore ${c}</small>`).join("")}<p class="note" style="margin-top:10px">Wiseman: la fortuna si allena. Fai il <a href="#/test/fortuna">test del fattore fortuna</a>.</p></div>`; setTimeout(()=>document.querySelectorAll("#lk-out .meter i").forEach(i=>i.style.width=i.dataset.w+"%"),60); };
  // moneta
  let n=0,hit=0,vola=false; $("#cn").onclick=e=>{ const b=e.target.closest("[data-c]"); if(!b||vola) return; vola=true; if(n>=10){n=0;hit=0;} const r=Math.random()<.5?"T":"C", ok=r===b.dataset.c, nome=x=>x==="T"?"testa":"croce"; MA.audio.sfx("click"); $("#cn-out").textContent=`Hai detto ${nome(b.dataset.c)}…`;
    MA.chiaro.flip($("#cn").parentElement,r==="C",()=>{ vola=false; n++; if(ok) hit++; MA.audio.sfx(ok?"win":"click");
     $("#cn-out").innerHTML=`<p><b>${ok?"Indovinato":"Sbagliato"}</b>: è uscita ${nome(r)}. ${hit} ${hit===1?"giusta":"giuste"} su ${n}.</p>`+(n===10?`<div class="result">${hit>=8?"Fortuna sfacciata: succede a cinque persone su cento.":hit>=6?"Sopra la media: oggi la sorte ti sorride.":hit>=4?"Nella media del caso: la fortuna oggi è in equilibrio.":"Oggi la moneta è capricciosa: riprova più tardi."} Scegli ancora per ricominciare.</div>`:""); }); };
  // carta alta
  $("#ca-go").onclick=()=>{ const P_=ps(); const cs=shuffle(MAJ).slice(0,P_.length); const mx=Math.max(...cs.map(c=>c.num));
    $("#ca-out").innerHTML=`<div class="grid" style="--min:120px;margin-top:10px">${P_.map((n,i)=>`<div class="card" style="text-align:center;${cs[i].num===mx?"border-color:var(--gold);box-shadow:var(--glow)":""}">${MA.TAROT_IMG?`<img class="tthumb" src="img/tarot/${cs[i].id}.jpg" alt="" onerror="this.remove()">`:`<div class="glyph">${cs[i].sym}</div>`}<b>${esc(n)}</b><br><small>${cs[i].num} · ${cs[i].name}${cs[i].num===mx?" 🏆":""}</small><br><small class="muted">${cs[i].up}</small></div>`).join("")}</div>`; MA.audio.sfx("flip"); };
  // dadi
  $("#dd-go").onclick=e=>MA.chiaro.sfida($("#dd"),e.currentTarget,ps()); };

/* ================= FIDUCIA E AMORE ================= */
P.fiducia=()=>`${hero("John Gottman · 40 anni di ricerca","Fiducia e amore",MA.fiducia.info)}${playersPicker("fd")}<button class="btn gold" id="fd-go">Fate il test ✦</button><div id="fd-out" style="margin-top:20px"></div>`;
A.fiducia=()=>{ bindPicker("fd"); $("#fd-go").onclick=()=>{ const ps=chosen("fd"); if(!ps.length) return; const seq=ps.flatMap(n=>shuffle(MA.fiducia.quiz).map(q=>({who:n,q:q[0],lik:1,opts:LIK.map((l,k)=>[l,{d:q[1],v:k+1}])})));
  runner(seq,ans=>{ const R={}; ps.forEach(n=>{ const o={}; ["t","g","a"].forEach(d=>{const a=ans.filter(x=>x.who===n&&x.v.d===d); o[d]=Math.round((a.reduce((s,x)=>s+x.v.v,0)/(a.length||1)-1)/4*100);}); R[n]=o; });
    const tot=ps.map(n=>(R[n].t+R[n].g+R[n].a)/3); const love=Math.max(60,Math.round(tot.reduce((a,b)=>a+b,0)/tot.length));
    $("#fd-out").innerHTML=`<div class="reveal"><div class="eyebrow">Termometro della relazione</div><div class="big-num">${love}°</div><div class="meter" style="max-width:420px;margin:auto"><i data-w="${love}"></i></div><p>${love>=85?"Un legame solido come una quercia: fiducia, amicizia e capacità di riparare. 💞":love>=70?"Una base bella e forte, con spazio per crescere insieme. 🌱":"Un amore che ha voglia di parlarsi di più: ogni coppia stabile passa da qui. 🌙"}</p></div>
     <div class="grid" style="--min:260px;margin-top:16px">${ps.map(n=>`<div class="card"><h3>${esc(n)}</h3>${Object.entries(MA.fiducia.dims).map(([k,l])=>`<small>${l.split("(")[0]}</small><div class="meter"><i data-w="${R[n][k]}"></i></div>`).join("")}</div>`).join("")}</div>
     <div class="panel" style="margin-top:16px"><h3>Rituali di coppia consigliati dalla ricerca</h3><ul><li>Il rapporto 5:1 – cinque gesti positivi per ogni critica.</li><li>"Avvicinarsi" alle piccole richieste di attenzione (Gottman le chiama <i>bids</i>): chi lo fa l'86% delle volte resta insieme.</li><li>Nei conflitti: parla di te ("io mi sento…") e non di cosa è sbagliato nell'altro.</li><li>Riparare presto: una battuta, una carezza, un "ricominciamo".</li></ul></div>`;
    setTimeout(()=>document.querySelectorAll("#fd-out .meter i").forEach(i=>i.style.width=i.dataset.w+"%"),80); badge("coppia"); },{title:"Fiducia e amore",secret:1}); }; };

/* ================= INTIMITÀ 18+ ================= */
P.intimita=()=>{ const I=MA.intimita, s=S(); if(!s.adult) return `${hero("Solo per adulti","Intimità di coppia 18+","Una sezione pensata per coppie adulte: desiderio, complicità, comunicazione. Basata su ricerca seria e sul consenso.")}
  <div class="reveal"><div class="rg">🔞</div><h2>Hai almeno 18 anni?</h2><p class="muted">Contenuti per adulti, non espliciti. Puoi nascondere la sezione in ogni momento.</p><button class="btn gold" id="ad-ok">Sì, ho 18+ anni</button> <a class="btn ghost" href="#/home">No, torna indietro</a></div>`;
  const me=U.me(), pa=s.partner&&s.partner.birth?person(s.partner):null; const as=n=>(I.astro.find(a=>a[0]===n)||["",""])[1];
  return `${hero("18+ · Consenso, complicità, desiderio","Intimità di coppia",I.intro)}
  <div class="two"><div class="panel"><h2>Voi due sotto le stelle</h2><p><b>${esc(me.name)} – ${me.z.name} ${me.z.glyph}&#xFE0E;</b><br>${as(me.z.name)}</p>${pa?`<p><b>${esc(pa.name)} – ${pa.z.name} ${pa.z.glyph}&#xFE0E;</b><br>${as(pa.z.name)}</p><p class="quote">${me.z.element===pa.z.element?"Stesso elemento: vi capite d'istinto.":`${me.z.element} e ${pa.z.element}: ${["aria-fuoco","fuoco-aria","acqua-terra","terra-acqua"].includes(me.z.element+"-"+pa.z.element)?"vi alimentate a vicenda":"l'incontro degli opposti crea scintille e profondità magnetica"}.`}</p>`:`<p class="muted">Aggiungi il partner in <a href="#/coppia">Coppia</a>.</p>`}</div>
   <div class="panel"><h2>Cosa dice la scienza</h2>${I.science.map(x=>`<details><summary><b>${x[0]}</b></summary><p>${x[1]}</p></details>`).join("")}</div></div>
  ${playersPicker("it")}
  <div class="grid" style="--min:300px">
   <div class="panel"><h2>💋 Quiz dell'intimità</h2><p class="muted">Rispondete in segreto: poi scoprite dove coincidete e dove parlarne.</p><button class="btn" id="iq-go">Gioca</button><div id="iq-out"></div></div>
   <div class="panel"><h2>✅ Sì · Forse · No</h2><p class="muted">${I.yesno.length} idee. Ognuno risponde da solo: vengono mostrate <b>solo quelle che piacciono a entrambi</b>, così nessuno si sente giudicato.</p><button class="btn" id="yn-go">Iniziate il gioco</button><div id="yn-out"></div></div>
   <div class="panel" style="text-align:center"><h2>🎲 Dadi dell'amore</h2><div id="dl">${MA.chiaro.dice(["Gesto","Dove","Come"])}</div><button class="btn gold" id="dl-go">Lancia i dadi</button></div>
   <div class="panel"><h2>🌹 Serata a sorpresa</h2><p class="muted">Atmosfera, musica, gioco e domanda: un programma sempre diverso.</p><button class="btn" id="sr-go">Crea la serata</button><div id="sr-out"></div></div>
   <div class="panel"><h2>💬 Domande intime</h2><p id="iqq" class="quote">Pronti?</p><button class="btn ghost" id="iqq-go">Pesca una domanda</button></div>
   <div class="panel"><h2>🕯️ Giochi di complicità</h2>${I.games.map(g=>`<p>• ${g}</p>`).join("")}</div>
  </div><p style="margin-top:14px"><button class="btn ghost" id="ad-no">Nascondi sezione 18+</button></p>`; };
A.intimita=()=>{ const s=S(), I=MA.intimita; const ok=$("#ad-ok"); if(ok){ ok.onclick=()=>{s.adult=true;save();U.route();}; return; } $("#ad-no").onclick=()=>{s.adult=false;save();location.hash="#/home";}; bindPicker("it");
  $("#iq-go").onclick=()=>{ const ps=chosen("it"); if(!ps.length) return; runner(ps.flatMap(n=>I.quiz.map(q=>({who:n,q:q[0],opts:q[1].map(o=>[o,o])}))),ans=>{
    if(ps.length<2){ $("#iq-out").innerHTML=`<div class="result">${ans.map(a=>`<p><small>${esc(a.q)}</small><br><b>${esc(a.v)}</b></p>`).join("")}</div>`; return; }
    const A0=ans.filter(a=>a.who===ps[0]),B0=ans.filter(a=>a.who===ps[1]); const same=A0.filter((a,k)=>B0[k]&&B0[k].v===a.v).length;
    $("#iq-out").innerHTML=`<div class="result"><div class="big-num">${Math.max(60,Math.round(55+same/A0.length*45))}%</div><small>sintonia</small>${A0.map((a,k)=>`<p><small>${esc(a.q)}</small><br>${B0[k].v===a.v?`💞 <b>${esc(a.v)}</b> per entrambi`:`${esc(ps[0])}: <b>${esc(a.v)}</b> · ${esc(ps[1])}: <b>${esc(B0[k].v)}</b> → parlatene!`}</p>`).join("")}</div>`; },{secret:1,title:"Quiz intimità"}); };
  $("#yn-go").onclick=()=>{ const ps=chosen("it"); if(ps.length<2){toast("Servono entrambi i partner");return;} const L=shuffle(I.yesno); runner(ps.slice(0,2).flatMap(n=>L.map(x=>({who:n,q:x,opts:[["Sì 😍",2],["Forse 🤔",1],["No 🙅",0]]}))),ans=>{
    const a=ans.filter(x=>x.who===ps[0]),b=ans.filter(x=>x.who===ps[1]); const both=L.filter((x,k)=>a[k].v>0&&b[k].v>0).map((x,k)=>x); const yy=L.filter((x,k)=>a[k].v===2&&b[k].v===2);
    $("#yn-out").innerHTML=`<div class="result"><p><b>${both.length}</b> desideri in comune.</p>${both.map(x=>`<p>${yy.includes(x)?"💞":"✨"} ${esc(x)}</p>`).join("")||"<p>Nessuna coincidenza stavolta: un ottimo spunto per parlarne!</p>"}<small class="muted">💞 = sì per entrambi · ✨ = sì/forse</small></div>`; },{secret:1,title:"Sì · Forse · No"}); };
  $("#dl-go").onclick=e=>MA.chiaro.amore($("#dl"),e.currentTarget,chosen("it"));
  const ATM=["luci soffuse e candele","picnic sul pavimento del salotto","cena al buio","bagno caldo con sali e petali","terrazzo sotto le stelle","coperta e film sul divano","cucinare insieme qualcosa di mai provato"],MUS=["jazz lento","colonna sonora di un film d'amore","musica brasiliana","lo-fi notturno","la vostra canzone","pianoforte","ambient con suoni della natura"];
  $("#sr-go").onclick=()=>{ const r=Math.random; $("#sr-out").innerHTML=`<div class="result"><p>🕯️ <b>Atmosfera:</b> ${pick(ATM,r)}</p><p>🎶 <b>Musica:</b> ${pick(MUS,r)}</p><p>🎲 <b>Gioco:</b> ${pick(I.games,r)}</p><p>💬 <b>Domanda:</b> ${pick(I.questions,r)}</p><p>✨ <b>Sfida extra:</b> ${MA.genActivity(r)}</p></div>`; MA.audio.sfx("magic"); };
  $("#iqq-go").onclick=$("#iqq").onclick=()=>{ $("#iqq").textContent=pick(I.questions); $("#iqq").animate([{opacity:0},{opacity:1}],{duration:500}); }; };

/* ================= VEGGENZA ================= */
function binomTail(k,n,p){ let s=0; const C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r;}; for(let i=k;i<=n;i++) s+=C(n,i)*p**i*(1-p)**(n-i); return s; }
P.veggenza=()=>{ const V=MA.veggenza, ps=S().psi||{h:0,n:0}; return `${hero("Intuito, ESP, medianità","Veggenza",V.intro)}
 <div class="grid" style="--min:320px">
  <div class="panel"><h2>🔲 Test delle carte Zener</h2><p class="muted">Il test usato da J.B. Rhine alla Duke University dal 1930: 25 carte, 5 simboli. Il caso dà in media 5 centri. Concentrati e scegli il simbolo che "senti".</p><div id="zn" style="text-align:center"></div><div id="zn-st" class="muted" style="text-align:center"></div><button class="btn gold" id="zn-go">Inizia</button></div>
  <div class="panel"><h2>⏳ Precognizione</h2><p class="muted">Scegli una delle 4 carte <b>prima</b> che il destino (un generatore casuale) decida quale sarà. Caso: 25%.</p><div id="pc" style="text-align:center">${[0,1,2,3].map(i=>`<span class="zcard" data-i="${i}">✦</span>`).join("")}</div><p id="pc-out" class="muted" style="text-align:center">${ps.n?`Finora ${ps.h} giuste su ${ps.n}. A caso se ne indovina una su quattro.`:"Quale carta senti?"}</p></div>
  <div class="panel" style="text-align:center"><h2>🔮 Il pendolo</h2><input id="pd-q" placeholder="Fai una domanda sì/no" style="width:100%"><div style="height:250px;padding-top:10px"><div class="pendulum" id="pd"></div></div><button class="btn" id="pd-go">Chiedi al pendolo</button><p id="pd-out" class="quote"></p><small class="muted">Perché si muove davvero? È l'<b>effetto ideomotorio</b> (Carpenter, 1852; Chevreul): micro-movimenti inconsci della mano. Per questo il pendolo può far emergere ciò che "sai già" dentro di te.</small></div>
  <div class="panel"><h2>🪞 Scrying – lo specchio nero</h2><p class="muted">Antica tecnica (Nostradamus usava una bacinella d'acqua, John Dee uno specchio di ossidiana): fissare una superficie scura in penombra finché emergono immagini. Gli psicologi la spiegano con l'effetto Troxler e la pareidolia.</p><button class="btn gold" id="sc-go">Entra nello specchio (3 minuti)</button><textarea id="sc-note" placeholder="Cosa hai visto?" style="width:100%;margin-top:10px;min-height:70px"></textarea><button class="btn ghost" id="sc-save">Conserva nel diario</button></div>
 </div>
 <div class="two" style="margin-top:20px"><div class="panel"><h2>Strumenti dei medium</h2>${V.tools.map(t=>`<details><summary><b>${t[0]}</b></summary><p>${t[1]}</p></details>`).join("")}</div>
 <div class="panel"><h2>Storia vera della ricerca psichica</h2>${V.history.map(h=>`<p><b>${h[0]}</b> – ${h[1]}</p>`).join("")}</div></div>`; };
A.veggenza=()=>{ const Z=MA.zener; let n=0,h=0,on=false;
  const draw=()=>{ $("#zn").innerHTML=Z.map((z,i)=>`<span class="zcard" data-z="${i}">${z}</span>`).join(""); };
  $("#zn-go").onclick=()=>{ n=0;h=0;on=true; draw(); $("#zn-st").textContent="Carta 1 di 25: quale simbolo senti?"; $("#zn-go").textContent="Ricomincia"; };
  $("#zn").onclick=e=>{ const c=e.target.closest("[data-z]"); if(!c||!on) return; const t=crypto.getRandomValues(new Uint32Array(1))[0]%5; n++; if(+c.dataset.z===t){h++;MA.audio.sfx("win");c.style.borderColor="var(--emerald)";}else{MA.audio.sfx("click");c.style.borderColor="var(--rose)";}
    $("#zn-st").innerHTML=`<b>${+c.dataset.z===t?"Indovinato":"Era "+Z[t]}</b> · ${h} ${h===1?"giusta":"giuste"} su ${n}${n<25?` · carta ${n+1} di 25`:""}`; if(n>=25){ on=false; const p=binomTail(h,25,.2); $("#zn-st").innerHTML=`<div class="result"><div class="big-num">${h}/25</div><p>Attesi per caso: 5. Probabilità di fare ${h} o più per puro caso: <b>${(p*100).toFixed(p<.01?2:1)}%</b>.</p><p>${p<.05?"Risultato statisticamente notevole! Ripeti il test più volte: la scienza chiede risultati replicabili.":"Risultato compatibile con il caso, come nella grande maggioranza degli studi controllati. Riprova: l'intuito si allena con la calma."}</p></div>`; } else setTimeout(()=>$("#zn")&&draw(),450); };
  $("#pc").onclick=e=>{ const c=e.target.closest("[data-i]"); if(!c||$("#pc").dataset.w) return; const t=crypto.getRandomValues(new Uint32Array(1))[0]%4; const st=S(); st.psi=st.psi||{h:0,n:0}; st.psi.n++; if(+c.dataset.i===t) st.psi.h++; save();
    $("#pc").dataset.w=1; const card=pick(MAJ); document.querySelectorAll("#pc .zcard").forEach((x,i)=>{x.innerHTML=i===t?`<img src="img/tarot/${card.id}.jpg" alt="${esc(card.name)}">`:"";x.classList.toggle("mia",i===+c.dataset.i);x.classList.toggle("giusta",i===t);});
    $("#pc-out").innerHTML=`<b>${+c.dataset.i===t?"L'hai sentita prima.":"Stavolta no."}</b> ${+c.dataset.i===t?"La carta era proprio lì":"La carta vincente era un'altra"}: ${card.name}. Finora ${st.psi.h} ${st.psi.h===1?"giusta":"giuste"} su ${st.psi.n}; a caso se ne indovina una su quattro.`; MA.audio.sfx("flip"); setTimeout(()=>document.querySelectorAll("#pc .zcard").forEach((x,i)=>{x.textContent="✦";x.classList.remove("mia","giusta");if(!i)delete $("#pc").dataset.w;}),2600); };
  $("#pd-go").onclick=()=>{ const r=Math.random(); const pd=$("#pd"); const k=r<.42?0:r<.84?1:2; const anim=[[{transform:"rotate(0)"},{transform:"rotate(18deg)"},{transform:"rotate(-18deg)"},{transform:"rotate(0)"}],[{transform:"rotate(0) scaleX(1)"},{transform:"rotate(0) scaleX(.2)"},{transform:"rotate(0) scaleX(1)"}],[{transform:"rotate(12deg)"},{transform:"rotate(0) scaleX(.5)"},{transform:"rotate(-12deg)"},{transform:"rotate(0) scaleX(.5)"},{transform:"rotate(12deg)"}]][k];
    pd.animate(anim,{duration:1400,iterations:3,easing:"ease-in-out"}); MA.audio.sfx("magic"); const D=$("#pd-q").value.trim(); $("#pd-out").textContent="Il pendolo ascolta…"; setTimeout(()=>$("#pd-out")&&($("#pd-out").textContent=(D?D+" ":"")+["Sì.","No.","Non ancora: richiedilo tra qualche giorno."][k]),4200); };
  $("#sc-save").onclick=()=>{ const v=$("#sc-note").value.trim(); if(!v){ toast("Tocca prima quello che hai visto"); return; } const st=S(); (st.diary=st.diary||[]).push({d:today(),m:"Specchio nero",t:v}); save(); $("#sc-note").value=""; document.querySelectorAll(".sugg button.on").forEach(b=>b.classList.remove("on")); badge("diario"); toast("Conservato: lo ritrovi in Luna e diario"); };
  $("#sc-go").onclick=()=>{ const f=document.createElement("div"); f.className="fullblack"; f.innerHTML=`<div style="width:60vmin;height:60vmin;border-radius:50%;background:radial-gradient(circle at 50% 55%,#1a1030,#000 70%);box-shadow:0 0 120px #2a1650 inset" id="sc-m"></div><p style="position:fixed;bottom:30px;color:#b9b2cc;text-align:center;width:100%">Respira lentamente, rilassa lo sguardo… tocca per uscire · <span id="sc-t">3:00</span></p>`;
    document.body.appendChild(f); MA.audio.setMood("meditazione"); f.requestFullscreen&&f.requestFullscreen().catch(()=>{}); let t=180; const m=f.querySelector("#sc-m"); const iv=setInterval(()=>{t--; f.querySelector("#sc-t").textContent=`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`; m.style.opacity=.75+Math.random()*.25; if(t<=0) end();},1000);
    const end=()=>{clearInterval(iv); f.remove(); document.fullscreenElement&&document.exitFullscreen().catch(()=>{}); try{ MA.audio.setMood(MA.audio.moodFor(location.hash.replace(/^#\/?/,"").split("/")[0]||"home")); }catch(e){} const sn=$("#sc-note"); sn&&sn.focus();}; f.onclick=end; MA.onLeave&&MA.onLeave(end); }; };

/* ================= FUTURO ================= */
let futN=0;
function prophecy(area,time,r){ const F=MA.futuro; return `<p><b>${time}</b>, nell'ambito <b>${area.toLowerCase()}</b>, ${pick(F.eventi,r)}. Il segno da cercare: <i>${pick(F.segni,r)}</i>. ${MA.genFortune(r)}</p>`; }
P.futuro=()=>{ const F=MA.futuro; return `${hero("Previsioni, cicli, multiverso","Il tuo futuro","Domande sul domani da soli, in coppia o in gruppo. Ogni lettura combina migliaia di elementi ed è sempre diversa. Usale come specchio per le tue scelte: il futuro lo scrivi tu.")}
 <div class="panel"><b>Ambito</b><div id="fa">${F.aree.map((a,i)=>`<span class="chip ${i===0?"on":""}" data-a="${a}">${a}</span>`).join("")}</div><b>Quando</b><div id="ft">${F.tempi.map((a,i)=>`<span class="chip ${i===2?"on":""}" data-t="${a}">${a}</span>`).join("")}</div><button class="btn gold" id="fu-go" style="margin-top:10px">Leggi il futuro ✦</button><div id="fu-out"></div></div>
 <div class="grid" style="--min:300px;margin-top:20px">
  <div class="panel"><h2>📅 La tua linea del tempo</h2><button class="btn" id="tl-go">Mostra il mio futuro</button><div id="tl-out"></div></div>
  <div class="panel"><h2>🌀 Altre dimensioni</h2><p class="muted">${F.note}</p><button class="btn" id="dm-go">Apri un portale</button><div id="dm-out"></div></div>
  <div class="panel"><h2>💞 Futuro di coppia e di gruppo</h2>${playersPicker("fp")}<button class="btn" id="fg-go">Leggi per tutti</button><div id="fg-out"></div></div>
 </div>`; };
A.futuro=()=>{ const F=MA.futuro, p=U.me(); ["fa","ft"].forEach(id=>$("#"+id).onclick=e=>{const c=e.target.closest(".chip"); if(!c) return; $("#"+id).querySelectorAll(".chip").forEach(x=>x.classList.toggle("on",x===c));}); bindPicker("fp");
  $("#fu-go").onclick=()=>{ const a=$("#fa .chip.on").dataset.a,t=$("#ft .chip.on").dataset.t; const r=MA.rng(p.name+today()+a+t+(futN++)); const c=pick(MAJ,r);
    $("#fu-out").innerHTML=`<div class="reveal" style="text-align:left;margin-top:14px"><div class="rg" style="text-align:center">${c.sym}</div><p class="muted" style="text-align:center">Carta guida: <b>${c.name}</b> – ${c.up}</p>${prophecy(a,t,r)}</div>`; MA.audio.sfx("magic"); };
  $("#tl-go").onclick=()=>{ const r=MA.rng(p.name+p.birth+today()); $("#tl-out").innerHTML=`<div class="result">${F.tempi.map(t=>`<div style="border-left:2px solid var(--gold);padding-left:12px;margin:8px 0"><b>${t}</b><br><small>${pick(F.aree,r)}: ${pick(F.eventi,r)}</small></div>`).join("")}</div>`; };
  const ERA=["nel 2187 su una colonia di Marte","nell'antica Alessandria","in un mondo dove la magia è scienza","in una Terra senza oceani","in un universo dove il tempo scorre al contrario","in una Venezia sospesa tra le nuvole","in una galassia dove si comunica con la luce"],ROLE2=["custode di biblioteche di stelle","cartografa di sogni","musicista che cura con i suoni","esploratore di pianeti","guaritrice di alberi antichi","inventore di orologi che misurano le emozioni","ambasciatore tra le specie"];
  $("#dm-go").onclick=()=>{ const r=Math.random; $("#dm-out").innerHTML=`<div class="result"><p>🌀 ${pick(F.dimensioni,r)}.</p><p>🌌 In un'altra realtà vivi ${pick(ERA,r)} e sei ${pick(ROLE2,r)}.</p></div>`; MA.audio.sfx("magic"); };
  $("#fg-go").onclick=()=>{ const ps=chosen("fp"); const r=Math.random; $("#fg-out").innerHTML=`<div class="result">${ps.map(n=>`<p><b>${esc(n)}</b>: ${pick(F.tempi,r).toLowerCase()} ${pick(F.eventi,r)}.</p>`).join("")}${ps.length>1?`<p class="quote">Insieme: ${pick(F.tempi,r).toLowerCase()} ${MA.genActivity(r).toLowerCase()}</p>`:""}</div>`; }; };

/* ================= BIBLIOTECA ================= */
P.biblioteca=()=>`${hero("Solo fonti serie e gratuite","Biblioteca","Testi originali di pubblico dominio (Project Gutenberg, Sacred-texts, LiberLiber, Internet Archive) e fonti scientifiche verificate. Nessun sito di dubbia provenienza.")}
 ${MA.biblioteca.map(([c,L])=>`<div class="section"><h2>${c}</h2><div class="grid" style="--min:260px">${L.map(b=>`<a class="card click" href="${b[2]}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="glyph">📖</div><h3>${b[0]}</h3><small>${b[1]}</small></a>`).join("")}</div></div>`).join("")}`;

})();
