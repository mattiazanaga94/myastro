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
function broadcast(){ L.st.v++; out({t:"state",st:L.st}); L.onUpdate(); }
function apply(msg){ // eseguito solo dall'host: è l'unica fonte di verità
  const st=L.st;
  if(msg.t==="tap"||msg.t==="fx"){ out(msg); (msg.t==="tap"?L.onTap:L.onFx)(msg); return; }
  if(msg.t==="hello"){ const ex=st.players.find(p=>p.id===msg.p.id); if(ex) Object.assign(ex,msg.p,{on:true}); else if(st.players.length<6) st.players.push({...msg.p,on:true}); }
  if(msg.t==="ans"){ (st.answers[msg.id]=st.answers[msg.id]||{})[msg.k]=msg.v; }
  if(msg.t==="game"){ st.game=msg.g; st.answers={}; }
  if(msg.t==="gset"&&st.game){ Object.assign(st.game,msg.s); }
  if(msg.t==="chat"){ st.chat.push({id:msg.id,n:msg.n,txt:String(msg.txt).slice(0,300),ts:Date.now()}); st.chat=st.chat.slice(-60); }
  if(msg.t==="bye"){ const p=st.players.find(p=>p.id===msg.id); if(p) p.on=false; }
  broadcast(); }
L.send=msg=>{ if(L.host) apply(msg); else { try{ L.conns[0]?.open&&L.conns[0].send(msg); }catch(e){} } };
L.myId=()=>{ let id=sessionStorage.getItem("myastro.pid"); if(!id){ id=Math.random().toString(36).slice(2,10); sessionStorage.setItem("myastro.pid",id); } return id; };
L.create=async me=>{ await loadPeer(); L.me=me; L.host=true; L.st=blank(); L.code=newCode();
  return new Promise((ok,ko)=>{ L.peer=new Peer("myastro-"+L.code); L.peer.on("open",()=>{ apply({t:"hello",p:me}); ok(L.code); });
   L.peer.on("error",e=>ko(e));
   L.peer.on("connection",c=>{ L.conns.push(c); let pid=null; c.on("data",m=>{ if(m&&m.t==="hello") pid=m.p.id; apply(m); }); c.on("open",()=>c.send({t:"state",st:L.st}));
     c.on("close",()=>{ L.conns=L.conns.filter(x=>x!==c); if(pid) apply({t:"bye",id:pid}); }); }); }); };
L.join=async(code,me)=>{ await loadPeer(); L.me=me; L.host=false; L.code=code.toUpperCase().trim();
  return new Promise((ok,ko)=>{ L.peer=new Peer(); L.peer.on("open",()=>{ const c=L.peer.connect("myastro-"+L.code,{reliable:true}); L.conns=[c];
    const to=setTimeout(()=>ko(new Error("Stanza non trovata: controlla il codice o chiedi un nuovo invito")),12000);
    c.on("open",()=>{ clearTimeout(to); c.send({t:"hello",p:me}); ok(); });
    c.on("data",m=>{ if(m.t==="state"){ L.st=m.st; L.onUpdate(); } else if(m.t==="tap") L.onTap(m); else if(m.t==="fx") L.onFx(m); });
    c.on("close",()=>{ L.st=null; L.onUpdate(); }); });
   L.peer.on("error",e=>ko(e)); }); };
L.leave=()=>{ try{ L.send({t:"bye",id:L.me?.id}); L.peer?.destroy(); }catch(e){} Object.assign(L,{peer:null,conns:[],host:false,code:null,st:null}); };
})();
