/* ===== MyAstro – motore musicale generativo (Web Audio, nessun file, mai uguale) ===== */
(function(){
const Au = MA.audio = {on:false, mood:"cosmo", vol:.5};
let C, master, verb, dry, timers=[], pads=[];
const SCALES = { // modi musicali per atmosfere diverse
  cosmo:{root:110,scale:[0,2,4,7,9],chords:[[0,7,16],[5,12,19],[-3,7,12],[2,9,14]],tempo:2600,bright:1800},
  mistero:{root:98,scale:[0,1,3,7,8],chords:[[0,7,15],[1,8,13],[-4,3,8],[0,3,10]],tempo:3200,bright:1200},
  amore:{root:130.8,scale:[0,2,4,7,9,11],chords:[[0,4,11],[5,9,16],[-3,4,12],[2,7,11]],tempo:2400,bright:2200},
  oriente:{root:116.5,scale:[0,2,5,7,10],chords:[[0,7,12],[5,12,17],[-2,5,10],[0,5,7]],tempo:3000,bright:1600},
  natura:{root:123.5,scale:[0,2,4,7,9],chords:[[0,4,7],[-5,4,7],[-3,0,7],[2,5,9]],tempo:2800,bright:2000},
  meditazione:{root:65.4,scale:[0,7,12,14,19],chords:[[0,7,12]],tempo:4200,bright:900},
  gioco:{root:146.8,scale:[0,2,4,7,9,12],chords:[[0,4,7],[5,9,12],[7,11,14],[0,4,9]],tempo:1800,bright:2600}
};
const hz=(root,semi)=>root*Math.pow(2,semi/12);
function impulse(sec=4){ const r=C.sampleRate,l=r*sec,b=C.createBuffer(2,l,r); for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<l;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/l,2.5);} return b; }
function init(){ if(C) return; C=Au.ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=C.createGain(); master.gain.value=0; master.connect(C.destination);
  verb=C.createConvolver(); verb.buffer=impulse(5); const vg=C.createGain(); vg.gain.value=.55; verb.connect(vg).connect(master);
  dry=C.createGain(); dry.gain.value=.45; dry.connect(master); }
function out(node){ node.connect(dry); node.connect(verb); }
function pad(freqs,dur,bright){ const t=C.currentTime, g=C.createGain(), f=C.createBiquadFilter(); f.type="lowpass"; f.frequency.value=bright*.5; f.Q.value=.7;
  f.frequency.linearRampToValueAtTime(bright,t+dur*.5); f.frequency.linearRampToValueAtTime(bright*.4,t+dur);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.06,t+dur*.35); g.gain.linearRampToValueAtTime(0,t+dur); f.connect(g); out(g);
  freqs.forEach(fr=>[-7,0,7].forEach(dt=>{ const o=C.createOscillator(); o.type=dt?"sawtooth":"triangle"; o.frequency.value=fr; o.detune.value=dt+Math.random()*4; const og=C.createGain(); og.gain.value=dt?.25:.6; o.connect(og).connect(f); o.start(t); o.stop(t+dur+.1); })); }
function bell(freq,vel=.12){ const t=C.currentTime; [1,2.01,3.97,5.43].forEach((h,i)=>{ const o=C.createOscillator(),g=C.createGain(); o.type="sine"; o.frequency.value=freq*h; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vel/(i*1.8+1),t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+3.5/(i+1)); o.connect(g); out(g); o.start(t); o.stop(t+4); }); }
function shimmer(){ const t=C.currentTime,l=C.sampleRate*3,b=C.createBuffer(1,l,C.sampleRate),d=b.getChannelData(0); for(let i=0;i<l;i++)d[i]=Math.random()*2-1;
  const s=C.createBufferSource(); s.buffer=b; const f=C.createBiquadFilter(); f.type="bandpass"; f.frequency.value=4000+Math.random()*3000; f.Q.value=12; const g=C.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.05,t+1.2); g.gain.linearRampToValueAtTime(0,t+3); s.connect(f).connect(g); out(g); s.start(t); }
function drone(root){ const o=C.createOscillator(),o2=C.createOscillator(),g=C.createGain(),lfo=C.createOscillator(),lg=C.createGain();
  o.frequency.value=root/2; o2.frequency.value=root/2*1.5; o.type=o2.type="sine"; lfo.frequency.value=.07; lg.gain.value=.015; lfo.connect(lg).connect(g.gain); g.gain.value=.035;
  o.connect(g); o2.connect(g); out(g); [o,o2,lfo].forEach(x=>x.start()); pads.push({stop:()=>{g.gain.setTargetAtTime(0,C.currentTime,1);[o,o2,lfo].forEach(x=>x.stop(C.currentTime+4));}}); }
function schedule(){ stopLoops(); const m=SCALES[Au.mood]||SCALES.cosmo; drone(m.root); let step=0;
  const chordLoop=()=>{ const ch=m.chords[step++%m.chords.length]; pad(ch.map(s=>hz(m.root*2,s)),m.tempo*4/1000+2,m.bright); };
  chordLoop(); timers.push(setInterval(chordLoop,m.tempo*4));
  const mel=()=>{ if(Math.random()<.7){ const s=m.scale[Math.floor(Math.random()*m.scale.length)]+12*Math.floor(Math.random()*2+1); bell(hz(m.root*2,s),.05+Math.random()*.07);} timers.push(setTimeout(mel,m.tempo*(.35+Math.random()*.9))); };
  timers.push(setTimeout(mel,800));
  timers.push(setInterval(()=>{ if(Math.random()<.5) shimmer(); },7000)); }
function stopLoops(){ timers.forEach(t=>{clearInterval(t);clearTimeout(t);}); timers=[]; pads.forEach(p=>p.stop()); pads=[]; }
Au.start=()=>{ init(); C.resume(); Au.on=true; master.gain.cancelScheduledValues(C.currentTime); master.gain.setTargetAtTime(Au.vol,C.currentTime,.25); schedule(); try{ const m=SCALES[Au.mood]||SCALES.cosmo; bell(hz(m.root*2,m.scale[0]+12),.11); setTimeout(()=>bell(hz(m.root*2,m.scale[2%m.scale.length]+12),.08),260); }catch(e){} sessionStorage.removeItem("myastro.music"); };
Au.stop=()=>{ if(!C) return; Au.on=false; master.gain.setTargetAtTime(0,C.currentTime,.6); setTimeout(stopLoops,1500); sessionStorage.setItem("myastro.music","0"); };
Au.setMood=(m)=>{ if(m===Au.mood) return; Au.mood=m; if(Au.on){ master.gain.setTargetAtTime(Au.vol*.25,C.currentTime,.5); setTimeout(()=>{schedule();master.gain.setTargetAtTime(Au.vol,C.currentTime,2);},900);} };
Au.setVol=v=>{Au.vol=v; if(C&&Au.on) master.gain.setTargetAtTime(v,C.currentTime,.2);};
// effetti d'interfaccia
Au.sfx=(type)=>{ if(!Au.on||!C) return; const t=C.currentTime;
  if(type==="hover") bell(1760+Math.random()*400,.015);
  if(type==="click") bell(880,.05);
  if(type==="flip"){ shimmer(); bell(hz(440,[0,4,7,12][Math.floor(Math.random()*4)]),.08); }
  if(type==="magic"){ [0,4,7,11,14].forEach((s,i)=>setTimeout(()=>bell(hz(523.25,s),.07),i*90)); }
  if(type==="win"){ [0,7,12,16,19,24].forEach((s,i)=>setTimeout(()=>bell(hz(392,s),.08),i*110)); } };
Au.moodFor=(page)=>({tarocchi:"mistero",rune:"mistero",sogni:"mistero",iching:"oriente",tradizioni:"oriente",chakra:"meditazione",suoni:"meditazione",olistica:"natura",cristalli:"natura",coppia:"amore",live:"amore",gruppo:"gioco",fortuna:"gioco",oracoli:"mistero",tema:"cosmo"})[page]||"cosmo";
})();
