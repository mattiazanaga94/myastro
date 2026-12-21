/* ===== MyAstro Live – multiplayer in tempo reale fino a 6 dispositivi (PeerJS / WebRTC, gratuito, senza account) ===== */
(function(){
const L = MA.live = {peer:null, conns:[], host:false, code:null, me:null, st:null, onUpdate:()=>{}, onTap:()=>{}, onFx:()=>{}};
const PEER_SRC="js/vendor/peerjs.min.js", PEER_CDN="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
function add(src){ return new Promise((ok,ko)=>{ const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=ko; document.head.appendChild(s); }); }
function loadPeer(){ if(window.Peer) return Promise.resolve(); return add(PEER_SRC).catch(()=>add(PEER_CDN)).catch(()=>{ throw new Error("Serve una connessione internet"); }); }
const newCode=()=>Array.from({length:5},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random()*32)]).join("");
const blank=()=>({players:[],answers:{},game:null,chat:[],v:0});
const COLORS=["#e6d9bd","#e7a6a1","#9cc3e6","#a9cf9e","#c6a9e6","#e6bf8a"];
L.color=id=>{ const i=(L.st?.players||[]).findIndex(p=>p.id===id); return COLORS[(i<0?0:i)%COLORS.length]; };
function out(m){ L.conns.forEach(c=>{ try{ c.open&&c.send(m); }catch(e){} }); }
const RK="myastro.room";
const keep=()=>{ try{ if(L.code) sessionStorage.setItem(RK,JSON.stringify({code:L.code,host:L.host,st:L.host?L.st:null})); }catch(e){} };
L.saved=()=>{ try{ return JSON.parse(sessionStorage.getItem(RK)||"null"); }catch(e){ return null; } };
function broadcast(){ L.st.v++; out({t:"state",st:L.st}); keep(); L.onUpdate(); }
function apply(msg){ // eseguito solo dall'host: è l'unica fonte di verità
  const st=L.st; if(!st) return;
  if(msg.t==="ping"){ const p=st.players.find(p=>p.id===msg.id); if(p){ p.seen=Date.now(); if(!p.on){ p.on=true; broadcast(); } } return; }
  if(msg.t==="tap"||msg.t==="fx"){ out(msg); (msg.t==="tap"?L.onTap:L.onFx)(msg); return; }
  if(msg.t==="hello"){ const ex=st.players.find(p=>p.id===msg.p.id); if(ex) Object.assign(ex,msg.p,{on:true,seen:Date.now()}); else if(st.players.length<6) st.players.push({...msg.p,on:true,seen:Date.now()}); else return; }
  if(msg.t==="ans"){ (st.answers[msg.id]=st.answers[msg.id]||{})[msg.k]=msg.v; }
  if(msg.t==="game"){ st.game=msg.g; st.answers={}; }
  if(msg.t==="gset"&&st.game){ Object.assign(st.game,msg.s); }
  if(msg.t==="chat"){ st.chat.push({id:msg.id,n:msg.n,txt:String(msg.txt).slice(0,300),ts:Date.now()}); st.chat=st.chat.slice(-60); }
  if(msg.t==="bye"){ const p=st.players.find(p=>p.id===msg.id); if(p) p.on=false; }
  broadcast(); }
L.send=msg=>{ if(L.host) apply(msg); else { try{ L.conns[0]?.open&&L.conns[0].send(msg); }catch(e){} } };
L.myId=()=>{ let id=sessionStorage.getItem("myastro.pid"); if(!id){ id=Math.random().toString(36).slice(2,10); sessionStorage.setItem("myastro.pid",id); } return id; };
/* battito: chi si disconnette senza salutare (telefono in tasca, rete persa) viene segnato come assente e può rientrare */
let hb=null, lastRx=0, retry=0, left=false;
function beat(){ clearInterval(hb); hb=setInterval(()=>{ if(!L.peer) return;
  if(L.host){ const now=Date.now(); let ch=false; L.st.players.forEach(p=>{ if(p.id!==L.me.id&&p.on&&now-(p.seen||0)>16000){ p.on=false; ch=true; } }); out({t:"ping"}); if(ch) broadcast(); }
  else { L.send({t:"ping",id:L.me.id}); if(L.st&&Date.now()-lastRx>16000) lost(); } },5000); }
let rec=false;
function lost(){ if(left||L.host||!L.code||rec) return; rec=true; retry=0; L.status="Connessione persa, mi ricollego…"; L.onUpdate();
  try{ L.peer&&L.peer.destroy(); }catch(e){} L.peer=null; const code=L.code, me=L.me;
  const go=()=>{ if(left){ rec=false; return; } L.join(code,me).then(()=>{ rec=false; L.status=""; L.onUpdate(); }).catch(()=>{ if(left){ rec=false; return; }
    if(++retry<5) setTimeout(go,2500); else { rec=false; L.status="La stanza non risponde più: forse chi l'ha creata è uscito. Creane una nuova."; L.st=null; L.code=null; sessionStorage.removeItem(RK); L.onUpdate(); } }); };
  setTimeout(go,1200); }
L.create=async(me,code,st0)=>{ await loadPeer(); left=false; L.me=me; L.host=true; L.st=st0||blank(); L.code=code||newCode(); L.status="";
  if(st0) st0.players.forEach(p=>{ if(p.id!==me.id) p.on=false; });
  const tryOpen=n=>new Promise((ok,ko)=>{ const peer=new Peer("myastro-"+L.code); L.peer=peer; let done=false;
   peer.on("open",()=>{ done=true; apply({t:"hello",p:me}); beat(); ok(L.code); });
   peer.on("error",e=>{ if(done) return; try{ peer.destroy(); }catch(x){} if(e&&e.type==="unavailable-id"&&n>0&&code) setTimeout(()=>tryOpen(n-1).then(ok,ko),3000); else ko(e); });
   peer.on("disconnected",()=>{ try{ peer.reconnect(); }catch(e){} });
   peer.on("connection",c=>{ L.conns.push(c); let pid=null; c.on("data",m=>{ if(m&&m.t==="hello") pid=m.p.id; if(m&&m.t==="ping"&&!pid) pid=m.id; apply(m); }); c.on("open",()=>c.send({t:"state",st:L.st}));
     c.on("close",()=>{ L.conns=L.conns.filter(x=>x!==c); if(pid) apply({t:"bye",id:pid}); }); }); });
  return tryOpen(st0?6:0); };
L.join=async(code,me)=>{ await loadPeer(); left=false; L.me=me; L.host=false; L.code=code.toUpperCase().trim();
  return new Promise((ok,ko)=>{ const peer=new Peer(); L.peer=peer; let done=false;
   peer.on("open",()=>{ const c=peer.connect("myastro-"+L.code,{reliable:true}); L.conns=[c];
    const to=setTimeout(()=>{ if(!done){ done=true; try{ peer.destroy(); }catch(e){} ko(new Error("Stanza non trovata: controlla il codice o chiedi un nuovo invito")); } },12000);
    c.on("open",()=>{ if(done&&L.peer!==peer) return; done=true; clearTimeout(to); lastRx=Date.now(); c.send({t:"hello",p:me}); keep(); beat(); ok(); });
    c.on("data",m=>{ if(left||L.peer!==peer) return; lastRx=Date.now(); if(m.t==="state"){ L.st=m.st; const h=m.st.players[0]; L.status=h&&!h.on?h.name+" (chi ha creato la stanza) è uscito: aspettiamo che rientri…":""; L.onUpdate(); } else if(m.t==="tap") L.onTap(m); else if(m.t==="fx") L.onFx(m); });
    c.on("close",()=>{ if(L.peer===peer&&!rec) lost(); }); });
   peer.on("error",e=>{ if(!done){ done=true; try{ peer.destroy(); }catch(x){} ko(e); } }); }); };
L.leave=()=>{ left=true; clearInterval(hb); try{ L.send({t:"bye",id:L.me?.id}); }catch(e){} const p=L.peer; setTimeout(()=>{ try{ p&&p.destroy(); }catch(e){} },300);
  sessionStorage.removeItem(RK); Object.assign(L,{peer:null,conns:[],host:false,code:null,st:null,status:""}); };
/* rientro automatico se la pagina è stata ricaricata o il telefono è andato in pausa */
L.resume=me=>{ const r=L.saved(); if(!r||L.peer) return null; L.status="Rientro nella stanza "+r.code+"…";
  return (r.host&&r.st?L.create(me,r.code,r.st):L.join(r.code,me)).then(()=>{ L.status=""; L.onUpdate(); }).catch(()=>{ sessionStorage.removeItem(RK); L.status="La stanza "+r.code+" non è più disponibile."; L.st=null; L.code=null; L.onUpdate(); }); };
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible"&&!L.host&&L.code&&!left&&Date.now()-lastRx>8000) lost(); });
})();
