/* ================= MyAstro – app ================= */
(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const fmt=d=>new Date(d+"T12:00:00").toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"});
const deck=MA.buildDeck();

/* ---------- stato salvato ---------- */
const KEY="myastro.v1";
let S=JSON.parse(localStorage.getItem(KEY)||"null")||{profile:null,partner:null,group:[],mode:"singolo",diary:[],dreams:[],badges:[],streak:{last:null,count:0},quiz:{a:{},b:{}}};
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
function badge(id){ if(!S.badges.includes(id)){S.badges.push(id);save();const b=MA.badges.find(x=>x[0]===id); if(b) toast(b[1]+" Nuovo badge: "+b[2]);} }
function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.classList.add("on"),20);setTimeout(()=>{d.classList.remove("on");setTimeout(()=>d.remove(),500)},3200);}
function tickStreak(){ const t=today(); if(S.streak.last===t) return; const y=new Date(Date.now()-864e5).toISOString().slice(0,10);
  S.streak.count=(S.streak.last===y)?S.streak.count+1:1; S.streak.last=t; save(); if(S.streak.count>=3)badge("streak3"); if(S.streak.count>=7)badge("streak7"); }

/* ---------- calcoli ---------- */
function sunSign(date){ const [,m,d]=date.split("-").map(Number);
  return MA.zodiac.find(z=>{const [fm,fd]=z.from,[tm,td]=z.to; return fm<=tm ? ((m>fm||(m===fm&&d>=fd))&&(m<tm||(m===tm&&d<=td))) : ((m>fm||(m===fm&&d>=fd))||(m<tm||(m===tm&&d<=td)));}); }
function person(p){ if(!p||!p.birth) return null; const z=sunSign(p.birth); return {...p,sign:z.id,z,el:z.element,lp:MA.lifePath(p.birth)}; }
function chineseSign(y,m,d){ // capodanno lunare approssimato: prima del 4 febbraio conta l'anno precedente (approssimazione indicata all'utente)
  let yr=y; if(m<2||(m===2&&d<4)) yr--; return {a:MA.chineseZodiac[((yr-4)%12+12)%12],el:["Metallo","Metallo","Acqua","Acqua","Legno","Legno","Fuoco","Fuoco","Terra","Terra"][((yr%10)+10)%10],yr}; }
function moon(date){ const t=(date?new Date(date+"T12:00:00Z"):new Date()).getTime(); const syn=29.530588853; const ref=Date.UTC(2000,0,6,18,14);
  const age=(((t-ref)/864e5)%syn+syn)%syn; const f=age/syn; const names=["Luna nuova","Luna crescente","Primo quarto","Gibbosa crescente","Luna piena","Gibbosa calante","Ultimo quarto","Luna calante"];
  const i=Math.floor((f*8)+.5)%8; const ill=Math.round((1-Math.cos(2*Math.PI*f))/2*100);
  const meaning=["Semina intenzioni, nuovi inizi","Fai crescere i progetti, agisci","Supera gli ostacoli, decidi","Perfeziona, abbi pazienza","Raccolto, emozioni al massimo, celebra","Condividi, ringrazia","Lascia andare, perdona","Riposa, purifica, prepara il nuovo"][i];
  return {age:age.toFixed(1),f,name:names[i],ill,meaning,idx:i}; }
function moonSVG(f,size=160){ const r=size/2; const x=Math.cos(2*Math.PI*f)*r; const waxing=f<.5;
  const sweepOuter=waxing?1:0; const lit=`M ${r} 0 A ${r} ${r} 0 0 ${sweepOuter} ${r} ${size} A ${Math.abs(x)} ${r} 0 0 ${(x>0)===waxing?0:1} ${r} 0`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="moon"><defs><radialGradient id="mg" cx="40%" cy="35%"><stop offset="0" stop-color="#fffbe9"/><stop offset="1" stop-color="#d9d2b8"/></radialGradient></defs><circle cx="${r}" cy="${r}" r="${r}" fill="#1a1538"/><path d="${lit}" fill="url(#mg)"/></svg>`; }
function biorhythm(birth,date){ const days=(new Date(date)-new Date(birth))/864e5; return {fisico:Math.sin(2*Math.PI*days/23),emotivo:Math.sin(2*Math.PI*days/28),intellettuale:Math.sin(2*Math.PI*days/33)}; }
const personalYear=(birth)=>{const [,m,d]=birth.split("-").map(Number);return MA.reduce(MA.reduce(new Date().getFullYear())+MA.reduce(m)+MA.reduce(d));};
const shuffle=(a,r=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const stars=n=>"★".repeat(n)+"☆".repeat(5-n);

/* ---------- navigazione ---------- */
const NAV=[
 ["Il tuo cielo",[["home","✦","Home"],["oroscopo","☉","Oroscopo"],["tema","🪐","Tema natale"],["luna","☽","Luna e diario"],["eventi","🌠","Eventi astrali"],["profilo","👤","Profilo e badge"]]],
 ["Insieme",[["live","📡","Live: gioca a distanza"],["coppia","💞","Coppia"],["gruppo","👥","Gruppo, famiglia, amici"],["domande","💬","Domande profonde"]]],
 ["Oracoli",[["tarocchi","🃏","Tarocchi"],["rune","ᚱ","Rune"],["iching","☯","I Ching"],["oracoli","🔮","Altri oracoli"],["fortuna","🍀","Fortuna e giochi"],["sogni","🌙","Sogni"]]],
 ["Conoscenza",[["zodiaco","♈","Zodiaco"],["pianeti","♄","Pianeti, case, aspetti"],["elementi","🜂","Elementi e zodiaco cinese"],["numerologia","🔢","Numerologia"],["chakra","🪷","Chakra"],["mano","✋","Chiromanzia"],["archetipi","🎭","Archetipi e animale guida"],["cristalli","💎","Cristalli e rituali"],["olistica","🌿","Salute olistica"],["suoni","🎶","Suoni e frequenze"]]],
 ["Il mondo",[["tradizioni","🌍","Tradizioni e religioni"],["storia","📜","Storia"],["scienza","🔬","Scienza e scetticismo"],["crediti","©","Fonti e crediti"]]]
];
function renderNav(){ $("#nav").innerHTML=NAV.map(([g,items])=>`<div class="nav-group">${g}</div>`+items.map(([id,ico,l])=>`<a href="#/${id}" data-id="${id}"><span class="ico">${ico}</span>${l}</a>`).join("")).join(""); }
function route(){ const h=location.hash.replace(/^#\/?/,"")||"home"; const [page,arg]=h.split("/");
  if(!S.profile && page!=="benvenuto"){ location.hash="#/benvenuto"; return; }
  document.querySelectorAll(".nav a").forEach(a=>a.classList.toggle("active",a.dataset.id===page));
  $(".sidebar").classList.remove("open"); const fn=P[page]||P.home; $("#view").innerHTML=`<div class="page">${fn(arg)}</div>`+footer(); window.scrollTo(0,0); (A[page]||(()=>{}))(arg); MA.afterRoute&&MA.afterRoute(page,arg); }
const footer=()=>`<div class="footer">MyAstro – a scopo culturale, di intrattenimento e di riflessione personale. Le pratiche divinatorie non hanno valore predittivo dimostrato: vedi <a href="#/scienza">Scienza e scetticismo</a>. I tuoi dati restano solo su questo dispositivo.</div>`;
const hero=(eb,t,p,extra="")=>`<div class="hero"><div class="eyebrow">${eb}</div><h1>${t}</h1><p>${p}</p>${extra}</div>`;
const me=()=>person(S.profile);

/* ---------- PAGINE ---------- */
const P={}, A={};

P.benvenuto=()=>`${hero("Benvenuto","MyAstro","Il portale per esplorare stelle, carte, simboli e tradizioni di tutto il mondo. Raccontaci giusto due cose di te: restano salvate solo su questo dispositivo.")}
<div class="panel" style="max-width:720px">
 <h2>Chi sei?</h2>
 <div class="form-row"><div><label>Nome</label><input id="f-name" placeholder="Il tuo nome"></div><div><label>Data di nascita</label><input id="f-birth" type="date"></div></div>
 <div class="form-row"><div><label>Ora di nascita (se la sai)</label><input id="f-time" type="time"></div><div><label>Luogo di nascita</label><input id="f-place" placeholder="Città"></div></div>
 <h3 style="margin-top:20px">Come vuoi viaggiare?</h3>
 <div class="grid" style="--min:180px;margin:12px 0" id="modes">
  ${[["singolo","✦","Da solo","Il tuo cammino personale"],["coppia","💞","In coppia","Sinastria, test e attività a due"],["gruppo","👥","In gruppo","Fino a 6: amici, famiglia, colleghi"]].map(([id,i,t,d])=>`<div class="card click mode" data-m="${id}"><div class="glyph">${i}</div><h3>${t}</h3><small>${d}</small></div>`).join("")}
 </div>
 <button class="btn gold" id="f-go">Entra nel cielo ✦</button>
</div>`;
A.benvenuto=()=>{ let mode="singolo"; const ms=document.querySelectorAll(".mode"); const sel=()=>ms.forEach(m=>m.style.borderColor=m.dataset.m===mode?"var(--gold)":"");
  ms.forEach(m=>m.onclick=()=>{mode=m.dataset.m;sel();}); sel();
  if(S.profile){["name","birth","time","place"].forEach(k=>$("#f-"+k).value=S.profile[k]||"");}
  $("#f-go").onclick=()=>{ const p={name:$("#f-name").value.trim(),birth:$("#f-birth").value,time:$("#f-time").value,place:$("#f-place").value.trim()};
   if(!p.name||!p.birth){toast("Inserisci almeno nome e data di nascita");return;}
   S.profile=p;S.mode=mode;save();badge("primo"); location.hash= mode==="coppia"?"#/coppia":mode==="gruppo"?"#/gruppo":"#/home"; }; };

P.home=()=>{ const p=me(); tickStreak(); const z=p.z; const h=MA.horoscope(z.id,today(),"giorno"); const m=moon(); const cz=chineseSign(...p.birth.split("-").map(Number));
  const r=MA.rng(p.name+today()); const card=deck[Math.floor(r()*78)]; const next=MA.astroEvents.find(e=>e[0]>=today());
  return `${hero("Ciao "+esc(p.name)+" · "+fmt(today()),`<span class="gl">${z.glyph}&#xFE0E;</span> ${z.name}`,`${h.intro} ${h.close}`,`<div class="stat"><div><b>${z.element[0].toUpperCase()+z.element.slice(1)}</b>elemento</div><div><b>${p.lp}</b>percorso di vita</div><div><b>${cz.a.e} ${cz.a.a}</b>zodiaco cinese</div><div><b>🔥 ${S.streak.count}</b>giorni di fila</div><div><b>${S.badges.length}/${MA.badges.length}</b>badge</div></div>`)}
  <div class="grid" style="--min:260px">
   <div class="card"><div class="eyebrow">Carta del giorno</div>${MA.TAROT_IMG?`<img class="tthumb" src="img/tarot/${card.id}.jpg" alt="" onerror="this.remove()">`:`<div class="glyph">${card.sym}</div>`}<h3>${card.name}</h3><p class="muted">${card.up}</p><a href="#/tarocchi">Fai una stesa →</a></div>
   <div class="card" style="text-align:center"><div class="eyebrow">${m.name} · ${m.ill}%</div>${moonSVG(m.f,110)}<p class="muted">${m.meaning}</p><a href="#/luna">Diario lunare →</a></div>
   <div class="card"><div class="eyebrow">Oggi per te</div>${Object.entries(h.areas).map(([k,v])=>`<div style="display:flex;justify-content:space-between"><span style="text-transform:capitalize">${k}</span><span style="color:var(--gold)">${stars(v.score)}</span></div>`).join("")}<p style="margin-top:10px">${h.advice}</p><a href="#/oroscopo">Oroscopo completo →</a></div>
   ${next?`<div class="card"><div class="eyebrow">Prossimo evento · ${fmt(next[0])}</div><div class="glyph">${next[1]}</div><h3>${next[2]}</h3><p class="muted">${next[3]}</p><a href="#/eventi">Tutti gli eventi →</a></div>`:""}
  </div>
  <div class="section"><h2>Modalità: ${S.mode==="coppia"?"💞 Coppia":S.mode==="gruppo"?"👥 Gruppo":"✦ Singolo"}</h2>
   <div class="form-row">${["singolo","coppia","gruppo"].map(x=>`<button class="btn ${S.mode===x?"gold":"ghost"}" data-mode="${x}">${x[0].toUpperCase()+x.slice(1)}</button>`).join("")}</div></div>
  <div class="section"><h2>Esplora</h2><div class="grid" style="--min:170px">${NAV.flatMap(g=>g[1]).filter(x=>x[0]!=="home").map(([id,i,l])=>`<a class="card click" href="#/${id}" style="text-decoration:none"><div class="glyph">${i}</div><b>${l}</b></a>`).join("")}</div></div>`; };
A.home=()=>document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{S.mode=b.dataset.mode;save();location.hash=S.mode==="singolo"?"#/home":"#/"+S.mode;route();});

P.oroscopo=()=>{ const p=me(); return `${hero("Oroscopo","Le stelle di oggi","Un testo unico per ogni segno, giorno e periodo, generato da un archivio di frasi che produce <b>"+MA.combos().toExponential(2).replace("e+"," × 10^")+"</b> combinazioni possibili. Ricorda: è uno specchio per riflettere, non una sentenza.")}
 <div class="form-row"><div><label>Segno</label><select id="h-sign">${MA.zodiac.map(z=>`<option value="${z.id}" ${z.id===p.sign?"selected":""}>${z.glyph} ${z.name}</option>`).join("")}</select></div>
 <div><label>Periodo</label><select id="h-per"><option value="giorno">Oggi</option><option value="domani">Domani</option><option value="settimana">Questa settimana</option><option value="mese">Questo mese</option><option value="anno">Anno ${new Date().getFullYear()+ (new Date().getMonth()===11?1:0)}</option></select></div>
 <button class="btn" id="h-go">Leggi le stelle</button></div><div id="h-out"></div>`; };
A.oroscopo=()=>{ const go=()=>{ const s=$("#h-sign").value, per=$("#h-per").value; const d=new Date(); let key=today();
  if(per==="domani") key=new Date(Date.now()+864e5).toISOString().slice(0,10);
  if(per==="settimana"){const w=new Date(d);w.setDate(d.getDate()-((d.getDay()+6)%7));key="W"+w.toISOString().slice(0,10);}
  if(per==="mese") key="M"+today().slice(0,7); if(per==="anno") key="Y"+$("#h-per").selectedOptions[0].text.slice(-4);
  const z=MA.zodiac.find(x=>x.id===s), h=MA.horoscope(s,key,per);
  $("#h-out").innerHTML=`<div class="panel result"><div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap"><div class="pulsar"><span style="font-size:3rem">${z.glyph}</span></div><div><h2>${z.name} · ${$("#h-per").selectedOptions[0].text}</h2><p class="quote">${h.intro}</p></div></div>
   <div class="grid" style="--min:220px;margin-top:14px">${Object.entries(h.areas).map(([k,v])=>`<div class="card"><div class="eyebrow">${k}</div><div style="color:var(--gold)">${stars(v.score)}</div><p>${v.txt}</p></div>`).join("")}</div>
   <p style="margin-top:16px"><b>Consiglio:</b> ${h.advice}</p><div class="tags"><span class="tag">Numero ${h.lucky.num}</span><span class="tag">Colore ${h.lucky.color}</span><span class="tag">Pietra ${h.lucky.stone}</span><span class="tag">Momento ${h.lucky.time}</span></div><p class="shimmer" style="font-family:var(--ff-title);font-size:1.2rem">${h.close}</p></div>`; };
  $("#h-go").onclick=go; $("#h-sign").onchange=go; $("#h-per").onchange=go; go(); };

P.zodiaco=(id)=>{ if(id){ const z=MA.zodiac.find(x=>x.id===id); if(!z) return "Segno non trovato";
  return `<a class="back" href="#/zodiaco">← Tutti i segni</a>${hero(z.latin+" · "+z.modality+" · "+z.element,`${z.glyph} ${z.name}`,z.traits)}
  <div class="two"><div class="panel"><h3>Carta d'identità</h3><dl class="kv"><dt>Date</dt><dd>${z.from[1]}/${z.from[0]} – ${z.to[1]}/${z.to[0]}</dd><dt>Elemento</dt><dd>${z.element}</dd><dt>Modalità</dt><dd>${z.modality}</dd><dt>Pianeta</dt><dd>${z.ruler}</dd><dt>Polarità</dt><dd>${z.polarity}</dd><dt>Casa naturale</dt><dd>${z.house}ª</dd><dt>Corpo</dt><dd>${z.body}</dd><dt>Pietre</dt><dd>${z.stone}</dd><dt>Colore</dt><dd>${z.color}</dd><dt>Giorno</dt><dd>${z.day}</dd></dl></div>
  <div class="panel">${MA.ZOD_IMG?`<img class="zimg" style="aspect-ratio:auto" src="img/zodiac/${z.id}.jpg" alt="${z.name} – Urania's Mirror, 1824">`:""}<h3>Mito</h3><p>${z.myth}</p><h3>In cielo</h3><p>${z.star}</p></div></div>
  <div class="two"><div class="panel"><h3>Luci</h3><div class="tags">${z.plus.map(t=>`<span class="tag">${t}</span>`).join("")}</div><h3>Ombre</h3><div class="tags">${z.minus.map(t=>`<span class="tag">${t}</span>`).join("")}</div></div>
  <div class="panel"><h3>Affinità naturali</h3><div class="tags">${z.compat.map(t=>`<a class="tag" href="#/zodiaco/${t.toLowerCase()}">${t}</a>`).join("")}</div><p class="muted">Basate su elementi compatibili (fuoco-aria, terra-acqua) e stesso elemento.</p></div></div>`; }
 return `${hero("Zodiaco tropicale","I 12 segni","Lo zodiaco occidentale divide l'eclittica in 12 settori di 30° a partire dall'equinozio di primavera. Ogni segno combina un elemento (fuoco, terra, aria, acqua) e una modalità (cardinale, fisso, mutevole).")}
 <div class="grid" style="--min:200px">${MA.zodiac.map(z=>`<a class="card click" href="#/zodiaco/${z.id}" style="text-decoration:none;color:inherit">${MA.ZOD_IMG?`<img class="zimg" src="img/zodiac/${z.id}.jpg" alt="" loading="lazy">`:""}<div class="glyph">${z.glyph}</div><h3>${z.name}</h3><small class="muted">${z.from[1]}/${z.from[0]} – ${z.to[1]}/${z.to[0]}</small><div class="tags"><span class="tag ${z.element}">${z.element}</span><span class="tag">${z.ruler.split(" ")[0]}</span></div></a>`).join("")}</div>`; };

P.pianeti=()=>`${hero("Sistema solare","Pianeti, case e aspetti","Ogni pianeta è insieme un corpo celeste reale e un archetipo simbolico. Qui trovi entrambi: i dati astronomici e il significato astrologico tradizionale.",`<div class="orbit" style="margin-top:20px"><div class="center"></div>${[150,190,230,260].map((s,i)=>`<div class="ring" style="inset:${(260-s)/2}px;animation-duration:${8+i*6}s"><i></i></div>`).join("")}</div>`)}
 <div class="grid" style="--min:300px">${MA.planets.map(p=>`<div class="card">${MA.PLANET_IMG&&MA.PLANET_IMG.includes(p.id)?`<img class="pimg" src="img/planets/${p.id}.jpg" alt="${p.name}" loading="lazy">`:""}<div class="glyph" style="color:${p.color}">${p.glyph}</div><h3>${p.name}</h3><div class="tags">${p.keys.map(k=>`<span class="tag">${k}</span>`).join("")}</div><p>${p.meaning}</p><p class="muted"><b>Astronomia:</b> ${p.astro}</p><dl class="kv"><dt>Domicilio</dt><dd>${p.rules}</dd><dt>Ciclo</dt><dd>${p.cycle}</dd><dt>Giorno</dt><dd>${p.day}</dd><dt>Metallo</dt><dd>${p.metal}</dd></dl></div>`).join("")}</div>
 <div class="section two"><div class="panel"><h2>Le 12 case</h2>${MA.houses.map(h=>`<p><b style="color:var(--gold)">${h[0]}</b> – ${h[1]}</p>`).join("")}<p class="note">Le case si calcolano dall'Ascendente: per questo servono ora e luogo esatti di nascita.</p></div>
 <div class="panel"><h2>Gli aspetti</h2>${MA.aspects.map(a=>`<p><b style="color:var(--gold)">${a.s} ${a.n} (${a.a})</b><br>${a.d}</p>`).join("")}</div></div>`;

P.elementi=()=>{ const p=me(); const [y,m,d]=p.birth.split("-").map(Number); const cz=chineseSign(y,m,d);
 return `${hero("Empedocle, Ippocrate, Tao","Gli elementi","Dai quattro elementi greci (Empedocle, V sec. a.C.) ai cinque movimenti cinesi, le culture hanno descritto il mondo con poche energie fondamentali.")}
 <div class="grid" style="--min:250px">${Object.values(MA.elements).map(e=>`<div class="card"><div class="glyph" style="color:${e.color}">${e.ico}</div><h3>${e.name}</h3><p>${e.desc}</p><dl class="kv"><dt>Segni</dt><dd>${e.signs.join(", ")}</dd><dt>Qualità</dt><dd>${e.q}</dd><dt>Umore</dt><dd>${e.humor}</dd></dl><div class="tags">${e.keys.map(k=>`<span class="tag">${k}</span>`).join("")}</div></div>`).join("")}</div>
 <div class="section"><h2>Wu Xing – i 5 movimenti cinesi</h2><div class="grid" style="--min:200px">${MA.wuxing.map(w=>`<div class="card" style="border-color:${w.c}"><h3 style="color:${w.c}">${w.n}</h3><p>${w.d}</p></div>`).join("")}</div></div>
 <div class="section panel"><h2>Il tuo zodiaco cinese</h2><div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap"><div class="pulsar"><span style="font-size:3.4rem">${cz.a.e}</span></div><div><h3>${cz.a.a} di ${cz.el}</h3><p>${cz.a.t}</p><p class="muted">Anno lunare ${cz.yr}. Nota: il capodanno cinese cade tra il 21 gennaio e il 20 febbraio; se sei nato in quel periodo verifica la data esatta.</p></div></div>
 <div class="grid" style="--min:140px;margin-top:16px">${MA.chineseZodiac.map(c=>`<div class="card" style="text-align:center"><div style="font-size:2rem">${c.e}</div><b>${c.a}</b><br><small class="muted">${c.t}</small></div>`).join("")}</div></div>`; };

/* --- Tarocchi --- */
const tfront=c=>MA.TAROT_IMG?`<div class="face front-f img"><img src="img/tarot/${c.id}.jpg" alt="${c.name}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'sym',textContent:'${c.sym}'}))"><div class="nm">${c.name}</div></div>`:`<div class="face front-f"><div class="num">${c.roman}</div><div class="sym">${c.sym}</div><div class="nm">${c.name}</div></div>`;
MA.tfront=tfront;
P.tarocchi=()=>`${hero("78 carte · 22 Arcani Maggiori · 56 Minori","Tarocchi","Scegli una stesa, concentrati sulla domanda e tocca le carte per girarle. "+MA.tarotHistory)}
 <div class="form-row"><div><label>Stesa</label><select id="t-sp">${Object.entries(MA.spreads).map(([k,s])=>`<option value="${k}" ${S.mode==="coppia"&&k==="couple"?"selected":""}>${s.n}</option>`).join("")}</select></div><div style="flex:1"><label>La tua domanda (facoltativa)</label><input id="t-q" style="width:100%" placeholder="Es. cosa devo sapere sul mio lavoro?"></div><button class="btn gold" id="t-go">Mescola e distribuisci</button></div>
 <div id="t-out"></div><div class="section"><h2>Enciclopedia delle carte</h2><input class="search" id="t-s" placeholder="Cerca una carta…"><div class="grid" style="--min:200px;margin-top:14px" id="t-enc"></div></div>`;
A.tarocchi=()=>{ const enc=(q="")=>$("#t-enc").innerHTML=deck.filter(c=>c.name.toLowerCase().includes(q.toLowerCase())).map(c=>`<div class="card"><div class="eyebrow">${c.major?"Arcano maggiore "+c.roman:"Arcano minore"} · ${c.astro}</div>${MA.TAROT_IMG?`<img class="tthumb" src="img/tarot/${c.id}.jpg" alt="" loading="lazy" onerror="this.remove()">`:`<div class="glyph">${c.sym}</div>`}<h3>${c.name}</h3><p><b>Dritta:</b> ${c.up}</p><p class="muted"><b>Rovesciata:</b> ${c.rev}</p></div>`).join("");
  enc(); $("#t-s").oninput=e=>enc(e.target.value);
  $("#t-go").onclick=()=>{ const sp=MA.spreads[$("#t-sp").value]; const cards=shuffle(deck).slice(0,sp.pos.length).map(c=>({...c,r:Math.random()<.3}));
   $("#t-out").innerHTML=`<div class="spread">${cards.map((c,i)=>`<div><div class="tcard ${c.r?"rev":""}" data-i="${i}"><div class="inner"><div class="face back-f"></div>${tfront(c)}</div></div><div class="pos-label">${sp.pos[i]}</div></div>`).join("")}</div><div id="t-read" class="panel" style="display:none"></div>`;
   let open=0; document.querySelectorAll(".tcard").forEach(el=>el.onclick=()=>{ if(el.classList.contains("flipped"))return; el.classList.add("flipped"); open++;
    const c=cards[el.dataset.i]; const rd=$("#t-read"); rd.style.display="block";
    rd.insertAdjacentHTML("beforeend",`<div class="result td" style="margin-bottom:14px"><div class="eyebrow">${sp.pos[el.dataset.i]}</div><h3>${c.name}${c.r?" (rovesciata)":""}</h3>${MA.tarotDeep?MA.tarotDeep(c,sp.pos[el.dataset.i],$("#t-q").value.trim()):`<p>${c.r?c.rev:c.up}</p>`}</div>`);
    if(open===cards.length){ rd.insertAdjacentHTML("beforeend",MA.tarotSynth?MA.tarotSynth(cards,sp,$("#t-q").value.trim()):""); badge("tarot"); } }); }; };

/* --- Luna & diario --- */
P.luna=()=>{ const m=moon(); const days=[...Array(30)].map((_,i)=>{const d=new Date(Date.now()+i*864e5).toISOString().slice(0,10);return [d,moon(d)];});
 return `${hero("Calendario lunare","La Luna oggi",`${m.name} · età ${m.age} giorni · illuminata al ${m.ill}%. ${m.meaning}.`,moonSVG(m.f,160))}
 <div class="panel"><h2>I prossimi 30 giorni</h2><div class="grid" style="--min:110px">${days.map(([d,x])=>`<div class="card" style="text-align:center;padding:10px">${moonSVG(x.f,46)}<div style="font-size:.8rem">${new Date(d).toLocaleDateString("it-IT",{weekday:"short",day:"numeric",month:"short"})}</div><small class="muted">${x.name}</small></div>`).join("")}</div><p class="note" style="margin-top:12px">Calcolo astronomico basato sul mese sinodico medio (29,53 giorni): precisione di circa ±1 giorno.</p></div>
 <div class="panel"><h2>📖 Il tuo diario lunare</h2><textarea id="d-txt" rows="4" style="width:100%" placeholder="Come ti senti oggi? Intenzioni, emozioni, segni…"></textarea><div class="form-row"><button class="btn" id="d-save">Salva nel diario</button></div><div id="d-list"></div></div>`; };
A.luna=()=>{ const list=()=>$("#d-list").innerHTML=S.diary.slice().reverse().map(e=>`<div class="card" style="margin:8px 0"><div class="eyebrow">${fmt(e.d)} · ${esc(e.m)}</div><p>${esc(e.t)}</p></div>`).join("")||"<p class='muted'>Ancora nessuna nota.</p>"; list();
  $("#d-save").onclick=()=>{const t=$("#d-txt").value.trim(); if(!t){toast("Tocca prima come ti senti");return;} S.diary.push({d:today(),m:moon().name,t});save();$("#d-txt").value="";$("#d-txt").dispatchEvent(new Event("input"));list();badge("diario");toast("Salvato nel diario");}; };

P.eventi=()=>`${hero("Cielo 2026–2027","Eventi astrali e ricorrenze","Eclissi, sciami di meteore, solstizi ed equinozi (date NASA) e le grandi feste delle culture del mondo legate al cielo.")}
 <div class="two"><div><h2>🌌 Eventi astrali</h2>${MA.astroEvents.map(e=>`<div class="card" style="margin:10px 0;${e[0]<today()?"opacity:.45":""}"><div class="eyebrow">${fmt(e[0])}</div><h3>${e[1]} ${e[2]}</h3><p>${e[3]}</p><small style="color:var(--gold)">✦ ${e[4]}</small></div>`).join("")}</div>
 <div><h2>🪔 Ricorrenze culturali</h2>${MA.festivals.slice().sort((a,b)=>a[0]<b[0]?-1:1).map(e=>`<div class="card" style="margin:10px 0;${e[0]<today()?"opacity:.45":""}"><div class="eyebrow">${fmt(e[0])}</div><h3>${e[1]} ${e[2]}</h3><p>${e[3]}</p></div>`).join("")}</div></div>`;

/* --- Profilo --- */
P.profilo=()=>{ const p=me(); return `${hero("Il tuo profilo",esc(p.name),`${p.z.glyph} ${p.z.name} · nato il ${fmt(p.birth)}${p.time?" alle "+p.time:""}${p.place?" a "+esc(p.place):""} · Percorso di vita ${p.lp}`)}
 <div class="panel"><h2>Badge</h2><div class="grid" style="--min:150px">${MA.badges.map(b=>`<div class="card" style="text-align:center;${S.badges.includes(b[0])?"":"opacity:.3;filter:grayscale(1)"}"><div style="font-size:2rem">${b[1]}</div><b>${b[2]}</b><br><small class="muted">${b[3]}</small></div>`).join("")}</div></div>
 <div class="panel"><h2>La tua carta tarocca personale</h2><p class="muted">Una carta unica creata dal tuo nome, segno e numero: scaricala e condividila.</p><canvas id="pc" width="500" height="820" style="max-width:240px;border-radius:14px;display:block;margin:10px 0"></canvas><button class="btn gold" id="pc-dl">Scarica PNG</button></div>
 <div class="panel"><h2>I tuoi dati</h2><p class="muted">Tutto è salvato solo nel browser di questo dispositivo.</p><div class="form-row"><a class="btn ghost" href="#/benvenuto">Modifica profilo</a><button class="btn ghost" id="x-exp">Esporta (JSON)</button><button class="btn" style="background:#8a1f3d" id="x-del">Cancella tutto</button></div></div>`; };
A.profilo=()=>{ const p=me(); drawCard($("#pc"),p.name,p.z.glyph,p.z.name,MA.numbers[p.lp].t,p.lp);
  $("#pc-dl").onclick=()=>dl($("#pc").toDataURL("image/png"),"myastro-carta-"+p.name+".png");
  $("#x-exp").onclick=()=>dl("data:application/json,"+encodeURIComponent(JSON.stringify(S,null,2)),"myastro-dati.json");
  $("#x-del").onclick=()=>{ if(confirmTwice()){localStorage.removeItem(KEY);location.hash="#/benvenuto";location.reload();} }; };
let delArm=0; function confirmTwice(){ if(Date.now()-delArm<4000) return true; delArm=Date.now(); toast("Premi di nuovo entro 4 secondi per cancellare tutto"); return false; }
function dl(url,name){const a=document.createElement("a");a.href=url;a.download=name;a.click();}
function drawCard(cv,title,glyph,sub,arche,num){ const c=cv.getContext("2d"),W=cv.width,H=cv.height; const g=c.createLinearGradient(0,0,W,H); g.addColorStop(0,"#2a1a6b");g.addColorStop(1,"#0b0724"); c.fillStyle=g;c.fillRect(0,0,W,H);
  const r=MA.rng(title+sub); for(let i=0;i<220;i++){c.fillStyle=`rgba(255,240,200,${r()*.8})`;c.beginPath();c.arc(r()*W,r()*H,r()*1.6,0,7);c.fill();}
  c.strokeStyle="#e8c374";c.lineWidth=4;c.strokeRect(18,18,W-36,H-36);c.lineWidth=1;c.strokeRect(30,30,W-60,H-60);
  const rg=c.createRadialGradient(W/2,H*.42,10,W/2,H*.42,190);rg.addColorStop(0,"rgba(232,195,116,.55)");rg.addColorStop(1,"transparent");c.fillStyle=rg;c.fillRect(0,0,W,H);
  c.textAlign="center";c.fillStyle="#ffdf9e";c.font="bold 40px Cinzel, Georgia, serif";c.fillText(String(num),W/2,95);
  c.font="170px serif";c.fillText(glyph,W/2,H*.5);c.font="bold 38px Cinzel, Georgia, serif";c.fillStyle="#fff";c.fillText(String(title).toUpperCase().slice(0,18),W/2,H-210);
  c.fillStyle="#e8c374";c.font="26px Cinzel, Georgia, serif";c.fillText(sub,W/2,H-160);c.fillStyle="#cfc6f5";c.font="italic 24px Georgia, serif";c.fillText(arche,W/2,H-115);c.font="16px Georgia";c.fillStyle="#8f86c0";c.fillText("✦ MyAstro ✦",W/2,H-55); }

/* --- Coppia --- */
P.coppia=()=>{ const a=me(), b=person(S.partner);
 return `${hero("Studi dell'amore","Coppia","Inserisci il partner per scoprire la vostra sinastria (elementi, aspetto tra i segni), la numerologia di coppia, il test di intesa, una stesa dedicata e 40 attività per conoscervi meglio.")}
 <div class="panel"><h2>Il partner</h2><div class="form-row"><div><label>Nome</label><input id="pp-name" value="${esc(S.partner?.name||"")}"></div><div><label>Data di nascita</label><input id="pp-birth" type="date" value="${S.partner?.birth||""}"></div><div><label>Ora</label><input id="pp-time" type="time" value="${S.partner?.time||""}"></div><button class="btn gold" id="pp-save">Salva e calcola</button></div></div>
 ${b?coupleResult(a,b):""}
 <div class="section"><h2>💬 Test d'intesa</h2><p class="ch-how">${MA.coupleQuiz.length} domande a testa, le stesse per tutti e due. Prima risponde uno, poi passa il telefono. Alla fine vedete su che cosa siete d'accordo.</p><button class="btn gold" id="q-start">Iniziate il test</button> <button class="btn ghost" id="q-go" hidden>Rivedi il risultato</button><div id="q-out"></div></div>
 <div class="section"><h2>❤️ Attività di coppia</h2><div class="form-row"><button class="btn" id="act-go">Dateci un'idea</button></div><div id="act-out"></div><details><summary style="cursor:pointer;color:var(--gold)">Vedi tutte le ${MA.coupleActivities.length} attività</summary><ol class="list">${MA.coupleActivities.map(x=>`<li>${x}</li>`).join("")}</ol></details></div>`; };
function coupleWhy(a,b,sc,dist){ const A_=MA.zodiac.find(z=>z.id===a.sign)||{}, B_=MA.zodiac.find(z=>z.id===b.sign)||{}; const pa=A_.plus||[], pb=B_.plus||[], ma=A_.minus||[], mb=B_.minus||[];
  const same=pa.filter(x=>pb.includes(x)); const yin=x=>/femm|yin/i.test(x.polarity||"");
  const ven=["toro","bilancia"], mar=["ariete","scorpione"], vm=(ven.includes(a.sign)&&mar.includes(b.sign))||(ven.includes(b.sign)&&mar.includes(a.sign));
  const why=[`<li><b>Elementi</b>: ${esc(a.name)} è ${a.el}, ${esc(b.name)} è ${b.el}. ${a.el===b.el?"Parlate la stessa lingua emotiva.":(["fuoco","aria"].includes(a.el)===["fuoco","aria"].includes(b.el))?"Elementi che si alimentano: uno accende, l'altro dà ossigeno o radici.":"Elementi opposti: attrazione forte e molto da insegnarsi."}</li>`,
    `<li><b>Distanza tra i segni</b>: ${dist} ${dist===1?"segno":"segni"}. ${MA.aspectName(dist).split(":")[0]}.</li>`,
    vm?`<li><b>Venere e Marte</b>: ${esc(a.name)} è guidato da ${ven.includes(a.sign)?"Venere":"Marte"}, ${esc(b.name)} da ${ven.includes(b.sign)?"Venere":"Marte"}. Sono la coppia archetipica dell'amore, armonia e passione: è il motivo principale del punteggio alto.</li>`:"",
    `<li><b>Numeri del destino</b>: ${a.lp} e ${b.lp}${a.lp===b.lp?", identici: stessa missione":""}.</li>`].join("");
  const siete=[`${esc(a.name)} porta ${pa.slice(0,2).join(" ed ").replace(/ ed (?=[^aeiouAEIOU])/," e ").toLowerCase()}, ${esc(b.name)} porta ${pb.slice(0,2).join(" ed ").replace(/ ed (?=[^aeiouAEIOU])/," e ").toLowerCase()}.`,
    same.length?`Avete in comune ${same.join(", ").toLowerCase()}.`:`Non avete gli stessi talenti, ed è un vantaggio: ognuno copre ciò che all'altro manca.`,
    A_.modality===B_.modality?`Siete entrambi segni ${String(A_.modality||"").toLowerCase()}: stesso ritmo nell'agire.`:`${esc(a.name)} è ${String(A_.modality||"").toLowerCase()}, ${esc(b.name)} ${String(B_.modality||"").toLowerCase()}: uno avvia, l'altro ${B_.modality==="Fisso"||A_.modality==="Fisso"?"stabilizza":"adatta"}.`].map(t=>`<li>${t}</li>`).join("");
  const diff=[yin(A_)!==yin(B_)?`Polarità diverse (${esc(A_.polarity||"")} e ${esc(B_.polarity||"")}): uno espande, l'altro accoglie. È l'equilibrio dello yin e yang.`:`Stessa polarità: vi muovete nello stesso modo verso il mondo.`,
    ma[0]&&mb[0]?`I punti da curare: per ${esc(a.name)} ${ma[0].toLowerCase()}, per ${esc(b.name)} ${mb[0].toLowerCase()}. Conoscerli vi aiuta a non prenderli sul personale.`:""].filter(Boolean).map(t=>`<li>${t}</li>`).join("");
  const non=[`Non siete uguali: ${a.el!==b.el?"elementi diversi":"stesso elemento ma temperamenti diversi"}, e questo tiene viva la curiosità.`,`Non siete un verdetto di percentuale: il numero descrive una dinamica, non quanto vi amate.`,`Non siete in competizione: ${pa[0]?pa[0].toLowerCase():"la forza"} di ${esc(a.name)} e ${pb[0]?pb[0].toLowerCase():"la forza"} di ${esc(b.name)} lavorano insieme.`].map(t=>`<li>${t}</li>`).join("");
  return `<div class="mp-analysis"><p class="mp-an-lead">${sc>=80?"Un legame potente":"Un legame con tanto da dare"}: ecco perché il punteggio è ${sc}%, cosa siete e cosa no.</p>
   <div class="mp-an"><h3>Perché questo punteggio</h3><ul>${why}</ul></div><div class="mp-an"><h3>Cosa siete</h3><ul>${siete}</ul></div><div class="mp-an"><h3>Dove siete diversi</h3><ul>${diff}</ul></div><div class="mp-an"><h3>Cosa non siete</h3><ul>${non}</ul></div></div>`; }
function coupleResult(a,b){ const sc=MA.compatScore(a,b); const za=MA.zodiac.findIndex(z=>z.id===a.sign),zb=MA.zodiac.findIndex(z=>z.id===b.sign); const dist=Math.min(Math.abs(za-zb),12-Math.abs(za-zb));
  const cn=MA.reduce(a.lp+b.lp); return `<div class="panel result"><div style="display:flex;gap:30px;align-items:center;flex-wrap:wrap;justify-content:center"><div style="text-align:center"><div style="font-size:3rem">${a.z.glyph}</div><b>${esc(a.name)}</b><br><small>${a.z.name} · ${a.el}</small></div><div class="pulsar"><span class="big-num" style="font-size:2.6rem">${sc}%</span></div><div style="text-align:center"><div style="font-size:3rem">${b.z.glyph}</div><b>${esc(b.name)}</b><br><small>${b.z.name} · ${b.el}</small></div></div>
  <div class="grid" style="--min:240px;margin-top:20px"><div class="card"><div class="eyebrow">Elementi</div><p>${a.el===b.el?"Stesso elemento: vi capite al volo, ma rischiate di amplificare gli stessi difetti.":(["fuoco","aria"].includes(a.el)===["fuoco","aria"].includes(b.el))?"Elementi complementari (fuoco-aria o terra-acqua): vi nutrite a vicenda.":"Elementi diversi: attrazione degli opposti, serve imparare la lingua dell'altro."}</p></div>
  <div class="card"><div class="eyebrow">Aspetto tra i segni</div><p>${MA.aspectName(dist)}</p>${((["toro","bilancia"].includes(a.sign)&&["ariete","scorpione"].includes(b.sign))||(["toro","bilancia"].includes(b.sign)&&["ariete","scorpione"].includes(a.sign)))?`<p style="color:var(--gold)">♀ ♂ <b>Attrazione Venere–Marte</b>: i vostri pianeti guida sono la coppia archetipica dell'amore. Venere porta armonia e bellezza, Marte passione e desiderio: magnetismo potentissimo, una delle combinazioni più intense dello zodiaco.</p>`:""}</div>
  <div class="card"><div class="eyebrow">Numerologia di coppia</div><p><b>${a.lp} + ${b.lp} → ${cn}</b>: ${MA.numbers[cn].t}. ${MA.numbers[cn].d}</p></div>
  <div class="card"><div class="eyebrow">Stemma di coppia</div><canvas id="crest" width="400" height="400" style="width:180px"></canvas><br><button class="btn ghost" id="crest-dl">Scarica</button></div></div>
  ${coupleWhy(a,b,sc,dist)}
  <p class="note">La percentuale combina elementi, distanza tra i segni e numerologia: è un gioco simbolico per parlarne insieme, non un verdetto.</p><a class="btn" href="#/tarocchi">Fate la stesa della coppia →</a></div>`; }
function drawCrest(cv,a,b){ const c=cv.getContext("2d"),W=400; const g=c.createRadialGradient(200,200,20,200,200,200);g.addColorStop(0,"#3b2391");g.addColorStop(1,"#0b0724");c.fillStyle=g;c.fillRect(0,0,W,W);
  c.strokeStyle="#e8c374";c.lineWidth=3;c.beginPath();c.arc(200,200,180,0,7);c.stroke();c.beginPath();c.arc(200,200,165,0,7);c.stroke();
  for(let i=0;i<12;i++){const t=i/12*Math.PI*2;c.fillStyle="#e8c374";c.font="20px serif";c.textAlign="center";c.fillText(MA.zodiac[i].glyph,200+Math.cos(t)*150,207+Math.sin(t)*150);}
  c.font="80px serif";c.fillStyle="#ffdf9e";c.fillText(a.z.glyph,150,215);c.fillText(b.z.glyph,250,215);c.font="40px serif";c.fillText("♥",200,200);c.font="bold 22px Cinzel, Georgia";c.fillStyle="#fff";c.fillText((a.name+" & "+b.name).slice(0,26),200,280); }
A.coppia=()=>{ $("#pp-save").onclick=()=>{const p={name:$("#pp-name").value.trim(),birth:$("#pp-birth").value,time:$("#pp-time").value}; if(!p.name||!p.birth){toast("Nome e data del partner");return;} S.partner=p;S.mode="coppia";save();badge("coppia");route();};
  const a=me(), b=person(S.partner); if(b&&$("#crest")){drawCrest($("#crest"),a,b);$("#crest-dl").onclick=()=>dl($("#crest").toDataURL(),"stemma-coppia.png");}
  const letto=()=>MA.coupleQuiz.some((q,i)=>S.quiz.a[i]>=0&&S.quiz.b[i]>=0); $("#q-go").hidden=!letto();
  $("#q-start").onclick=()=>{ const chi=[["a",a.name],["b",S.partner?.name&&S.partner.name!==a.name?S.partner.name:"Partner"]]; MA.v2.runner(chi.flatMap(([w,n])=>MA.coupleQuiz.map((q,i)=>({who:n,q:q[0],opts:q[1].map((o,j)=>[o,[w,i,j]])}))),ans=>{ ans.forEach(({v:[w,i,j]})=>S.quiz[w][i]=j); save(); $("#q-go").hidden=false; $("#q-go").click(); },{title:"Test d'intesa",secret:true}); };
  const quizWhy=(A_,bn)=>{ const an=esc(A_.name), bnm=esc(bn); const same=[],dif=[]; MA.coupleQuiz.forEach((q,i)=>{ const x=S.quiz.a[i],y=S.quiz.b[i]; if(x>=0&&y>=0) (x===y?same:dif).push([q,x,y]); });
    const why=(q,x,y)=>MA.whyDiff?MA.whyDiff({q:q[0],opts:q[1]},[x,y]):"Raccontatevi il perché.";
    return `<div class="mp-analysis"><div class="mp-an"><h3>Cosa siete</h3>${same.length?`<ul>${same.map(([q,x])=>`<li><b>${esc(q[1][x])}</b><br><small class="muted">${esc(q[0])}</small></li>`).join("")}</ul>`:"<p>Non avete risposto allo stesso modo su nulla: ogni domanda è una scoperta.</p>"}</div>
     <div class="mp-an"><h3>Dove siete diversi e perché</h3>${dif.length?`<ul>${dif.map(([q,x,y])=>`<li><small class="muted">${esc(q[0])}</small><br>${an}: <b>${esc(q[1][x])}</b> · ${bnm}: <b>${esc(q[1][y])}</b><br><small>${esc(why(q,x,y))}</small></li>`).join("")}</ul>`:"<p>Su tutto ciò che avete risposto, la pensate allo stesso modo.</p>"}</div>
     <div class="mp-an"><h3>Cosa non siete</h3><ul><li>Non siete copie: ${dif.length?"le differenze vi rendono interessanti l'uno per l'altra":"ma su questo siete davvero in sintonia"}.</li><li>Non siete un numero: la percentuale misura le risposte di oggi, non l'amore.</li></ul></div></div>`; };
  $("#q-go").onclick=()=>{ let same=0,tot=0,diff=[]; MA.coupleQuiz.forEach((q,i)=>{const x=S.quiz.a[i],y=S.quiz.b[i]; if(x>=0&&y>=0){tot++; if(x===y)same++; else diff.push(q[0]);}});
   if(!tot){toast("Rispondete almeno a una domanda");return;} const pc=Math.round(same/tot*100);
   $("#q-out").innerHTML=`<div class="panel result"><div class="big-num">${pc}%</div><p>Siete allineati su ${same} domande su ${tot}.</p>${quizWhy(a,S.partner?.name||"Partner")}<p class="muted">Le differenze non sono un problema: sono il materiale su cui una coppia cresce.</p></div>`; badge("coppia"); };
  $("#act-go").onclick=()=>{$("#act-out").innerHTML=`<div class="panel result quote">${MA.genActivity(Math.random)}</div>`;}; };

/* --- Gruppo --- */
P.gruppo=()=>{ const all=[me(),...S.group.map(person)].filter(Boolean);
 return `${hero("Fino a 6 persone","Gruppo, famiglia, amici","Aggiungi fino a 5 persone (genitori, figli, amici, colleghi): MyAstro calcola la matrice di affinità, l'elemento dominante del gruppo e propone giochi da fare insieme.")}
 <div class="panel"><h2>Membri (${all.length}/6)</h2><div class="grid" style="--min:180px">${all.map((p,i)=>`<div class="card"><div class="glyph">${p.z.glyph}</div><b>${esc(p.name)}</b> ${p.role?`<small class="muted">(${esc(p.role)})</small>`:""}<br><small>${p.z.name} · ${p.el} · LP ${p.lp}</small>${i?`<br><a href="javascript:void 0" data-del="${i-1}">rimuovi</a>`:""}</div>`).join("")}</div>
 ${all.length<6?`<div class="form-row"><div><label>Nome (facoltativo)</label><input id="g-name"></div><div><label>Nascita</label><input id="g-birth" type="date"></div><div><label>Ruolo</label><select id="g-role"><option>Amico/a</option><option>Partner</option><option>Genitore</option><option>Figlio/a</option><option>Fratello/Sorella</option><option>Collega</option></select></div><button class="btn" id="g-add">Aggiungi</button></div>`:""}</div>
 ${all.length>1?groupResult(all):""}
 <div class="section"><h2>🎲 Giochi di gruppo</h2><button class="btn gold" id="gg-go">Proponi un gioco</button><div id="gg-out"></div><ul class="list">${MA.groupGames.map(g=>`<li>${g}</li>`).join("")}</ul></div>`; };
function groupResult(all){ const els={fuoco:0,terra:0,aria:0,acqua:0}; all.forEach(p=>els[p.el]++); const dom=Object.entries(els).sort((a,b)=>b[1]-a[1])[0][0];
  let best=[0],worst=[100]; const cells=all.map((a,i)=>all.map((b,j)=>{ if(i===j) return "<td>—</td>"; const s=MA.compatScore(a,b); if(i<j){if(s>best[0])best=[s,a.name,b.name]; if(s<worst[0])worst=[s,a.name,b.name];} return `<td style="background:hsla(${(s-30)*1.7},70%,45%,.35)">${s}</td>`;}).join(""));
  return `<div class="panel result"><h2>Matrice di affinità</h2><div style="overflow-x:auto"><table style="border-collapse:collapse;text-align:center;width:100%"><tr><th></th>${all.map(p=>`<th>${p.z.glyph} ${esc(p.name)}</th>`).join("")}</tr>${all.map((p,i)=>`<tr><th style="text-align:left">${p.z.glyph} ${esc(p.name)}</th>${cells[i]}</tr>`).join("")}</table></div>
  <div class="grid" style="--min:220px;margin-top:16px"><div class="card"><div class="eyebrow">Elemento dominante</div><h3>${MA.elements[dom].ico} ${MA.elements[dom].name}</h3><p>${MA.elements[dom].desc}</p></div><div class="card"><div class="eyebrow">Coppia più affine</div><h3>${esc(best[1])} & ${esc(best[2])}</h3><p>${best[0]}%</p></div><div class="card"><div class="eyebrow">Coppia più sfidante</div><h3>${esc(worst[1])} & ${esc(worst[2])}</h3><p>${worst[0]}%: qui c'è tanto da imparare a vicenda.</p></div></div></div>`; }
A.gruppo=()=>{ badge("gruppo"); const add=$("#g-add"); if(add) add.onclick=()=>{const p={name:$("#g-name").value.trim()||$("#g-role").value,birth:$("#g-birth").value,role:$("#g-role").value}; if(!p.birth){toast("Scegli la data di nascita");return;} { const base=p.name; let k=2; while([me().name,...S.group.map(x=>x.name)].includes(p.name)) p.name=base+" "+k++; } if(p.name===p.role) p.role=""; S.group.push(p);save();route();};
  document.querySelectorAll("[data-del]").forEach(a=>a.onclick=()=>{S.group.splice(+a.dataset.del,1);save();route();});
  $("#gg-go").onclick=()=>$("#gg-out").innerHTML=`<div class="panel result quote">${MA.genGroup(Math.random)}</div>`; };

/* --- Rune --- */
P.rune=()=>`${hero("Futhark antico","Rune",MA.runeInfo)}<div class="form-row"><button class="btn gold" data-n="1">Una runa</button><button class="btn" data-n="3">Tre rune (Norne: passato, presente, futuro)</button></div><div id="r-out"></div>
 <div class="section"><h2>Le 24 rune</h2><div class="grid" style="--min:170px">${MA.runes.map(r=>`<div class="card" style="text-align:center"><div style="font-size:2.4rem;color:var(--cyan)">${r[0]}</div><b>${r[1]}</b> <small class="muted">(${r[2]})</small><p>${r[3]}</p></div>`).join("")}</div></div>`;
A.rune=()=>document.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ const n=+b.dataset.n; const pos=n===1?["Il messaggio"]:["Urðr – ciò che è stato","Verðandi – ciò che diviene","Skuld – ciò che sarà"];
  $("#r-out").innerHTML=`<div class="spread">${shuffle(MA.runes).slice(0,n).map((r,i)=>`<div style="text-align:center;max-width:220px"><div class="rune" style="margin:auto;animation-delay:${i*.3}s">${r[0]}</div><div class="pos-label">${pos[i]}</div><h3>${r[1]}</h3><p>${r[3]}</p></div>`).join("")}</div>`; badge("rune"); });

/* --- I Ching --- */
P.iching=()=>`${hero("Libro dei Mutamenti","I Ching",MA.ichingInfo)}<div class="panel"><div class="form-row"><div style="flex:1"><label>La tua domanda</label><input id="i-q" style="width:100%" placeholder="Formula una domanda aperta"></div><button class="btn gold" id="i-go">Lancia le monete (6 volte)</button></div><div id="i-out"></div></div>`;
A.iching=()=>$("#i-go").onclick=()=>{ const lines=[...Array(6)].map(()=>[0,0,0].map(()=>Math.random()<.5?2:3).reduce((a,b)=>a+b)); // 6=yin mobile 7=yang 8=yin 9=yang mobile
  const yang=lines.map(v=>v%2===1?1:0); const lo=MA.trigrams[yang.slice(0,3).join("")], up=MA.trigrams[yang.slice(3).join("")]; const n=MA.kingWen[up[0]][lo[0]];
  const moving=lines.map((v,i)=>v===6||v===9?i+1:0).filter(Boolean); let second="";
  if(moving.length){const y2=lines.map(v=>v===9?0:v===6?1:v%2===1?1:0); const n2=MA.kingWen[MA.trigrams[y2.slice(3).join("")][0]][MA.trigrams[y2.slice(0,3).join("")][0]]; second=`<p>Le linee mobili (${moving.join(", ")}) trasformano l'esagramma in <b>${n2}. ${MA.iching[n2-1]}</b>: ${MA.ichingAdvice[n2-1]}.</p>`;}
  $("#i-out").innerHTML=`<div class="result two" style="margin-top:20px"><div><div class="hex">${lines.map(v=>`<div class="ln ${v===6||v===9?"mv":""}">${v%2===1?"<span></span>":"<span></span><span></span>"}</div>`).join("")}</div><p class="muted" style="text-align:center">Sopra: ${up[1]} · Sotto: ${lo[1]}</p></div>
   <div><div class="eyebrow">Esagramma</div><h2>${n}. ${MA.iching[n-1]}</h2><p class="quote">${MA.ichingAdvice[n-1]}.</p>${second}</div></div>`; badge("iching"); };

/* --- Numerologia --- */
P.numerologia=()=>{ const p=me(); return `${hero("Pitagora e la ghematria","Numerologia",MA.numInfo)}
 <div class="panel"><div class="form-row"><div><label>Nome completo</label><input id="n-name" value="${esc(p.name)}"></div><div><label>Data di nascita</label><input id="n-birth" type="date" value="${p.birth}"></div><div><label>Data partner (compatibilità)</label><input id="n-b2" type="date" value="${S.partner?.birth||""}"></div><button class="btn gold" id="n-go">Calcola</button></div><div id="n-out"></div></div>
 <div class="grid" style="--min:220px">${Object.entries(MA.numbers).map(([n,v])=>`<div class="card"><div class="big-num" style="font-size:2.6rem">${n}</div><h3>${v.t}</h3><p class="muted">${v.d}</p></div>`).join("")}</div>`; };
A.numerologia=()=>{ const go=()=>{ const nm=$("#n-name").value, b=$("#n-birth").value; if(!b)return; const lp=MA.lifePath(b), nn=MA.nameNumber(nm), sn=MA.soulNumber(nm), py=personalYear(b);
  const box=(t,n,x)=>`<div class="card"><div class="eyebrow">${t}</div><div class="big-num">${n}</div><h3>${MA.numbers[n]?.t||""}</h3><p class="muted">${x}</p></div>`;
  let comp=""; const b2=$("#n-b2").value; if(b2){const l2=MA.lifePath(b2), c=MA.reduce(lp+l2); comp=box("Numero di coppia",c,`${lp} + ${l2}. ${MA.numbers[c].d}`);}
  $("#n-out").innerHTML=`<div class="grid result" style="--min:200px;margin-top:16px">${box("Percorso di vita",lp,"La strada principale della tua vita (dalla data di nascita).")}${box("Destino / espressione",nn,"I talenti espressi dal nome completo.")}${box("Anima",sn,"I desideri profondi (dalle vocali).")}${box("Anno personale "+new Date().getFullYear(),py,"Il tema dell'anno in corso: il ciclo è di 9 anni.")}${comp}</div>`; };
  $("#n-go").onclick=go; go(); };

/* --- Chakra --- */
P.chakra=()=>`${hero("Ruote di energia","I 7 chakra",MA.chakraInfo)}<div class="two"><div class="chakra-col">${MA.chakras.map((c,i)=>`<div class="chakra-dot" data-c="${i}" style="background:radial-gradient(circle,#fff6,${c.c});box-shadow:0 0 30px ${c.c};animation-delay:${i*.3}s">${c.mantra.split(" ")[0].slice(0,3)}</div>`).join("")}</div><div class="panel" id="c-out"><p class="muted">Tocca un chakra per scoprirlo.</p></div></div>`;
A.chakra=()=>document.querySelectorAll("[data-c]").forEach(d=>d.onclick=()=>{const c=MA.chakras[d.dataset.c]; $("#c-out").innerHTML=`<div class="result"><div class="eyebrow" style="color:${c.c}">${c.loc}</div><h2 style="color:${c.c}">${c.n} – ${c.it}</h2><dl class="kv"><dt>Elemento</dt><dd>${c.el}</dd><dt>Mantra</dt><dd>${c.mantra}</dd><dt>Petali</dt><dd>${c.petals}</dd><dt>Temi</dt><dd>${c.theme}</dd><dt>Squilibrio</dt><dd>${c.block}</dd><dt>Per riequilibrare</dt><dd>${c.tip}</dd></dl><button class="btn" id="c-snd">🔊 Ascolta il suono (${MA.solfeggio[d.dataset.c][0]} Hz)</button></div>`; $("#c-snd").onclick=()=>tone(MA.solfeggio[d.dataset.c][0],6);});

/* --- Chiromanzia --- */
P.mano=()=>`${hero("Chiromanzia","Leggi la tua mano",MA.palm.info)}
 <div class="panel"><h2>Lettura guidata</h2><p class="muted">Guarda la tua mano dominante e rispondi.</p><label>Forma della mano</label><select id="pm-shape">${MA.palm.shapes.map((s,i)=>`<option value="${i}">${s.n} – ${s.d}</option>`).join("")}</select>
 ${MA.palm.lines.map((l,i)=>`<label style="margin-top:12px">${l.n}: ${l.q}</label><select data-pl="${i}">${l.o.map((o,j)=>`<option value="${j}">${o[0]}</option>`).join("")}</select>`).join("")}<div class="form-row"><button class="btn gold" id="pm-go">Leggi</button></div><div id="pm-out"></div></div>
 <div class="two"><div class="panel"><h2>I monti</h2>${MA.palm.mounts.map(m=>`<p><b style="color:var(--gold)">${m[0]}</b> (${m[1]}): ${m[2]}</p>`).join("")}</div><div class="panel"><h2>Il polso: le rascette</h2><p>${MA.palm.wrist}</p></div></div>`;
A.mano=()=>$("#pm-go").onclick=()=>{const s=MA.palm.shapes[$("#pm-shape").value]; $("#pm-out").innerHTML=`<div class="result panel"><h3>${s.n}</h3><p>${s.r}</p>${MA.palm.lines.map((l,i)=>{const o=l.o[document.querySelector(`[data-pl="${i}"]`).value];return `<p><b>${l.n}:</b> ${o[1]}</p>`;}).join("")}</div>`;};

/* --- Cristalli --- */
P.cristalli=()=>`${hero("Pietre e rituali","Cristalli e rituali della fortuna",MA.crystalNote)}<div class="grid" style="--min:230px">${MA.crystals.map(c=>`<div class="card"><div class="glyph">${c[1]}</div><h3>${c[0]}</h3><p>${c[2]}</p><small class="muted">Geologia: ${c[3]}</small></div>`).join("")}</div>
 <div class="section panel"><h2>Rituali della fortuna</h2><ul class="list">${MA.luckyRituals.map(r=>`<li>${r}</li>`).join("")}</ul></div>`;

/* --- Sogni --- */
P.sogni=()=>`${hero("Oniromanzia","Sogni",MA.dreamInfo)}<div class="panel"><input class="search" id="s-q" placeholder="Cerca un simbolo (es. acqua, volare)"><div class="grid" style="--min:240px;margin-top:14px" id="s-list"></div></div>
 <div class="panel"><h2>🌙 Diario dei sogni</h2><textarea id="s-txt" rows="4" style="width:100%" placeholder="Racconta il sogno appena sveglio: i dettagli svaniscono in pochi minuti"></textarea><div class="form-row"><button class="btn" id="s-save">Salva e interpreta</button></div><div id="s-diary"></div></div>`;
A.sogni=()=>{ const list=(q="")=>$("#s-list").innerHTML=MA.dreams.filter(d=>d[0].toLowerCase().includes(q.toLowerCase())).map(d=>`<div class="card"><h3>${d[0]}</h3><p>${d[1]}</p></div>`).join(""); list(); $("#s-q").oninput=e=>list(e.target.value);
  const diary=()=>$("#s-diary").innerHTML=S.dreams.slice().reverse().map(e=>`<div class="card" style="margin:8px 0"><div class="eyebrow">${fmt(e.d)}</div><p>${esc(e.t)}</p>${e.k.length?`<ul class="ch-sim">${e.k.map(x=>{const i=x.indexOf(": ");return `<li><b>${x.slice(0,i)}</b> ${x.slice(i+2)}</li>`;}).join("")}</ul>`:""}</div>`).join("");
  diary(); $("#s-save").onclick=()=>{const t=$("#s-txt").value.trim(); if(!t){toast("Tocca prima che cosa hai sognato");return;} const low=t.toLowerCase(); const k=MA.dreams.filter(d=>low.includes(d[0].toLowerCase().split(" ")[0].slice(0,5))).map(d=>d[0]+": "+d[1]);
   S.dreams.push({d:today(),t,k});save();$("#s-txt").value="";$("#s-txt").dispatchEvent(new Event("input"));diary();badge("sogno");}; };

/* --- Fortuna e giochi --- */
P.fortuna=()=>`${hero("Scaramanzia","Fortuna e giochi","Superstizioni da tutto il mondo (e da dove vengono) e piccoli oracoli per giocare.")}
 <div class="grid" style="--min:260px">
  <div class="panel" style="text-align:center"><h3>🔮 Palla di cristallo</h3><input id="y-q" placeholder="Fai una domanda sì/no" style="width:100%"><div class="ch-ball" id="y-ball"></div><div id="y-out" class="quote" aria-live="polite"></div><button class="btn" id="y-go">Chiedi alla sfera</button></div>
  <div class="panel" style="text-align:center"><h3>🥠 Biscotto della fortuna</h3>${MA.chiaro.cookie()}<div id="k-out" class="ch-strip" aria-live="polite"></div></div>
  <div class="panel" style="text-align:center"><h3>🎲 Numeri fortunati</h3><div id="l-out" class="big-num" style="font-size:2rem"></div><button class="btn" id="l-go">Pesca i numeri</button></div>
 </div>
 <div class="section"><h2>Superstizioni e scaramanzie</h2><div class="grid" style="--min:260px">${MA.superstitions.map(s=>`<div class="card"><div class="glyph">${s[0]}</div><h3>${s[1]}</h3><p>${s[2]}</p>${s[3]?`<small class="muted">${s[3]}</small>`:""}</div>`).join("")}</div></div>`;
A.fortuna=()=>{ $("#y-go").onclick=()=>{ const b=$("#y-go"), d=$("#y-q").value.trim(); b.disabled=true; $("#y-out").textContent="La sfera si schiarisce…"; $("#y-ball").animate([{transform:"scale(1)"},{transform:"scale(1.14) rotate(20deg)"},{transform:"scale(1)"}],{duration:900}); setTimeout(()=>{ b.disabled=false; const o=$("#y-out"); if(o) o.innerHTML=`${d?`<small>${esc(d)}</small>`:""}${MA.pick(Math.random,MA.oracle.yesno)}`; },900); };
  $("#k-go").onclick=()=>{ const k=$("#k-go"), o=$("#k-out"); if(k.classList.contains("rotto")){ k.classList.remove("rotto"); o.innerHTML=""; k.setAttribute("aria-label","Rompi il biscotto"); return; } k.classList.add("rotto"); k.setAttribute("aria-label","Prendi un altro biscotto"); o.innerHTML=`<p>${MA.pick(Math.random,MA.oracle.cookie)}</p><small>Tocca il biscotto per averne un altro.</small>`; };
  $("#l-go").onclick=()=>{const r=MA.rng(me().name+today()+Math.random()); const s=new Set(); while(s.size<6) s.add(1+Math.floor(r()*90)); $("#l-out").textContent=[...s].sort((a,b)=>a-b).join(" · ");}; };

/* --- Salute olistica --- */
P.olistica=()=>`${hero("Ayurveda e biorritmi","Salute olistica",MA.doshaInfo)}
 <div class="panel"><h2>Qual è il tuo dosha?</h2><p class="ch-how">${MA.doshaQuiz.length} domande, una alla volta. Alla fine scopri la tua costituzione secondo l'Ayurveda e che cosa ti fa bene.</p><div class="form-row"><button class="btn gold" id="dosha-go">Inizia il test</button></div><div id="dq-out"></div></div>
 <div class="panel"><h2>Biorritmi di oggi</h2><p class="muted">Teoria di Wilhelm Fliess (fine '800): cicli fisico (23 gg), emotivo (28) e intellettuale (33). Gli studi non ne hanno confermato la validità: usali come curiosità.</p><canvas id="bio" width="900" height="260" style="width:100%"></canvas></div>`;
A.olistica=()=>{ $("#dosha-go").onclick=()=>MA.v2.runner(MA.doshaQuiz.map(q=>({who:me().name,q:q[0],opts:q[1].map((o,j)=>[o,j])})),ans=>{const c=[0,0,0]; ans.forEach(a=>c[+a.v]++); const i=c.indexOf(Math.max(...c)); const d=MA.doshas[i];
  $("#dq-out").innerHTML=`<div class="result card"><div class="eyebrow">${d.e} · Vata ${c[0]} · Pitta ${c[1]} · Kapha ${c[2]}</div><h2>${d.n}</h2><p>${d.d}</p><p><b>Consigli:</b> ${d.tip}</p></div>`; $("#dosha-go").textContent="Rifai il test"; },{title:"Il tuo dosha"});
  const cv=$("#bio"),x=cv.getContext("2d"),W=900,H=260,b=me().birth; x.strokeStyle="#ffffff22";x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke(); x.strokeStyle="#e8c374";x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,H);x.stroke();
  [["fisico","#ff7a45"],["emotivo","#5fd8ff"],["intellettuale","#b794ff"]].forEach(([k,col],n)=>{x.strokeStyle=col;x.lineWidth=2.5;x.beginPath();for(let i=0;i<=30;i++){const d=new Date(Date.now()+(i-15)*864e5).toISOString().slice(0,10);const v=biorhythm(b,d)[k];const px=i/30*W,py=H/2-v*(H/2-16);i?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();x.fillStyle=col;x.font="15px Inter";x.fillText(k+" "+Math.round(biorhythm(b,today())[k]*100)+"%",14,22+n*20);}); };

/* --- Suoni --- */
MA.solfeggio=[[396,"Liberazione dalla paura (Radice)"],[417,"Cambiamento (Sacrale)"],[528,"Trasformazione, 'frequenza dell'amore' (Plesso)"],[639,"Relazioni (Cuore)"],[741,"Espressione (Gola)"],[852,"Intuizione (Terzo occhio)"],[963,"Unità (Corona)"]];
let AC; const killAC=()=>{ if(AC){ const c=AC; AC=null; try{ c.close(); }catch(e){} } }; function ac(){ if(!AC){ AC=new (window.AudioContext||window.webkitAudioContext)(); MA.audio.reg&&MA.audio.reg(AC); } MA.onLeave&&MA.onLeave(killAC); return AC; }
function tone(f,dur=8,type="sine"){ const c=ac(),o=c.createOscillator(),g=c.createGain(); o.type=type;o.frequency.value=f; g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(.18,c.currentTime+1);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+dur); o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+dur); }
function bowl(f=220){ [1,2.76,5.4,8.9].forEach((h,i)=>{const c=ac(),o=c.createOscillator(),g=c.createGain();o.frequency.value=f*h;o.detune.value=Math.random()*8;g.gain.setValueAtTime(.22/(i+1),c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+12/(i*.6+1));o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+13);}); }
P.suoni=()=>`${hero("Suono e vibrazione","Suoni e frequenze","Campane tibetane sintetizzate e le frequenze del 'solfeggio' associate ai chakra. Nota onesta: le proprietà curative attribuite a queste frequenze non sono dimostrate; il suono rilassante e la respirazione lenta però riducono lo stress.")}
 <div class="grid" style="--min:200px">${MA.solfeggio.map(([f,d],i)=>`<div class="card click" data-f="${f}" style="text-align:center"><div class="chakra-dot" style="margin:auto;background:${MA.chakras[i].c};box-shadow:0 0 24px ${MA.chakras[i].c}">♪</div><h3 style="margin-top:10px">${f} Hz</h3><span class="ch-on">In ascolto</span><small class="muted">${d}</small></div>`).join("")}</div>
 <div class="section panel" style="text-align:center"><h2>🔔 Campane tibetane</h2><div class="form-row" style="justify-content:center">${[[174,"Profonda"],[220,"Media"],[330,"Acuta"]].map(([f,l])=>`<button class="btn" data-b="${f}">${l}</button>`).join("")}</div><h3>Meditazione del respiro 4-7-8</h3><div class="pulsar" id="br" style="margin:20px auto;width:160px;height:160px"><span id="br-t">Inizia</span></div><button class="btn gold" id="br-go">Avvia (4 cicli)</button></div>`;
A.suoni=()=>{ const suona=(e,ms)=>{ e.classList.add("suona"); clearTimeout(e._s); e._s=setTimeout(()=>e.classList.remove("suona"),ms); };
  document.querySelectorAll("[data-f]").forEach(c=>c.onclick=()=>{ tone(+c.dataset.f); suona(c,8000); }); document.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{ bowl(+b.dataset.b); suona(b,6000); });
  $("#br-go").onclick=()=>{ let n=0, live=true; const tms=[]; const el=$("#br"),t=$("#br-t"); MA.onLeave&&MA.onLeave(()=>{ live=false; tms.forEach(clearTimeout); }); const setTimeout=(f,d)=>{ const id=window.setTimeout(()=>{ if(live&&document.body.contains(el)) f(); },d); tms.push(id); return id; }; const cyc=()=>{ if(!live) return; if(n++>=4){t.textContent="Fine 🙏";return;} bowl(220); t.textContent="Inspira 4"; el.animate([{transform:"scale(1)"},{transform:"scale(1.4)"}],{duration:4000,fill:"forwards"});
   setTimeout(()=>t.textContent="Trattieni 7",4000); setTimeout(()=>{t.textContent="Espira 8";el.animate([{transform:"scale(1.4)"},{transform:"scale(1)"}],{duration:8000,fill:"forwards"});},11000); setTimeout(cyc,19000); }; cyc(); }; };

/* --- Mondo --- */
P.tradizioni=(id)=>{ if(id){const t=MA.traditions.find(x=>x.id===id); return `<a class="back" href="#/tradizioni">← Tutte le tradizioni</a>${hero(t.region,`${t.ico} ${t.n}`,t.intro)}<div class="panel"><ul class="list">${t.points.map(p=>`<li>${p}</li>`).join("")}</ul><p class="note">Fonte: ${t.source}</p></div>`;}
 return `${hero("Culture del mondo","Tradizioni e religioni","Come le grandi religioni e le culture di ogni continente hanno guardato al cielo, al destino e alla divinazione: con rispetto, fonti e anche le posizioni critiche.")}<div class="grid" style="--min:240px">${MA.traditions.map(t=>`<a class="card click" href="#/tradizioni/${t.id}" style="text-decoration:none;color:inherit"><div class="glyph">${t.ico}</div><h3>${t.n}</h3><small class="muted">${t.region}</small><p>${t.intro.slice(0,120)}…</p></a>`).join("")}</div>`; };
P.storia=()=>`${hero("Dalle caverne alle app","Storia dell'astrologia e della divinazione","Oltre 30.000 anni di sguardi verso il cielo.")}<div class="panel">${MA.history.map(h=>`<div style="display:grid;grid-template-columns:130px 1fr;gap:14px;padding:12px 0;border-bottom:1px solid var(--line-soft)"><b style="color:var(--gold);font-family:var(--ff-title)">${h[0]}</b><span>${h[1]}</span></div>`).join("")}</div>`;
P.scienza=()=>`${hero("Onestà intellettuale","Scienza e scetticismo",MA.scienceIntro)}<div class="grid" style="--min:300px">${MA.science.map(s=>`<div class="card"><h3>${s.t}</h3><p>${s.d}</p>${s.ref?`<small class="muted">${s.ref.startsWith("http")?`<a href="${s.ref}" target="_blank" rel="noopener">${s.ref}</a>`:s.ref}</small>`:""}</div>`).join("")}</div>`;

/* ---------- cielo animato (stelle, pulsar, stelle cadenti) ---------- */
function sky(){ return; const cv=$("#sky"),c=cv.getContext("2d"); let W,H,st=[],sh=[]; const rs=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight;st=[...Array(Math.round(W*H/5000))].map(()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.2,p:Math.random()*6,s:Math.random()*.02+.005}));}; rs(); addEventListener("resize",rs);
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  (function f(){ c.clearRect(0,0,W,H); st.forEach(s=>{s.p+=s.s;const a=.35+Math.sin(s.p)*.35;c.fillStyle=`rgba(255,245,225,${a})`;c.beginPath();c.arc(s.x,s.y,s.r,0,7);c.fill();});
   if(Math.random()<.006) sh.push({x:Math.random()*W,y:Math.random()*H*.4,l:0});
   sh=sh.filter(s=>s.l<60); sh.forEach(s=>{s.l++;const g=c.createLinearGradient(s.x,s.y,s.x-80,s.y-30);g.addColorStop(0,`rgba(255,230,180,${1-s.l/60})`);g.addColorStop(1,"transparent");c.strokeStyle=g;c.lineWidth=1.6;c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x-80,s.y-30);c.stroke();s.x+=7;s.y+=2.6;});
   if(!reduce) requestAnimationFrame(f); })(); }

/* ---------- avvio ---------- */
MA.ui={$,esc,today,fmt,deck,S:()=>S,save,badge,toast,person,me,hero,stars,shuffle,moon,moonSVG,dl,tone,bowl,P,A,NAV,route};
MA.boot=()=>{ renderNav(); sky(); addEventListener("hashchange",route); route();
$("#menu").onclick=()=>$(".sidebar").classList.toggle("open"); $(".brand").onclick=()=>location.hash="#/home"; };
})();
