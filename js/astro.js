/* ===== Calcolo astronomico del tema natale =====
   Pianeti: elementi kepleriani approssimati JPL (Standish, validi 1800–2050, errore tipico < 1°)
   Sole e Luna: formule semplificate di J. Meeus (Astronomical Algorithms). Case: sistema a case uguali. */
(function(){
const R=Math.PI/180, n360=x=>((x%360)+360)%360;
const EL={ // a, e, I, L, peri, node  |  tassi per secolo
 mercurio:[[0.38709927,0.20563593,7.00497902,252.25032350,77.45779628,48.33076593],[0.00000037,0.00001906,-0.00594749,149472.67411175,0.16047689,-0.12534081]],
 venere:[[0.72333566,0.00677672,3.39467605,181.97909950,131.60246718,76.67984255],[0.00000390,-0.00004107,-0.00078890,58517.81538729,0.00268329,-0.27769418]],
 terra:[[1.00000261,0.01671123,-0.00001531,100.46457166,102.93768193,0],[0.00000562,-0.00004392,-0.01294668,35999.37244981,0.32327364,0]],
 marte:[[1.52371034,0.09339410,1.84969142,-4.55343205,-23.94362959,49.55953891],[0.00001847,0.00007882,-0.00813131,19140.30268499,0.44441088,-0.29257343]],
 giove:[[5.20288700,0.04838624,1.30439695,34.39644051,14.72847983,100.47390909],[-0.00011607,-0.00013253,-0.00183714,3034.74612775,0.21252668,0.20469106]],
 saturno:[[9.53667594,0.05386179,2.48599187,49.95424423,92.59887831,113.66242448],[-0.00125060,-0.00050991,0.00193609,1222.49362201,-0.41897216,-0.28867794]],
 urano:[[19.18916464,0.04725744,0.77263783,313.23810451,170.95427630,74.01692503],[-0.00196176,-0.00004397,-0.00242939,428.48202785,0.40805281,0.04240589]],
 nettuno:[[30.06992276,0.00859048,1.77004347,-55.12002969,44.96476227,131.78422574],[0.00026291,0.00005105,0.00035372,218.45945325,-0.32241464,-0.00508664]],
 plutone:[[39.48211675,0.24882730,17.14001206,238.92903833,224.06891629,110.30393684],[-0.00031596,0.00005170,0.00004818,145.20780515,-0.04062942,-0.01183482]]
};
function helio(name,T){ const [b,r]=EL[name]; const [a,e,I,L,w,O]=b.map((v,i)=>v+r[i]*T);
  const M=n360(L-w)*R, om=(w-O)*R, Ir=I*R, Or=O*R; let E=M+e*Math.sin(M); for(let k=0;k<8;k++) E=E-(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
  const xp=a*(Math.cos(E)-e), yp=a*Math.sqrt(1-e*e)*Math.sin(E);
  const x=(Math.cos(om)*Math.cos(Or)-Math.sin(om)*Math.sin(Or)*Math.cos(Ir))*xp+(-Math.sin(om)*Math.cos(Or)-Math.cos(om)*Math.sin(Or)*Math.cos(Ir))*yp;
  const y=(Math.cos(om)*Math.sin(Or)+Math.sin(om)*Math.cos(Or)*Math.cos(Ir))*xp+(-Math.sin(om)*Math.sin(Or)+Math.cos(om)*Math.cos(Or)*Math.cos(Ir))*yp;
  const z=(Math.sin(om)*Math.sin(Ir))*xp+(Math.cos(om)*Math.sin(Ir))*yp; return [x,y,z]; }
function geoLon(name,T){ const p=helio(name,T), t=helio("terra",T); return n360(Math.atan2(p[1]-t[1],p[0]-t[0])/R); }
function sunLon(T){ const L0=280.46646+36000.76983*T, M=(357.52911+35999.05029*T)*R;
  const C=(1.914602-0.004817*T)*Math.sin(M)+(0.019993-0.000101*T)*Math.sin(2*M)+0.000289*Math.sin(3*M); return n360(L0+C); }
function moonLon(T){ const d=T*36525; const L=218.316+13.176396*d, M=(134.963+13.064993*d)*R, D=(297.850+12.190749*d)*R, Ms=(357.529+0.98560028*d)*R, F=(93.272+13.229350*d)*R;
  return n360(L+6.289*Math.sin(M)+1.274*Math.sin(2*D-M)+0.658*Math.sin(2*D)+0.214*Math.sin(2*M)-0.186*Math.sin(Ms)-0.114*Math.sin(2*F)); }
function nodeLon(T){ return n360(125.04452-1934.136261*T); }
MA.jd=(date)=>date.getTime()/864e5+2440587.5;
MA.chart=function(dateUTC,lat,lon){ const jd=MA.jd(dateUTC), T=(jd-2451545)/36525, eps=(23.439291-0.0130042*T)*R;
  const pos={sole:sunLon(T),luna:moonLon(T)}; ["mercurio","venere","marte","giove","saturno","urano","nettuno","plutone"].forEach(n=>pos[n]=geoLon(n,T)); pos.nodo=nodeLon(T);
  // retrogradazione: confronto con il giorno dopo
  const T2=T+1/36525, retro={}; ["mercurio","venere","marte","giove","saturno","urano","nettuno","plutone"].forEach(n=>{ let d=geoLon(n,T2)-pos[n]; if(d>180)d-=360; if(d<-180)d+=360; retro[n]=d<0; });
  let asc=null, mc=null;
  if(lat!=null&&lon!=null&&!isNaN(lat)&&!isNaN(lon)){ const gmst=n360(280.46061837+360.98564736629*(jd-2451545)); const ramc=n360(gmst+lon)*R;
    mc=n360(Math.atan2(Math.sin(ramc),Math.cos(ramc)*Math.cos(eps))/R);
    asc=n360(Math.atan2(-Math.cos(ramc),Math.sin(ramc)*Math.cos(eps)+Math.tan(lat*R)*Math.sin(eps))/R+180); }
  return {pos,retro,asc,mc,jd}; };
MA.signOf=lon=>({z:MA.zodiac[Math.floor(n360(lon)/30)],deg:Math.floor(n360(lon)%30),min:Math.floor((n360(lon)%1)*60)});
MA.aspectsOf=function(pos){ const keys=Object.keys(pos).filter(k=>k!=="nodo"), out=[], defs=[[0,"Congiunzione","☌",8],[60,"Sestile","⚹",5],[90,"Quadratura","□",7],[120,"Trigono","△",7],[180,"Opposizione","☍",8]];
  for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){ let d=Math.abs(pos[keys[i]]-pos[keys[j]]); if(d>180)d=360-d; for(const[a,n,s,o] of defs){ if(Math.abs(d-a)<=o){ out.push({a:keys[i],b:keys[j],n,s,orb:Math.abs(d-a).toFixed(1)}); break; } } } return out; };
MA.ayanamsa=jd=>23.85+(jd-2451545)/365.25*0.01397; // Lahiri approssimata
MA.nakshatras=["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
MA.nakMeaning=["Guarigione rapida, iniziativa","Trasformazione, fertilità","Fuoco purificatore, critica","Bellezza, crescita, fascino","Ricerca, curiosità","Tempesta, rinnovamento","Ritorno della luce, rinascita","Nutrimento, protezione","Saggezza serpentina, intuito","Antenati, regalità","Piacere, creatività","Patti, generosità","Abilità manuale, umorismo","Arte, splendore","Indipendenza, vento","Determinazione, obiettivi","Amicizia, devozione","Anzianità, protezione","Radici, indagine profonda","Invincibilità, convinzione","Vittoria duratura","Ascolto, apprendimento","Ritmo, ricchezza","Guarigione, mistero","Fuoco spirituale","Profondità, saggezza","Viaggio, compassione"];
MA.cities=[["Milano",45.464,9.19],["Roma",41.903,12.496],["Napoli",40.852,14.268],["Torino",45.07,7.687],["Palermo",38.116,13.361],["Genova",44.405,8.946],["Bologna",44.494,11.343],["Firenze",43.77,11.256],["Bari",41.117,16.872],["Catania",37.502,15.087],["Venezia",45.441,12.316],["Verona",45.438,10.992],["Messina",38.193,15.554],["Padova",45.406,11.877],["Trieste",45.65,13.777],["Brescia",45.541,10.212],["Bergamo",45.698,9.677],["Cagliari",39.223,9.122],["Perugia",43.111,12.389],["Pescara",42.464,14.214],["Reggio Calabria",38.111,15.647],["Modena",44.647,10.925],["Parma",44.801,10.328],["Como",45.81,9.086],["Varese",45.818,8.825],["Monza",45.584,9.274],["Lecce",40.352,18.17],["Salerno",40.682,14.768],["Ancona",43.616,13.519],["Trento",46.07,11.12],["Bolzano",46.498,11.354],["Udine",46.064,13.235],["Lugano",46.004,8.951],["Zurigo",47.377,8.541],["Berlino",52.52,13.405],["Monaco di Baviera",48.137,11.575],["Vienna",48.208,16.373],["Parigi",48.857,2.352],["Londra",51.507,-0.128],["Madrid",40.417,-3.704],["Barcellona",41.385,2.173],["Lisbona",38.722,-9.139],["Amsterdam",52.37,4.895],["Bruxelles",50.85,4.352],["Atene",37.984,23.728],["Istanbul",41.008,28.978],["Mosca",55.756,37.617],["Il Cairo",30.044,31.236],["New York",40.713,-74.006],["Los Angeles",34.052,-118.244],["Miami",25.762,-80.192],["Città del Messico",19.433,-99.133],["Buenos Aires",-34.604,-58.382],["San Paolo",-23.55,-46.633],["Rio de Janeiro",-22.907,-43.173],["Tokyo",35.676,139.65],["Pechino",39.904,116.407],["Shanghai",31.23,121.474],["Mumbai",19.076,72.878],["Nuova Delhi",28.614,77.209],["Dubai",25.205,55.271],["Sydney",-33.869,151.209],["Tirana",41.328,19.819],["Bucarest",44.427,26.103],["Varsavia",52.23,21.012],["Kiev",50.45,30.523],["Casablanca",33.573,-7.59],["Lagos",6.524,3.379],["Città del Capo",-33.925,18.424],["Toronto",43.653,-79.383],["Lima",-12.046,-77.043],["Bogotá",4.711,-74.072],["Manila",14.6,120.984],["Bangkok",13.756,100.502],["Seul",37.567,126.978]];
// Tzolk'in maya (correlazione GMT 584283)
MA.tzolkinSigns=[["Imix","Coccodrillo/Drago","Nutrimento, origine, madre primordiale"],["Ik'","Vento","Spirito, comunicazione, respiro"],["Ak'b'al","Notte","Sogni, interiorità, abbondanza nascosta"],["K'an","Seme","Fertilità, potenziale, crescita"],["Chikchan","Serpente","Energia vitale, istinto, kundalini"],["Kimi","Morte","Trasformazione, antenati, rinascita"],["Manik'","Cervo","Guarigione, mani che aiutano"],["Lamat","Stella/Coniglio","Armonia, bellezza, Venere"],["Muluk","Acqua/Luna","Emozioni, purificazione, offerta"],["Ok","Cane","Lealtà, amore, cuore"],["Chuwen","Scimmia","Gioco, arte, creatività"],["Eb'","Strada/Erba","Cammino, destino, comunità"],["B'en","Canna","Autorità, casa, crescita verso l'alto"],["Ix","Giaguaro","Magia, Terra, sciamanesimo"],["Men","Aquila","Visione, ambizione, mente"],["K'ib'","Avvoltoio/Gufo","Saggezza antica, perdono"],["Kab'an","Terra/Movimento","Sincronicità, intelligenza"],["Etz'nab'","Selce/Specchio","Verità, taglio netto, riflessione"],["Kawak","Tempesta","Purificazione, rinnovamento, famiglia"],["Ajaw","Sole/Signore","Illuminazione, compimento, maestria"]];
MA.tzolkin=function(date){ const jdn=Math.floor(MA.jd(new Date(date+"T12:00:00Z"))+.5); const d=jdn-584283; return {num:((d+3)%13+13)%13+1, sign:MA.tzolkinSigns[((d+19)%20+20)%20]}; };
})();
