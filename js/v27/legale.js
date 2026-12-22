/* ===== MyAstro · privacy, consenso, età =====
   Informativa sempre leggibile, consenso esplicito prima di entrare, età calcolata dalla data di nascita:
   sotto i 16 anni serve un genitore, la sezione 18+ si apre solo ai maggiorenni. */
(function(){
const U=MA.ui, esc=U.esc, toast=s=>U.toast(MA.lingua&&MA.lingua.t?MA.lingua.t(s):s), P=U.P, A=U.A, K=MA.conto, CF=MA.LEGALE_CFG||{};
const $=(s,r=document)=>r.querySelector(s);
const T=s=>MA.lingua&&MA.lingua.t?MA.lingua.t(s):s;
const LK="myastro.legale", VERS="2026-12";
const ETA_SOLI=CF.eta_consenso||16, ETA_ADULTI=CF.eta_adulti||18;
const LOC=()=>{ const l=MA.lingua&&MA.lingua.lang; return l==="en"?"en-GB":l==="de"?"de-DE":"it-IT"; };

const leggi=()=>{ try{ return JSON.parse(localStorage.getItem(LK)||"null")||{}; }catch(e){ return {}; } };
const scrivi=o=>localStorage.setItem(LK,JSON.stringify(o));
function anni(nascita){ if(!nascita||!/^\d{4}-\d{2}-\d{2}$/.test(nascita)) return null; const [y,m,d]=nascita.split("-").map(Number), o=new Date(); let a=o.getFullYear()-y; if(o.getMonth()+1<m||(o.getMonth()+1===m&&o.getDate()<d)) a--; return a>=0&&a<130?a:null; }
const eta=()=>anni((U.S().profile||{}).birth);
const adulto=()=>{ const e=eta(); return e!==null&&e>=ETA_ADULTI; };
const accettato=()=>leggi().ok===VERS;
const serveGenitore=n=>{ const e=n===undefined?eta():anni(n); return e!==null&&e<ETA_SOLI; };
const genitoreOk=()=>!!leggi().genitore;
function registra(conGenitore){ const o=leggi(); o.v=1; o.ok=VERS; o.quando=Date.now(); if(conGenitore) o.genitore=Date.now(); scrivi(o); }

/* ---------- il testo dell'informativa ---------- */
function contatto(){ if(CF.email) return `<a href="mailto:${esc(CF.email)}">${esc(CF.email)}</a>`; return `<a href="${esc(CF.contatto||"#")}" target="_blank" rel="noopener">${T("la pagina dei contatti del progetto")}</a>`; }
function breve(){ return `<div class="lg-breve">
  <div><b>${T("Restano tuoi")}</b><span>${T("I dati vivono sul tuo telefono. Niente pubblicità, niente tracciamento, niente vendita a terzi.")}</span></div>
  <div><b>${T("Online solo se vuoi")}</b><span>${T("Il salvataggio online parte cifrato dal telefono: sul server arriva testo che nessuno può leggere, nemmeno noi.")}</span></div>
  <div><b>${T("Decidi tu")}</b><span>${T("Puoi scaricare tutto, cancellare tutto e ritirare il consenso da questa pagina, in ogni momento.")}</span></div></div>`; }
function testo(){ const tit=CF.titolare?esc(CF.titolare):T("il curatore del progetto MyAstro");
  const sez=[
  [T("Chi risponde dei tuoi dati"),`<p>${T("MyAstro è un progetto indipendente. Il titolare del trattamento è")} ${tit}. ${T("Per ogni domanda o richiesta sui tuoi dati scrivi a")} ${contatto()}.</p>`],
  [T("Quali dati usiamo"),`<ul>
    <li>${T("Quelli che scrivi tu: nome, data, ora e luogo di nascita; nome e data di nascita del partner e delle persone del gruppo; risposte a test e giochi; diario, sogni, album e capsule; progressi e collezione.")}</li>
    <li>${T("Dati delicati: le tue risposte possono rivelare convinzioni spirituali o religiose, vita affettiva e, nella sezione per adulti, vita intima. Li usiamo solo con il tuo consenso esplicito e solo per creare i contenuti su misura per te.")}</li>
    <li>${T("Foto della mano o della tazza: vengono lette sul telefono e subito scartate. Non partono mai e non vengono salvate: restano solo le misure delle linee.")}</li>
    <li>${T("Dati di altre persone: inserisci nome e data di nascita di qualcun altro solo se è d'accordo.")}</li></ul>`],
  [T("Dove stanno"),`<ul>
    <li>${T("Sul tuo telefono, nella memoria del browser. Non usiamo cookie pubblicitari, statistiche o strumenti di tracciamento.")}</li>
    <li>${T("Salvataggio online, solo se lo attivi: i dati vengono cifrati sul telefono con la tua chiave personale e conservati in Europa (Supabase, Francoforte). Noi e il fornitore vediamo solo testo cifrato. Per frenare gli abusi il server tiene per due giorni un'impronta non reversibile dell'indirizzo di rete.")}</li>
    <li>${T("Giocare a distanza: i telefoni si parlano tra loro in modo cifrato. Per trovarsi usano un servizio di incontro (PeerJS) che vede l'indirizzo di rete e il codice della stanza, non le risposte.")}</li>
    <li>${T("Notifica del giorno, solo se la attivi: conserviamo l'indirizzo di consegna fornito dal tuo browser (Google, Apple o Mozilla), l'ora scelta, il fuso orario e la lingua. Il testo della notifica lo scrive il tuo telefono.")}</li>
    <li>${T("Il sito è ospitato su GitHub Pages (GitHub, Stati Uniti), che come ogni server web registra l'indirizzo di rete delle visite per ragioni di sicurezza.")}</li></ul>`],
  [T("Perché li usiamo"),`<p>${T("Per darti il servizio che chiedi: oroscopi, letture, test, giochi e salvataggio. Per i dati delicati la base è il tuo consenso esplicito; per la sicurezza del servizio è il nostro legittimo interesse. Non prendiamo decisioni automatiche che abbiano effetti su di te, non facciamo profilazione commerciale e non cediamo i dati a nessuno.")}</p>`],
  [T("Per quanto tempo"),`<p>${T("Sul telefono restano finché non li cancelli. Online restano finché non elimini il conto e vengono comunque cancellati dopo 24 mesi senza nuovi salvataggi. L'iscrizione alla notifica dura finché non la spegni.")}</p>`],
  [T("I tuoi diritti"),`<p>${T("Puoi vedere, correggere, scaricare e cancellare i tuoi dati, ritirare il consenso e opporti al trattamento. Quasi tutto si fa da soli con i pulsanti di questa pagina. Puoi anche rivolgerti al Garante per la protezione dei dati personali (garanteprivacy.it) o all'autorità del tuo paese.")}</p>`],
  [T("Età"),`<p>${T("Dai 16 anni puoi usare MyAstro da solo. Sotto i 16 serve il consenso di un genitore o di chi ne fa le veci. La sezione sull'intimità di coppia è riservata a chi ha compiuto 18 anni.")}</p>`],
  [T("Lo spirito di MyAstro"),`<p>${T("MyAstro accompagna un cammino personale e spirituale. Per la salute, la legge e il denaro affidati anche a medici, psicologi e professionisti: le letture non li sostituiscono. In un momento difficile parla con qualcuno di cui ti fidi o chiama il 112.")}</p>`],
  [T("Aggiornamenti"),`<p>${T("Se questa informativa cambia in modo importante te lo diciamo dentro l'app e ti chiediamo di nuovo il consenso.")} ${T("Ultimo aggiornamento:")} ${esc(new Date((CF.aggiornata||"2026-12-22")+"T12:00:00").toLocaleDateString(LOC(),{day:"numeric",month:"long",year:"numeric"}))}.</p>`]];
  return `<div class="lg-testo">${sez.map(([h,b])=>`<h3>${h}</h3>${b}`).join("")}</div>`; }
function apri(){ return MA.foglio(`<div class="eyebrow">${T("Privacy e dati")}</div><h2>${T("Come trattiamo i tuoi dati")}</h2>${breve()}${testo()}`,{nome:T("Informativa sulla privacy"),cls:"lg-foglio"}); }

/* ---------- le spunte del consenso (benvenuto e richiesta a chi c'era già) ---------- */
function spunte(nome,nascita,gia){ const g=serveGenitore(nascita);
  return `<div class="lg-consenso"><label class="lg-spunta"><input type="checkbox" id="lg-ok"${gia?" checked":""}><span>${T("Ho letto")} <button type="button" id="lg-leggi">${T("l'informativa sulla privacy")}</button> ${T("e acconsento all'uso della mia data di nascita e delle mie risposte, che possono riguardare convinzioni e vita affettiva, per creare i contenuti su misura per me.")}</span></label>
   ${g?`<label class="lg-spunta"><input type="checkbox" id="lg-gen"${gia&&genitoreOk()?" checked":""}><span>${T("Sono un genitore o chi ne fa le veci e acconsento all'uso di MyAstro da parte di")} ${esc(nome||T("questa persona"))}, ${T("che ha meno di 16 anni.")}</span></label>`:""}
   <p class="lg-manca" id="lg-manca" role="alert" hidden></p></div>`; }
function controlla(r){ const ok=$("#lg-ok",r), gen=$("#lg-gen",r), m=$("#lg-manca",r);
  if(ok&&!ok.checked){ m.textContent=T("Per entrare serve il tuo consenso: metti la spunta qui sopra."); m.hidden=false; ok.focus(); return false; }
  if(gen&&!gen.checked){ m.textContent=T("Sotto i 16 anni serve la spunta di un genitore."); m.hidden=false; gen.focus(); return false; }
  registra(!!gen); return true; }
function legaSpunte(r){ const l=$("#lg-leggi",r); if(l) l.onclick=e=>{ e.preventDefault(); apri(); }; r.querySelectorAll(".lg-spunta input").forEach(i=>i.addEventListener("change",()=>{ const m=$("#lg-manca",r); if(m) m.hidden=true; })); }

/* nel benvenuto: le spunte compaiono nell'ultimo passo, prima di "Entra nel cielo" */
const ab=A.benvenuto; A.benvenuto=function(a){ ab&&ab(a); const onb=$("#onb"); if(!onb) return; let nome=(U.S().profile||{}).name||"", nascita=(U.S().profile||{}).birth||"";
  const guarda=()=>{ const v=$("#o-v",onb); if(v){ if(v.type==="date"){ if(v.value) nascita=v.value; v.addEventListener("input",()=>{ nascita=v.value; }); } else { if(v.value) nome=v.value.trim(); v.addEventListener("input",()=>{ nome=v.value.trim(); }); } }
    const go=$("#o-go",onb); if(go&&!$(".lg-consenso",onb)){ go.closest(".row").insertAdjacentHTML("beforebegin",spunte(nome,nascita,accettato())); legaSpunte(onb); if(MA.lingua&&MA.lingua.walk) MA.lingua.walk($(".lg-consenso",onb)); } };
  guarda(); new MutationObserver(guarda).observe(onb,{childList:true});
  onb.addEventListener("click",e=>{ if(e.target.closest&&e.target.closest("#o-go")&&!controlla(onb)){ e.stopPropagation(); e.preventDefault(); } },true); };

/* chi usava già MyAstro: una sola richiesta, alla prima apertura */
function chiedi(){ if(!U.S().profile||$(".lg-fisso")) return; const p=U.S().profile, g=serveGenitore();
  if(accettato()&&(!g||genitoreOk())) return;
  const f=MA.foglio(`<div class="eyebrow">${T("Una cosa prima di continuare")}</div><h2>${T("I tuoi dati restano tuoi")}</h2>${breve()}${spunte(p.name,p.birth,false)}<button class="btn gold" id="lg-va" type="button">${T("Continua")}</button>`,{fisso:true,nome:T("Privacy e consenso"),cls:"lg-fisso"});
  legaSpunte(f.el); f.q("#lg-va").onclick=()=>{ if(controlla(f.el)) f.chiudi(); }; }
function quandoPronto(){ if($(".x-intro")){ setTimeout(quandoPronto,600); return; } chiedi(); }
setTimeout(quandoPronto,1400);
addEventListener("ma:dati",()=>setTimeout(chiedi,400));

/* senza profilo le pagine non si aprono: i collegamenti alla privacy aprono il foglio */
document.addEventListener("click",e=>{ const a=e.target.closest&&e.target.closest('a[href="#/privacy"]'); if(a&&!U.S().profile){ e.preventDefault(); apri(); } },true);

/* ---------- sezione per adulti: si apre solo a 18 anni compiuti (anche il partner, se c'è) ---------- */
function minore(){ const e=eta(); if(e!==null&&e<ETA_ADULTI) return true; const pe=anni((U.S().partner||{}).birth); return pe!==null&&pe<ETA_ADULTI; }
const pi=P.intimita, ai=A.intimita;
if(pi){ P.intimita=a=>minore()?`${U.hero(T("Solo per adulti"),T("Intimità di coppia"),T("Questa parte di MyAstro si apre quando tu e il tuo partner avete compiuto 18 anni."))}
   <div class="reveal lg-chiuso"><div class="rg">☽</div><h2>${T("Torna tra qualche anno")}</h2><p class="muted">${T("Nel frattempo trovi tutto il resto: la coppia, la fiducia, i test e i giochi insieme.")}</p><a class="btn gold" href="#/coppia">${T("Vai alla coppia")}</a></div>`:pi(a);
  A.intimita=a=>{ if(minore()){ const s=U.S(); if(s.adult){ s.adult=false; U.save(); } return; } ai&&ai(a); }; }
function nascondiAdulti(){ if(!minore()) return; U.NAV.forEach(g=>{ const i=g[1].findIndex(x=>x[0]==="intimita"); if(i>=0) g[1].splice(i,1); }); }
nascondiAdulti();

/* ---------- pagina "Privacy e dati" ---------- */
const NOMI={"myastro.v1":"Profilo, diario, test e progressi","myastro.palm":"Lettura della mano (solo misure, nessuna foto)","myastro.bauli":"Bauli e collezione","myastro.legale":"Consensi","myastro.conto":"Chiave del conto e stato del salvataggio","myastro.dev":"Impostazioni di questo telefono","ma27.lang":"Lingua","ma27.rapidi":"I tasti scelti per la Home","ma27.usi":"Le sezioni che apri di più","ma27.motion":"Luci e animazioni"};
function tabella(){ const r=[]; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(/^(myastro|ma27)/.test(k)) r.push([k,(localStorage.getItem(k)||"").length]); }
  r.sort((a,b)=>b[1]-a[1]); const kb=n=>n<1024?n+" B":(n/1024).toFixed(1).replace(".",",")+" KB";
  return `<table class="lg-chiavi"><tbody>${r.map(([k,n])=>`<tr><td><b>${esc(T(NOMI[k]||k))}</b></td><td>${kb(n)}</td></tr>`).join("")}</tbody></table>`; }
P.privacy=()=>{ const o=leggi(), s=K.stato(), e=eta();
  return `${U.hero(T("Privacy e dati"),T("I tuoi dati restano tuoi"),T("Che cosa salviamo, dove, per quanto tempo e come puoi riprenderti tutto. Senza pubblicità e senza tracciamento."))}
 <div class="panel"><h2>${T("In breve")}</h2>${breve()}</div>
 <div class="panel"><h2>${T("Le tue scelte")}</h2>
   <div class="ct-scelta"><div><b>${T("Consenso")}</b><p class="muted">${o.ok?T("Dato il")+" "+new Date(o.quando||Date.now()).toLocaleDateString(LOC(),{day:"numeric",month:"long",year:"numeric"})+(o.genitore?". "+T("Con il consenso di un genitore."):"."):T("Non ancora dato.")}</p></div><button class="btn ghost" id="lg-leggi2" type="button">${T("Rileggi l'informativa")}</button></div>
   <div class="ct-scelta"><div><b>${T("Salvataggio online")}</b><p class="muted">${s.attivo?T("Attivo, cifrato con la tua chiave."):T("Spento: i dati sono solo su questo telefono.")}</p></div><a class="btn ghost" href="#/conto">${T("Conto e salvataggio")}</a></div>
   <div class="ct-scelta"><div><b>${T("Notifica del giorno")}</b><p class="muted">${MA.avviso&&MA.avviso.stato().on?T("Attiva."):T("Spenta.")}</p></div><a class="btn ghost" href="#/mattino">${T("Il mio mattino")}</a></div>
   <div class="ct-scelta"><div><b>${T("Sezione per adulti")}</b><p class="muted">${e===null?"":minore()?T("Chiusa fino ai 18 anni."):U.S().adult?T("Aperta su tua conferma."):T("Chiusa finché non la apri tu.")}</p></div>${!minore()&&U.S().adult?`<button class="btn ghost" id="lg-ad" type="button">${T("Chiudila")}</button>`:""}</div></div>
 <div class="panel"><h2>${T("Che cosa c'è su questo telefono")}</h2><p class="muted">${T("Tutto quello che MyAstro ha salvato qui, voce per voce.")}</p>${tabella()}
   <div class="ct-row"><button class="btn ghost" id="lg-exp" type="button">${T("Scarica i miei dati")}</button><button class="btn ghost ct-rosso" id="lg-via" type="button">${T("Cancella tutto")}</button></div>
   <p class="muted ct-fine">${T("Cancellare tutto ritira anche il consenso ed elimina il salvataggio online e l'iscrizione alla notifica.")}</p></div>
 <div class="panel"><h2>${T("L'informativa completa")}</h2>${testo()}</div>`; };
A.privacy=()=>{ $("#lg-leggi2").onclick=apri; $("#lg-exp").onclick=()=>{ K.esporta(); toast(T("Copia scaricata")); };
  const ad=$("#lg-ad"); if(ad) ad.onclick=()=>{ U.S().adult=false; U.save(); U.route(); };
  MA.dueTocchi($("#lg-via"),async b=>{ b.disabled=true; try{ await K.eliminaTutto(true); }catch(e){ toast(K.ERR[e.codice]||K.ERR.rete); b.disabled=false; return; } location.hash="#/benvenuto"; location.reload(); },T("Cancellare tutto? Tocca ancora")); };
const g=U.NAV.find(x=>x[1].some(i=>i[0]==="conto"))||U.NAV[0];
if(!g[1].some(i=>i[0]==="privacy")) g[1].splice(g[1].findIndex(i=>i[0]==="conto")+1,0,["privacy","","Privacy e dati"]);
MA.FEATX=Object.assign(MA.FEATX||{},{privacy:["In breve","Le tue scelte","Che cosa c'è su questo telefono|su questo telefono","L'informativa completa|informativa completa"]});
if(MA.IMG&&!MA.IMG.privacy) MA.IMG.privacy=MA.IMG.anima||MA.IMG.default;

MA.legale={eta,anni,adulto,minore,accettato,stato:leggi,apri,ETA_SOLI,ETA_ADULTI};
})();
