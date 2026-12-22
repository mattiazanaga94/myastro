/* ===== MyAstro – pagine avanzate: tema natale, live multiplayer, oracoli, archetipi, domande + immersione ===== */
(function(){
const U=MA.ui, {$,esc,today,fmt,hero,shuffle,toast,badge,P,A}=U;
const S=()=>U.S();
const PL={sole:["☉","Sole"],luna:["☽","Luna"],mercurio:["☿","Mercurio"],venere:["♀","Venere"],marte:["♂","Marte"],giove:["♃","Giove"],saturno:["♄","Saturno"],urano:["♅","Urano"],nettuno:["♆","Nettuno"],plutone:["♇","Plutone"],nodo:["☊","Nodo Nord"]};
const pmeaning=id=>(MA.planets.find(p=>p.id===id)||MA.planets.find(p=>p.id==="nodi")).meaning;

/* ---------- Tema natale ---------- */
function birthUTC(p){ const t=p.time||"12:00"; const tz=p.tz; if(tz===undefined||tz===""||tz==="auto") return new Date(p.birth+"T"+t); return new Date(Date.parse(p.birth+"T"+t+"Z")-(+tz)*3600e3); }
function wheel(ch){ const W=520,c=W/2,R1=245,R2=205,R3=150; const off=ch.asc!=null?ch.asc:0; const ang=l=>(180+(l-off))*Math.PI/180; const pt=(l,r)=>[c+Math.cos(ang(l))*r,c-Math.sin(ang(l))*r];
  let s=`<svg viewBox="0 0 ${W} ${W}" style="width:100%;max-width:520px;display:block;margin:auto" class="wheel"><defs><radialGradient id="wg"><stop offset="0" stop-color="#2a1a6b"/><stop offset="1" stop-color="#0b0724"/></radialGradient></defs><circle cx="${c}" cy="${c}" r="${R1}" fill="url(#wg)" stroke="#e8c374"/><circle cx="${c}" cy="${c}" r="${R2}" fill="none" stroke="#e8c37466"/><circle cx="${c}" cy="${c}" r="${R3}" fill="none" stroke="#ffffff22"/>`;
  const elc={fuoco:"#ff7a45",terra:"#a3c66b",aria:"#8fd3ff",acqua:"#5b8cff"};
  for(let i=0;i<12;i++){ const [x1,y1]=pt(i*30,R2),[x2,y2]=pt(i*30,R1); s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e8c37466"/>`; const [tx,ty]=pt(i*30+15,(R1+R2)/2); s+=`<text x="${tx}" y="${ty+8}" text-anchor="middle" font-size="22" fill="${elc[MA.zodiac[i].element]}">${MA.zodiac[i].glyph}&#xFE0E;</text>`; }
  if(ch.asc!=null) for(let i=0;i<12;i++){ const l=ch.asc+i*30,[x1,y1]=pt(l,R3),[x2,y2]=pt(l,R2); s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffffff${i%3===0?"aa":"22"}"/>`; const [tx,ty]=pt(l+15,R3-14); s+=`<text x="${tx}" y="${ty+4}" text-anchor="middle" font-size="10" fill="#8f86c0">${i+1}</text>`; }
  MA.aspectsOf(ch.pos).forEach(a=>{ const col={Trigono:"#4ade9b",Sestile:"#5fd8ff",Quadratura:"#ff6fb5",Opposizione:"#ff7a45",Congiunzione:"#e8c374"}[a.n]; const [x1,y1]=pt(ch.pos[a.a],R3-28),[x2,y2]=pt(ch.pos[a.b],R3-28); if(a.n!=="Congiunzione") s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-opacity=".55"/>`; });
  const placed=[]; Object.entries(ch.pos).forEach(([k,l])=>{ let r=R2-22; while(placed.some(q=>Math.abs(q.l-l)<7&&q.r===r)) r-=20; placed.push({l,r}); const [x,y]=pt(l,r); s+=`<text x="${x}" y="${y+7}" text-anchor="middle" font-size="20" fill="#fff" style="filter:drop-shadow(0 0 4px #e8c374)">${PL[k][0]}&#xFE0E;</text>`; });
  if(ch.asc!=null){ const [x,y]=pt(ch.asc,R1+2); s+=`<text x="${x-14}" y="${y+4}" font-size="12" fill="#ffdf9e">ASC</text>`; }
  return s+`</svg>`; }
P.tema=()=>{ const p=S().profile; return `${hero("Astronomia reale","Il tuo tema natale","Le posizioni dei pianeti nel momento esatto della tua nascita, calcolate con le formule astronomiche del JPL (NASA) e di Jean Meeus. Servono data, ora e luogo: più sono precisi, più il tema è accurato.")}
 <div class="panel"><div class="form-row"><div><label>Data</label><input type="date" id="tn-d" value="${p.birth}"></div><div><label>Ora</label><input type="time" id="tn-t" value="${p.time||"12:00"}"></div>
 <div><label>Città</label><input id="tn-c" list="cities" value="${esc(p.place||"")}" placeholder="Es. Milano"><datalist id="cities">${MA.cities.map(c=>`<option value="${c[0]}">`).join("")}</datalist></div>
 <details class="ch-storia" ${p.tz&&p.tz!=="auto"?"open":""}><summary>Nascita all'estero, o città che manca</summary><div><label>Latitudine e longitudine</label><input id="tn-lat" style="width:90px" placeholder="45.46"> <input id="tn-lon" style="width:90px" placeholder="9.19"></div>
 <div><label>Fuso orario alla nascita</label><select id="tn-tz"><option value="auto">Come questo dispositivo</option>${[-8,-6,-5,-3,0,1,2,3,4,5.5,8,9,10].map(h=>`<option value="${h}" ${String(p.tz)===String(h)?"selected":""}>UTC${h>=0?"+":""}${h}</option>`).join("")}</select></div></details>
 <button class="btn gold" id="tn-go">Calcola</button></div><p class="muted" style="font-size:.8rem">Italia: UTC+1 in inverno, UTC+2 con l'ora legale (dal 1966 circa, da fine marzo a fine settembre/ottobre).</p></div><div id="tn-out"></div>`; };
A.tema=()=>{ const go=()=>{ const d=$("#tn-d").value; if(!d) return; const city=MA.cities.find(c=>c[0].toLowerCase()===$("#tn-c").value.trim().toLowerCase());
  let lat=parseFloat($("#tn-lat").value), lon=parseFloat($("#tn-lon").value); if(city&&isNaN(lat)){lat=city[1];lon=city[2];}
  const pp={birth:d,time:$("#tn-t").value,tz:$("#tn-tz").value}; const dt=birthUTC(pp); const ch=MA.chart(dt,isNaN(lat)?null:lat,isNaN(lon)?null:lon);
  const st=S(); if(st.profile.birth===d){ st.profile.time=pp.time; st.profile.tz=pp.tz; if(city) st.profile.place=city[0]; U.save(); }
  const sid=(l)=>{const s=MA.signOf(l);return `${s.z.glyph}&#xFE0E; ${s.deg}°${String(s.min).padStart(2,"0")}' ${s.z.name}`;};
  const ayan=MA.ayanamsa(ch.jd), moonSid=((ch.pos.luna-ayan)%360+360)%360, nak=Math.floor(moonSid/(360/27)); const sunSid=MA.signOf(ch.pos.sole-ayan);
  const tz=MA.tzolkin(d); const asp=MA.aspectsOf(ch.pos);
  const counts={fuoco:0,terra:0,aria:0,acqua:0}; ["sole","luna","mercurio","venere","marte","giove","saturno"].forEach(k=>counts[MA.signOf(ch.pos[k]).z.element]++); if(ch.asc!=null) counts[MA.signOf(ch.asc).z.element]++;
  $("#tn-out").innerHTML=`<div class="two result"><div class="panel">${wheel(ch)}</div><div class="panel"><h2>Posizioni</h2>
   ${ch.asc!=null?`<p><b style="color:var(--gold)">ASC Ascendente</b> ${sid(ch.asc)}<br><b style="color:var(--gold)">MC Medio Cielo</b> ${sid(ch.mc)}</p>`:`<p class="note warn">Senza luogo di nascita non posso calcolare Ascendente e case.</p>`}
   ${Object.entries(ch.pos).map(([k,l])=>`<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--line-soft);padding:5px 0"><span>${PL[k][0]}&#xFE0E; ${PL[k][1]}${ch.retro[k]?' <small style="color:var(--rose)">℞ retrogrado</small>':""}</span><span>${sid(l)}${ch.asc!=null?` <small class="muted">casa ${Math.floor((((l-ch.asc)%360)+360)%360/30)+1}</small>`:""}</span></div>`).join("")}
   <h3 style="margin-top:16px">Equilibrio degli elementi</h3>${Object.entries(counts).map(([k,v])=>`<div style="display:flex;gap:10px;align-items:center"><span style="width:60px;text-transform:capitalize">${k}</span><div style="height:10px;border-radius:9px;background:${MA.elements[k].color};width:${v*28}px;box-shadow:0 0 10px ${MA.elements[k].color}"></div>${v}</div>`).join("")}</div></div>
   <div class="panel result"><h2>Interpretazione</h2><div class="grid" style="--min:260px">${["sole","luna","venere","marte"].map(k=>{const s=MA.signOf(ch.pos[k]);return `<div class="card"><div class="eyebrow">${PL[k][1]} in ${s.z.name}</div><p>${pmeaning(k)}</p><p class="muted">Espresso nello stile ${s.z.name}: ${s.z.traits}</p></div>`;}).join("")}
    ${ch.asc!=null?`<div class="card"><div class="eyebrow">Ascendente in ${MA.signOf(ch.asc).z.name}</div><p>Il modo in cui ti presenti al mondo e inizi le cose: ${MA.signOf(ch.asc).z.traits}</p></div>`:""}</div>
   <h3>Aspetti principali</h3><div class="tags">${asp.slice(0,24).map(a=>`<span class="tag">${PL[a.a][0]}&#xFE0E; ${a.s} ${PL[a.b][0]}&#xFE0E; ${a.n} (${a.orb}°)</span>`).join("")}</div></div>
   <div class="grid result" style="--min:260px"><div class="card"><div class="eyebrow">Astrologia vedica (siderale, Lahiri)</div><h3>Sole in ${sunSid.z.name} · Luna in ${MA.signOf(moonSid).z.name}</h3><p>Nakshatra lunare: <b>${MA.nakshatras[nak]}</b> – ${MA.nakMeaning[nak]}.</p></div>
    <div class="card"><div class="eyebrow">Calendario maya Tzolk'in</div><h3>${tz.num} ${tz.sign[0]} – ${tz.sign[1]}</h3><p>${tz.sign[2]}. Il tuo 'kin' di nascita nel ciclo sacro di 260 giorni.</p></div>
    <div class="card"><div class="eyebrow">Ritorno di Saturno</div><p>Saturno torna nella posizione natale circa a <b>29-30</b>, <b>58-59</b> e <b>87-88</b> anni: tappe tradizionali di maturità e bilancio. Il primo per te: intorno al ${+d.slice(0,4)+29}-${+d.slice(0,4)+30}.</p></div>
    <div class="card"><div class="eyebrow">Cicli di vita</div><p>Ritorno di Giove ogni ~12 anni (${[12,24,36,48,60,72].map(x=>+d.slice(0,4)+x).join(", ")}): espansione. Opposizione di Urano intorno ai 42 anni (${+d.slice(0,4)+42}): la 'crisi di mezza età'.</p></div></div>
   <p class="note">Precisione: pianeti entro circa 1° (formule approssimate JPL 1800-2050), Luna entro circa 1-2°, case a sistema uguale. Ottimo per esplorare; per uso professionale servono effemeridi Swiss Ephemeris.</p>`;
  MA.audio.sfx("magic"); };
  $("#tn-go").onclick=go; go(); };

/* ---------- Live multiplayer ---------- */
const L=MA.live;
P.live=()=>{ const p=U.me(); if(L.st) return liveRoom(); return `${hero("Due telefoni, un solo cielo","Live: gioca a distanza","Crea una stanza e condividi il codice: il partner (o fino a 5 amici) entra dal suo telefono e vedete in tempo reale le risposte, le carte e i messaggi dell'altro. Gratis, senza account, connessione diretta tra i dispositivi (WebRTC).")}
 <div class="two"><div class="panel" style="text-align:center"><h2>Crea una stanza</h2><p class="muted">Diventi l'host: tieni aperta l'app.</p><button class="btn gold" id="lv-new">✦ Crea stanza</button></div>
 <div class="panel" style="text-align:center"><h2>Entra in una stanza</h2><input id="lv-code" placeholder="CODICE" maxlength="5" style="text-transform:uppercase;letter-spacing:.4em;font-size:1.4rem;text-align:center;width:180px"><br><br><button class="btn" id="lv-join">Entra</button></div></div><div id="lv-msg"></div>`; };
function liveRoom(){ const st=L.st; if(!st) return ""; const me=L.me; const quiz=MA.coupleQuiz; const pl=st.players;
 const ans=(id,i)=>st.answers[id]?.[i];
 return `<div class="hero" style="padding:26px"><div class="eyebrow">Stanza live ${L.host?"(host)":""}</div><h1 style="letter-spacing:.3em">${L.code}</h1><p>Condividi questo codice. Giocatori: ${pl.map(p=>`<b>${p.glyph} ${esc(p.name)}</b>`).join(" · ")}</p><button class="btn gold" id="lv-inv">📤 Invita (WhatsApp, SMS…)</button> <button class="btn ghost" id="lv-leave">Esci</button></div>
 <div class="panel"><h2>💬 Test d'intesa in tempo reale</h2><p class="muted">Rispondi alle tue: vedrai comparire quelle degli altri appena le danno.</p>
  ${quiz.map((q,i)=>`<div class="card" style="margin:10px 0"><b>${q[0]}</b><div class="form-row" style="margin:8px 0">${q[1].map((o,j)=>`<button class="btn ${ans(me.id,i)===j?"gold":"ghost"}" data-qa="${i}" data-v="${j}" style="padding:6px 12px;font-size:.85rem">${o}</button>`).join("")}</div>
   <div class="tags">${pl.filter(p=>p.id!==me.id).map(p=>{const v=ans(p.id,i);const mine=ans(me.id,i);return `<span class="tag" style="${v!==undefined&&v===mine?"border-color:var(--emerald);color:#bff5d6":""}">${p.glyph} ${esc(p.name)}: ${v===undefined?"⏳ sta pensando…":(mine===undefined?"✓ ha risposto (rispondi per vedere)":q[1][v]+(v===mine?" 💚":""))}</span>`;}).join("")}</div></div>`).join("")}
  ${(()=>{ if(pl.length<2) return ""; let same=0,tot=0; quiz.forEach((q,i)=>{const vs=pl.map(p=>ans(p.id,i)); if(vs.every(v=>v!==undefined)){tot++; if(vs.every(v=>v===vs[0]))same++;}}); return tot?`<div class="big-num" style="text-align:center">${Math.round(same/tot*100)}% di sintonia</div>`:""; })()}</div>
 <div class="panel"><h2>🃏 Carte condivise</h2><div class="form-row"><button class="btn gold" id="lv-draw">Pesca 3 carte per tutti</button><button class="btn" id="lv-q">Nuova domanda profonda</button><button class="btn" id="lv-act">Nuova attività</button></div>
  ${st.cards?`<div class="spread">${st.cards.map((c,i)=>`<div style="max-width:200px;text-align:center"><div class="tcard flipped"><div class="inner"><div class="face back-f"></div>${MA.tfront(c)}</div></div><div class="pos-label">${["Passato","Presente","Futuro"][i]}</div><small>${c.up}</small></div>`).join("")}</div>`:""}
  ${st.q?`<p class="quote">❓ ${MA.deepQ[st.q%MA.deepQ.length]}</p>`:""}${st.activity?`<p class="quote">❤️ ${esc(st.activity)}</p>`:""}</div>
 <div class="panel"><h2>✉️ Messaggi</h2><div id="lv-chat" style="max-height:260px;overflow:auto">${st.chat.map(m=>`<p><b style="color:var(--gold)">${esc(m.n)}</b>: ${esc(m.txt)}</p>`).join("")||"<p class='muted'>Scrivi qualcosa di bello…</p>"}</div><div class="form-row"><input id="lv-txt" style="flex:1" placeholder="Messaggio"><button class="btn" id="lv-send">Invia</button><button class="btn ghost" id="lv-heart">❤️</button></div></div>`; }
A.live=(arg)=>{ const meP=()=>{const p=U.me(); return {id:Math.random().toString(36).slice(2,10),name:p.name,glyph:p.z.glyph,sign:p.sign};};
  const bind=()=>{ if(!L.st) return; document.querySelectorAll("[data-qa]").forEach(b=>b.onclick=()=>{L.send({t:"ans",id:L.me.id,q:+b.dataset.qa,v:+b.dataset.v}); MA.audio.sfx("click");});
   $("#lv-leave").onclick=()=>{L.leave();U.route();}; $("#lv-inv").onclick=async()=>{ const url=location.href.split("#")[0]+"#/live/"+L.code; const t="Gioca con me su MyAstro ✦ stanza "+L.code; try{ if(navigator.share) await navigator.share({title:"MyAstro Live",text:t,url}); else { await navigator.clipboard.writeText(t+" "+url); U.toast("Link copiato: incollalo in chat"); } }catch(e){} }; $("#lv-draw").onclick=()=>L.send({t:"draw",cards:shuffle(U.deck).slice(0,3).map(c=>({id:c.id,roman:c.roman,sym:c.sym,name:c.name,up:c.up}))});
   $("#lv-q").onclick=()=>L.send({t:"q",q:1+Math.floor(Math.random()*MA.deepQ.length)}); $("#lv-act").onclick=()=>L.send({t:"act",a:MA.genActivity(Math.random)});
   const send=()=>{const t=$("#lv-txt").value.trim(); if(t){L.send({t:"chat",n:L.me.name,txt:t}); $("#lv-txt").value="";}}; $("#lv-send").onclick=send; $("#lv-txt").onkeydown=e=>{if(e.key==="Enter")send();};
   $("#lv-heart").onclick=()=>L.send({t:"chat",n:L.me.name,txt:"❤️"}); const ch=$("#lv-chat"); ch.scrollTop=ch.scrollHeight; };
  let last=""; L.onUpdate=()=>{ if(!location.hash.startsWith("#/live")) return; const h=JSON.stringify(L.st); if(h===last) return; last=h; const y=scrollY; $("#view .page").innerHTML=L.st?liveRoom():P.live(); scrollTo(0,y); bind(); if(!L.st) A.live(); else MA.audio.sfx("hover"); };
  if(L.st){ bind(); return; }
  const msg=t=>$("#lv-msg").innerHTML=`<p class="note">${t}</p>`;
  $("#lv-new").onclick=async()=>{ msg("Creo la stanza…"); try{ const code=await L.create(meP()); badge("gruppo"); MA.audio.sfx("magic"); L.onUpdate(); }catch(e){ msg("Errore: "+e.message+". Serve internet."); } };
  if(arg&&$("#lv-code")){ $("#lv-code").value=String(arg).toUpperCase(); msg("Sei stato invitato nella stanza "+String(arg).toUpperCase()+": tocca Entra ✦"); }
  $("#lv-join").onclick=async()=>{ const c=$("#lv-code").value; if(c.length<5){msg("Inserisci il codice di 5 caratteri");return;} msg("Mi collego…"); try{ await L.join(c,meP()); MA.audio.sfx("magic"); }catch(e){ msg("Errore: "+e.message); } }; };

/* ---------- Domande profonde ---------- */
P.domande=()=>`${hero("Per conoscersi davvero","Domande profonde",`${MA.deepQ.length} domande per coppie, amici e famiglie. Le prime 36 vengono dallo studio di Arthur Aron (1997) sulla nascita dell'intimità tra sconosciuti; le altre esplorano sogni, destino e spiritualità.`)}
 <div class="panel" style="text-align:center"><div class="pulsar" style="width:90px;height:90px;margin:auto">💬</div><p class="quote" id="dq-q" style="min-height:3em">La prima domanda ti aspetta</p><div class="form-row" style="justify-content:center"><button class="btn gold" id="dq-go">Pesca una domanda</button><button class="btn ghost" id="dq-seq">Le 36 in ordine, dalla più leggera</button></div><small class="muted" id="dq-n"></small></div>`;
A.domande=()=>{ let i=-1; const show=n=>{$("#dq-q").textContent=MA.deepQ[n];$("#dq-n").textContent=`Domanda ${n+1} di ${MA.deepQ.length}`;$("#dq-q").animate([{opacity:0,filter:"blur(6px)"},{opacity:1,filter:"none"}],{duration:600});MA.audio.sfx("flip");};
  $("#dq-go").onclick=()=>show(Math.floor(Math.random()*MA.deepQ.length)); $("#dq-seq").onclick=()=>{i=(i+1)%36;show(i);}; };

/* ---------- Altri oracoli ---------- */
P.oracoli=()=>`${hero("Dal mondo","Altri oracoli","Lenormand (Francia, XIX sec.), geomanzia (Africa, Arabia, Europa medievale), Ogham (Irlanda celtica) e il tuo giorno maya.")}
 <div class="grid" style="--min:280px">
  <div class="panel"><h2>🃏 Lenormand</h2><p class="muted">36 carte, si legge in coppie o terne come frasi.</p><button class="btn gold" id="ln-go">Pesca tre carte</button><div id="ln-out"></div></div>
  <div class="panel"><h2>⚫ Geomanzia</h2><p class="muted">Si tracciano 4 file di punti a caso: pari = due punti, dispari = uno.</p><button class="btn gold" id="ge-go">Traccia la figura</button><div id="ge-out"></div></div>
  <div class="panel"><h2>🌿 Ogham</h2><p class="muted">20 alberi sacri dei druidi.</p><button class="btn gold" id="og-go">Estrai un albero</button><div id="og-out"></div></div>
  <div class="panel"><h2>🗿 Tzolk'in di oggi</h2>${(()=>{const t=MA.tzolkin(today());const b=MA.tzolkin(U.me().birth);return `<h3>Oggi: ${t.num} ${t.sign[0]} (${t.sign[1]})</h3><p>${t.sign[2]}</p><h3>Il tuo kin: ${b.num} ${b.sign[0]} (${b.sign[1]})</h3><p>${b.sign[2]}</p>`;})()}</div>
 </div>
 <div class="section"><h2>Le 36 carte Lenormand</h2><div class="grid" style="--min:150px">${MA.lenormand.map((c,i)=>`<div class="card" style="text-align:center"><small class="muted">${i+1}</small><div style="font-size:2rem">${c[1]}</div><b>${c[0]}</b><br><small>${c[2]}</small></div>`).join("")}</div></div>`;
A.oracoli=()=>{ $("#ln-go").onclick=()=>{const c=shuffle(MA.lenormand).slice(0,3); $("#ln-out").innerHTML=`<div class="result"><div class="ch-ln">${c.map((x,i)=>`<div><small>${["La situazione","Che cosa la muove","Dove porta"][i]}</small><i>${MA.lenormand.indexOf(x)+1}</i><b>${x[0]}</b><p>${x[2]}</p></div>`).join("")}</div></div>`; MA.audio.sfx("flip");};
  $("#ge-go").onclick=()=>{ const rows=[0,0,0,0].map(()=>1+Math.floor(Math.random()*16)); const key=rows.map(n=>n%2?1:2).join(""); const f=MA.geomancy.find(g=>g[3]===key)||MA.geomancy[0];
   $("#ge-out").innerHTML=`<div class="result" style="text-align:center"><div style="font-size:1.6rem;letter-spacing:.3em;line-height:1.3;margin:10px;color:var(--gold)">${key.split("").map(k=>k==="1"?"●":"● ●").join("<br>")}</div><h3>${f[0]} – ${f[1]}</h3><p>${f[2]}</p></div>`; MA.audio.sfx("magic");};
  $("#og-go").onclick=()=>{const o=MA.pick(Math.random,MA.ogham); $("#og-out").innerHTML=`<div class="result" style="text-align:center"><div style="font-size:3rem;color:var(--emerald)">${o[0]}</div><h3>${o[1]} – ${o[2]}</h3><p>${o[3]}</p></div>`; MA.audio.sfx("flip");}; };

/* ---------- Archetipi ---------- */
P.archetipi=()=>{ const p=U.me(); const r=MA.rng(p.name+p.birth); const arch=MA.archetypes[(p.lp-1+12)%12], an=MA.animals[Math.floor(r()*MA.animals.length)];
 return `${hero("Jung, enneagramma, animali guida","Archetipi",MA.archeInfo)}
 <div class="grid" style="--min:260px"><div class="card"><div class="eyebrow">Il tuo archetipo (dal numero ${p.lp})</div><div class="glyph">${arch[1]}</div><h3>${arch[0]}</h3><p>${arch[2]}</p></div><div class="card"><div class="eyebrow">Il tuo animale guida</div><div class="glyph">${an[1]}</div><h3>${an[0]}</h3><p>${an[2]}</p></div></div>
 <div class="panel"><h2>Test dell'enneagramma (rapido)</h2><p class="muted">${MA.enneaInfo}</p><p class="ch-how">${MA.enneaQuiz.length} domande, una alla volta. Tocca la risposta che ti somiglia di più.</p><div class="form-row"><button class="btn gold" id="eq-go">Inizia il test</button></div><div id="eq-out"></div></div>
 <div class="section"><h2>I 12 archetipi</h2><div class="grid" style="--min:180px">${MA.archetypes.map(a=>`<div class="card"><div class="glyph">${a[1]}</div><b>${a[0]}</b><br><small class="muted">${a[2]}</small></div>`).join("")}</div></div>
 <div class="section"><h2>Animali guida</h2><div class="grid" style="--min:160px">${MA.animals.map(a=>`<div class="card" style="text-align:center"><div style="font-size:2rem">${a[1]}</div><b>${a[0]}</b><br><small class="muted">${a[2]}</small></div>`).join("")}</div></div>`; };
A.archetipi=()=>$("#eq-go").onclick=()=>MA.v2.runner(MA.enneaQuiz.map(q=>({who:U.me().name,q:q[0],opts:q[2].map((o,j)=>[o,q[1][j]])})),ans=>{ const c={}; ans.forEach(a=>c[a.v]=(c[a.v]||0)+1); const t=Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0]; const e=MA.ennea[t-1];
  $("#eq-out").innerHTML=`<div class="card result"><div class="big-num">${e[0]}</div><h3>${e[1]}</h3><p>${e[2]}</p><p class="muted">Paura di fondo: ${e[3]}</p></div>`; $("#eq-go").textContent="Rifai il test"; },{title:"Enneagramma"});

/* ---------- Fonti e crediti ---------- */
P.crediti=()=>`${hero("Trasparenza","Fonti e crediti","Tutte le immagini sono gratuite: pubblico dominio (NASA, opere storiche) o licenze libere Creative Commons. Le informazioni provengono da fonti citate in ogni sezione.")}
 <div class="panel"><h2>Immagini</h2>${(MA.CREDITS||[]).map(c=>`<p>• <b>${esc(c[0])}</b> – ${esc(c[1])} – <a href="${c[2]}" target="_blank" rel="noopener">fonte</a></p>`).join("")}</div>
 <div class="panel"><h2>Dati e calcoli</h2><ul class="list"><li>Posizioni planetarie: E. M. Standish, 'Keplerian Elements for Approximate Positions of the Major Planets', JPL/NASA</li><li>Sole e Luna: J. Meeus, Astronomical Algorithms (1998)</li><li>Eclissi: NASA Eclipse Web Site (eclipse.gsfc.nasa.gov)</li><li>Multiplayer: PeerJS (WebRTC), open source</li><li>Musica: generata in tempo reale nel browser (Web Audio), nessun file con diritti</li><li>Font: Cinzel e Inter (Google Fonts, licenza OFL)</li></ul></div>`;

/* ---------- Immersione: musica, schermo intero, suoni, immagini ---------- */
const ctl=document.createElement("div"); ctl.className="ctl";
ctl.innerHTML=`<button class="ctl-b" id="mu" title="Musica"></button><input type="range" id="mv" min="0" max="1" step=".05" value=".5" title="Volume"><button class="ctl-b" id="fs" title="Schermo intero"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>`;
document.body.appendChild(ctl);
const mu=$("#mu"); const setMu=()=>{ const want=MA.audio.on||sessionStorage.getItem("myastro.music")!=="0"; mu.classList.toggle("on",want);mu.innerHTML=want?"<svg viewBox=\"0 0 24 24\"><path d=\"M9 18V6l10-2v12\"/><circle cx=\"6.5\" cy=\"18\" r=\"2.5\"/><circle cx=\"16.5\" cy=\"16\" r=\"2.5\"/></svg>":"<svg viewBox=\"0 0 24 24\"><path d=\"M9 18V6l10-2v12\"/><circle cx=\"6.5\" cy=\"18\" r=\"2.5\"/><path d=\"M3 3l18 18\"/></svg>";};
localStorage.removeItem("myastro.music");
mu.onclick=e=>{ e.stopPropagation(); MA.audio.on?MA.audio.stop():MA.audio.start(); setMu(); }; setMu();
$("#mv").oninput=e=>MA.audio.setVol(+e.target.value);
$("#fs").onclick=()=>{ document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{}); };
// avvia la musica al primo tocco (i browser lo richiedono) se l'utente non l'ha spenta
const EV=["pointerdown","pointerup","touchend","click","keydown"];
const first=e=>{ if(e&&e.target&&e.target.closest&&e.target.closest("#mu")) return; if(sessionStorage.getItem("myastro.music")==="0"){ EV.forEach(t=>removeEventListener(t,first,true)); return; } if(!MA.audio.on){ MA.audio.start(); setMu(); } else if(MA.audio.ctx&&MA.audio.ctx.state!=="running"){ MA.audio.ctx.resume(); } if(MA.audio.ctx&&MA.audio.ctx.state==="running") EV.forEach(t=>removeEventListener(t,first,true)); };
EV.forEach(t=>addEventListener(t,first,true));
document.addEventListener("click",e=>{ if(e.target.closest(".btn,.card.click,.nav a")) MA.audio.sfx("click"); if(e.target.closest(".tcard")) MA.audio.sfx("flip"); });
document.addEventListener("pointerover",e=>{ const c=e.target.closest(".card.click,.nav a"); if(c&&c!==document._lastHover){ document._lastHover=c; MA.audio.sfx("hover"); } });
MA.afterRoute=(page)=>{ MA.audio.setMood(MA.audio.moodFor(page)); const img=MA.IMG&&(MA.IMG[page]||MA.IMG.default); const h=document.querySelector(".hero");
  if(h&&img){ h.classList.add("has-img"); h.style.setProperty("--img",`url("${new URL(img,location.href).href}")`); }
  if(MA.IMG){ document.querySelectorAll("[data-img]").forEach(el=>{const i=MA.IMG[el.dataset.img]; if(i){el.classList.add("has-img");el.style.setProperty("--img",`url("${new URL(i,location.href).href}")`);}}); } };

})();
