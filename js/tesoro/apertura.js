/* ===== MyAstro · Tesoro: l'apertura di un baule =====
   Cinque contenitori, cinque gesti diversi:
     scrigno   si bussa tre volte        geode   si spacca a colpi
     nebulosa  si tiene premuto          sigillo si taglia la ceralacca con un dito
     razzo     si lancia verso l'alto
   Poi le carte escono una alla volta e si girano con un tocco; ogni rarità ha la sua luce e il suo suono.
   Gli oggetti sono già stati assegnati e salvati prima che questa scena cominci (vedi stato.js). */
(function () {
  const T = MA.tz, esc = MA.ui.esc;
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches || localStorage.getItem("ma27.motion") === "0";
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const vib = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  /* ---------- suoni: un piccolo sintetizzatore, attivo solo se la musica dell'app è accesa ---------- */
  const snd = (() => {
    const ac = () => { const A = MA.audio; return A && A.on && A.ctx && A.ctx.state === "running" ? A.ctx : null; };
    const vol = () => Math.max(0.2, Math.min(1, (MA.audio && MA.audio.vol) || 0.5)) * 1.5;
    function tone(freq, dur, o) {
      const c = ac(); if (!c) return; o = o || {};
      const t = c.currentTime + (o.at || 0), os = c.createOscillator(), g = c.createGain();
      os.type = o.type || "sine"; os.frequency.setValueAtTime(freq, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((o.vol || 0.1) * vol(), t + (o.att || 0.008)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      os.connect(g).connect(c.destination); os.start(t); os.stop(t + dur + 0.05);
    }
    function noise(dur, o) {
      const c = ac(); if (!c) return; o = o || {};
      const t = c.currentTime + (o.at || 0), len = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(); s.buffer = b; const fl = c.createBiquadFilter(); fl.type = o.type || "bandpass"; fl.Q.value = o.q || 1;
      fl.frequency.setValueAtTime(o.f || 1200, t); if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + dur);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((o.vol || 0.08) * vol(), t + (o.att || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(fl).connect(g).connect(c.destination); s.start(t);
    }
    const bell = (f, v, at, len) => [1, 2.01, 3.02].forEach((h, i) => tone(f * h, (len || 1.6) / (i + 1), { vol: (v || 0.09) / (i * 2 + 1), at }));
    let charge = null;
    return {
      knock(i) { tone(110 + i * 14, 0.22, { to: 48, vol: 0.34 }); noise(0.06, { f: 900, vol: 0.12 }); },
      creak() { noise(0.7, { f: 300, to: 2400, vol: 0.07, q: 3 }); tone(196, 1.2, { vol: 0.07, type: "triangle" }); tone(293.7, 1.2, { vol: 0.06, at: 0.12, type: "triangle" }); tone(392, 1.4, { vol: 0.07, at: 0.24, type: "triangle" }); },
      crack(i) { noise(0.16, { f: 2600 + i * 500, vol: 0.2, type: "highpass" }); tone(180 - i * 12, 0.18, { to: 60, vol: 0.2 }); for (let k = 0; k < 4; k++) tone(2200 + Math.random() * 2600, 0.05, { vol: 0.05, at: 0.04 + k * 0.035, type: "triangle" }); },
      shatter() { noise(0.5, { f: 3200, to: 700, vol: 0.2, type: "highpass" }); for (let k = 0; k < 12; k++) tone(1400 + Math.random() * 3600, 0.3, { vol: 0.04, at: Math.random() * 0.4 }); tone(70, 0.5, { to: 36, vol: 0.34 }); },
      chargeOn() { const c = ac(); if (!c || charge) return; const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = "sawtooth"; o2.type = "sine"; f.type = "lowpass"; f.frequency.value = 300; g.gain.value = 0.0001; o.connect(f); o2.connect(f); f.connect(g).connect(c.destination); o.start(); o2.start(); charge = { o, o2, f, g, c }; },
      chargeSet(p) { if (!charge) return; const t = charge.c.currentTime; charge.o.frequency.setTargetAtTime(70 + p * 260, t, 0.05); charge.o2.frequency.setTargetAtTime(140 + p * 780, t, 0.05); charge.f.frequency.setTargetAtTime(300 + p * 3200, t, 0.05); charge.g.gain.setTargetAtTime((0.015 + p * 0.07) * vol(), t, 0.05); },
      chargeOff() { if (!charge) return; const ch = charge; charge = null; try { ch.g.gain.setTargetAtTime(0.0001, ch.c.currentTime, 0.06); ch.o.stop(ch.c.currentTime + 0.4); ch.o2.stop(ch.c.currentTime + 0.4); } catch (e) {} },
      nova() { noise(1.3, { f: 200, to: 5200, vol: 0.2 }); tone(55, 1.4, { to: 30, vol: 0.4 }); bell(523.25, 0.1, 0.1); bell(783.99, 0.08, 0.22); },
      slash() { noise(0.2, { f: 5200, to: 900, vol: 0.16, type: "highpass" }); },
      snap() { noise(0.1, { f: 1400, vol: 0.24 }); tone(150, 0.2, { to: 50, vol: 0.3 }); },
      unfold() { noise(0.5, { f: 1800, to: 3600, vol: 0.05, q: 0.6 }); bell(440, 0.07, 0.1); bell(659.25, 0.06, 0.28); },
      fuse() { noise(0.9, { f: 6000, vol: 0.06, type: "highpass" }); },
      launch() { tone(520, 0.8, { to: 2400, vol: 0.09, type: "triangle" }); noise(0.8, { f: 800, to: 4200, vol: 0.09 }); },
      boom(at) { noise(0.8, { f: 420, to: 90, vol: 0.34, type: "lowpass", at }); tone(80, 0.7, { to: 34, vol: 0.38, at }); for (let k = 0; k < 14; k++) tone(1800 + Math.random() * 4200, 0.06, { vol: 0.035, at: (at || 0) + 0.25 + Math.random() * 0.9, type: "triangle" }); },
      deal() { noise(0.22, { f: 700, to: 2600, vol: 0.06 }); },
      hint(r) { if (r >= 2) tone(r === 3 ? 98 : 130.8, 0.9, { vol: 0.12, att: 0.3 }); },
      rumble() { tone(46, 1.5, { vol: 0.36, att: 0.5 }); noise(1.4, { f: 120, to: 900, vol: 0.1, att: 0.6 }); },
      flip(r) {
        noise(0.16, { f: 1600, to: 4200, vol: 0.05 });
        if (r === 0) bell(659.25, 0.08);
        if (r === 1) { bell(659.25, 0.09); bell(987.77, 0.09, 0.12); }
        if (r === 2) { tone(65.4, 0.8, { to: 40, vol: 0.3 }); [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => bell(n, 0.09, i * 0.08)); noise(0.9, { f: 3000, to: 7000, vol: 0.05, at: 0.1 }); }
        if (r === 3) { tone(49, 1.6, { to: 30, vol: 0.4 }); [392, 493.88, 587.33, 783.99, 987.77, 1174.66, 1567.98].forEach((n, i) => bell(n, 0.1, i * 0.1, 2.6)); noise(1.8, { f: 4000, to: 9000, vol: 0.06, at: 0.2 }); [783.99, 987.77, 1174.66].forEach((n) => bell(n, 0.07, 0.95, 3.2)); }
      },
      tick() { tone(1318.5, 0.07, { vol: 0.04, type: "triangle" }); },
      done() { [523.25, 659.25, 783.99].forEach((n, i) => bell(n, 0.06, i * 0.09)); }
    };
  })();
  T.snd = snd;

  /* ---------- scintille: un solo canvas per tutta la scena ---------- */
  function Fx(cv) {
    const ctx = cv.getContext("2d"); let W = 0, H = 0, D = 1, P = [], raf = 0, alive = true, last = performance.now();
    const fit = () => { D = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; };
    fit(); addEventListener("resize", fit);
    const bg = []; for (let i = 0; i < 70; i++) bg.push([Math.random(), Math.random(), 0.3 + Math.random() * 1.1, Math.random() * 6.28]);
    function add(p) { if (P.length < 620) P.push(p); }
    function loop(now) {
      if (!alive) return; const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const s of bg) { const a = 0.25 + 0.3 * Math.sin(now / 900 + s[3]); ctx.fillStyle = "rgba(220,225,255," + a.toFixed(3) + ")"; ctx.beginPath(); ctx.arc(s[0] * W, s[1] * H, s[2], 0, 6.28); ctx.fill(); }
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.t += dt; if (p.t >= p.life) { P.splice(i, 1); continue; }
        if (p.pull) { const dx = p.pull[0] - p.x, dy = p.pull[1] - p.y, d = Math.hypot(dx, dy) || 1; p.vx += (dx / d) * p.pull[2] * dt - (dy / d) * p.pull[2] * 0.5 * dt; p.vy += (dy / d) * p.pull[2] * dt + (dx / d) * p.pull[2] * 0.5 * dt; }
        p.vy += (p.g || 0) * dt; p.vx *= 1 - (p.drag || 0) * dt; p.vy *= 1 - (p.drag || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        const k = p.t / p.life, a = (k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85) * (p.a || 1);
        if (p.ring) { ctx.strokeStyle = "rgba(" + p.c + "," + (a * 0.8).toFixed(3) + ")"; ctx.lineWidth = p.w * (1 - k) + 0.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r0 + (p.r1 - p.r0) * (1 - Math.pow(1 - k, 3)), 0, 6.28); ctx.stroke(); continue; }
        const r = p.s * (p.shrink ? 1 - k : 1);
        if (p.streak) { ctx.strokeStyle = "rgba(" + p.c + "," + a.toFixed(3) + ")"; ctx.lineWidth = r; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045); ctx.stroke(); }
        else { ctx.fillStyle = "rgba(" + p.c + "," + a.toFixed(3) + ")"; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.28); ctx.fill(); if (r > 1.6) { ctx.fillStyle = "rgba(" + p.c + "," + (a * 0.18).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(p.x, p.y, r * 3.2, 0, 6.28); ctx.fill(); } }
      }
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return {
      burst(x, y, o) { o = o || {}; const n = o.n || 30; for (let i = 0; i < n; i++) { const a = o.cone ? o.cone[0] + (Math.random() - 0.5) * o.cone[1] : Math.random() * 6.28, v = (o.v || 220) * (0.25 + Math.random() * 0.95); add({ x: x + (Math.random() - 0.5) * (o.spread || 0), y: y + (Math.random() - 0.5) * (o.spread || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g == null ? 260 : o.g, drag: o.drag == null ? 1.4 : o.drag, life: (o.life || 1) * (0.5 + Math.random() * 0.8), t: 0, s: (o.s || 2) * (0.5 + Math.random()), c: Array.isArray(o.c) ? o.c[i % o.c.length] : o.c || "255,220,170", shrink: true, streak: o.streak, a: o.a }); } },
      ring(x, y, c, r1, w) { add({ ring: true, x, y, vx: 0, vy: 0, life: 0.8, t: 0, c, r0: 10, r1: r1 || 260, w: w || 5 }); },
      inward(x, y, c, n, R) { for (let i = 0; i < (n || 3); i++) { const a = Math.random() * 6.28, r = (R || 220) * (0.7 + Math.random() * 0.5); add({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: -Math.sin(a) * 90, vy: Math.cos(a) * 90, pull: [x, y, 520], drag: 0.6, life: 0.9, t: 0, s: 1.4 + Math.random() * 1.6, c, shrink: true }); } },
      trail(x, y, c) { add({ x, y, vx: (Math.random() - 0.5) * 60, vy: 40 + Math.random() * 120, g: 120, drag: 1, life: 0.5 + Math.random() * 0.4, t: 0, s: 1.5 + Math.random() * 2, c, shrink: true }); },
      stop() { alive = false; cancelAnimationFrame(raf); removeEventListener("resize", fit); },
      size: () => [W, H]
    };
  }

  /* ---------- i contenitori ---------- */
  const SKIN = { alba: ["#6b3f22", "#8f5a30", "#3d2212", "#f0c878", "#a6772c"], oro: ["#b9862e", "#e8bd62", "#7a5216", "#fff1c9", "#c99a3e"], rosa: ["#7a2a4a", "#a8456a", "#421226", "#ffd9c4", "#c98a6a"] };
  function chestSvg(skin) {
    const k = SKIN[skin] || SKIN.alba, id = "tzs" + Math.random().toString(36).slice(2, 7);
    return '<svg class="tz-o tz-o-scrigno" viewBox="0 0 240 240" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + k[1] + '"/><stop offset="1" stop-color="' + k[0] + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + k[1] + '"/><stop offset=".55" stop-color="' + k[0] + '"/><stop offset="1" stop-color="' + k[2] + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + k[3] + '"/><stop offset="1" stop-color="' + k[4] + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="var(--bc)" stop-opacity=".8"/><stop offset="1" stop-color="var(--bc)" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="120" cy="214" rx="88" ry="11" fill="#000" opacity=".55"/>' +
      '<g class="tz-ch-body"><path d="M42 118H198V198a10 10 0 0 1-10 10H52a10 10 0 0 1-10-10Z" fill="url(#' + id + 'w)" stroke="' + k[2] + '" stroke-width="1.5"/>' +
      '<path d="M42 148H198M42 178H198" stroke="' + k[2] + '" stroke-width="1.2" opacity=".55"/><path d="M48 122H192" stroke="#fff" stroke-width="1" opacity=".18"/>' +
      '<rect x="62" y="118" width="16" height="90" fill="url(#' + id + 'm)"/><rect x="162" y="118" width="16" height="90" fill="url(#' + id + 'm)"/><rect x="42" y="196" width="156" height="12" rx="6" fill="url(#' + id + 'm)"/>' +
      [70, 170].map((x) => [130, 160, 188].map((y) => '<circle cx="' + x + '" cy="' + y + '" r="2.2" fill="' + k[2] + '" opacity=".7"/>').join("")).join("") + "</g>" +
      '<g class="tz-ch-in"><path d="M46 118H194V132H46Z" fill="#120a04"/><ellipse cx="120" cy="120" rx="70" ry="13" fill="url(#' + id + 'g)"/></g>' +
      '<ellipse class="tz-ch-seam" cx="120" cy="118" rx="96" ry="26" fill="url(#' + id + 'g)"/>' +
      '<g class="tz-ch-lid"><path d="M38 122V96a54 54 0 0 1 54-54h56a54 54 0 0 1 54 54v26Z" fill="url(#' + id + 'l)" stroke="' + k[2] + '" stroke-width="1.5"/>' +
      '<path d="M46 76Q120 52 194 76" fill="none" stroke="#fff" stroke-width="1.2" opacity=".16"/><path d="M40 100H200" stroke="' + k[2] + '" stroke-width="1.2" opacity=".5"/>' +
      '<path d="M62 122V60a54 54 0 0 1 16-14V122ZM162 122V46a54 54 0 0 1 16 14V122Z" fill="url(#' + id + 'm)"/><rect x="38" y="110" width="164" height="13" rx="5" fill="url(#' + id + 'm)"/>' +
      '<path d="M120 62c1.2 9 5.5 13.300 15 15-9.500 1.700-13.800 6-15 15-1.200-9-5.500-13.300-15-15 9.500-1.700 13.800-6 15-15z" fill="' + k[3] + '" opacity=".9"/></g>' +
      '<g class="tz-ch-lock"><rect x="104" y="108" width="32" height="38" rx="7" fill="url(#' + id + 'm)" stroke="' + k[2] + '" stroke-width="1.2"/><circle cx="120" cy="122" r="4.6" fill="' + k[2] + '"/><path d="M118 124h4l1.600 12h-7.200z" fill="' + k[2] + '"/></g></svg>';
  }
  function geodeSvg() {
    const id = "tzq" + Math.random().toString(36).slice(2, 7), rock = "M58 92L96 52L150 46L192 80L204 134L176 188L112 200L60 172L40 128Z", crackMain = "120,40 112,84 126,108 114,138 128,166 118,206";
    const stone = '<path d="' + rock + '" fill="url(#' + id + 's)" stroke="#191b2e" stroke-width="2" stroke-linejoin="round"/><path d="M96 52L112 96L58 92ZM150 46L112 96L96 52ZM192 80L112 96L150 46ZM112 96L204 134L192 80ZM112 96L176 188L204 134Z" fill="#fff" opacity=".05"/><path d="M112 96L112 200L60 172ZM112 96L60 172L40 128Z" fill="#000" opacity=".16"/><path d="M70 96L98 62L140 56" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".2"/>';
    const crystals = [[120, 70, 15, 54, 0], [98, 92, 12, 44, -22], [144, 94, 12, 46, 20], [108, 122, 10, 36, -8], [134, 126, 10, 34, 12], [120, 148, 9, 28, 0]].map(([x, y, w, h, a]) => '<path d="M' + x + " " + (y - h / 2) + "L" + (x + w / 2) + " " + (y - h / 4) + "L" + (x + w / 2) + " " + (y + h / 2) + "L" + (x - w / 2) + " " + (y + h / 2) + "L" + (x - w / 2) + " " + (y - h / 4) + 'Z" transform="rotate(' + a + " " + x + " " + y + ')"/>').join("");
    return '<svg class="tz-o tz-o-geode" viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="' + id + 's" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a7f9c"/><stop offset=".5" stop-color="#4b4f6c"/><stop offset="1" stop-color="#25283e"/></linearGradient>' +
      '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".4" stop-color="var(--bc)" stop-opacity=".7"/><stop offset="1" stop-color="var(--bc)" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="' + id + 'a"><polygon points="0,0 ' + crackMain + ' 0,240"/></clipPath><clipPath id="' + id + 'b"><polygon points="240,0 ' + crackMain + ' 240,240"/></clipPath></defs>' +
      '<ellipse cx="120" cy="212" rx="80" ry="10" fill="#000" opacity=".55"/><circle class="tz-ge-glow" cx="120" cy="122" r="104" fill="url(#' + id + 'g)"/>' +
      '<g class="tz-ge-core" fill="var(--bc)" stroke="#fff" stroke-width="1" stroke-opacity=".7" stroke-linejoin="round">' + crystals + "</g>" +
      '<g class="tz-ge-h tz-ge-ha" clip-path="url(#' + id + 'a)">' + stone + '</g><g class="tz-ge-h tz-ge-hb" clip-path="url(#' + id + 'b)">' + stone + "</g>" +
      '<g class="tz-ge-cracks" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      [["120,44 112,84 126,108", 1], ["126,108 114,138 128,166 118,202", 2], ["112,84 84,100 70,130", 3], ["126,108 160,118 184,148", 3], ["114,138 88,152", 4], ["128,166 152,176", 4]].map(([p, n]) => '<polyline class="tz-ge-c c' + n + '" points="' + p + '" pathLength="100" stroke="var(--bc)" stroke-width="7" opacity=".5"/><polyline class="tz-ge-c c' + n + '" points="' + p + '" pathLength="100" stroke="#fff" stroke-width="2.2"/>').join("") + "</g></svg>";
  }
  const nebulaHtml = () => '<div class="tz-o tz-o-nebulosa" aria-hidden="true"><i class="tz-nb-a"></i><i class="tz-nb-b"></i><i class="tz-nb-core"></i><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="108" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="2"/><circle class="tz-nb-ring" cx="120" cy="120" r="108" fill="none" stroke="var(--bc)" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90 120 120)"/></svg></div>';
  function sealSvg() {
    const id = "tzw" + Math.random().toString(36).slice(2, 7);
    const wax = '<circle cx="120" cy="140" r="27" fill="url(#' + id + 'x)" stroke="#3d0a16" stroke-width="1.2"/><circle cx="120" cy="140" r="20" fill="none" stroke="#f0a8b0" stroke-width="1" opacity=".4"/><path d="M120 124c1.600 10.500 5.500 14.400 16 16-10.500 1.600-14.400 5.500-16 16-1.600-10.500-5.500-14.400-16-16 10.500-1.600 14.400-5.500 16-16z" fill="#f4b9c0" opacity=".75"/><path d="M102 128Q110 118 124 117" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/>';
    return '<svg class="tz-o tz-o-sigillo" viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="' + id + 'p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1e6cc"/><stop offset="1" stop-color="#b79f74"/></linearGradient>' +
      '<linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6d8b8"/><stop offset="1" stop-color="#c9b388"/></linearGradient>' +
      '<radialGradient id="' + id + 'x" cx="38%" cy="30%"><stop offset="0" stop-color="#e2475f"/><stop offset=".6" stop-color="#9c1c36"/><stop offset="1" stop-color="#5c0b1d"/></radialGradient>' +
      '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="var(--bc)" stop-opacity=".75"/><stop offset="1" stop-color="var(--bc)" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="' + id + 'a"><polygon points="0,0 132,0 108,240 0,240"/></clipPath><clipPath id="' + id + 'b"><polygon points="132,0 240,0 240,240 108,240"/></clipPath></defs>' +
      '<ellipse cx="120" cy="210" rx="92" ry="9" fill="#000" opacity=".5"/>' +
      '<rect x="26" y="70" width="188" height="128" rx="8" fill="url(#' + id + 'p)" stroke="#6e5a36" stroke-width="1.5"/><path d="M26 198L104 130M214 198L136 130" stroke="#8a7446" stroke-width="1.4" opacity=".7"/>' +
      '<ellipse class="tz-sg-glow" cx="120" cy="92" rx="90" ry="40" fill="url(#' + id + 'g)"/>' +
      '<g class="tz-sg-flap"><path d="M26 74a6 6 0 0 1 4-4H210a6 6 0 0 1 4 4L128 142a12 12 0 0 1-16 0Z" fill="url(#' + id + 'f)" stroke="#6e5a36" stroke-width="1.5" stroke-linejoin="round"/></g>' +
      '<g class="tz-sg-wax tz-sg-wa" clip-path="url(#' + id + 'a)">' + wax + '</g><g class="tz-sg-wax tz-sg-wb" clip-path="url(#' + id + 'b)">' + wax + "</g>" +
      '<g class="tz-sg-cracks" fill="none" stroke="#2c0610" stroke-width="1.8" stroke-linecap="round"><polyline class="c1" points="130,114 122,132 126,146" pathLength="100"/><polyline class="c2" points="126,146 116,156 112,167" pathLength="100"/></g></svg>';
  }
  function rocketSvg() {
    const id = "tzk" + Math.random().toString(36).slice(2, 7);
    return '<svg class="tz-o tz-o-razzo" viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="' + id + 'b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a1930"/><stop offset=".45" stop-color="#e2475f"/><stop offset="1" stop-color="#5c0b1d"/></linearGradient><linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a6772c"/><stop offset=".45" stop-color="#fff1c9"/><stop offset="1" stop-color="#8a5f1c"/></linearGradient></defs>' +
      '<ellipse cx="120" cy="222" rx="46" ry="6" fill="#000" opacity=".5"/><g class="tz-rk"><rect x="117" y="150" width="6" height="74" rx="2" fill="#8a6a44"/>' +
      '<path d="M96 62L120 18L144 62Z" fill="url(#' + id + 'g)" stroke="#5a3e10" stroke-width="1.2" stroke-linejoin="round"/><rect x="96" y="62" width="48" height="96" rx="4" fill="url(#' + id + 'b)" stroke="#3d0a16" stroke-width="1.2"/>' +
      '<rect x="96" y="76" width="48" height="9" fill="url(#' + id + 'g)"/><rect x="96" y="136" width="48" height="9" fill="url(#' + id + 'g)"/><text x="120" y="118" text-anchor="middle" font-family="MyAstro Titoli,Instrument Sans,Helvetica,Arial,sans-serif" font-size="21" font-weight="600" fill="#fff1c9">2027</text>' +
      '<path class="tz-rk-fuse" d="M132 158q10 12 4 24t8 22" fill="none" stroke="#d9c9a8" stroke-width="2.4" stroke-linecap="round" pathLength="100"/><circle class="tz-rk-spark" cx="144" cy="204" r="5" fill="#ffd27a"/></g></svg>';
  }
  const KINDS = {
    scrigno: { html: (ch) => chestSvg(ch.skin), mode: "tap", need: 3, hint: ["Bussa tre volte", "Ancora due", "Ancora una"], open: 1250 },
    geode: { html: geodeSvg, mode: "tap", need: 4, hint: ["Colpisci la pietra per spaccarla", "Ancora: si sta incrinando", "Senti che cede", "Un ultimo colpo"], open: 1150 },
    nebulosa: { html: nebulaHtml, mode: "hold", need: 1, hint: ["Tieni premuto finché si accende"], open: 1300 },
    sigillo: { html: sealSvg, mode: "slash", need: 2, hint: ["Passa il dito sulla ceralacca per romperla", "Ancora un colpo"], open: 1500 },
    razzo: { html: rocketSvg, mode: "launch", need: 2, hint: ["Lancialo verso l'alto", "Tocca ancora: la miccia è accesa"], open: 2300 }
  };

  T.chestArt = (type) => { const ch = T.CHESTS[type]; return ch ? (KINDS[ch.kind] || KINDS.scrigno).html(ch) : ""; };

  /* ---------- la scena ---------- */
  let current = null;
  T.playing = () => !!current;
  T.play = function (res, opt) {
    opt = opt || {};
    if (current || !res || !res.items || !res.items.length) return Promise.resolve();
    return new Promise((resolve) => {
      const ch = res.chest, kind = KINDS[ch.kind] || KINDS.scrigno, best = Math.max.apply(null, res.items.map((i) => i.item.r)), bestRar = T.RAR[best];
      const el = document.createElement("div");
      el.className = "tz-stage k-" + ch.kind; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Apertura: " + ch.n); el.tabIndex = -1;
      el.style.setProperty("--bc", bestRar.col); el.style.setProperty("--bg", bestRar.glow);
      el.innerHTML = '<canvas class="tz-fx"></canvas><div class="tz-st-rays" aria-hidden="true"></div><div class="tz-st-flash" aria-hidden="true"></div>' +
        '<header class="tz-st-head"><div><b>' + esc(ch.n) + "</b>" + (res.why ? "<span>" + esc(res.why) + "</span>" : "") + '</div><button type="button" class="tz-st-skip">Salta</button></header>' +
        '<div class="tz-st-mid"><div class="tz-st-obj">' + kind.html(ch) + '<div class="tz-beam" aria-hidden="true"></div></div><div class="tz-st-rv" hidden></div></div>' +
        '<p class="tz-st-hint" aria-live="polite"></p><div class="tz-st-tray" aria-hidden="true"></div><div class="tz-st-sum" hidden></div><div class="tz-sr" aria-live="assertive"></div>';
      document.body.appendChild(el);
      document.documentElement.classList.add("x-lock", "tz-open");
      const $ = (s) => el.querySelector(s), obj = $(".tz-st-obj"), o = $(".tz-o"), hint = $(".tz-st-hint"), rv = $(".tz-st-rv"), tray = $(".tz-st-tray"), sum = $(".tz-st-sum"), flash = $(".tz-st-flash"), sr = $(".tz-sr");
      const fx = Fx($(".tz-fx"));
      let phase = "in", step = 0, closed = false, idx = -1, flipped = false, busy = false;
      const center = () => { const r = o.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
      const LG = MA.lingua, walk = (n) => { try { if (LG && LG.walk) LG.walk(n); } catch (e) {} };
      const say = (t) => { hint.textContent = t ? (LG ? LG.t(t) : t) : ""; };
      const doFlash = (strong) => { flash.classList.remove("go", "big"); void flash.offsetWidth; flash.classList.add("go"); if (strong) flash.classList.add("big"); };
      const shake = (k) => { el.classList.remove("shake", "shake2"); void el.offsetWidth; el.classList.add(k || "shake"); };
      current = { el, close };
      requestAnimationFrame(() => el.classList.add("on"));
      setTimeout(() => { try { el.focus({ preventScroll: true }); } catch (e) {} }, 60);

      /* --- 1. il gesto --- */
      function setStep(n) { for (let i = 1; i <= 6; i++) el.classList.toggle("step-" + i, n >= i); }
      function advance() {
        if (phase !== "wait") return; step++; setStep(step);
        const [x, y, w] = center();
        if (ch.kind === "scrigno") { snd.knock(step); vib(18); shake(); o.classList.remove("hit"); void o.offsetWidth; o.classList.add("hit"); fx.burst(x, y - w * 0.02, { n: 10 + step * 8, v: 180 + step * 60, c: [bestRar.glow, "255,236,200"], cone: [-Math.PI / 2, Math.PI * 1.1], g: 300, s: 2 }); }
        if (ch.kind === "geode") { snd.crack(step); vib(22); shake(); o.classList.remove("hit"); void o.offsetWidth; o.classList.add("hit"); fx.burst(x, y - w * 0.12, { n: 14 + step * 6, v: 240, c: ["190,195,220", "120,125,150", bestRar.glow], g: 620, s: 2.4 }); }
        if (ch.kind === "sigillo") { snd.snap(); vib(20); shake(); fx.burst(x, y + w * 0.08, { n: 16, v: 200, c: ["226,71,95", "120,20,40"], g: 520, s: 2.4 }); }
        if (ch.kind === "razzo") { snd.fuse(); vib(10); }
        if (step >= kind.need) openIt(); else say(kind.hint[step] || kind.hint[0]);
      }
      /* tenere premuto (nebulosa) */
      let holding = false, prog = 0, holdRaf = 0, lastT = 0;
      function holdLoop(now) {
        if (phase !== "wait") return; const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
        prog = Math.max(0, Math.min(1, prog + (holding ? dt / 1.7 : -dt / 1.1)));
        el.style.setProperty("--p", prog.toFixed(3)); const ring = $(".tz-nb-ring"); if (ring) ring.setAttribute("stroke-dashoffset", (100 - prog * 100).toFixed(1));
        snd.chargeSet(prog);
        const [x, y, w] = center(); if (holding) fx.inward(x, y, Math.random() > 0.5 ? bestRar.glow : "190,200,255", 2 + Math.round(prog * 4), w * 0.9);
        if (holding && prog > 0.2 && Math.random() < 0.08) vib(6);
        if (prog >= 1) { holding = false; snd.chargeOff(); openIt(); return; }
        if (holding || prog > 0) holdRaf = requestAnimationFrame(holdLoop); else { snd.chargeOff(); say(kind.hint[0]); }
      }
      function holdStart() { if (phase !== "wait" || holding) return; holding = true; snd.chargeOn(); say("Non lasciare"); lastT = performance.now(); cancelAnimationFrame(holdRaf); holdRaf = requestAnimationFrame(holdLoop); }
      function holdEnd() { holding = false; }
      /* gesti con il dito */
      let pd = null;
      el.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button,a")) return;
        if (phase === "wait") { pd = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0 }; if (kind.mode === "hold") holdStart(); }
      });
      el.addEventListener("pointermove", (e) => {
        if (!pd || phase !== "wait") return;
        pd.moved += Math.hypot(e.clientX - pd.lx, e.clientY - pd.ly); pd.lx = e.clientX; pd.ly = e.clientY;
        if (kind.mode === "slash" && pd.moved > 12) fx.burst(e.clientX, e.clientY, { n: 3, v: 60, c: ["255,236,200", bestRar.glow], g: 80, life: 0.45, s: 2 });
        if (kind.mode === "launch" && pd.y - e.clientY > 20) fx.trail(e.clientX, e.clientY, "255,210,122");
      });
      const up = (e) => {
        if (kind.mode === "hold") holdEnd();
        if (!pd) return; const p = pd; pd = null; if (phase !== "wait") return;
        if (kind.mode === "tap") advance();
        else if (kind.mode === "slash") { const r = o.getBoundingClientRect(), through = p.moved > 70 && Math.min(p.x, e.clientX) < r.left + r.width * 0.62 && Math.max(p.x, e.clientX) > r.left + r.width * 0.38; if (through) { snd.slash(); step = kind.need - 1; } advance(); }
        else if (kind.mode === "launch") { if (p.y - e.clientY > 70) step = kind.need - 1; advance(); }
      };
      el.addEventListener("pointerup", up); el.addEventListener("pointercancel", () => { holdEnd(); pd = null; });
      function key(e) {
        if (!current || current.el !== el) return;
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (phase === "sum") close(); else skip(); return; }
        if (e.key === "Tab") { const f = [...el.querySelectorAll("button,a[href]")].filter((x) => x.offsetParent !== null); if (!f.length) { e.preventDefault(); return; } const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && (document.activeElement === z || !el.contains(document.activeElement))) { e.preventDefault(); a.focus(); } return; }
        if (e.key !== "Enter" && e.key !== " ") return; if (e.target.closest && e.target.closest("button,a")) return; e.preventDefault();
        if (phase === "wait") { if (kind.mode === "hold") { prog = Math.min(1, prog + 0.34); el.style.setProperty("--p", prog.toFixed(3)); const ring = $(".tz-nb-ring"); if (ring) ring.setAttribute("stroke-dashoffset", (100 - prog * 100).toFixed(1)); if (prog >= 1) openIt(); } else advance(); }
        else if (phase === "card") tapCard();
      }
      document.addEventListener("keydown", key, true);

      /* --- 2. si apre --- */
      async function openIt() {
        if (phase !== "wait") return; phase = "open"; say(""); el.classList.add("is-open");
        const [x, y, w] = center(), [W, H] = fx.size();
        if (ch.kind === "scrigno") { snd.creak(); vib([30, 40, 60]); await wait(260); doFlash(); fx.burst(x, y - w * 0.1, { n: 90, v: 520, c: [bestRar.glow, "255,244,220", "255,214,160"], cone: [-Math.PI / 2, 1.5], g: 520, s: 2.6, life: 1.5 }); fx.ring(x, y, bestRar.glow, w * 1.3); }
        if (ch.kind === "geode") { snd.shatter(); vib([40, 30, 80]); shake("shake2"); doFlash(); fx.burst(x, y, { n: 80, v: 460, c: ["190,195,220", "110,115,140", bestRar.glow, "255,255,255"], g: 760, s: 3, life: 1.3 }); fx.ring(x, y, bestRar.glow, w * 1.2); }
        if (ch.kind === "nebulosa") { snd.nova(); vib([20, 60, 120]); await wait(330); doFlash(true); shake("shake2"); fx.burst(x, y, { n: 170, v: 700, c: [bestRar.glow, "200,210,255", "255,255,255"], g: 0, drag: 1.1, s: 2.6, life: 1.7, streak: true }); fx.ring(x, y, bestRar.glow, Math.max(W, H) * 0.7, 8); fx.ring(x, y, "255,255,255", w * 1.4); }
        if (ch.kind === "sigillo") { vib([20, 30, 50]); await wait(330); snd.unfold(); await wait(330); doFlash(); fx.burst(x, y - w * 0.18, { n: 70, v: 420, c: [bestRar.glow, "255,244,220"], cone: [-Math.PI / 2, 1.9], g: 220, s: 2.4, life: 1.5 }); }
        if (ch.kind === "razzo") {
          snd.launch(); vib(40); const t0 = performance.now(), top = H * 0.24;
          await new Promise((r) => { (function tr(now) { const k = Math.min(1, (now - t0) / 750), yy = y + w * 0.3 - (y + w * 0.3 - top) * (k * k); fx.trail(x, yy, "255,210,122"); fx.trail(x, yy, "255,160,90"); if (k < 1 && !closed) requestAnimationFrame(tr); else r(); })(t0); });
          const cols = [["255,120,140", "255,220,160"], ["140,200,255", "255,255,255"], ["192,139,255", "255,210,240"], ["255,207,138", "255,244,220"], [bestRar.glow, "255,255,255"]];
          const pts = [[x, top], [x - W * 0.26, top + 40], [x + W * 0.26, top + 20], [x - W * 0.12, top - 50], [x + W * 0.1, top + 70]];
          el.classList.add("is-boom");
          for (let i = 0; i < 5 && !closed; i++) { snd.boom(0); vib(30); if (i === 0) doFlash(true); fx.burst(pts[i][0], pts[i][1], { n: 86, v: 380, c: cols[i], g: 150, drag: 1.5, s: 2.4, life: 1.6, streak: true }); fx.ring(pts[i][0], pts[i][1], cols[i][0], 150, 3); await wait(i === 0 ? 420 : 240); }
        }
        await wait(Math.max(300, kind.open - 600)); if (closed) return;
        el.classList.add("is-rv"); rv.hidden = false; await wait(260); nextCard();
      }

      /* --- 3. le carte --- */
      function nextCard() {
        if (closed) return; idx++; if (idx >= res.items.length) return summary();
        phase = "deal"; flipped = false; busy = true;
        const r = res.items[idx], it = r.item, rar = T.RAR[it.r];
        el.classList.remove("rv-r0", "rv-r1", "rv-r2", "rv-r3", "is-flip", "is-legend"); el.classList.add("rv-r" + it.r);
        el.style.setProperty("--rc", rar.col); el.style.setProperty("--rg", rar.glow);
        rv.innerHTML = '<div class="tz-rv-count">' + (idx + 1) + " di " + res.items.length + '</div><div class="tz-flip"><div class="tz-flip-in"><div class="tz-flip-b">' + T.back(it.r) + '</div><div class="tz-flip-f">' + T.card(it, { locked: false, plain: true }) + '</div></div></div><div class="tz-rv-info" aria-hidden="true"></div>';
        walk(rv); snd.deal(); say("");
        setTimeout(() => { if (closed) return; el.classList.add("is-hinted"); snd.hint(it.r); if (it.r >= 2) vib(it.r === 3 ? [20, 60, 20, 60, 30] : 20); phase = "card"; busy = false; say("Tocca la carta"); }, 620);
      }
      async function tapCard() {
        if (phase !== "card" || busy) return; busy = true;
        const r = res.items[idx], it = r.item, rar = T.RAR[it.r];
        if (!flipped) {
          say("");
          if (it.r === 3) { el.classList.add("is-legend"); snd.rumble(); vib([30, 50, 30, 50, 30, 50, 80]); const fl = rv.querySelector(".tz-flip"); const b = fl.getBoundingClientRect(); for (let k = 0; k < 14 && !closed; k++) { fx.inward(b.left + b.width / 2, b.top + b.height / 2, rar.glow, 7, b.width); await wait(90); } }
          if (closed) return;
          flipped = true; el.classList.add("is-flip"); el.classList.remove("is-hinted"); snd.flip(it.r);
          await wait(it.r === 3 ? 560 : 300); if (closed) return;
          const fl = rv.querySelector(".tz-flip").getBoundingClientRect(), x = fl.left + fl.width / 2, y = fl.top + fl.height / 2;
          if (it.r === 0) fx.burst(x, y, { n: 16, v: 170, c: rar.glow, g: 60, s: 1.8 });
          if (it.r === 1) { fx.burst(x, y, { n: 46, v: 300, c: [rar.glow, "255,255,255"], g: 80, s: 2.2 }); fx.ring(x, y, rar.glow, fl.width * 0.95, 3); vib(20); }
          if (it.r === 2) { doFlash(); shake(); fx.burst(x, y, { n: 110, v: 460, c: [rar.glow, "255,255,255", "230,200,255"], g: 60, s: 2.6, life: 1.4 }); fx.ring(x, y, rar.glow, fl.width * 1.3, 6); fx.ring(x, y, "255,255,255", fl.width * 0.8, 2); vib([30, 40, 60]); }
          if (it.r === 3) { doFlash(true); shake("shake2"); fx.burst(x, y, { n: 220, v: 620, c: [rar.glow, "255,244,210", "255,255,255"], g: 120, s: 3, life: 2, streak: true }); fx.ring(x, y, rar.glow, fl.width * 1.8, 9); fx.ring(x, y, "255,255,255", fl.width * 1.1, 3); vib([60, 40, 60, 40, 140]); let n = 0; const rain = setInterval(() => { if (closed || n++ > 22) return clearInterval(rain); const [W] = fx.size(); fx.burst(Math.random() * W, -10, { n: 5, v: 80, c: [rar.glow, "255,244,210"], cone: [Math.PI / 2, 0.6], g: 260, drag: 0.2, s: 2.2, life: 2.2 }); }, 110); }
          const info = rv.querySelector(".tz-rv-info"); const lines = [];
          lines.push('<b class="tz-rv-r">' + rar.n + "</b>");
          if (r.nuovo) lines.push('<span class="tz-rv-new">Nuovo nella tua collezione</span>');
          else lines.push("<span>Lo avevi già: +" + r.refund + " polvere di stelle" + (r.lvlUp ? ", e sale al livello " + r.lvl : "") + "</span>");
          if (r.aff === 2) lines.push('<em>Ti appartiene per nascita</em>'); else if (r.aff === 1 && it.el) lines.push("<em>In sintonia con il tuo elemento: " + esc(it.el) + "</em>");
          info.innerHTML = lines.join(""); walk(info); info.classList.add("on");
          sr.textContent = rar.n + ": " + it.n + (r.nuovo ? ", nuovo" : ", lo avevi già");
          await wait(it.r >= 2 ? 520 : 260); busy = false; say(idx < res.items.length - 1 ? "Tocca per la prossima" : "Tocca per continuare");
        } else {
          const fl = rv.querySelector(".tz-flip"); fl.classList.add("away");
          const m = document.createElement("div"); m.className = "tz-tray-i"; m.style.setProperty("--rc", rar.col); m.style.setProperty("--rg", rar.glow); m.innerHTML = T.card(it, { locked: false, plain: true }); tray.appendChild(m); requestAnimationFrame(() => m.classList.add("on"));
          snd.tick(); await wait(300); nextCard();
        }
      }
      rv.addEventListener("click", tapCard);

      /* --- 4. riepilogo --- */
      function summary() {
        if (closed || phase === "sum") return; phase = "sum"; snd.chargeOff(); say("");
        el.classList.add("is-sum"); el.classList.remove("is-legend", "is-hinted"); rv.hidden = true; obj.hidden = true; tray.hidden = true;
        const news = res.items.filter((i) => i.nuovo).length, total = res.dust + res.refund;
        const head = news === res.items.length ? (news === 1 ? "Un oggetto nuovo" : news + " oggetti nuovi") : news ? news + (news === 1 ? " nuovo, " : " nuovi, ") + (res.items.length - news) + " già tuoi" : "Li avevi già tutti";
        const notes = [];
        if (res.streak) notes.push(res.streak === 1 ? "Primo giorno della tua serie. Torna domani: lo scrigno cresce con te." : "Giorno " + res.streak + " di fila." + (res.streak % 7 === 0 ? " Settimo giorno: scrigno radioso." : " Al settimo ti aspetta uno scrigno radioso."));
        if (res.forgiven) notes.push("Ieri non sei passato: la serie continua lo stesso, per questa volta.");
        if (res.type === "dono") notes.push("Questi oggetti sono legati al tuo segno. La Prima luce arriva una volta sola.");
        sum.innerHTML = '<h2 tabindex="-1">' + esc(head) + '</h2><div class="tz-sum-grid n' + res.items.length + '">' + res.items.map((r) => '<button type="button" class="tz-sum-c" data-id="' + esc(r.id) + '" aria-label="' + esc(r.item.n + ", " + T.RAR[r.item.r].n) + '">' + T.card(r.item, { locked: false, tag: r.nuovo ? "Nuovo" : "" }) + "</button>").join("") + "</div>" +
          (total ? '<p class="tz-sum-dust"><i class="tz-dust-i"></i><b>+<span data-n="' + total + '">0</span></b> polvere di stelle</p>' : "") +
          notes.map((n) => '<p class="tz-sum-note">' + esc(n) + "</p>").join("") +
          '<div class="tz-sum-act"><button type="button" class="btn gold" data-act="close">Continua</button><button type="button" class="btn ghost" data-act="coll">Vedi la collezione</button></div>';
        walk(sum); sum.hidden = false; requestAnimationFrame(() => sum.classList.add("on")); snd.done();
        const n = sum.querySelector("[data-n]"); if (n && REDUCE) n.textContent = n.dataset.n; else if (n) { const to = +n.dataset.n, t0 = performance.now(); (function cnt(now) { const k = Math.min(1, (now - t0) / 900); n.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1 && !closed) requestAnimationFrame(cnt); })(t0); }
        setTimeout(() => { const b = sum.querySelector('[data-act="close"]'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }, 80);
        sum.onclick = (e) => { const a = e.target.closest("[data-act]"), c = e.target.closest(".tz-sum-c"); if (a) { const go = a.dataset.act === "coll"; close(); if (go) location.hash = "#/collezione"; } else if (c && T.show) { const id = c.dataset.id; close(); T.show(id); } };
      }
      function skip() { if (phase === "sum" || closed) return; holding = false; snd.chargeOff(); summary(); }
      $(".tz-st-skip").onclick = skip;

      function close() {
        if (closed) return; closed = true; current = null; snd.chargeOff(); cancelAnimationFrame(holdRaf);
        document.removeEventListener("keydown", key, true);
        el.classList.remove("on"); document.documentElement.classList.remove("tz-open"); if (!document.querySelector(".x-uni.on,.tz-sheet.on")) document.documentElement.classList.remove("x-lock");
        setTimeout(() => { fx.stop(); el.remove(); }, REDUCE ? 0 : 380);
        resolve(res); if (opt.onClose) opt.onClose(res);
      }
      if (MA.onLeave) MA.onLeave(close);

      /* via */
      if (REDUCE) { summary(); return; }
      setTimeout(() => { if (closed || phase !== "in") return; phase = "wait"; say(kind.hint[0]); }, 520);
    });
  };
})();
