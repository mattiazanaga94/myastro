/* ===== MyAstro · Insieme a distanza: giochi, test e attività in diretta su più telefoni (fino a 6) ===== */
(function(){
const U=MA.ui, P=U.P, A=U.A, esc=U.esc, L=MA.live, $=s=>document.querySelector(s);
const abs=u=>new URL(u,location.href).href, IM=id=>abs(MA.IMG[id]||MA.IMG.default);
const clean=s=>String(s).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,"").trim();
const rnd=seed=>MA.rng(String(seed)); const shuf=(a,r)=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const ZS=["Cerchio","Croce","Onde","Quadrato","Stella"], ZG=["○","+","≈","□","☆"];
const LIK=["Per nulla","Poco","Così così","Abbastanza","Del tutto"];
const ACTS=[
 ["intesa","Test d'intesa","Rispondete insieme e vedete subito chi la pensa come voi","coppia"],
 ["probabile","Chi è più probabile che…","Votate chi del gruppo: i voti compaiono mentre li date","giochi"],
 ["conosci","Quanto mi conosci?","A turno uno risponde su di sé, gli altri devono indovinare","anima"],
 ["test","Test insieme","Linguaggi dell'amore, cronotipo, elemento: poi confrontate i risultati","test"],
 ["sefossi","Se fossi…","Animale, divinità, pianeta, colore: scegliete il vostro ritratto","sefossi"],
 ["fiducia","Fiducia e amore","Il test ispirato a Gottman, ognuno dal suo telefono","fiducia"],
 ["zener","Telepatia a distanza","Uno vede il simbolo, gli altri provano a sentirlo","veggenza"],
 ["tarocchi","Tarocchi condivisi","Tre carte per tutti: chiunque le gira, tutti le vedono girare","tarocchi"],
 ["ruota","Ruota della fortuna","Gira sullo schermo di tutti nello stesso istante","fortuna"],
 ["dadi","Dadi e moneta","Lanci sincronizzati su ogni telefono","giochi"],
 ["domande","Domande profonde","Una domanda per tutti e reazioni in diretta","domande"]];
const TESTS_OK=()=>MA.TESTS.filter(t=>["amore","cronotipo","elemento","bigfive","fortuna"].includes(t.id));
const online=()=>L.st.players.filter(p=>p.on!==false);
const pname=id=>{ const p=L.st.players.find(p=>p.id===id); return p?p.name:"?"; };
const av=(p,sz=30)=>`<span class="mp-av" style="--c:${L.color(p.id)};--s:${sz}px" title="${esc(p.name)}">${esc((p.name||"?").trim()[0]||"?")}</span>`;
const meP=()=>{ const p=U.me(); return {id:L.myId(),name:p.name,glyph:p.z?p.z.glyph:"",sign:p.sign||""}; };

/* ---------- le domande di ogni gioco (uguali su tutti i telefoni grazie al seme) ---------- */
function steps(g){ if(Array.isArray(g.S)) return g.S; const r=rnd(g.seed), pl=g.pl||[];
  if(g.type==="intesa") return shuf(MA.coupleQuiz,r).map(q=>({q:q[0],opts:q[1]}));
  if(g.type==="probabile") return shuf(MA.chiProbabile,r).slice(0,8).map(x=>({q:"Chi è più probabile che "+x+"?",opts:pl.map(id=>pname(id)),ppl:true}));
  if(g.type==="conosci") return shuf(MA.TRAITQ,r).slice(0,Math.max(4,pl.length*2)).map((q,i)=>({q:q[0],opts:q[1].map(o=>o[0]),subj:pl[i%pl.length]}));
  if(g.type==="test"){ const t=MA.TESTS.find(t=>t.id===g.test); return shuf(t.q,r).slice(0,Math.min(t.take||12,12)).map(q=>t.type==="likert"?{q:q[0],opts:LIK,lik:true,dim:q[1]}:{q:q[0],opts:q[1].map(o=>o[0]),dims:q[1].map(o=>o[1])}); }
  if(g.type==="sefossi") return Object.entries(MA.SEFOSSI).slice(0,6).map(([k,c])=>{ const it=shuf(c.items,r).slice(0,6); return {q:clean(c.n)+"…",opts:it.map(x=>x[0]),desc:it.map(x=>x[2])}; });
  if(g.type==="fiducia") return shuf(MA.fiducia.quiz,r).slice(0,10).map(q=>({q:q[0],opts:LIK,lik:true,dim:q[1]}));
  if(g.type==="zener") return Array.from({length:Math.max(6,pl.length*3)},(_,i)=>({q:"Quale simbolo sta guardando?",opts:ZS,send:pl[i%pl.length],target:Math.floor(r()*5),zen:true}));
  return []; }
const voters=(g,s)=>online().filter(p=>(g.pl||[]).includes(p.id)&&!(s.zen&&p.id===s.send));
const ansOf=(id,k)=>L.st.answers[id]?.[k];

/* ---------- disegno ---------- */
const seen=new Set();
function stamp(root){ root.querySelectorAll("[data-a]").forEach(e=>{ const k=e.dataset.a; if(seen.has(k)) e.classList.add("still"); else seen.add(k); }); }
function lobby(arg){ const inv=arg&&/^[A-Z0-9]{5}$/i.test(arg)?String(arg).toUpperCase():"";
  return `${U.hero("Fino a 6 telefoni, in diretta","Insieme a distanza","Create una stanza e invitate partner o amici: ognuno gioca dal suo telefono e vedete in tempo reale cosa sceglie l'altro. Gratis, senza account, collegamento diretto tra i dispositivi.")}
  ${inv?`<div class="panel mp-inv"><div class="eyebrow">Sei stato invitato</div><h2>Stanza ${inv}</h2><button class="btn gold" id="lv-join2">Entra adesso</button><div id="lv-msg"></div></div>`:""}
  <div class="mp-start"><button class="mp-big" id="lv-new" style="--img:url('${IM("live")}')"><span class="eyebrow">Inizia tu</span><b>Crea una stanza</b><small>Poi invia il link con WhatsApp o SMS</small></button>
  <div class="mp-big mp-join" style="--img:url('${IM("gruppo")}')"><span class="eyebrow">Hai un codice?</span><b>Entra in una stanza</b><div class="mp-code"><input id="lv-code" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="CODICE"><button class="btn" id="lv-join">Entra</button></div></div></div>
  ${inv?"":`<div id="lv-msg"></div>`}
  <div class="section"><div class="eyebrow">Cosa potete fare insieme</div><h2>${ACTS.length} attività in diretta</h2><div class="grid" style="--min:260px">${ACTS.map(a=>`<div class="card img-card" style="--img:url('${IM(a[3])}');min-height:240px"><div class="eyebrow">${esc(a[2])}</div><h3>${esc(a[1])}</h3></div>`).join("")}</div></div>`; }
function head(){ const st=L.st; return `<div class="mp-head"><div><div class="eyebrow">Stanza${L.host?" · la ospiti tu":""}</div><div class="mp-codeb">${esc(L.code)}</div></div>
  <div class="mp-pl">${st.players.map(p=>`<div class="mp-p ${p.on===false?"off":""}" data-a="pl-${p.id}">${av(p,34)}<small>${esc(p.name)}${p.id===L.me.id?" (tu)":""}</small></div>`).join("")}${st.players.length<6?`<button class="mp-add" id="lv-inv" aria-label="Invita"><span>+</span><small>Invita</small></button>`:""}</div>
  <div class="mp-hb">${st.game?`<button class="btn ghost" id="mp-back">Attività</button>`:""}<button class="btn ghost" id="lv-leave">Esci</button></div></div>`; }
function picker(){ return `<div class="section"><div class="eyebrow">Scegliete insieme</div><h2>Cosa facciamo?</h2><p class="muted">Chiunque può scegliere: l'attività si apre sui telefoni di tutti.</p>
  <div class="mp-acts">${ACTS.map((a,i)=>`<button class="mp-act" data-act="${a[0]}" data-tk="act-${a[0]}" style="--img:url('${IM(a[3])}');--i:${i}"><b>${esc(a[1])}</b><small>${esc(a[2])}</small></button>`).join("")}</div>
  <div class="mp-sub" id="mp-sub"></div></div>`; }
function optsHTML(g,s,k){ const me=L.me.id, mine=ansOf(me,k); const hideSubj=g.type==="conosci", vs=voters(g,s);
  const all=vs.every(p=>ansOf(p.id,k)!==undefined);
  const dots=j=>vs.filter(p=>ansOf(p.id,k)===j&&(all||!(hideSubj&&p.id===s.subj&&me!==s.subj))).map(p=>`<span class="mp-dot" data-a="d-${g.n}-${k}-${p.id}-${j}" style="--c:${L.color(p.id)}">${esc(p.name[0])}</span>`).join("");
  if(s.lik) return `<div class="mp-lik">${s.opts.map((o,j)=>`<button class="mp-o lk ${mine===j?"on":""}" data-o="${j}" data-tk="o-${k}-${j}"><i></i><span class="mp-dots">${dots(j)}</span></button>`).join("")}</div><div class="mp-likl"><span>${s.opts[0]}</span><span>${s.opts[4]}</span></div>`;
  return `<div class="mp-opts ${s.opts.some(o=>String(o).length>16)||s.opts.length<3||!!s.desc?"one":""}">${s.opts.map((o,j)=>`<button class="mp-o ${mine===j?"on":""} ${all&&s.zen&&j===s.target?"hit":""}" data-o="${j}" data-tk="o-${k}-${j}" style="--k:${j}"><em>${s.zen?ZG[j]:"ABCDEFGHIJ"[j]}</em><span>${esc(o)}${s.desc?`<small>${esc(s.desc[j])}</small>`:""}</span><span class="mp-dots">${dots(j)}</span></button>`).join("")}</div>`; }
function verdict(g,s,k){ const vs=voters(g,s), A_=vs.map(p=>ansOf(p.id,k));
  if(g.type==="probabile"){ const c={}; A_.forEach(v=>c[v]=(c[v]||0)+1); const mx=Math.max(...Object.values(c)); const w=Object.keys(c).filter(x=>c[x]===mx).map(x=>s.opts[x]); return `Vince <b>${esc(w.join(" e "))}</b> con ${mx} vot${mx>1?"i":"o"}`; }
  if(g.type==="conosci"){ const t=ansOf(s.subj,k); const ok=vs.filter(p=>p.id!==s.subj&&ansOf(p.id,k)===t).map(p=>p.name); return `${esc(pname(s.subj))} ha scelto <b>${esc(s.opts[t]??"")}</b>. ${ok.length?"Indovinato da "+esc(ok.join(", ")):"Nessuno ha indovinato"}`; }
  if(g.type==="zener"){ const ok=vs.filter(p=>ansOf(p.id,k)===s.target).map(p=>p.name); return `Era <b>${ZS[s.target]}</b>. ${ok.length?"Sentito da "+esc(ok.join(", ")):"Nessuno l'ha sentito questa volta"}`; }
  if(vs.length>1&&A_.every(v=>v===A_[0])) return `<b>Stessa risposta per tutti.</b> Sintonia piena.`;
  if(s.lik){ const d=Math.max(...A_)-Math.min(...A_); return d<=1?"<b>Molto vicini</b>: la vedete quasi allo stesso modo.":"<b>Punti di vista diversi</b>: parlatene, è qui che ci si conosce."; }
  if(vs.length>1&&!s.zen){ const who=vs.map(p=>`<span class="mp-why"><i style="--c:${L.color(p.id)}"></i>${esc(p.name)}: <b>${esc(s.opts[ansOf(p.id,k)])}</b></span>`).join("");
    return `<b>Risposte diverse.</b> ${who}<br><small>${esc(whyDiff(s,vs.map(p=>ansOf(p.id,k))))}</small>`; }
  return "Risposta registrata."; }
MA.whyDiff=(s,v)=>whyDiff(s,v);
function whyDiff(s,vals){ const t=s.q.toLowerCase();
  if(/soldi|spes|risparm/.test(t)) return "Sul denaro uno cerca sicurezza, l'altro libertà: insieme potete avere entrambe, se decidete prima le regole comuni.";
  if(/futuro|anni|sogn/.test(t)) return "Sognate futuri diversi: non è un problema, è materiale per un progetto che contenga un pezzo di ciascuno.";
  if(/litig|conflit|arrabb/.test(t)) return "Reagite in modo diverso ai conflitti: conoscere il modo dell'altro è il primo passo per non ferirsi.";
  if(/vacanz|viagg|weekend|sera/.test(t)) return "Ricaricate le energie in modi diversi: alternate, e ognuno scoprirà qualcosa di nuovo.";
  if(/amat|amore|bacio|romant|coccol/.test(t)) return "Esprimete e ricevete l'affetto in lingue diverse: impararle è uno dei regali più belli della coppia.";
  if(/ritmo|mattin|notte|dorm/.test(t)) return "Avete orologi interni diversi: lasciatevi i vostri momenti e create un orario solo vostro a metà strada.";
  return "Ognuno ha guardato la domanda dal proprio punto di vista: chiedetevi il perché, spesso è lì che vi conoscete davvero."; }
/* ---------- spiegazioni: cosa siete, cosa non siete, dove siete diversi e perché ---------- */
const sec=(t,b)=>b?`<div class="mp-an"><h3>${t}</h3>${b}</div>`:"";
function analysis(g,S,pl,pc){ if(pl.length<2) return ""; const same=[],diff=[];
  S.forEach((s,k)=>{ const v=pl.map(p=>ansOf(p.id,k)); if(v.some(x=>x===undefined)) return; (v.every(x=>x===v[0])?same:diff).push({s,k,v}); });
  const names=pl.map(p=>esc(p.name)).join(pl.length===2?" e ":", ");
  const lvl=pc>=70?"a":pc>=45?"b":pc>=25?"c":"d";
  const intro={a:`${names}, la vostra sintonia è altissima: guardate il mondo dalla stessa finestra. Vi capite al volo e spesso finite le frasi l'uno dell'altra.`,
    b:`${names}, avete una sintonia forte: condividete i valori di fondo e vi differenziate nei dettagli, ed è proprio questo che rende viva una relazione.`,
    c:`${names}, siete complementari: dove uno è forte l'altro porta qualcosa di diverso. Le coppie e i gruppi più solidi sono spesso così, perché insieme coprono più cose.`,
    d:`${names}, siete molto diversi nelle risposte: è un punto di partenza bellissimo, perché ogni differenza è una cosa nuova da scoprire dell'altro.`}[lvl];
  const siete=same.slice(0,6).map(x=>`<li><b>${esc(x.s.opts[x.v[0]])}</b><br><small class="muted">${esc(x.s.q)}</small></li>`).join("");
  const diversi=diff.slice(0,6).map(x=>`<li><small class="muted">${esc(x.s.q)}</small><br>${pl.map((p,i)=>`<span class="mp-why"><i style="--c:${L.color(p.id)}"></i>${esc(p.name)}: <b>${esc(x.s.opts[x.v[i]])}</b></span>`).join("")}<br><small>${esc(whyDiff(x.s,x.v))}</small></li>`).join("");
  const nonSiete=[pc<100?"Non siete copie: ognuno ha una voce propria, e questo vi rende interessanti l'uno per l'altra.":"Non siete due mondi separati: su ciò che conta remate nella stessa direzione.",
    same.length?"Non siete distanti: avete basi comuni solide su cui costruire.":"Non siete prevedibili: vi sorprenderete ancora a lungo.",
    diff.length?"Non siete in competizione: le differenze sono risorse da scambiarvi, non partite da vincere.":"Non dovete convincervi a vicenda: siete già d'accordo."].map(t=>`<li>${t}</li>`).join("");
  const consiglio=diff.length?`Scegliete una delle differenze qui sopra e raccontatevi il perché della vostra risposta, cinque minuti a testa senza interrompervi. È l'esercizio che lo psicologo John Gottman chiama "mappe dell'amore": conoscere il mondo interiore dell'altro.`:`Siete in piena sintonia: celebratela con qualcosa di nuovo da fare insieme questa settimana.`;
  return `<div class="mp-analysis"><p class="mp-an-lead">${intro}</p>${sec("Cosa siete",siete?`<ul>${siete}</ul>`:"")}${sec("Dove siete diversi e perché",diversi?`<ul>${diversi}</ul>`:"")}${sec("Cosa non siete",`<ul>${nonSiete}</ul>`)}${sec("Il consiglio",`<p>${consiglio}</p>`)}</div>`; }
function dimAnalysis(pl,SC,dims){ if(pl.length<2) return ""; const nm=k=>{ const d=dims[k]; return clean(Array.isArray(d)?d[0]:d||k).split("(")[0].trim(); }, ds=k=>{ const d=dims[k]; return Array.isArray(d)?clean(d[1]||""):""; };
  const tops=pl.map(p=>(SC[p.id]||{top:[]}).top); const shared=(tops[0]||[]).slice(0,3).filter(k=>tops.every(t=>t.slice(0,3).includes(k)));
  const firsts=pl.map((p,i)=>({p,k:tops[i][0]})).filter(x=>x.k);
  const lead=shared.length?`In comune avete soprattutto <b>${shared.map(nm).join(", ")}</b>: è il terreno su cui vi riconoscete subito.`:`Le vostre qualità principali sono diverse: insieme coprite più aree di quanto fareste da soli.`;
  const each=firsts.map(x=>`<li><span class="mp-why"><i style="--c:${L.color(x.p.id)}"></i>${esc(x.p.name)}</span> porta soprattutto <b>${esc(nm(x.k))}</b>${ds(x.k)?`: ${esc(ds(x.k).toLowerCase())}`:""}.</li>`).join("");
  const diffK=new Set(firsts.map(x=>x.k)).size>1;
  return `<div class="mp-analysis"><p class="mp-an-lead">${lead}</p>${sec("Cosa porta ciascuno",`<ul>${each}</ul>`)}
   ${sec("Cosa siete",shared.length?`<p>Siete simili in ${esc(shared.map(nm).join(", ").toLowerCase())}: vi capite senza spiegarvi, e lì vi sentite a casa.</p>`:`<p>Siete una squadra di talenti diversi: ognuno vede ciò che all'altro sfugge.</p>`)}
   ${sec("Dove siete diversi e perché",diffK?`<p>${firsts.map(x=>`${esc(x.p.name)} parte da ${esc(nm(x.k).toLowerCase())}`).join(", ")}. Non è uno scontro: sono due strade per arrivare alla stessa meta. Quando non vi capite, chiedetevi da quale punto sta partendo l'altro.</p>`:"<p>Le vostre qualità principali coincidono: le differenze stanno nelle sfumature delle barre qui sopra.</p>")}
   ${sec("Cosa non siete",`<ul><li>Non siete etichette: questi risultati descrivono preferenze di oggi, non un destino.</li><li>Non siete incompatibili dove siete diversi: è proprio lì che potete insegnarvi qualcosa.</li></ul>`)}
   ${sec("Il consiglio",`<p>Ognuno dica all'altro quale qualità dell'altro ammira di più e perché. Poi per una settimana provate a "prestarvi" la qualità principale dell'altro.</p>`)}</div>`; }
function summary(g,S){ const pl=(g.pl||[]).map(id=>L.st.players.find(p=>p.id===id)).filter(Boolean); const out=[];
  if(g.type==="intesa"||g.type==="sefossi"){ let same=0,tot=0; S.forEach((s,k)=>{ const v=pl.map(p=>ansOf(p.id,k)).filter(x=>x!==undefined); if(v.length>1){ tot++; if(v.every(x=>x===v[0])) same++; } }); const pc=tot?Math.round(same/tot*100):0;
    out.push(`<div class="mp-big-n" data-a="sum-${g.n}">${pc}%</div><p class="muted">di risposte identiche su ${tot} domande</p>`);
    out.push(analysis(g,S,pl,pc));
    if(g.type==="sefossi") out.push(`<div class="mp-sum">${pl.map(p=>`<div class="mp-row">${av(p)}<div><b>${esc(p.name)}</b><small>${S.map((s,k)=>ansOf(p.id,k)!==undefined?esc(s.opts[ansOf(p.id,k)]):"").filter(Boolean).join(" · ")}</small></div></div>`).join("")}</div>`); }
  if(g.type==="probabile"){ const c={}; S.forEach((s,k)=>pl.forEach(p=>{ const v=ansOf(p.id,k); if(v!==undefined){ const who=g.pl[v]; c[who]=(c[who]||0)+1; } }));
    out.push(`<div class="mp-sum">${pl.map(p=>({p,n:c[p.id]||0})).sort((a,b)=>b.n-a.n).map((x,i)=>`<div class="mp-row" data-a="sr-${g.n}-${i}" style="--i:${i}">${av(x.p)}<div><b>${esc(x.p.name)}</b><small>${x.n} voti ricevuti</small></div><div class="mp-bar"><i style="width:${Math.min(100,x.n/(S.length)*100)}%;--c:${L.color(x.p.id)}"></i></div></div>`).join("")}</div>`); }
  if(g.type==="conosci"||g.type==="zener"){ const pts={}; S.forEach((s,k)=>pl.forEach(p=>{ const t=g.type==="zener"?s.target:ansOf(s.subj,k); if(p.id!==(s.subj||s.send)&&ansOf(p.id,k)!==undefined&&ansOf(p.id,k)===t) pts[p.id]=(pts[p.id]||0)+1; }));
    const tries=id=>S.filter(s=>(s.subj||s.send)!==id).length;
    out.push(`<div class="mp-sum">${pl.map(p=>`<div class="mp-row">${av(p)}<div><b>${esc(p.name)}</b><small>${pts[p.id]||0} su ${tries(p.id)} indovinati${g.type==="zener"?` · il caso darebbe circa ${Math.round(tries(p.id)/5*10)/10}`:""}</small></div><div class="mp-bar"><i style="width:${tries(p.id)?(pts[p.id]||0)/tries(p.id)*100:0}%;--c:${L.color(p.id)}"></i></div></div>`).join("")}</div>`);
    if(g.type==="zener") out.push(`<p class="muted">Indovinare 1 volta su 5 è quello che ci si aspetta dal caso. Nei test controllati nessuno ha mai superato il caso in modo ripetibile: qui è un gioco per sentirsi vicini.</p>`); }
  const SC={};
  if(g.type==="test"||g.type==="fiducia"){ const dims=g.type==="test"?MA.TESTS.find(t=>t.id===g.test).dims:MA.fiducia.dims;
    const score=p=>{ const sc={}; S.forEach((s,k)=>{ const v=ansOf(p.id,k); if(v===undefined) return; if(s.lik) sc[s.dim]=(sc[s.dim]||0)+v; else sc[s.dims[v]]=(sc[s.dims[v]]||0)+1; }); return sc; };
    out.push(`<div class="mp-sum">${pl.map(p=>{ const sc=score(p), tot=Math.max(1,...Object.values(sc)), top=Object.entries(sc).sort((a,b)=>b[1]-a[1]);
      const nm=k=>{ const d=dims[k]; return clean(Array.isArray(d)?d[0]:d||k).split("(")[0]; };
      SC[p.id]={top:top.map(x=>x[0]),sc}; return `<div class="mp-card"><div class="mp-row">${av(p)}<div><b>${esc(p.name)}</b><small>${top[0]?"Prevale: "+esc(nm(top[0][0])):""}</small></div></div>${top.slice(0,4).map(([k,v])=>`<div class="mp-dim"><span>${esc(nm(k))}</span><div class="mp-bar"><i style="width:${Math.round(v/tot*100)}%;--c:${L.color(p.id)}"></i></div></div>`).join("")}</div>`; }).join("")}</div>`);
    out.push(dimAnalysis(pl,SC,dims)); }
  return out.join(""); }
function qgame(g){ const S=steps(g), k=g.step||0;
  if(k>=S.length) return `<div class="mp-stage mp-end" data-a="end-${g.n}"><div class="eyebrow">${esc(title(g))}</div><h2>Ecco com'è andata</h2>${summary(g,S)}<div class="mp-cta"><button class="btn gold" id="mp-again">Rigioca</button><button class="btn ghost" id="mp-back2">Altre attività</button></div></div>`;
  const s=S[k], me=L.me.id, vs=voters(g,s), done=vs.filter(p=>ansOf(p.id,k)!==undefined).length, all=done===vs.length&&vs.length>0;
  let lead="", body="";
  if(s.zen&&s.send===me) { lead=`Tocca a te trasmettere`; body=`<div class="mp-zsend" data-a="zs-${g.n}-${k}"><div class="mp-zsym">${ZG[s.target]}</div><b>${ZS[s.target]}</b><p class="muted">Guarda il simbolo e pensalo intensamente. Gli altri stanno cercando di sentirlo.</p></div>${all?`<div class="mp-dots big">${vs.map(p=>`<span class="mp-dot" style="--c:${L.color(p.id)}">${esc(p.name[0])}</span> ${esc(ZS[ansOf(p.id,k)])}`).join(" · ")}</div>`:""}`; }
  else { if(s.zen) lead=`${esc(pname(s.send))} sta guardando un simbolo`; if(s.subj) lead=s.subj===me?"Rispondi su di te":`Cosa risponderebbe ${esc(pname(s.subj))}?`; body=optsHTML(g,s,k); }
  return `<div class="mp-stage th-${g.type}" data-a="st-${g.n}-${k}"><div class="mp-top"><span class="eyebrow">${esc(title(g))}</span><span class="mp-n">${k+1} / ${S.length}</span></div><div class="mp-prog"><i style="width:${k/S.length*100}%"></i></div>
   ${lead?`<div class="mp-lead">${lead}</div>`:""}<div class="mp-q">${esc(s.q)}</div>${body}
   <div class="mp-wait">${all?`<div class="mp-verdict" data-a="v-${g.n}-${k}">${verdict(g,s,k)}</div>${readyHTML(g,k,S)}`:`<span>${vs.filter(p=>ansOf(p.id,k)===undefined).map(p=>`<span class="mp-think" style="--c:${L.color(p.id)}">${esc(p.name)} sta pensando</span>`).join("")}</span>`}</div></div>`; }
function readyHTML(g,k,S){ const need=needReady(g), me=L.me.id, mine=!!ansOf(me,readyKey(k)), ok=need.filter(p=>ansOf(p.id,readyKey(k)));
  const next=k+1<S.length?"la prossima domanda":"il risultato";
  return `<div class="mp-ready"><div class="mp-rl">${need.map(p=>`<span class="mp-rp ${ansOf(p.id,readyKey(k))?"ok":""}" style="--c:${L.color(p.id)}">${av(p,26)}<small>${ansOf(p.id,readyKey(k))?"pronto":"legge…"}</small></span>`).join("")}</div>
   ${mine?`<button class="btn ghost" id="mp-unready">In attesa ${need.length-ok.length>0?"di "+need.filter(p=>!ansOf(p.id,readyKey(k))).map(p=>esc(p.name)).join(", "):""} · annulla</button>`:`<button class="btn gold" id="mp-ready" data-tk="ready-${k}">Pronto</button>`}
   <small class="muted">Si passa a ${next} quando tutti hanno premuto Pronto.</small></div>`; }
const title=g=>{ const a=ACTS.find(a=>a[0]===g.type); return g.type==="test"?clean(MA.TESTS.find(t=>t.id===g.test).n).split(/ [–-] /)[0]:(a?a[1]:""); };
function tarot(g){ const d=U.deck, cs=g.cards.map(id=>d.find(c=>c.id===id)); const lab=["Passato","Presente","Futuro"];
  return `<div class="mp-stage"><div class="mp-top"><span class="eyebrow">Tarocchi condivisi</span></div><div class="mp-q">Toccate una carta per girarla: si gira per tutti</div>
  <div class="mp-tar">${cs.map((c,i)=>`<button class="mp-tc ${g.flip[i]?"fl":""}" data-tc="${i}" data-tk="tc-${i}"><div class="in"><div class="bk"></div><div class="fr"><img src="img/tarot/${c.id}.jpg" alt="" onerror="this.remove()"></div></div><small>${lab[i]}</small>${g.flip[i]?`<b data-a="tn-${g.n}-${i}">${esc(c.name)}</b><span data-a="tu-${g.n}-${i}">${esc(c.up)}</span>`:""}</button>`).join("")}</div>
  <div class="mp-cta"><button class="btn" id="mp-reshuffle">Nuova stesa</button></div></div>`; }
const SEG=["Amore","Denaro","Viaggio","Sorpresa","Amicizia","Lavoro","Benessere","Jackpot"];
function wheel(g){ const sp=g.spin||{n:0,deg:0}; return `<div class="mp-stage"><div class="mp-top"><span class="eyebrow">Ruota della fortuna</span></div>
  <div class="mp-wheel"><div class="mp-wptr"></div><div class="mp-wd" id="mp-wd" data-n="${sp.n}" style="transform:rotate(${sp.n?sp.deg:0}deg)">${SEG.map((s,i)=>`<span style="--i:${i}">${s}</span>`).join("")}</div></div>
  <div class="mp-verdict" id="mp-wres">${sp.n?`${esc(pname(sp.by))} ha girato: <b>${SEG[sp.seg]}</b>`:"Chiunque può girarla"}</div><div class="mp-cta"><button class="btn gold" id="mp-spin" data-tk="spin">Gira per tutti</button></div></div>`; }
function dice(g){ const r=g.roll||{n:0,v:[1,1],c:0}; const pip=v=>`<div class="mp-die" data-v="${v}">${Array.from({length:v},()=>"<i></i>").join("")}</div>`;
  return `<div class="mp-stage"><div class="mp-top"><span class="eyebrow">Dadi e moneta</span></div><div class="mp-dice" id="mp-dice" data-n="${r.n}">${pip(r.v[0])}${pip(r.v[1])}<div class="mp-coin ${r.c?"t":""}"><span>${r.c?"Croce":"Testa"}</span></div></div>
  <div class="mp-verdict">${r.n?`${esc(pname(r.by))}: <b>${r.v[0]+r.v[1]}</b> · moneta <b>${r.c?"croce":"testa"}</b>`:"Lanciate per tutti"}</div><div class="mp-cta"><button class="btn gold" id="mp-roll" data-tk="roll">Lancia per tutti</button></div></div>`; }
function deep(g){ return `<div class="mp-stage"><div class="mp-top"><span class="eyebrow">Domande profonde</span><span class="mp-n">${(g.q%MA.deepQ.length)+1} / ${MA.deepQ.length}</span></div><div class="mp-q big" data-a="dq-${g.q}">${esc(MA.deepQ[g.q%MA.deepQ.length])}</div><p class="muted">Rispondete a voce o in chat. Le reazioni arrivano a tutti.</p><div class="mp-cta"><button class="btn gold" id="mp-nq" data-tk="nq">Nuova domanda</button></div></div>`; }
function chat(){ const st=L.st; return `<div class="mp-chat"><div class="mp-fx">${["♥","✦","☾","Ahah","Wow","Sì!"].map(x=>`<button data-fx="${x}">${x}</button>`).join("")}</div>
  <div class="mp-msgs" id="lv-chat">${st.chat.slice(-30).map(m=>`<p><b style="color:${L.color(m.id)}">${esc(m.n)}</b> ${esc(m.txt)}</p>`).join("")||"<p class='muted'>Messaggi e reazioni compaiono qui.</p>"}</div>
  <div class="ch-frasi">${["Ci siete?","Tocca a te","Ancora una","Che ridere","Lo sapevo","Mi manchi"].map(x=>`<button type="button" data-say="${x}">${x}</button>`).join("")}</div>
  <div class="mp-send"><input id="lv-txt" placeholder="Scrivi un messaggio"><button class="btn" id="lv-send">Invia</button></div></div>`; }
function room(){ const g=L.st.game; let body="";
  if(!g) body=picker(); else if(["tarocchi"].includes(g.type)) body=tarot(g); else if(g.type==="ruota") body=wheel(g); else if(g.type==="dadi") body=dice(g); else if(g.type==="domande") body=deep(g); else body=qgame(g);
  return `<div class="mp-room">${head()}<div id="mp-g">${body}</div>${chat()}</div>`; }

/* ---------- azioni ---------- */
const newGame=(type,extra={})=>{ const g={type,n:Date.now()%1e9,seed:Math.random().toString(36).slice(2),step:0,pl:online().map(p=>p.id),...extra};
  if(type==="tarocchi"){ g.cards=shuf(U.deck,rnd(g.seed)).slice(0,3).map(c=>c.id); g.flip=[0,0,0]; }
  if(type==="domande") g.q=Math.floor(Math.random()*MA.deepQ.length);
  try{ const S=steps(g); if(S.length) g.S=JSON.parse(JSON.stringify(S)); }catch(e){}
  L.send({t:"game",g}); };
const readyKey=k=>"r"+k, needReady=g=>online().filter(p=>(g.pl||[]).includes(p.id));
let advSent="";
function autoAdvance(){ const g=L.st.game; if(!g||!Array.isArray(g.S)) return; const k=g.step||0; if(k>=g.S.length) return; const need=needReady(g); if(!need.length) return;
  if(!need.every(p=>ansOf(p.id,readyKey(k)))) return; const leader=need.map(p=>p.id).sort()[0]; const tag=g.n+"-"+k; if(leader!==L.me.id||advSent===tag) return; advSent=tag; L.send({t:"gset",s:{step:k+1}}); }
function bindRoom(){ const v=$("#mp"); if(!v) return;
  v.querySelectorAll("[data-tk]").forEach(b=>b.addEventListener("pointerdown",()=>L.send({t:"tap",id:L.me.id,k:b.dataset.tk}),{passive:true}));
  v.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{ const t=b.dataset.act;
    if(t==="test"){ $("#mp-sub").innerHTML=`<div class="chips-tabs">${TESTS_OK().map(x=>`<button data-tst="${x.id}">${esc(clean(x.n).split(/ [–-] /)[0])}</button>`).join("")}</div>`; $("#mp-sub").querySelectorAll("[data-tst]").forEach(x=>x.onclick=()=>newGame("test",{test:x.dataset.tst})); $("#mp-sub").scrollIntoView({behavior:"smooth",block:"center"}); return; }
    if(t==="probabile"&&online().length<2){ U.toast("Serve almeno un'altra persona nella stanza"); return; }
    newGame(t); });
  v.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ const g=L.st.game; L.send({t:"ans",id:L.me.id,k:g.step||0,v:+b.dataset.o}); MA.audio.sfx("click"); });
  const on=(id,f)=>{ const e=v.querySelector("#"+id); if(e) e.onclick=f; };
  on("mp-next",()=>{ L.send({t:"gset",s:{step:(L.st.game.step||0)+1}}); MA.audio.sfx("flip"); });
  on("mp-ready",()=>{ const g=L.st.game; L.send({t:"ans",id:L.me.id,k:readyKey(g.step||0),v:1}); MA.audio.sfx("click"); });
  on("mp-unready",()=>{ const g=L.st.game; L.send({t:"ans",id:L.me.id,k:readyKey(g.step||0),v:0}); });
  try{ autoAdvance(); }catch(e){}
  on("mp-back",()=>L.send({t:"game",g:null})); on("mp-back2",()=>L.send({t:"game",g:null}));
  on("mp-again",()=>{ const g=L.st.game; newGame(g.type,g.test?{test:g.test}:{}); });
  on("mp-reshuffle",()=>newGame("tarocchi"));
  v.querySelectorAll("[data-tc]").forEach(b=>b.onclick=()=>{ const f=L.st.game.flip.slice(); f[+b.dataset.tc]=1; L.send({t:"gset",s:{flip:f}}); });
  on("mp-spin",()=>{ const seg=Math.floor(Math.random()*8), prev=(L.st.game.spin||{deg:0}).deg; const deg=prev-prev%360+360*5+(360-seg*45-22.5); L.send({t:"gset",s:{spin:{n:((L.st.game.spin||{}).n||0)+1,deg,seg,by:L.me.id}}}); });
  on("mp-roll",()=>L.send({t:"gset",s:{roll:{n:((L.st.game.roll||{}).n||0)+1,v:[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)],c:Math.random()<.5?1:0,by:L.me.id}}}));
  on("mp-nq",()=>L.send({t:"gset",s:{q:Math.floor(Math.random()*MA.deepQ.length)}}));
  on("lv-leave",()=>{ L.leave(); seen.clear(); U.route(); });
  on("lv-inv",invite);
  v.querySelectorAll("[data-fx]").forEach(b=>b.onclick=()=>L.send({t:"fx",id:L.me.id,s:b.dataset.fx}));
  const send=()=>{ const t=$("#lv-txt").value.trim(); if(t){ L.send({t:"chat",id:L.me.id,n:L.me.name,txt:t}); $("#lv-txt").value=""; } };
  document.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>L.send({t:"chat",id:L.me.id,n:L.me.name,txt:b.dataset.say}));
  on("lv-send",send); const tx=$("#lv-txt"); if(tx) tx.onkeydown=e=>{ if(e.key==="Enter") send(); };
  const ch=$("#lv-chat"); if(ch) ch.scrollTop=ch.scrollHeight; }
async function invite(){ const url=location.href.split("#")[0]+"#/live/"+L.code; const t="Gioca con me su MyAstro: stanza "+L.code; try{ if(navigator.share) await navigator.share({title:"MyAstro",text:t,url}); else { await navigator.clipboard.writeText(t+" "+url); U.toast("Link copiato: incollalo in chat"); } }catch(e){} }
/* animazioni sincronizzate */
let lastSpin=0,lastRoll=0;
function syncAnims(){ const g=L.st&&L.st.game; if(!g) return;
  const wd=$("#mp-wd"); if(wd&&g.spin&&g.spin.n!==lastSpin){ const first=!lastSpin&&seen.has("spin-"+g.n); lastSpin=g.spin.n; seen.add("spin-"+g.n);
    if(!first){ const prev=g.spin.deg-360*5-((360-g.spin.seg*45-22.5)); wd.style.transition="none"; wd.style.transform=`rotate(${prev}deg)`; void wd.offsetWidth; wd.style.transition="transform 4.6s cubic-bezier(.12,.75,.12,1)"; wd.style.transform=`rotate(${g.spin.deg}deg)`; const r=$("#mp-wres"); if(r){ r.style.opacity=0; setTimeout(()=>{ r.style.opacity=1; MA.audio.sfx("win"); },4600); } MA.audio.sfx("magic"); } }
  const di=$("#mp-dice"); if(di&&g.roll&&g.roll.n!==lastRoll){ lastRoll=g.roll.n; di.classList.remove("roll"); void di.offsetWidth; di.classList.add("roll"); MA.audio.sfx("flip"); } }
let lastSig="";
function stbar(v){ let e=v.querySelector("#mp-st"); if(!e){ e=document.createElement("div"); e.id="mp-st"; e.className="mp-st"; v.prepend(e); } e.textContent=L.status||""; e.hidden=!L.status; }
function render(force){ const v=$("#mp"); if(!v||!location.hash.startsWith("#/live")) return;
  if(!L.st){ if(v.dataset.mode!=="lobby"||force){ v.dataset.mode="lobby"; v.innerHTML=lobby(location.hash.split("/")[2]); bindLobby(); } stbar(v); return; }
  const sig=JSON.stringify([L.st.players.map(p=>[p.id,p.name,p.on]),L.st.game,L.st.answers,L.st.chat.length]); if(sig===lastSig&&!force){ stbar(v); return; } lastSig=sig;
  const y=scrollY; v.dataset.mode="room"; v.innerHTML=room(); stamp(v); bindRoom(); syncAnims(); stbar(v); if(Math.abs(scrollY-y)>2) scrollTo(0,y); }
/* tocchi degli altri in diretta */
L.onTap=m=>{ if(m.id===L.me?.id) return; const el=document.querySelector(`[data-tk="${m.k}"]`); if(!el) return; const r=document.createElement("span"); r.className="mp-ripple"; r.style.setProperty("--c",L.color(m.id)); r.textContent=pname(m.id); el.appendChild(r); setTimeout(()=>r.remove(),1300); };
L.onFx=m=>{ const f=document.createElement("div"); f.className="mp-float"; f.textContent=m.s; f.style.setProperty("--c",L.color(m.id)); f.style.left=(12+Math.random()*76)+"%"; document.body.appendChild(f); setTimeout(()=>f.remove(),2600); if(m.id!==L.me?.id) MA.audio.sfx("hover"); };
function bindLobby(){ const msg=t=>{ const e=$("#lv-msg"); if(e) e.innerHTML=`<p class="note">${t}</p>`; };
  const join=async c=>{ c=String(c||"").toUpperCase().trim(); if(c.length<5){ msg("Il codice ha 5 caratteri"); return; } msg("Mi collego…"); try{ await L.join(c,meP()); MA.audio.sfx("magic"); render(true); }catch(e){ msg(esc(e.message||"Impossibile collegarsi")); } };
  const nb=$("#lv-new"); if(nb) nb.onclick=async()=>{ msg("Creo la stanza…"); try{ await L.create(meP()); U.badge&&U.badge("gruppo"); MA.audio.sfx("magic"); render(true); setTimeout(invite,400); }catch(e){ msg("Errore: "+esc(e.message)+". Serve internet."); } };
  const jb=$("#lv-join"); if(jb) jb.onclick=()=>join($("#lv-code").value);
  const j2=$("#lv-join2"); if(j2) j2.onclick=()=>join(location.hash.split("/")[2]);
  const ci=$("#lv-code"); if(ci){ ci.oninput=()=>{ ci.value=ci.value.toUpperCase().replace(/[^A-Z0-9]/g,""); if(ci.value.length===5) jb.focus(); }; ci.onkeydown=e=>{ if(e.key==="Enter") join(ci.value); }; } }
P.live=()=>`<div id="mp"></div>`;
A.live=()=>{ L.onUpdate=()=>render(); lastSig=""; render(true); if(!L.st&&!L.peer&&L.saved&&L.saved()){ const p=L.resume(meP()); render(); p&&p.then(()=>render(true)); } };
})();
