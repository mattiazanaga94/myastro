/* ===== MyAstro Live – multiplayer in tempo reale su più dispositivi (PeerJS / WebRTC, gratuito, senza account) ===== */
(function(){
const L = MA.live = {peer:null, conns:[], host:false, code:null, me:null, st:null, onUpdate:()=>{}};
const PEER_SRC="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
function loadPeer(){ return new Promise((ok,ko)=>{ if(window.Peer) return ok(); const s=document.createElement("script"); s.src=PEER_SRC; s.onload=ok; s.onerror=()=>ko(new Error("Serve una connessione internet")); document.head.appendChild(s); }); }
const newCode=()=>Array.from({length:5},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random()*32)]).join("");
const blank=()=>({players:[],answers:{},cards:null,q:0,chat:[],activity:null});
function broadcast(){ L.conns.forEach(c=>c.open&&c.send({t:"state",st:L.st})); L.onUpdate(); }
function apply(msg,from){ // eseguito solo dall'host
  const st=L.st;
  if(msg.t==="hello"){ if(!st.players.find(p=>p.id===msg.p.id)) st.players.push(msg.p); if(st.players.length>6) st.players=st.players.slice(0,6); }
  if(msg.t==="ans"){ (st.answers[msg.id]=st.answers[msg.id]||{})[msg.q]=msg.v; }
  if(msg.t==="draw"){ st.cards=msg.cards; }
  if(msg.t==="q"){ st.q=msg.q; }
  if(msg.t==="act"){ st.activity=msg.a; }
  if(msg.t==="chat"){ st.chat.push({n:msg.n,txt:String(msg.txt).slice(0,300),ts:Date.now()}); st.chat=st.chat.slice(-60); }
  if(msg.t==="bye"){ st.players=st.players.filter(p=>p.id!==msg.id); }
  broadcast(); }
L.send=(msg)=>{ if(L.host) apply(msg); else L.conns[0]?.open && L.conns[0].send(msg); };
L.create=async(me)=>{ await loadPeer(); L.me=me; L.host=true; L.st=blank(); L.code=newCode();
  return new Promise((ok,ko)=>{ L.peer=new Peer("myastro-"+L.code); L.peer.on("open",()=>{ apply({t:"hello",p:me}); ok(L.code); });
   L.peer.on("error",e=>ko(e)); L.peer.on("connection",c=>{ L.conns.push(c); c.on("data",m=>apply(m)); c.on("open",()=>c.send({t:"state",st:L.st})); c.on("close",()=>{L.conns=L.conns.filter(x=>x!==c);}); }); }); };
L.join=async(code,me)=>{ await loadPeer(); L.me=me; L.host=false; L.code=code.toUpperCase().trim();
  return new Promise((ok,ko)=>{ L.peer=new Peer(); L.peer.on("open",()=>{ const c=L.peer.connect("myastro-"+L.code,{reliable:true}); L.conns=[c];
    const to=setTimeout(()=>ko(new Error("Stanza non trovata: controlla il codice")),12000);
    c.on("open",()=>{ clearTimeout(to); c.send({t:"hello",p:me}); ok(); }); c.on("data",m=>{ if(m.t==="state"){ L.st=m.st; L.onUpdate(); } }); c.on("close",()=>{ L.st=null; L.onUpdate(); }); });
   L.peer.on("error",e=>ko(e)); }); };
L.leave=()=>{ try{ L.send({t:"bye",id:L.me?.id}); L.peer?.destroy(); }catch(e){} Object.assign(L,{peer:null,conns:[],host:false,code:null,st:null}); };
})();
