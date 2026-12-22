/* ===== MyAstro · Vivo: il tuo anno sotto le stelle =====
   Il riepilogo dell'anno: una storia a tutto schermo, da sfogliare con un tocco, fatta solo di ciò che è successo davvero
   in questa app (giorni, carte, letture, silenzi, sogni, la coppia, la guida, i sigilli). Alla fine, un'immagine da condividere.
   Nessun numero è inventato: quello che non c'è, non viene mostrato. */
(function(){
const U=MA.ui, esc=U.esc, V=MA.vivo, $=V.$, $$=V.$$;
const MESI=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
const PY={1:["L'inizio","Si semina. Quello che cominci adesso ha nove anni davanti a sé: scegli con cura il primo passo."],
 2:["La pazienza","Ciò che hai seminato mette radici, sottoterra. È l'anno dei legami e delle alleanze, non della fretta."],
 3:["La voce","Creare, mostrarsi, ritrovare leggerezza: quello che hai dentro chiede di uscire e di essere visto."],
 4:["Le fondamenta","Casa, lavoro, corpo, abitudini: mattone su mattone si costruisce ciò che deve durare."],
 5:["Il cambiamento","Svolte, viaggi, libertà: la vita apre una finestra e l'aria cambia. Lasciala entrare."],
 6:["La cura","Famiglia, amore, responsabilità scelte: è l'anno in cui ci si prende cura e ci si lascia curare."],
 7:["Il raccoglimento","Studio, silenzio, domande grandi: meno fuori, più dentro. Le risposte arrivano a chi rallenta."],
 8:["Il raccolto","Forza, risultati, questioni concrete: ciò che hai costruito chiede di essere riconosciuto."],
 9:["Il compimento","Si chiude un ciclo di nove anni: si ringrazia, si lascia andare, si fa spazio a ciò che verrà."]};
const one=n=>{ n=+n||0; while(n>9) n=String(n).split("").reduce((a,b)=>a+ +b,0); return n; };
const pl=(n,a,b)=>n===1?a:b;

/* ---------- quali anni hanno qualcosa da raccontare ---------- */
function years(){ const S=U.S(), set=new Set(Object.keys(V.st().y||{}));
  (S.diary||[]).concat(S.dreams||[]).forEach(e=>{ if(e&&e.d) set.add(String(e.d).slice(0,4)); });
  set.add(String(new Date().getFullYear())); return [...set].filter(y=>/^\d{4}$/.test(y)).sort(); }
function pick(arg){ const ys=years(), now=new Date(), cur=String(now.getFullYear()), prev=String(now.getFullYear()-1);
  if(arg&&ys.includes(arg)) return arg;
  if(now.getMonth()===0&&ys.includes(prev)&&Object.keys(((V.st().y||{})[prev]||{}).d||{}).length) return prev;
  return cur; }

/* ---------- i numeri veri dell'anno ---------- */
function data(yr){ const S=U.S(), v=V.st(), Y=(v.y||{})[yr]||{d:{},n:{},c:{}}, n=Y.n||{}, in_=e=>e&&e.d&&String(e.d).slice(0,4)===yr;
  const keys=Object.keys(Y.d||{}).map(k=>yr+"-"+k).sort();
  const D={yr,name:(S.profile&&S.profile.name)||"",days:keys.length,best:V.bestRun(keys),first:keys[0]||null,
    carte:(n.carta||0)+(n.cartag||0),leggi:n.lettura||0,medita:n.meditazione||0,oracoli:n.oracolo||0,giochi:(n.gioco||0)+(n.test||0),live:n.live||0,
    lune:Math.max(n.luna||0,(S.diary||[]).filter(in_).length),sogni:Math.max(n.sogno||0,(S.dreams||[]).filter(in_).length),
    sfide:n.sfida||0,arts:(Y.a||[]).length};
  /* i mesi */
  const mm=Array(12).fill(0); Object.keys(Y.d||{}).forEach(k=>mm[+k.slice(0,2)-1]++); D.mesi=mm; const top=Math.max(...mm); D.mese=top>0?mm.indexOf(top):-1;
  /* la Luna che ti chiama: in che segno era la Luna nei giorni in cui sei venuto */
  const ms={}; keys.forEach(k=>{ try{ const z=MA.signOf(MA.chart(V.parse(k)).pos.luna).z; ms[z.id]=(ms[z.id]||0)+1; }catch(e){} });
  const mk=Object.keys(ms).sort((a,b)=>ms[b]-ms[a])[0]; D.luna=mk&&keys.length>=5?{z:MA.zodiac.find(z=>z.id===mk),n:ms[mk]}:null;
  /* la carta che è tornata più volte */
  const ck=Object.keys(Y.c||{}).sort((a,b)=>Y.c[b]-Y.c[a])[0]; if(ck){ const c=U.deck.find(x=>x.id===ck); if(c) D.carta={c,n:Y.c[ck],diverse:Object.keys(Y.c).length}; }
  /* la coppia */
  const dd=(v.duo&&v.duo.d)||{}, dk=Object.keys(dd).filter(k=>k.slice(0,4)===yr&&dd[k].a!==undefined&&dd[k].b!==undefined&&dd[k].a!==""&&dd[k].b!=="").sort();
  D.duo={n:dk.length,best:V.bestRun(dk),other:(v.duo&&v.duo.other)||(S.partner&&S.partner.name)||""};
  if(S.profile&&S.partner&&S.partner.birth){ try{ D.aff=MA.compatScore(U.person(S.profile),U.person(S.partner)); D.partner=S.partner.name; }catch(e){} }
  /* la guida, i sigilli */
  if(v.g&&v.g.sp){ const L=V.level(v.xp), sp=V.SPECIES.find(x=>x.id===v.g.sp); D.guida={g:v.g,L,sp,eta:V.STAGES[V.stageOf(L)-1][1]}; }
  D.sigilli=V.seals?V.seals().filter(s=>String(s.date||"").slice(0,4)===yr||s.key.slice(0,4)===yr):[];
  /* l'anno che si apre, secondo la numerologia */
  if(S.profile&&S.profile.birth){ const [,m,d]=S.profile.birth.split("-").map(Number), nx=+yr+1, p=one(one(nx)+one(m)+one(d)); if(PY[p]) D.py={n:p,yr:nx,t:PY[p]}; try{ D.segno=U.person(S.profile).sign; D.z=MA.zodiac.find(z=>z.id===D.segno); }catch(e){} }
  D.tot=D.days+D.carte+D.leggi+D.medita+D.lune+D.sogni+D.duo.n+D.oracoli+D.giochi;
  return D; }
V.yearData=data;

/* ---------- le pagine della storia ---------- */
function slides(D){ const L=[], add=(h,html)=>L.push({h,html});
  const big=(n,l)=>`<div class="vv-st-n"><b>${n}</b><span>${l}</span></div>`;
  add(266,`<small>MyAstro</small><h2>Il tuo ${D.yr}<br><i>sotto le stelle</i></h2>${V.fregio('pic')}<p>${D.name?esc(D.name)+", questo":"Questo"} è il racconto di ciò che hai cercato, letto e sentito quest'anno. È fatto solo di cose vere: le tue.</p><em>Tocca per sfogliare</em>`);
  if(D.days) add(232,`<small>La tua presenza</small>${big(D.days,pl(D.days,"giorno","giorni"))}<p>${D.days===1?"Un giorno in cui hai alzato gli occhi al cielo. È da uno che si comincia.":"I giorni in cui, quest'anno, hai alzato gli occhi al cielo."}${D.best>1?` La tua serie più lunga: <b>${D.best} giorni di fila</b>.`:""}</p>${D.mese>=0&&D.days>=6?`<p class="dim">Il tuo mese più intenso è stato ${MESI[D.mese]}.</p>`:""}${D.days>=6?`<div class="vv-st-mesi">${D.mesi.map((x,i)=>`<i style="--p:${(x/Math.max(...D.mesi)).toFixed(2)}" class="${i===D.mese?"top":""}"><s></s><u>${MESI[i][0]}</u></i>`).join("")}</div>`:""}`);
  if(D.luna) add(250,`<small>La Luna che ti chiama</small><div class="vv-st-g">${D.luna.z.glyph}</div><h3>Luna in ${D.luna.z.name}</h3><p>Per ${D.luna.n} ${pl(D.luna.n,"volta","volte")} hai aperto queste pagine con la Luna in ${D.luna.z.name}: più che con ogni altro segno. Forse è lì che senti il bisogno di ascoltarti.</p>`);
  if(D.carte) add(312,`<small>Le carte</small>${D.carta?`<img class="vv-st-card" src="img/tarot/${D.carta.c.id}.jpg" alt="">`:""}${D.carta&&D.carta.n>1?`<h3>${esc(D.carta.c.name)}</h3><p>È la carta che ti ha cercato di più: è uscita <b>${D.carta.n} volte</b> su ${D.carte} carte girate. Quando una carta torna, ha ancora qualcosa da dirti.</p><p class="dim">${esc(String(D.carta.c.up||"").split(/[.;]/)[0])}.</p>`:`${big(D.carte,pl(D.carte,"carta girata","carte girate"))}<p>${D.carta?`Tra queste, ${esc(D.carta.c.name)}. `:""}Ogni carta è stata una domanda che hai avuto il coraggio di fare.</p>`}`);
  if(D.leggi||D.medita) add(172,`<small>Parole e silenzio</small><div class="vv-st-two">${D.leggi?big(D.leggi,pl(D.leggi,"minuto di lettura","minuti di lettura")):""}${D.medita?big(D.medita,pl(D.medita,"minuto di silenzio","minuti di silenzio")):""}</div><p>${D.leggi&&D.medita?"Hai nutrito la mente e poi l'hai lasciata riposare. È così che le cose lette diventano tue.":D.leggi?"Tempo passato a capire da dove vengono i simboli che ami. Niente di ciò che si impara va perduto.":"Tempo in cui non hai fatto niente, e proprio per questo è successo qualcosa."}</p>`);
  if(D.lune||D.sogni) add(250,`<small>Quello che hai affidato alla notte</small><div class="vv-st-two">${D.lune?big(D.lune,pl(D.lune,"pagina del diario della Luna","pagine del diario della Luna")):""}${D.sogni?big(D.sogni,pl(D.sogni,"sogno custodito","sogni custoditi")):""}</div><p>Le hai scritte per te. Rileggile, ogni tanto: raccontano chi stavi diventando.</p>`);
  if(D.oracoli||D.giochi) add(62,`<small>Domande e scoperte</small><div class="vv-st-two">${D.oracoli?big(D.oracoli,pl(D.oracoli,"oracolo interrogato","oracoli interrogati")):""}${D.giochi?big(D.giochi,pl(D.giochi,"gioco o test","giochi e test")):""}</div><p>Ogni volta hai scoperto un pezzo di te, o di chi ti sta accanto.</p>`);
  if(D.aff||D.duo.n||D.sfide) add(8,`<small>In due</small>${D.aff?big(D.aff+"%",`affinità con ${esc(D.partner)}`):""}${D.duo.n?`<p>Avete risposto insieme a <b>${D.duo.n} ${pl(D.duo.n,"domanda","domande")}</b>${D.duo.best>1?`, con una serie di ${D.duo.best} giorni di fila`:""}. ${D.duo.n>=7?"Giorno dopo giorno, avete scelto di esserci.":"È così che ci si conosce di nuovo."}</p>`:""}${D.sfide?`<p>${D.sfide} ${pl(D.sfide,"sfida di coppia vissuta","sfide di coppia vissute")}.</p>`:""}${!D.duo.n&&!D.sfide?`<p>Le stelle vi guardano insieme. Il resto lo scrivete voi, ogni giorno.</p>`:""}`);
  if(D.guida) add(D.guida.sp.h,`<small>Chi ti ha accompagnato</small><div class="vv-st-cr">${V.creature({sp:D.guida.g.sp,level:D.guida.L,eq:D.guida.g.eq,veste:D.guida.g.ve})}</div><h3>${esc(D.guida.g.name)}</h3><p>${V.cap(D.guida.sp.n)}, livello ${D.guida.L}: oggi è ${({"Scintilla":"ancora una scintilla","Costellazione":"una costellazione","Forma di luce":"una forma di luce","Presenza":"una presenza","Radiosa":"radiosa"})[D.guida.eta]||D.guida.eta.toLowerCase()}. È cresciuta con ogni cosa che hai fatto qui, e ti aspetta ogni giorno.</p>`);
  if(D.sigilli.length) add(112,`<small>Le stagioni che hai onorato</small><div class="vv-st-sig">${D.sigilli.map(s=>V.sigil(MA.zodiac.find(z=>z.id===s.sign),true)).join("")}</div><p>${D.sigilli.length} ${pl(D.sigilli.length,"sigillo","sigilli")}: ${D.sigilli.map(s=>MA.zodiac.find(z=>z.id===s.sign).name).join(", ")}. Hai camminato accanto al Sole, segno dopo segno.</p>`);
  if(D.py) add(38,`<small>L'anno che si apre</small>${big(D.py.n,"il tuo anno personale "+D.py.yr)}<h3>${D.py.t[0]}</h3><p>${D.py.t[1]}</p><p class="dim">Secondo la numerologia: giorno e mese di nascita, sommati all'anno che viene.</p>`);
  add(266,`<small>${D.yr}</small><h2>Grazie<br><i>di averlo vissuto qui</i></h2><p>${D.tot>12?"Portalo con te, o mostralo a chi vuoi bene.":"Il tuo racconto è appena cominciato: ogni giorno che torni, aggiunge una riga."}</p>${V.fregio('pic')}<div class="vv-st-end"><button class="btn gold" data-share>Condividi il tuo anno</button><button class="btn ghost" data-save>Salva l'immagine</button><button class="vv-link" data-close>Chiudi</button></div>`);
  return L; }

/* ---------- la storia a tutto schermo ---------- */
let closeStory=null;
function story(D){ if(closeStory) closeStory(); const L=slides(D); let i=0, dead=false;
  const ov=document.createElement("div"); ov.className="vv-story"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label","Il tuo "+D.yr);
  ov.innerHTML=`<div class="vv-st-bars">${L.map(()=>"<i></i>").join("")}</div><button class="vv-st-x" aria-label="Chiudi">Chiudi</button><div class="vv-st-stage"></div><button class="vv-st-prev" aria-label="Indietro"></button><button class="vv-st-next" aria-label="Avanti"></button>`;
  document.body.appendChild(ov); document.documentElement.classList.add("prat-open"); V.cornice(ov,true);
  const stage=$(".vv-st-stage",ov), bars=$$(".vv-st-bars i",ov);
  const show=(n,dir)=>{ i=Math.max(0,Math.min(L.length-1,n)); const s=L[i]; ov.style.setProperty("--h",s.h); bars.forEach((b,k)=>b.className=k<i?"done":k===i?"now":"");
    stage.innerHTML=`<div class="vv-st-s ${dir<0?"back":""}">${s.html}</div>`; V.mountCreatures&&V.mountCreatures(stage);
    $$("img",stage).forEach(im=>im.onerror=()=>im.remove()); ov.classList.toggle("last",i===L.length-1); ov.classList.toggle("first",i===0);
    V.sfx(i===L.length-1?"magic":"swish"); bind(); };
  const close=()=>{ if(dead) return; dead=true; document.removeEventListener("keydown",key); ov.classList.remove("on"); document.documentElement.classList.remove("prat-open"); setTimeout(()=>ov.remove(),350); closeStory=null; };
  const key=e=>{ if(e.key==="Escape") close(); else if(e.key==="ArrowRight"||e.key===" ") show(i+1,1); else if(e.key==="ArrowLeft") show(i-1,-1); };
  const bind=()=>{ const sh=$("[data-share]",stage), sv=$("[data-save]",stage), cl=$("[data-close]",stage);
    if(cl) cl.onclick=close;
    if(sh) sh.onclick=async()=>{ sh.disabled=true; const f=await image(D); sh.disabled=false; const text=`Il mio ${D.yr} sotto le stelle, su MyAstro. Scopri il tuo:`, url=location.href.split("#")[0];
      const r=await V.share({title:"Il mio "+D.yr,text,url,file:f||undefined}); if(r==="fallback"){ if(f) download(f); else if(await V.copy(text+" "+url)) U.toast("Collegamento copiato"); } };
    if(sv) sv.onclick=async()=>{ sv.disabled=true; const f=await image(D); sv.disabled=false; if(f) download(f); else U.toast("Non riesco a creare l'immagine su questo telefono"); }; };
  $(".vv-st-x",ov).onclick=close; $(".vv-st-next",ov).onclick=()=>{ if(i<L.length-1) show(i+1,1); }; $(".vv-st-prev",ov).onclick=()=>show(i-1,-1);
  document.addEventListener("keydown",key); MA.onLeave&&MA.onLeave(close); closeStory=close;
  requestAnimationFrame(()=>ov.classList.add("on")); show(0,1); }
function download(f){ try{ const a=document.createElement("a"); a.href=URL.createObjectURL(f); a.download=f.name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },900); U.toast("Immagine salvata"); }catch(e){ U.toast("Salvataggio non riuscito"); } }

/* ---------- l'immagine da condividere (1080 × 1920) ---------- */
async function image(D){ try{ if(document.fonts&&document.fonts.load) await Promise.all([document.fonts.load('italic 500 60px "Bodoni Moda"'),document.fonts.load('500 60px "Bodoni Moda"'),document.fonts.load('700 60px "Bodoni Moda"'),document.fonts.load('500 30px "Instrument Sans"')]); }catch(e){}
  try{ const W=1080,H=1920,c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d"), hue=D.guida?D.guida.sp.h:266;
  const SER='"Bodoni Moda",Didot,Georgia,serif', SAN='"Instrument Sans",Helvetica,Arial,sans-serif';
  const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#04050d"); g.addColorStop(.42,`hsl(${hue} 44% 13%)`); g.addColorStop(1,"#04050d"); x.fillStyle=g; x.fillRect(0,0,W,H);
  const r1=x.createRadialGradient(W/2,720,30,W/2,720,640); r1.addColorStop(0,"rgba(255,214,170,.30)"); r1.addColorStop(1,"rgba(255,214,170,0)"); x.fillStyle=r1; x.fillRect(0,0,W,H);
  const rnd=V.rng("anno"+D.yr+D.name); for(let k=0;k<260;k++){ x.globalAlpha=.2+rnd()*.75; x.fillStyle="#fff"; x.beginPath(); x.arc(rnd()*W,rnd()*H,rnd()*1.8+.3,0,7); x.fill(); } x.globalAlpha=1;
  if(window.Path2D&&V.ORN){ x.save(); x.strokeStyle="rgba(255,217,174,.8)"; x.lineCap="round";
    [[40,40,1,1],[W-40,40,-1,1],[W-40,H-40,-1,-1],[40,H-40,1,-1]].forEach(([tx,ty,sx,sy])=>{ x.save(); x.translate(tx,ty); x.scale(sx*2.1,sy*2.1); V.ORN.canto.forEach(([d,w])=>{ x.lineWidth=w; x.stroke(new Path2D(d)); }); x.restore(); });
    const fr=(cy,k)=>{ [1,-1].forEach(m=>{ x.save(); x.translate(W/2,cy); x.scale(m*k,k); x.translate(-160,-22); V.ORN.fregio.forEach(([d,w])=>{ x.lineWidth=w; x.stroke(new Path2D(d)); }); x.fillStyle="rgba(255,217,174,.9)"; x.beginPath(); x.arc(300,22,1.6,0,7); x.fill(); x.restore(); }); x.save(); x.translate(W/2,cy); x.scale(k,k); x.translate(-160,-22); x.lineWidth=1; x.stroke(new Path2D("M160 10l7 12-7 12-7-12z")); x.fillStyle="rgba(255,217,174,.9)"; x.fill(new Path2D("M160 16l3.5 6-3.5 6-3.5-6z")); x.restore(); };
    fr(480,1.5); fr(H-230,1.5); x.restore(); }
  x.textAlign="center"; x.fillStyle="#ffd9ae"; x.font=`500 38px ${SAN}`; x.fillText(D.name?`Il ${D.yr} di ${D.name}`.slice(0,40):"MyAstro",W/2,170);
  x.fillStyle="#f3eff9"; x.font=`500 112px ${SER}`; x.fillText("Il mio "+D.yr,W/2,300); x.font=`italic 500 92px ${SER}`; x.fillText("sotto le stelle",W/2,405);
  /* al centro: la guida, oppure il cerchio del segno */
  const cy=800; x.save(); x.strokeStyle="rgba(255,217,174,.35)"; x.lineWidth=2; x.beginPath(); x.arc(W/2,cy,290,0,7); x.stroke(); x.setLineDash([3,14]); x.beginPath(); x.arc(W/2,cy,318,0,7); x.stroke(); x.restore();
  const F=D.guida&&V.FORME&&V.FORME[D.guida.g.sp];
  if(F&&window.Path2D){ const s=460/512; x.save(); x.translate(W/2-230,cy-230); x.scale(s,s); const p=new Path2D(F), gg=x.createLinearGradient(0,0,512,512); gg.addColorStop(0,"#fff6e8"); gg.addColorStop(.55,"#ffd9ae"); gg.addColorStop(1,`hsl(${hue} 80% 76%)`);
    x.shadowColor="rgba(255,214,170,.8)"; x.shadowBlur=60; x.fillStyle=gg; x.globalAlpha=.94; x.fill(p); x.restore(); }
  else if(D.z){ x.fillStyle="#ffd9ae"; x.font=`400 300px "Apple Symbols","Segoe UI Symbol","Noto Sans Symbols 2","Noto Sans Symbols","DejaVu Sans",sans-serif`; x.textBaseline="middle"; x.fillText(D.z.glyph+"\uFE0E",W/2,cy+10); x.textBaseline="alphabetic"; }
  if(D.guida){ x.fillStyle="#c2bed6"; x.font=`400 36px ${SAN}`; x.fillText(`con ${D.guida.g.name}, ${String(D.guida.sp.n).toLowerCase()}`.slice(0,44),W/2,cy+378); }
  /* i numeri */
  const st=[[D.days,pl(D.days,"giorno sotto il cielo","giorni sotto il cielo")],[D.best>1?D.best:0,"giorni di fila"],[D.carte,pl(D.carte,"carta girata","carte girate")],[D.leggi,"minuti di lettura"],[D.medita,"minuti di silenzio"],[D.duo.n,pl(D.duo.n,"domanda a due","domande a due")],[D.sogni,pl(D.sogni,"sogno custodito","sogni custoditi")],[D.lune,"pagine di Luna"],[D.sigilli.length,pl(D.sigilli.length,"sigillo","sigilli")]].filter(a=>a[0]>0).slice(0,6);
  const cols=st.length>3?3:Math.max(1,st.length), rows=Math.ceil(st.length/cols), top=1290, cw=(W-120)/cols;
  st.forEach((a,k)=>{ const cx=60+cw*(k%cols)+cw/2, y=top+Math.floor(k/cols)*210; x.fillStyle="#f3eff9"; x.font=`700 104px ${SER}`; x.strokeStyle="#f3eff9"; x.lineWidth=2.4; x.lineJoin="round"; x.strokeText(String(a[0]),cx,y); x.fillText(String(a[0]),cx,y); x.fillStyle="#c2bed6"; x.font=`400 30px ${SAN}`; x.fillText(a[1],cx,y+50); });
  let y=top+rows*210-40; if(!st.length){ x.fillStyle="#c2bed6"; x.font=`italic 500 54px ${SER}`; x.fillText("Il mio racconto comincia adesso",W/2,top+40); y=top+140; }
  if(D.carta&&D.carta.n>1&&y<1660){ x.fillStyle="#ffd9ae"; x.font=`italic 500 44px ${SER}`; x.fillText(("La carta che mi ha cercato: "+D.carta.c.name).slice(0,48),W/2,y+30); }
  else if(D.py&&y<1660){ x.fillStyle="#ffd9ae"; x.font=`italic 500 44px ${SER}`; x.fillText(`Il mio ${D.py.yr}: ${D.py.t[0].toLowerCase()}`,W/2,y+30); }
  x.fillStyle="#f3eff9"; x.font=`500 56px ${SER}`; x.fillText("MyAstro",W/2,H-128); x.fillStyle="#ffd9ae"; x.font=`400 30px ${SAN}`; x.fillText(location.host+location.pathname.replace(/index\.html$/,"").replace(/\/$/,""),W/2,H-76);
  return await new Promise(res=>{ try{ c.toBlob(b=>res(b?new File([b],"il-mio-"+D.yr+".jpg",{type:"image/jpeg"}):null),"image/jpeg",.9); }catch(e){ res(null); } }); }catch(e){ return null; } }
V.yearImage=image;

/* ---------- la pagina ---------- */
U.P.anno=arg=>{ const yr=pick(arg), D=data(yr), ys=years(), now=new Date(), cur=String(now.getFullYear())===yr;
  const rows=[[D.days,pl(D.days,"giorno sotto il cielo","giorni sotto il cielo")],[D.best>1?D.best:0,"giorni di fila, la serie più lunga"],[D.carte,pl(D.carte,"carta girata","carte girate")],[D.leggi,pl(D.leggi,"minuto di lettura","minuti di lettura")],[D.medita,pl(D.medita,"minuto di silenzio","minuti di silenzio")],[D.oracoli,pl(D.oracoli,"oracolo interrogato","oracoli interrogati")],[D.giochi,pl(D.giochi,"gioco o test","giochi e test")],[D.lune,pl(D.lune,"pagina del diario della Luna","pagine del diario della Luna")],[D.sogni,pl(D.sogni,"sogno custodito","sogni custoditi")],[D.duo.n,pl(D.duo.n,"domanda a due","domande a due")],[D.sigilli.length,pl(D.sigilli.length,"sigillo di stagione","sigilli di stagione")]].filter(a=>a[0]>0);
  return `${U.hero("Il tuo anno",`Il tuo ${yr}<br>sotto le stelle`,D.tot>12?"Tutto quello che hai cercato, letto e sentito quest'anno, raccolto in un racconto da sfogliare e da condividere.":"Ogni giorno che passi qui lascia un segno. A fine anno diventa un racconto: il tuo.")}
  <div class="vv-anno">
   <div class="vv-an-open"><button class="btn gold" id="vv-an-go">${D.tot>12?"Apri il tuo "+yr:"Guarda come sta nascendo"}</button>${ys.length>1?`<div class="vv-chips">${ys.map(y=>`<button data-y="${y}" class="${y===yr?"on":""}">${y}</button>`).join("")}</div>`:""}</div>
   <section class="vv-sec"><h2>${cur?"Finora":"In breve"}</h2>${rows.length?`<div class="vv-an-rows">${rows.map(a=>`<div><b>${a[0]}</b><span>${a[1]}</span></div>`).join("")}</div>`:`<p class="vv-dim">Ancora nessun numero: comincia da una carta, da una pagina o da un respiro. Il racconto parte da lì.</p>`}
   ${D.first?`<p class="vv-dim vv-an-da">Il conto parte dal ${V.fmt(D.first)}, il primo giorno in cui questa pagina ha cominciato ad ascoltare. Tutto resta su questo telefono.</p>`:""}</section>
   <section class="vv-sec"><h2>Che cosa entra nel racconto</h2><ul class="vv-an-list"><li><a href="#/tarocchi"><b>Le carte</b><span>Quelle che giri, e quella che torna più spesso</span></a></li><li><a href="#/sapere"><b>Le letture</b><span>I minuti passati a leggere e a capire</span></a></li><li><a href="#/guida"><b>Il silenzio</b><span>I respiri con la tua guida e le meditazioni</span></a></li><li><a href="#/luna"><b>La Luna e i sogni</b><span>Le pagine che affidi alla notte</span></a></li><li><a href="#/duo"><b>La coppia</b><span>Le domande a due e i giorni di fila</span></a></li><li><a href="#/stagione"><b>Le stagioni</b><span>I sigilli dei segni che attraversi</span></a></li></ul></section>
  </div>`; };
U.A.anno=arg=>{ const yr=pick(arg); const go=$("#vv-an-go"); if(go) go.onclick=()=>{ V.sfx("open"); story(data(yr)); };
  $$(".vv-anno [data-y]").forEach(b=>b.onclick=()=>{ location.hash="#/anno/"+b.dataset.y; }); };
})();
