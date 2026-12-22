/* ===== MyAstro · Tesoro: disegno degli oggetti =====
   Ogni oggetto ha la sua immagine. Pianeti e arcani sono fotografie e tavole vere;
   costellazioni, cristalli, rune, talismani e amuleti sono disegnati qui in SVG, nitidi a ogni misura.
   Tutti i disegni stanno in un riquadro 100 × 112. */
(function () {
  const T = MA.tz, esc = MA.ui.esc;
  let uid = 0;
  const W = 100, H = 112, CX = 50, CY = 56;
  const f = (n) => (Math.round(n * 100) / 100).toString();
  const hsl = (h, s, l, a) => "hsl(" + f(h) + " " + f(Math.max(0, Math.min(100, s))) + "% " + f(Math.max(0, Math.min(100, l))) + "%" + (a == null ? "" : " / " + a) + ")";
  /* numeri casuali stabili: lo stesso oggetto è sempre disegnato uguale */
  function seeded(str) { let h = 1779033703; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  const svg = (inner, cls) => '<svg class="tz-svg' + (cls ? " " + cls : "") + '" viewBox="0 0 ' + W + " " + H + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + inner + "</svg>";
  const halo = (id, col, r, o) => '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + col + '" stop-opacity="' + (o == null ? 0.55 : o) + '"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></radialGradient>';
  const backdrop = (id, a, b) => '<radialGradient id="' + id + '" cx="50%" cy="38%" r="85%"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></radialGradient>';
  const dust = (rand, n, col) => { let s = ""; for (let i = 0; i < n; i++) s += '<circle cx="' + f(rand() * W) + '" cy="' + f(rand() * H) + '" r="' + f(0.12 + rand() * 0.32) + '" fill="' + col + '" opacity="' + f(0.25 + rand() * 0.6) + '"/>'; return s; };

  /* ---------- costellazioni: le stelle vere, dalle coordinate del catalogo ---------- */
  function artConst(it) {
    const c = (MA.CONSTL || {})[it.iau]; if (!c) return svg("");
    const id = "tzc" + uid++, rar = T.RAR[it.r], pts = c.l.flat();
    const AR = 1.6; /* le coordinate sono normalizzate su una tavola 1600 × 1000 */
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    pts.forEach(([x, y]) => { x0 = Math.min(x0, x * AR); x1 = Math.max(x1, x * AR); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    const sc = Math.min(70 / Math.max(0.05, x1 - x0), 78 / Math.max(0.05, y1 - y0)), ox = CX - ((x0 + x1) / 2) * sc, oy = CY - ((y0 + y1) / 2) * sc;
    const mx = (x) => x * AR * sc + ox, my = (y) => y * sc + oy;
    const rand = seeded(it.id);
    let s = "<defs>" + backdrop(id + "b", it.r === 3 ? "#2b2350" : it.r === 2 ? "#241a4a" : "#161a3c", "#05060f") + halo(id + "h", rar.col, 0, 0.6) + halo(id + "w", "#ffffff", 0, 0.9) + "</defs>";
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'b)"/>' + dust(rand, 46, "#cfd6ff");
    const stars = c.s.map(([x, y, m]) => [mx(x), my(y), m]).filter(([x, y]) => x > -2 && x < W + 2 && y > -2 && y < H + 2).sort((a, b) => a[2] - b[2]).slice(0, 70);
    stars.forEach(([x, y, m]) => { const r = Math.max(0.22, (6.4 - m) * 0.2); s += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="#e8ecff" opacity="' + f(Math.min(1, 0.35 + (6 - m) * 0.14)) + '"/>'; });
    s += '<g fill="none" stroke="' + rar.col + '" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round" opacity=".85">' + c.l.map((ln) => '<polyline points="' + ln.map(([x, y]) => f(mx(x)) + "," + f(my(y))).join(" ") + '"/>').join("") + "</g>";
    const seen = {};
    pts.forEach(([x, y]) => { const k = f(x) + "," + f(y); if (seen[k]) return; seen[k] = 1; const X = mx(x), Y = my(y); s += '<circle cx="' + f(X) + '" cy="' + f(Y) + '" r="3.4" fill="url(#' + id + 'h)"/><circle cx="' + f(X) + '" cy="' + f(Y) + '" r="1.05" fill="#fff"/>'; });
    return svg(s, "tz-a-const");
  }

  /* ---------- medaglioni: talismani dei segni, amuleti, doni ---------- */
  const METAL = [["#5d3f26", "#c2946a", "#f6dcb8", "#2a1b10"], ["#434c66", "#a9b5d4", "#f4f6ff", "#161b2c"], ["#35255f", "#9b80e4", "#efe4ff", "#140d2b"], ["#75500f", "#ecbd62", "#fff4d1", "#2c1d04"]];
  /* simboli incisi, in un riquadro 100 × 100 */
  const LEAF = "M50 50C30 32 30 12 42 12C48 12 50 18 50 23C50 18 52 12 58 12C70 12 70 32 50 50Z";
  const SYM = {
    quadrifoglio: [0, 90, 180, 270].map((a) => '<path d="' + LEAF + '" transform="rotate(' + a + ' 50 50)"/>').join("") + '<path d="M50 50Q57 72 68 86"/>',
    ferro: '<path d="M33 22C12 44 22 84 50 84C78 84 88 44 67 22" stroke-width="9"/><g class="f"><circle cx="29" cy="40" r="1.6"/><circle cx="29" cy="56" r="1.6"/><circle cx="37" cy="70" r="1.6"/><circle cx="71" cy="40" r="1.6"/><circle cx="71" cy="56" r="1.6"/><circle cx="63" cy="70" r="1.6"/></g>',
    cornetto: '<path d="M34 20C38 14 52 14 56 22C62 36 56 62 30 88C42 66 44 46 38 34C36 30 32 26 34 20Z"/><path d="M36 14h18M40 9h10"/>',
    chiave: '<circle cx="50" cy="26" r="13"/><circle cx="50" cy="26" r="5"/><path d="M50 39V88M50 74H63M50 84H60"/>',
    nazar: '<circle cx="50" cy="50" r="37"/><circle cx="50" cy="50" r="26"/><circle cx="50" cy="50" r="15"/><circle class="f" cx="50" cy="50" r="7"/>',
    hamsa: '<path d="M33 56V28a5 5 0 0 1 10 0V52M45 52V18a5 5 0 0 1 10 0V52M57 52V28a5 5 0 0 1 10 0V56M33 56C24 50 16 52 18 60C20 66 28 66 30 70C32 82 40 88 50 88C60 88 68 82 70 70C72 66 80 66 82 60C84 52 76 50 67 56"/><path d="M40 70Q50 62 60 70Q50 78 40 70Z"/><circle class="f" cx="50" cy="70" r="2.6"/>',
    acchiappasogni: '<circle cx="50" cy="36" r="24"/><circle cx="50" cy="36" r="11" stroke-width="1.6"/><path d="M50 12V25M50 47V60M26 36H39M61 36H74M33 19L42 28M58 44L67 53M67 19L58 28M42 44L33 53" stroke-width="1.6"/><path d="M34 56V76M50 60V84M66 56V76"/><path d="M34 76C30 82 32 90 34 94C36 90 38 82 34 76ZM50 84C46 90 48 96 50 99C52 96 54 90 50 84ZM66 76C62 82 64 90 66 94C68 90 70 82 66 76Z" stroke-width="1.8"/>',
    triquetra: '<circle cx="50" cy="52" r="22"/><path d="M50 52C36 40 38 22 50 12C62 22 64 40 50 52Z"/><path d="M50 52C54 34 70 28 84 34C82 50 68 62 50 52Z" transform="rotate(60 50 52)"/><path d="M50 52C46 34 30 28 16 34C18 50 32 62 50 52Z" transform="rotate(-60 50 52)"/>',
    yinyang: '<circle cx="50" cy="50" r="36"/><path class="f" d="M50 14A18 18 0 0 1 50 50A18 18 0 0 0 50 86A36 36 0 0 1 50 14Z"/><circle class="f" cx="50" cy="68" r="4.5"/><circle class="k" cx="50" cy="32" r="4.5"/>',
    salomone: '<path d="M50 12L83 69H17Z"/><path d="M50 88L17 31H83Z"/><circle cx="50" cy="50" r="6"/>',
    ankh: '<path d="M50 46C36 36 38 12 50 12C62 12 64 36 50 46Z"/><path d="M26 54H74M50 46V90"/>',
    udjat: '<path d="M16 46Q50 22 84 46Q50 64 16 46Z"/><circle class="f" cx="50" cy="45" r="8"/><path d="M12 32Q50 8 88 30"/><path d="M46 58V78M46 58Q30 70 24 86q12 4 14-8"/>',
    scarabeo: '<ellipse cx="50" cy="58" rx="19" ry="25"/><circle cx="50" cy="27" r="8"/><path d="M50 35V83M32 48H68M31 46L16 34M69 46L84 34M31 60L14 62M69 60L86 62M35 76L22 90M65 76L78 90"/><circle cx="50" cy="12" r="5"/>',
    fiorevita: '<circle cx="50" cy="50" r="38"/>' + [0, 60, 120, 180, 240, 300].map((a) => '<circle cx="' + f(50 + 13 * Math.cos((a * Math.PI) / 180)) + '" cy="' + f(50 + 13 * Math.sin((a * Math.PI) / 180)) + '" r="13" stroke-width="1.7"/>').join("") + '<circle cx="50" cy="50" r="13" stroke-width="1.7"/><circle cx="50" cy="50" r="26" stroke-width="1.7"/>',
    alberovita: '<circle cx="50" cy="50" r="38"/><path d="M50 84V44M50 62Q36 56 28 40M50 62Q64 56 72 40M50 50Q42 36 38 24M50 50Q58 36 62 24M50 44V18M50 84Q42 80 32 82M50 84Q58 80 68 82M38 60Q30 58 24 52M62 60Q70 58 76 52"/>',
    uroboro: '<path d="M60 17A34 34 0 1 1 42 17" stroke-width="8"/><path class="f" d="M40 8L62 14L46 26Z"/><circle class="k" cx="48" cy="15" r="1.8"/><circle cx="50" cy="50" r="12" stroke-width="1.6"/>',
    lenticchie: '<path d="M18 52H82A32 32 0 0 1 18 52Z"/><path d="M36 88H64"/><g class="f"><circle cx="34" cy="44" r="4"/><circle cx="46" cy="40" r="4"/><circle cx="58" cy="44" r="4"/><circle cx="68" cy="42" r="4"/><circle cx="40" cy="33" r="4"/><circle cx="54" cy="31" r="4"/><circle cx="62" cy="34" r="3.5"/><circle cx="48" cy="24" r="3.5"/></g>',
    uva: '<path d="M50 10V24M50 14Q64 6 72 16Q62 24 50 20"/>' + [[32, 34], [44, 34], [56, 34], [68, 34], [38, 46], [50, 46], [62, 46], [44, 58], [56, 58], [50, 70], [50, 82], [38, 70]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="6.4"/>').join(""),
    vischio: '<path d="M50 12V52M42 14Q50 7 58 14"/><ellipse cx="35" cy="66" rx="7.5" ry="19" transform="rotate(34 35 66)"/><ellipse cx="65" cy="66" rx="7.5" ry="19" transform="rotate(-34 65 66)"/><ellipse cx="37" cy="34" rx="5" ry="12" transform="rotate(58 37 34)" stroke-width="2.4"/><ellipse cx="63" cy="34" rx="5" ry="12" transform="rotate(-58 63 34)" stroke-width="2.4"/><g class="f"><circle cx="50" cy="55" r="4.4"/><circle cx="44.5" cy="63" r="4.4"/><circle cx="55.5" cy="63" r="4.4"/></g>',
    melograno: '<circle cx="50" cy="58" r="28"/><path d="M40 32L42 18L50 28L58 18L60 32"/><path d="M50 40C38 46 38 70 50 76C62 70 62 46 50 40Z" stroke-width="1.8"/><g class="f"><circle cx="46" cy="52" r="2.4"/><circle cx="54" cy="52" r="2.4"/><circle cx="50" cy="60" r="2.4"/><circle cx="45" cy="66" r="2.4"/><circle cx="55" cy="66" r="2.4"/></g>',
    campana: '<path d="M28 72C32 60 30 28 50 24C70 28 68 60 72 72Z"/><path d="M22 72H78M44 18a6 6 0 0 1 12 0"/><circle class="f" cx="50" cy="82" r="5"/><path d="M12 40Q8 50 12 60M88 40Q92 50 88 60" stroke-width="1.8"/>',
    giano: '<path d="M24 88V46A26 26 0 0 1 76 46V88M36 88V48A14 14 0 0 1 64 48V88M16 88H84M50 34V88"/><circle class="f" cx="43" cy="64" r="2.2"/><circle class="f" cx="57" cy="64" r="2.2"/><path d="M50 8V16M38 11L41 18M62 11L59 18"/>',
    capra: '<path d="M38 14L45 26M62 14L55 26M30 36H70M34 51H66M24 66H76M50 26V92"/>',
    primosole: '<path d="M12 68H88M30 68A20 20 0 0 1 70 68"/><path d="M50 22V38M24 34L34 46M76 34L66 46M12 54L26 58M88 54L74 58"/><path d="M24 80H76M36 90H64" stroke-width="1.8"/>',
    primaluce: '<path class="f" d="M50 6C53 34 66 47 94 50C66 53 53 66 50 94C47 66 34 53 6 50C34 47 47 34 50 6Z"/><path d="M24 24L34 34M76 24L66 34M24 76L34 66M76 76L66 66" stroke-width="1.8"/>',
    nodo: '<circle cx="38" cy="50" r="20"/><circle cx="62" cy="50" r="20"/><path class="f" d="M50 30l2.5 5.5 6 .6-4.5 4 1.4 5.9-5.4-3.2-5.4 3.2 1.4-5.9-4.5-4 6-.6z" transform="translate(0 -22) scale(1)"/>'
  };
  T.SYM = SYM;
  function artMedal(it) {
    const id = "tzm" + uid++, m = METAL[it.r], rar = T.RAR[it.r], rand = seeded(it.id);
    let s = "<defs>" + backdrop(id + "b", it.r === 3 ? "#3a2a10" : it.r === 2 ? "#221640" : it.r === 1 ? "#121d3a" : "#1c1a2b", "#05060f") +
      '<radialGradient id="' + id + 'm" cx="34%" cy="26%" r="90%"><stop offset="0" stop-color="' + m[2] + '"/><stop offset=".45" stop-color="' + m[1] + '"/><stop offset="1" stop-color="' + m[0] + '"/></radialGradient>' +
      '<radialGradient id="' + id + 'f" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="' + m[1] + '"/><stop offset="1" stop-color="' + m[0] + '"/></radialGradient>' + halo(id + "h", rar.col, 0, it.r === 3 ? 0.75 : 0.45) + "</defs>";
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'b)"/>' + dust(rand, 26, rar.col) + '<circle cx="' + CX + '" cy="' + CY + '" r="54" fill="url(#' + id + 'h)"/>';
    if (it.r === 3) { s += '<g opacity=".5" fill="' + m[2] + '">'; for (let a = 0; a < 16; a++) s += '<path d="M50 56L48.6 -4L51.4 -4Z" transform="rotate(' + a * 22.5 + ' 50 56)" opacity="' + (a % 2 ? 0.35 : 0.8) + '"/>'; s += "</g>"; }
    s += '<ellipse cx="' + CX + '" cy="' + (CY + 40) + '" rx="30" ry="4" fill="#000" opacity=".45"/>';
    s += '<circle cx="' + CX + '" cy="' + CY + '" r="40" fill="url(#' + id + 'm)" stroke="' + m[3] + '" stroke-width=".6"/><circle cx="' + CX + '" cy="' + CY + '" r="36.4" fill="none" stroke="' + m[3] + '" stroke-width=".5" opacity=".6"/><circle cx="' + CX + '" cy="' + CY + '" r="34.2" fill="none" stroke="' + m[2] + '" stroke-width="1.1" stroke-dasharray=".2 2.5" stroke-linecap="round" opacity=".9"/>';
    s += '<circle cx="' + CX + '" cy="' + CY + '" r="31" fill="url(#' + id + 'f)" stroke="' + m[3] + '" stroke-width=".5" opacity=".96"/>';
    const sty = (col, extra) => '<g fill="none" stroke="' + col + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" ' + extra + ">";
    if (it.glyph) {
      for (let a = 0; a < 12; a++) s += '<path d="M50 28.5V31.5" stroke="' + m[3] + '" stroke-width=".9" stroke-linecap="round" transform="rotate(' + a * 30 + ' 50 56)" opacity=".7"/>';
      const tx = 'x="50" y="57.5" text-anchor="middle" dominant-baseline="central" font-size="34" font-family="Apple Symbols,Segoe UI Symbol,Noto Sans Symbols 2,Noto Sans Symbols,DejaVu Sans,sans-serif"';
      s += "<text " + tx + ' fill="' + m[3] + '" transform="translate(.7 .9)" opacity=".8">' + it.glyph + "\uFE0E</text><text " + tx + ' fill="' + m[2] + '">' + it.glyph + "\uFE0E</text>";
    } else if (SYM[it.sym]) {
      const body = SYM[it.sym];
      const paint = (col, k) => body.replace(/class="f"/g, 'fill="' + col + '" stroke="none"').replace(/class="k"/g, 'fill="' + k + '" stroke="none"');
      s += '<g transform="translate(22.1 28.1) scale(.56)">' + sty(m[3], 'transform="translate(1.3 1.6)" opacity=".75"') + paint(m[3], m[1]) + "</g>" + sty(m[2], "") + paint(m[2], m[0]) + "</g></g>";
    }
    s += '<path d="M22 40A32 32 0 0 1 56 18" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>';
    return svg(s, "tz-a-medal");
  }

  /* ---------- rune: incise nella pietra ---------- */
  function artRune(it) {
    const id = "tzr" + uid++, rar = T.RAR[it.r], rand = seeded(it.id);
    const glow = it.r === 0 ? "#dfe6ff" : rar.col;
    let p = ""; const n = 14;
    const pt = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rx = 27 + rand() * 4, ry = 37 + rand() * 4.5; pt.push([CX + Math.cos(a) * rx, CY + 2 + Math.sin(a) * ry]); }
    for (let i = 0; i < n; i++) { const a = pt[i], b = pt[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; p += (i ? "Q" + f(a[0]) + " " + f(a[1]) + " " : "M" + f((pt[n - 1][0] + a[0]) / 2) + " " + f((pt[n - 1][1] + a[1]) / 2) + "Q" + f(a[0]) + " " + f(a[1]) + " ") + f(mx) + " " + f(my); }
    p += "Z";
    let s = "<defs>" + backdrop(id + "b", it.r === 2 ? "#221640" : it.r === 1 ? "#101d38" : "#171a2e", "#05060f") +
      '<radialGradient id="' + id + 's" cx="36%" cy="24%" r="95%"><stop offset="0" stop-color="#8f96b0"/><stop offset=".5" stop-color="#4d5470"/><stop offset="1" stop-color="#232740"/></radialGradient>' + halo(id + "h", glow, 0, it.r ? 0.55 : 0.3) + "</defs>";
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'b)"/>' + dust(rand, 22, glow) + '<circle cx="' + CX + '" cy="' + CY + '" r="52" fill="url(#' + id + 'h)"/>';
    s += '<ellipse cx="' + CX + '" cy="' + (CY + 42) + '" rx="26" ry="4" fill="#000" opacity=".5"/><path d="' + p + '" fill="url(#' + id + 's)" stroke="#12152a" stroke-width=".6"/>';
    for (let i = 0; i < 16; i++) { const a = rand() * 6.28, d = rand() * 22; s += '<circle cx="' + f(CX + Math.cos(a) * d) + '" cy="' + f(CY + 2 + Math.sin(a) * d * 1.3) + '" r="' + f(0.3 + rand() * 0.7) + '" fill="' + (rand() > 0.5 ? "#aab0c8" : "#1a1d33") + '" opacity=".35"/>'; }
    const lines = it.rune.split(";").map((ln) => ln.trim().split(/\s+/).map((q) => { const [x, y] = q.split(",").map(Number); return f(CX - 13.5 + x * 6) + "," + f(CY - 21 + y * 5.6); }).join(" "));
    const draw = (col, w, extra) => '<g fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" ' + (extra || "") + ">" + lines.map((l) => '<polyline points="' + l + '"/>').join("") + "</g>";
    s += draw("#0c0e1c", 4.6, 'transform="translate(.5 .8)" opacity=".8"') + draw(glow, 6.5, 'opacity=".22"') + draw(glow, 2.6) + draw("#fff", 0.8, 'opacity=".75"');
    s += '<path d="M30 34Q36 22 50 20" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".28"/>';
    return svg(s, "tz-a-rune");
  }

  /* ---------- cristalli ---------- */
  const poly = (pts, fill, extra) => '<polygon points="' + pts.map((p) => f(p[0]) + "," + f(p[1])).join(" ") + '" fill="' + fill + '" ' + (extra || "") + "/>";
  function point(h, s, l, tr) {
    const c = (dl, ds) => hsl(h, s + (ds || 0), l + dl);
    const edge = 'stroke="' + hsl(h, s, Math.max(4, l - 34), 0.7) + '" stroke-width=".35" stroke-linejoin="round"';
    return '<g transform="' + tr + '">' +
      poly([[30, 38], [42, 44], [42, 98], [30, 92]], c(-6), edge) + poly([[42, 44], [58, 44], [58, 98], [42, 98]], c(8), edge) + poly([[58, 44], [70, 38], [70, 92], [58, 98]], c(-20), edge) +
      poly([[50, 10], [30, 38], [42, 44]], c(4), edge) + poly([[50, 10], [42, 44], [58, 44]], c(18, -10), edge) + poly([[50, 10], [58, 44], [70, 38]], c(-10), edge) +
      poly([[44.5, 48], [47.5, 48], [47.5, 92], [44.5, 92]], "#fff", 'opacity=".28"') + poly([[50, 14], [45, 40], [48, 41.5]], "#fff", 'opacity=".45"') + "</g>";
  }
  function brilliant(h, s, l, rx, ry, sides, rot) {
    const c = (dl, ds) => hsl(h, s + (ds || 0), l + dl), n = sides, out = [], mid = [], tab = [];
    const P = (i, r1, r2, off) => { const a = ((i + (off || 0)) / n) * Math.PI * 2 + (rot || 0); return [CX + Math.cos(a) * r1, CY + Math.sin(a) * r2]; };
    for (let i = 0; i < n; i++) { out.push(P(i, rx, ry)); mid.push(P(i, rx * 0.72, ry * 0.72, 0.5)); tab.push(P(i, rx * 0.44, ry * 0.44)); }
    const edge = 'stroke="' + hsl(h, s, Math.max(4, l - 36), 0.55) + '" stroke-width=".3" stroke-linejoin="round"';
    let g = "";
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, lit = Math.cos(((i + 0.5) / n) * Math.PI * 2 + (rot || 0) + 2.2);
      g += poly([out[i], out[j], mid[i]], c(lit * 16 - 4), edge) + poly([out[j], mid[i], mid[j]], c(-lit * 10 + 4), edge) + poly([mid[i], tab[i], tab[j]], c(lit * 22 + 6, -8), edge) + poly([mid[i], tab[j], mid[j]], c(-lit * 14 - 2), edge);
    }
    g += poly(tab, c(16, -14), edge) + poly([tab[0], tab[1], [CX, CY]], "#fff", 'opacity=".35"') + poly([tab[Math.floor(n / 2)], tab[Math.floor(n / 2) + 1], [CX, CY]], "#fff", 'opacity=".14"');
    return g;
  }
  function stepcut(h, s, l) {
    const c = (dl, ds) => hsl(h, s + (ds || 0), l + dl), edge = 'stroke="' + hsl(h, s, Math.max(4, l - 34), 0.6) + '" stroke-width=".3" stroke-linejoin="round"';
    const oct = (w, hh, k) => [[CX - w + k, CY - hh], [CX + w - k, CY - hh], [CX + w, CY - hh + k], [CX + w, CY + hh - k], [CX + w - k, CY + hh], [CX - w + k, CY + hh], [CX - w, CY + hh - k], [CX - w, CY - hh + k]];
    const A = oct(27, 36, 9), B = oct(20.5, 29.5, 7), C = oct(14, 23, 5);
    let g = ""; const sh = [14, 2, -14, -22, -10, 0, 10, 20];
    const ring = (o, i, d) => { for (let k = 0; k < 8; k++) { const j = (k + 1) % 8; g += poly([o[k], o[j], i[j], i[k]], c(sh[k] + d), edge); } };
    ring(A, B, 0); ring(B, C, 6);
    g += poly(C, c(14, -10), edge) + poly([C[0], C[1], [CX + 4, CY], [CX - 9, CY + 2]], "#fff", 'opacity=".3"');
    return g;
  }
  function tumbled(it, id, rand) {
    const g = it.gem, h = g.h, s0 = g.s, l = g.l, key = it.id.slice(4);
    const n = 12, pt = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rx = 30 + rand() * 4, ry = 35 + rand() * 4; pt.push([CX + Math.cos(a) * rx, CY + Math.sin(a) * ry]); }
    let p = ""; for (let i = 0; i < n; i++) { const a = pt[i], b = pt[(i + 1) % n]; p += (i ? "Q" : "M" + f((pt[n - 1][0] + a[0]) / 2) + " " + f((pt[n - 1][1] + a[1]) / 2) + "Q") + f(a[0]) + " " + f(a[1]) + " " + f((a[0] + b[0]) / 2) + " " + f((a[1] + b[1]) / 2); } p += "Z";
    let d = '<radialGradient id="' + id + 'g" cx="34%" cy="26%" r="95%"><stop offset="0" stop-color="' + hsl(h, s0 - 10, Math.min(96, l + 26)) + '"/><stop offset=".5" stop-color="' + hsl(h, s0, l) + '"/><stop offset="1" stop-color="' + hsl(h, s0, Math.max(3, l - 30)) + '"/></radialGradient><clipPath id="' + id + 'c"><path d="' + p + '"/></clipPath>';
    let o = '<path d="' + p + '" fill="url(#' + id + 'g)"/><g clip-path="url(#' + id + 'c)">';
    if (key === "occhiotigre") for (let i = 0; i < 7; i++) o += '<path d="M10 ' + (26 + i * 11) + "Q50 " + (12 + i * 11 + rand() * 8) + " 90 " + (30 + i * 11) + '" fill="none" stroke="' + (i % 2 ? "#ffd98a" : "#3a2206") + '" stroke-width="' + f(2.5 + rand() * 2.5) + '" opacity=".5"/>';
    if (key === "lapis") { for (let i = 0; i < 26; i++) o += '<circle cx="' + f(22 + rand() * 56) + '" cy="' + f(20 + rand() * 72) + '" r="' + f(0.35 + rand() * 0.8) + '" fill="#f2cf7a" opacity="' + f(0.5 + rand() * 0.5) + '"/>'; o += '<path d="M24 70Q44 60 76 76" fill="none" stroke="#e8ecff" stroke-width="1.6" opacity=".22"/>'; }
    if (key === "avventurina" || key === "quarzorosa") for (let i = 0; i < 22; i++) o += '<circle cx="' + f(22 + rand() * 56) + '" cy="' + f(20 + rand() * 72) + '" r="' + f(0.3 + rand() * 0.6) + '" fill="#fff" opacity="' + f(0.3 + rand() * 0.5) + '"/>';
    if (key === "turchese") for (let i = 0; i < 6; i++) o += '<path d="M' + f(20 + rand() * 60) + " " + f(18 + rand() * 30) + "q" + f(-10 + rand() * 20) + " " + f(10 + rand() * 14) + " " + f(-8 + rand() * 16) + " " + f(26 + rand() * 20) + '" fill="none" stroke="#2a1c10" stroke-width="' + f(0.4 + rand() * 0.8) + '" opacity=".6"/>';
    if (key === "labradorite") o += '<linearGradient id="' + id + 'i" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d6bff" stop-opacity="0"/><stop offset=".35" stop-color="#2fd0ff" stop-opacity=".85"/><stop offset=".55" stop-color="#7dffb0" stop-opacity=".6"/><stop offset=".75" stop-color="#ffd35c" stop-opacity=".7"/><stop offset="1" stop-color="#ff7a3c" stop-opacity="0"/></linearGradient><rect x="10" y="10" width="80" height="92" fill="url(#' + id + 'i)" transform="rotate(-14 50 56)"/>';
    if (key === "pietraluna") o += '<ellipse cx="42" cy="46" rx="22" ry="30" fill="#7fb6ff" opacity=".4" transform="rotate(-24 42 46)"/>';
    if (key === "corniola") o += '<ellipse cx="54" cy="62" rx="16" ry="20" fill="#ffb347" opacity=".35"/>';
    if (key === "diaspro") for (let i = 0; i < 5; i++) o += '<path d="M' + f(16 + rand() * 20) + " " + f(24 + i * 16) + "q30 " + f(-8 + rand() * 16) + " 60 " + f(-6 + rand() * 12) + '" fill="none" stroke="#2a0808" stroke-width="' + f(0.6 + rand() * 1.4) + '" opacity=".4"/>';
    o += '<ellipse cx="38" cy="34" rx="12" ry="7" fill="#fff" opacity="' + (key === "ematite" || key === "ossidiana" ? 0.55 : 0.4) + '" transform="rotate(-28 38 34)"/><ellipse cx="62" cy="86" rx="14" ry="5" fill="#fff" opacity=".1" transform="rotate(-20 62 86)"/></g>';
    o += '<path d="' + p + '" fill="none" stroke="' + hsl(h, s0, Math.max(2, l - 40), 0.6) + '" stroke-width=".5"/>';
    return { d, o };
  }
  function artGem(it) {
    const id = "tzg" + uid++, g = it.gem, rar = T.RAR[it.r], rand = seeded(it.id);
    const lum = hsl(g.h, Math.max(30, g.s), Math.max(55, g.l));
    let defs = backdrop(id + "b", hsl(g.h, 35, 14), "#05060f") + halo(id + "h", lum, 0, 0.5) + halo(id + "r", rar.col, 0, 0.4), body = "";
    if (g.shape === "punta") body = point(g.h, g.s, g.l, "");
    else if (g.shape === "drusa") body = '<ellipse cx="50" cy="96" rx="34" ry="9" fill="' + hsl(g.h, 20, 14) + '"/>' + point(g.h, g.s, g.l - 6, "translate(-8 26) rotate(-20 50 98) scale(.62)") + point(g.h, g.s, g.l - 4, "translate(30 32) rotate(18 50 98) scale(.56)") + point(g.h, g.s, g.l, "translate(7.5 6) scale(.85)") + '<ellipse cx="50" cy="99" rx="30" ry="6" fill="' + hsl(g.h, 22, 20) + '"/>';
    else if (g.shape === "taglio-brillante") body = brilliant(g.h, g.s + 10, g.l - 22, 37, 37, 16, 0.2);
    else if (g.shape === "taglio-ovale") body = brilliant(g.h, g.s, g.l, 30, 39, 14, 0.2);
    else if (g.shape === "taglio-cuscino") body = brilliant(g.h, g.s, g.l, 35, 35, 8, Math.PI / 8);
    else if (g.shape === "taglio-smeraldo") body = stepcut(g.h, g.s, g.l);
    else { const t = tumbled(it, id, rand); defs += t.d; body = t.o; }
    let s = "<defs>" + defs + "</defs>" + '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'b)"/>' + dust(rand, 24, lum) + '<circle cx="' + CX + '" cy="' + CY + '" r="54" fill="url(#' + id + 'h)"/>';
    if (it.r >= 2) s += '<circle cx="' + CX + '" cy="' + CY + '" r="50" fill="url(#' + id + 'r)"/>';
    s += '<ellipse cx="' + CX + '" cy="102" rx="26" ry="3.6" fill="#000" opacity=".45"/>' + body;
    if (it.r >= 2) for (let i = 0; i < 5; i++) { const x = 18 + rand() * 64, y = 14 + rand() * 80, k = 1.6 + rand() * 2.4; s += '<path d="M' + f(x) + " " + f(y - k) + "L" + f(x + k * 0.22) + " " + f(y - k * 0.22) + "L" + f(x + k) + " " + f(y) + "L" + f(x + k * 0.22) + " " + f(y + k * 0.22) + "L" + f(x) + " " + f(y + k) + "L" + f(x - k * 0.22) + " " + f(y + k * 0.22) + "L" + f(x - k) + " " + f(y) + "L" + f(x - k * 0.22) + " " + f(y - k * 0.22) + 'Z" fill="#fff" opacity="' + f(0.5 + rand() * 0.45) + '"/>'; }
    return svg(s, "tz-a-gem");
  }

  /* ---------- immagine di un oggetto ---------- */
  T.artSvg = (it) => (it.iau ? artConst(it) : it.gem ? artGem(it) : it.rune ? artRune(it) : it.glyph || it.sym ? artMedal(it) : "");
  T.art = (id) => {
    const it = typeof id === "string" ? T.item(id) : id; if (!it) return "";
    if (it.img) return '<img class="tz-ph' + (it.tall ? " is-tall" : "") + '" src="' + esc(it.img) + '" alt="" loading="lazy" decoding="async" draggable="false">';
    if (it.artHtml) return it.artHtml;
    return T.artSvg(it);
  };

  /* ---------- la carta di un oggetto ---------- */
  const STAR = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .6l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 8.7 2.7 10.6l.8-3.7L.7 4.4l3.7-.4z"/></svg>';
  T.stars = (lvl) => '<span class="tz-lv" role="img" aria-label="Livello ' + lvl + ' su 5">' + STAR.repeat(lvl) + "</span>";
  /* opt: { locked: mostra la sagoma, plain: senza livello, tag: testo in alto } */
  T.card = (id, opt) => {
    const it = typeof id === "string" ? T.item(id) : id; if (!it) return "";
    opt = opt || {};
    const rar = T.RAR[it.r], locked = opt.locked != null ? opt.locked : !T.has(it.id), lvl = T.level(it.id);
    return '<div class="tz-card r' + it.r + (locked ? " is-locked" : "") + (it.tall ? " is-tallart" : "") + '" data-id="' + esc(it.id) + '" style="--rc:' + rar.col + ";--rg:" + rar.glow + '">' +
      '<div class="tz-card-art">' + T.art(it) + "</div>" +
      (opt.tag ? '<span class="tz-card-tag">' + esc(opt.tag) + "</span>" : "") +
      '<div class="tz-card-plate"><b>' + esc(it.n) + "</b><span>" + rar.n + (!locked && lvl > 1 && !opt.plain ? T.stars(lvl) : "") + "</span></div>" +
      (it.r >= 2 ? '<i class="tz-holo" aria-hidden="true"></i>' : "") + "</div>";
  };
  T.back = (r) => '<div class="tz-back" style="--rc:' + T.RAR[r].col + ";--rg:" + T.RAR[r].glow + '"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M24 2c1.6 12 8 18.4 22 22-14 3.6-20.4 10-22 22-1.6-12-8-18.4-22-22C16 20.4 22.4 14 24 2z"/></svg></div>';

  /* ---------- per le immagini da condividere: l'oggetto come immagine caricabile su canvas ---------- */
  T.artImage = (it) => new Promise((res) => {
    const im = new Image(); im.decoding = "async";
    im.onload = () => res(im); im.onerror = () => res(null);
    if (it.img) im.src = it.img;
    else { const s = T.artSvg(it).replace("<svg ", '<svg width="800" height="896" '); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); }
  });
})();
