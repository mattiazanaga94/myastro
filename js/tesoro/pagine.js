/* ===== MyAstro · Tesoro: le pagine =====
   #/tesoro      scrigno di ogni giorno, bauli in attesa, missioni, bauli da prendere con la polvere, cammino, inviti
   #/collezione  le raccolte e, dentro ognuna, tutti gli oggetti (anche quelli ancora da trovare)
   #/vetrina     i sei oggetti che scegli di mostrare, da condividere
   In più: la scheda di ogni oggetto, le probabilità di ogni baule, le cartoline, il pulsante in alto e la tessera in home. */
(function () {
  "use strict";
  const MA = window.MA, T = MA.tz, U = MA.ui, $ = U.$, esc = U.esc;
  const tr = (s) => (MA.lingua ? MA.lingua.t(s) : s);
  const root = document.documentElement;
  const nf = (n) => Number(n).toLocaleString("it-IT");
  const pct = (p) => (p >= 10 ? p.toFixed(0) : p >= 1 ? p.toFixed(1) : p >= 0.1 ? p.toFixed(2) : p.toFixed(3)).replace(".", ",").replace(/,0+$/, "") + "%";
  const day = (ts, o) => new Date(ts).toLocaleDateString("it-IT", o || { day: "numeric", month: "long", year: "numeric" });
  const TINT = { alba: ["#ffd9ae", "255,217,174"], radioso: ["#ffcf8a", "255,200,130"], geode: ["#6fc3ff", "111,195,255"], nebulosa: ["#c08bff", "192,139,255"], sigillo: ["#ffcf8a", "255,200,130"], capodanno: ["#ff9db0", "255,157,176"], amicizia: ["#ffb7c9", "255,183,201"], dono: ["#ffcf8a", "255,200,130"] };
  const mini = (type, cls) => '<span class="tz-mini ' + (cls || "") + '" style="--bc:' + (TINT[type] || TINT.alba)[0] + ";--bg:" + (TINT[type] || TINT.alba)[1] + '" aria-hidden="true">' + T.chestArt(type) + "</span>";
  const dust = (n, cls) => '<span class="tz-dust ' + (cls || "") + '"><i class="tz-dust-i"></i>' + nf(n) + "</span>";
  const bar = (v, max, label) => '<span class="tz-bar" role="img" aria-label="' + esc(label || v + " su " + max) + '"><i style="--v:' + (max ? Math.min(1, v / max) : 0).toFixed(4) + '"></i></span>';
  const IC = {
    chest: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11V9a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2M3.500 11h17v7.500a1.500 1.500 0 0 1-1.500 1.500H5a1.500 1.500 0 0 1-1.500-1.500Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="10.200" y="9.500" width="3.600" height="4.600" rx="1.200" fill="currentColor"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  };

  /* ---------- avvisi brevi, uno alla volta ---------- */
  const Q = []; let qBusy = false;
  function toast(text) { Q.push(text); if (qBusy) return; qBusy = true; (function next() { const x = Q.shift(); if (!x) { qBusy = false; return; } U.toast(tr(x)); setTimeout(next, 3500); })(); }

  /* ---------- foglio: scheda che sale dal basso (telefono) o finestra al centro (computer) ---------- */
  let openSheet = null;
  function sheet(html, opt) {
    opt = opt || {}; if (openSheet) openSheet.close(true);
    const last = document.activeElement, el = document.createElement("div");
    el.className = "tz-sheet " + (opt.cls || ""); el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", opt.label || "Dettagli");
    el.innerHTML = '<div class="tz-sheet-bg" data-x></div><div class="tz-sheet-box" tabindex="-1"><button type="button" class="tz-sheet-x" data-x aria-label="Chiudi">' + IC.x + '</button><div class="tz-sheet-body">' + html + "</div></div>"; veste(el);
    document.body.appendChild(el); try { if (MA.lingua && MA.lingua.walk) MA.lingua.walk(el); } catch (e) {} root.classList.add("x-lock"); void el.offsetWidth; el.classList.add("on");
    const box = el.querySelector(".tz-sheet-box"); setTimeout(() => { try { box.focus({ preventScroll: true }); } catch (e) {} }, 40);
    function key(e) {
      if (openSheet !== api || T.playing()) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
      if (e.key === "Tab") { const f = [...el.querySelectorAll("button,a[href],input,[tabindex='0']")].filter((x) => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === box)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    }
    function close(fast) {
      if (openSheet !== api) return; openSheet = null; document.removeEventListener("keydown", key, true);
      el.classList.remove("on"); if (!document.querySelector(".x-uni.on,.tz-stage")) root.classList.remove("x-lock");
      setTimeout(() => el.remove(), fast ? 0 : 320); if (!fast && last && last.focus && document.contains(last)) try { last.focus({ preventScroll: true }); } catch (e) {}
      if (opt.onClose) opt.onClose();
    }
    el.addEventListener("click", (e) => { if (e.target.closest("[data-x]")) close(); });
    document.addEventListener("keydown", key, true);
    const api = { el, close, body: el.querySelector(".tz-sheet-body") }; openSheet = api; return api;
  }
  addEventListener("hashchange", () => { if (openSheet) openSheet.close(true); });

  /* ---------- dove si trova un oggetto, con la sua probabilità ---------- */
  function whereFound(it) {
    const out = [];
    Object.keys(T.CHESTS).forEach((k) => {
      const ch = T.CHESTS[k], o = T.oddsFor(k); if (!o) return;
      const inMain = ch.sets.includes(it.set) && !it.special, inFirst = ch.first && ch.first.set === it.set;
      const row = (inFirst ? o.first : inMain ? o.rows : []).find((r) => r.r === it.r);
      if (row && row.pct > 0) out.push({ k, ch, each: row.each, first: !!inFirst });
    });
    return out;
  }

  /* ---------- scheda di un oggetto ---------- */
  function itemHtml(it) {
    const own = T.state().own[it.id], rar = T.RAR[it.r], set = T.SETS.find((s) => s.id === it.set) || {}, aff = T.affinity(it), me = T.me();
    const tal = T.talisman(), isTal = tal && tal.id === it.id, bonus = T.ECON.talisman[it.r] + aff * T.ECON.affinity;
    let h = '<div class="tz-it" style="--rc:' + rar.col + ";--rg:" + rar.glow + '"><div class="tz-it-card"><div class="tz-tilt">' + T.card(it, { locked: !own, plain: true }) + "</div></div><div class=\"tz-it-txt\">";
    h += '<p class="tz-it-k"><b>' + rar.n + "</b><span>" + esc(set.n || "") + "</span><span>N. " + it.no + " di " + T.ITEMS.length + "</span></p><h2>" + esc(it.n) + "</h2>";
    if (own) {
      const lvl = T.level(it.id), nx = T.nextLevelAt(it.id);
      h += '<p class="tz-it-lv">' + T.stars(lvl) + "<span>Livello " + lvl + (nx ? ". Ancora " + (nx - own.n) + (nx - own.n === 1 ? " copia" : " copie") + " per il prossimo" : ", il massimo") + "</span></p>";
      if (aff === 2) h += '<p class="tz-it-aff">Ti appartiene per nascita' + (me && me.z ? ": sei " + esc(me.z.name) : "") + ".</p>";
      else if (aff === 1 && it.el) h += '<p class="tz-it-aff">In sintonia con il tuo elemento, ' + esc(it.el) + ".</p>";
      h += "<h3>La sua storia</h3><p>" + esc(it.d) + "</p><h3>Come usarlo</h3><p>" + esc(it.u) + "</p>";
      h += '<p class="tz-it-meta">Trovato il ' + day(own.t) + (own.n > 1 ? ", " + own.n + " volte in tutto" : "") + (own.ed === 1 ? ". Prima edizione." : ".") + "</p>";
      h += '<div class="tz-it-act"><button type="button" class="btn ' + (T.inShow(it.id) ? "" : "gold") + '" data-tz="show:' + it.id + '">' + (T.inShow(it.id) ? "Togli dalla vetrina" : "Metti in vetrina") + "</button>" +
        '<button type="button" class="btn" data-tz="tal:' + it.id + '"' + (isTal ? " disabled" : "") + ">" + (isTal ? "È il tuo talismano di oggi" : "Portalo con te oggi") + "</button>" +
        '<button type="button" class="btn" data-tz="share:' + it.id + '">Condividi</button>' + (it.link && it.link !== "#/tesoro" ? '<a class="btn ghost" href="' + esc(it.link) + '">Leggi di più</a>' : "") + "</div>";
      h += '<p class="tz-it-note">Portarlo con te per un giorno aggiunge il ' + bonus + "% alla polvere di stelle che raccogli" + (aff ? ", perché è legato a te" : "") + ".</p>";
    } else {
      const w = whereFound(it);
      h += '<p class="tz-it-miss">Non l\'hai ancora trovato. La sua storia si legge quando arriva.</p>';
      if (it.special) h += "<p>" + esc(it.d) + "</p>";
      else if (w.length) h += "<h3>Dove si trova</h3><ul class=\"tz-it-where\">" + w.map((x) => "<li><button type=\"button\" class=\"tz-link\" data-tz=\"odds:" + x.k + '">' + esc(x.ch.n) + "</button><span>" + pct(x.each) + (x.first ? " sul primo oggetto" : " per ogni oggetto") + "</span></li>").join("") + "</ul>";
      const ev = set.event && T.eventState(set.id);
      if (ev && ev.phase !== "on") h += '<p class="tz-it-note">' + (ev.phase === "after" ? "Questa raccolta apparteneva a un evento che è finito." : "Questa raccolta si apre dal " + day(ev.ev.from + "T12:00:00", { day: "numeric", month: "long" }) + " al " + day(ev.ev.to + "T12:00:00", { day: "numeric", month: "long" }) + ".") + "</p>";
      h += '<div class="tz-it-act"><a class="btn gold" href="#/tesoro">Vai ai bauli</a></div>';
    }
    return h + "</div></div>";
  }
  T.show = function (id) {
    const it = typeof id === "string" ? T.item(id) : id; if (!it) return;
    const s = sheet(itemHtml(it), { cls: "tz-sheet-it", label: it.n });
    const tilt = s.el.querySelector(".tz-tilt"), card = tilt && tilt.querySelector(".tz-card");
    if (tilt && card && !card.classList.contains("is-locked") && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      tilt.addEventListener("pointermove", (e) => { const r = tilt.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; card.classList.add("is-live"); card.style.transform = "rotateY(" + (x * 22).toFixed(1) + "deg) rotateX(" + (-y * 18).toFixed(1) + "deg)"; card.style.setProperty("--hx", (50 - x * 160).toFixed(0) + "%"); card.style.setProperty("--hy", (50 - y * 120).toFixed(0) + "%"); });
      tilt.addEventListener("pointerleave", () => { card.style.transform = ""; card.classList.remove("is-live"); });
    }
  };

  /* ---------- probabilità di un baule ---------- */
  function oddsHtml(type) {
    const ch = T.CHESTS[type], o = T.oddsFor(type); if (!ch) return "";
    if (!o) return "<h2>" + esc(ch.n) + "</h2><p>" + esc(ch.say) + "</p><p>Questo scrigno non ha sorte: contiene sempre il talismano del tuo segno, la sua costellazione, la sua pietra e la Prima luce.</p>";
    const table = (rows, cap) => '<table class="tz-odds"><caption>' + esc(cap) + '</caption><thead><tr><th scope="col">Rarità</th><th scope="col">Probabilità</th><th scope="col">Oggetti</th><th scope="col">Ciascuno</th></tr></thead><tbody>' +
      rows.filter((r) => r.pct > 0).map((r) => '<tr style="--rc:' + T.RAR[r.r].col + '"><th scope="row"><i></i>' + T.RAR[r.r].n + "</th><td>" + pct(r.pct) + "</td><td>" + r.count + "</td><td>" + pct(r.each) + "</td></tr>").join("") + "</tbody></table>";
    const list = (rows, pool) => rows.filter((r) => r.pct > 0).map((r) => "<p><b style=\"color:" + T.RAR[r.r].col + '">' + T.RAR[r.r].n + ", " + pct(r.each) + " ciascuno</b><br>" + pool.filter((i) => i.r === r.r).map((i) => esc(i.n)).join(", ") + ".</p>").join("");
    const pool = T.ITEMS.filter((i) => ch.sets.includes(i.set) && !i.special), fpool = ch.first ? T.ITEMS.filter((i) => i.set === ch.first.set) : [];
    return "<h2>" + esc(ch.n) + '</h2><p class="tz-odds-say">' + esc(ch.say) + " " + o.count + " oggetti a ogni apertura.</p>" +
      (o.first ? table(o.first, "Il primo oggetto, dalla raccolta " + o.firstSet) + table(o.rows, "Gli altri " + (o.count - 1)) : table(o.rows, "Per ogni oggetto")) +
      '<ul class="tz-odds-notes">' + o.notes.map((n) => "<li>" + esc(n) + "</li>").join("") + "</ul>" +
      '<details class="tz-odds-all"><summary>Tutti gli oggetti che può contenere</summary>' + (o.first ? "<h3>Primo oggetto</h3>" + list(o.first, fpool) + "<h3>Gli altri</h3>" : "") + list(o.rows, pool) + "</details>";
  }
  const showOdds = (type) => sheet(oddsHtml(type), { cls: "tz-sheet-odds", label: "Probabilità" });

  /* ---------- aprire ---------- */
  function open(res) {
    if (!res) return; if (openSheet) openSheet.close(true);
    T.play(res).then(() => { redraw(); topDot(); const tk = T.track(); if (tk.ready.length && pageNow() !== "tesoro") toast("Il Cammino delle stelle ha un premio per te"); });
  }

  /* ================= pagina: Tesoro ================= */
  const pageNow = () => (location.hash.replace(/^#\/?/, "") || "home").split("/")[0];
  function left(ms) { const m = Math.max(1, Math.round(ms / 60000)), h = Math.floor(m / 60); return h ? h + " h " + (m % 60) + " min" : m + " min"; }
  function weekDots(d) {
    const cur = d.ready ? d.next : d.streak, pos = ((cur - 1) % 7 + 7) % 7, done = d.ready ? pos : pos + 1;
    let h = '<ol class="tz-week" aria-label="I sette giorni: al settimo lo scrigno è radioso">';
    for (let i = 0; i < 7; i++) h += '<li class="' + (i < done ? "done" : i === done && d.ready ? "now" : "") + (i === 6 ? " big" : "") + '"><span>' + (i < done ? IC.ok : i + 1) + "</span></li>";
    return h + "</ol>";
  }
  function pTesoro() {
    const me = T.me(); if (!me) return "";
    T.ensureWelcome();
    const S = T.state(), d = T.daily(), sc = T.score(), tk = T.track(), ev = T.eventState("capodanno"), mis = T.missions(), tal = T.talisman();
    const total = T.ITEMS.length, own = T.owned();
    let h = '<div class="tz-page"><div class="tz-hero"><div class="eyebrow">' + esc(T.title(sc)) + "</div><h1>Il tuo tesoro</h1><p>Ogni giorno il cielo ti lascia qualcosa. Aprilo, leggi la sua storia, tienilo con te.</p>" +
      '<div class="tz-stat"><span>' + dust(S.dust) + "<small>polvere di stelle</small></span><span><b>" + S.daily.streak + "</b><small>" + (S.daily.streak === 1 ? "giorno di fila" : "giorni di fila") + "</small></span><a href=\"#/collezione\"><b>" + own + "</b><small>oggetti su " + total + "</small></a></div></div>";

    /* bauli in attesa */
    if (S.inbox.length) h += '<section class="tz-sec"><h2>Ti aspettano</h2><div class="tz-inbox">' + S.inbox.map((e, i) => { const ch = T.CHESTS[e.t]; return ch ? '<article class="tz-wait">' + mini(e.t) + "<div><h3>" + esc(ch.n) + "</h3><p>" + esc(e.why ? e.why + ". " : "") + esc(ch.say) + '</p><div class="tz-row"><button type="button" class="btn gold" data-tz="inbox:' + i + '">Apri</button><button type="button" class="tz-link" data-tz="odds:' + e.t + '">Cosa può contenere</button></div></div></article>' : ""; }).join("") + "</div></section>";

    /* scrigno di ogni giorno */
    const dch = T.CHESTS[d.type];
    h += '<section class="tz-sec"><article class="tz-today' + (d.ready ? " is-ready" : "") + '">' + mini(d.ready ? d.type : "alba", d.ready ? "" : "is-off") + '<div class="tz-today-t"><p class="eyebrow">' + (d.ready ? "Oggi, giorno " + d.next + (d.next > 1 ? " di fila" : "") : "Lo scrigno di oggi è aperto") + "</p><h2>" + (d.ready ? esc(dch.n) : "Il prossimo arriva tra " + '<span id="tz-left">' + left(d.msLeft) + "</span>") + "</h2><p>" +
      (d.ready ? esc(dch.say) + (d.forgiven ? " Ieri non sei passato: la tua serie continua lo stesso, per questa volta." : "") : "Torna domani: la serie cresce, e al settimo giorno di fila lo scrigno diventa radioso.") + "</p>" + weekDots(d) +
      '<div class="tz-row">' + (d.ready ? '<button type="button" class="btn gold" data-tz="daily">Apri lo scrigno</button>' : "") + '<button type="button" class="tz-link" data-tz="odds:alba">Probabilità</button><button type="button" class="tz-link" data-tz="odds:radioso">Scrigno radioso</button></div></div></article></section>';

    /* evento */
    if (ev && (ev.phase === "teaser" || ev.phase === "on")) {
      const p = T.setProgress("capodanno"), a = day(ev.ev.from + "T12:00:00", { day: "numeric", month: "long" }), b = day(ev.ev.to + "T12:00:00", { day: "numeric", month: "long" });
      h += '<section class="tz-sec"><article class="tz-ev">' + mini("capodanno") + '<div><p class="eyebrow">' + (ev.phase === "on" ? (ev.daysLeft === 0 ? "Ultimo giorno" : "Ancora " + (ev.daysLeft + 1) + " giorni") : ev.daysTo === 1 ? "Da domani" : "Tra " + ev.daysTo + " giorni") + "</p><h2>Capodanno 2027</h2><p>" +
        (ev.phase === "on" ? "Il Baule 2027 esiste solo in questi giorni, dal " + a + " al " + b + ". Uno al giorno: il primo oggetto viene sempre dalla raccolta di Capodanno. Chi lo apre il primo gennaio trova il primo Sole del 2027." : "Dal " + a + " al " + b + " arriva un baule che esiste solo in quei giorni, da lanciare in cielo come un fuoco. Dentro, i riti con cui il mondo saluta l'anno nuovo.") + "</p>" +
        (ev.phase === "on" ? '<p class="tz-ev-p">' + bar(p.have, p.all) + "<span>" + p.have + " di " + p.all + " oggetti di Capodanno</span></p>" : "") +
        '<div class="tz-row">' + (ev.phase === "on" ? (ev.ready ? '<button type="button" class="btn gold" data-tz="event:capodanno">Lancia il Baule 2027</button>' : '<span class="tz-done">' + IC.ok + "Aperto oggi. Domani ce n'è un altro.</span>") : "") + '<button type="button" class="tz-link" data-tz="odds:capodanno">Probabilità</button><a class="tz-link" href="#/collezione/capodanno">La raccolta</a></div></div></article></section>';
    }

    /* raccolta e vetrina */
    h += '<section class="tz-sec tz-two"><a class="tz-tile" href="#/collezione"><span class="eyebrow">' + own + " di " + total + '</span><h3>La tua collezione</h3><p>Nove raccolte: segni, costellazioni, pianeti, arcani, cristalli, rune, amuleti.</p>' + bar(own, total) + '</a><a class="tz-tile" href="#/vetrina"><span class="eyebrow">' + T.showcase().filter(Boolean).length + ' di 6</span><h3>La tua vetrina</h3><p>I sei oggetti che parlano di te, da mostrare a chi vuoi.</p></a></section>';

    /* talismano */
    h += '<section class="tz-sec"><article class="tz-tal">' + (tal ? '<button type="button" class="tz-cell" data-tz="item:' + tal.id + '" aria-label="' + esc(tal.n) + '">' + T.card(tal, { plain: true }) + "</button><div><p class=\"eyebrow\">Il talismano di oggi</p><h3>" + esc(tal.n) + "</h3><p>Lo porti con te fino a mezzanotte: +" + T.talismanBonus() + "% alla polvere di stelle che raccogli.</p></div>" : '<span class="tz-tal-e" aria-hidden="true">' + IC.plus + '</span><div><p class="eyebrow">Il talismano di oggi</p><h3>Scegli cosa portare con te</h3><p>Apri un oggetto della tua collezione e scegli «Portalo con te oggi». Quelli legati al tuo segno valgono di più.</p><a class="tz-link" href="#/collezione">Scegli dalla collezione</a></div>') + "</article></section>";

    /* missioni */
    h += '<section class="tz-sec"><h2>Tre cose per oggi</h2><p class="tz-sub">Ognuna porta ' + T.ECON.mission + " di polvere di stelle. Tutte e tre, altri " + T.ECON.missionAll + '.</p><ul class="tz-mis">' + mis.map((m) => '<li class="' + (m.done ? "done" : "") + '">' + (m.done ? '<span class="tz-mis-i">' + IC.ok + "</span><span>" + esc(m.t) + "</span><small>Fatto</small>" : '<a href="#/' + (m.page || "tesoro") + '"><span class="tz-mis-i"></span><span>' + esc(m.t) + "</span>" + dust(T.ECON.mission) + "</a>") + "</li>").join("") + "</ul></section>";

    /* bauli con la polvere */
    h += '<section class="tz-sec"><h2>Bauli da aprire con la polvere</h2><p class="tz-sub">La polvere di stelle non si compra: si raccoglie tornando ogni giorno, esplorando l\'app e ritrovando oggetti che hai già.</p><div class="tz-shop">' + ["geode", "nebulosa", "sigillo"].map((k) => { const ch = T.CHESTS[k], can = S.dust >= ch.price; return '<article class="tz-buy">' + mini(k) + "<h3>" + esc(ch.n) + "</h3><p>" + esc(ch.say) + '</p><button type="button" class="btn ' + (can ? "gold" : "") + '" data-tz="buy:' + k + '"' + (can ? "" : " disabled") + ' aria-label="Apri ' + esc(ch.n) + " per " + ch.price + ' di polvere di stelle">' + dust(ch.price) + "</button>" + (can ? "" : '<small class="tz-need">Ti mancano ' + nf(ch.price - S.dust) + "</small>") + '<button type="button" class="tz-link" data-tz="odds:' + k + '">Probabilità</button></article>'; }).join("") + "</div></section>";

    /* cammino */
    const nx = tk.next, span = nx ? nx[0] - tk.from : 1, prize = (s) => (s[1] === "dust" ? nf(s[2]) + " di polvere" : T.CHESTS[s[1]].n);
    h += '<section class="tz-sec"><h2>Il cammino delle stelle</h2><p class="tz-sub">Ogni oggetto vale punti: di più se è raro, di più se sale di livello. Una raccolta completa ne vale 50.</p><article class="tz-track"><div class="tz-track-h"><b>' + nf(sc) + "</b><span>punti, " + esc(T.title(sc)) + "</span></div>" + (nx ? bar(sc - tk.from, span, sc + " su " + nx[0]) + '<p>A ' + nf(nx[0]) + " punti: " + esc(prize(nx)) + ".</p>" : "<p>Hai percorso tutto il cammino. Il cielo ti conosce.</p>") +
      (tk.ready.length ? '<button type="button" class="btn gold" data-tz="track">Ritira ' + (tk.ready.length === 1 ? "il premio" : tk.ready.length + " premi") + "</button>" : "") +
      '<ol class="tz-steps">' + T.TRACK.map((s) => '<li class="' + (S.claimed.includes(s[0]) ? "done" : sc >= s[0] ? "ready" : "") + '"><b>' + nf(s[0]) + "</b><span>" + esc(prize(s)) + "</span></li>").join("") + "</ol></article></section>";

    /* invito */
    h += '<section class="tz-sec"><article class="tz-inv">' + mini("amicizia") + '<div><p class="eyebrow">Per te e per chi inviti</p><h2>Porta qui qualcuno a cui vuoi bene</h2><ol><li>Manda il tuo invito.</li><li>Chi entra con il tuo collegamento trova uno scrigno dell\'amicizia: quattro oggetti, almeno uno Epico, e il Nodo d\'amicizia.</li><li>Ti rimanda il suo grazie: toccalo, e lo stesso scrigno arriva a te.</li></ol><div class="tz-row"><button type="button" class="btn gold" data-tz="invite">Manda l\'invito</button>' + (S.inv.from ? '<button type="button" class="btn" data-tz="thanks">Ringrazia' + (S.inv.fromName ? " " + esc(S.inv.fromName) : " chi ti ha invitato") + "</button>" : "") + '<button type="button" class="tz-link" data-tz="odds:amicizia">Probabilità</button></div>' + (S.inv.thanks.length ? '<p class="tz-it-note">Ti hanno ringraziato ' + S.inv.thanks.length + (S.inv.thanks.length === 1 ? " persona" : " persone") + " su 20.</p>" : "") + "</div></article></section>";

    /* come funziona */
    h += '<section class="tz-sec"><details class="tz-how"><summary>Come funziona</summary><div><p><b>Gli oggetti.</b> Sono ' + total + ", in nove raccolte. Ognuno ha una storia vera e un modo di usarlo: talismani dei segni, costellazioni, pianeti, arcani, cristalli, rune, amuleti dei popoli.</p><p><b>Le rarità.</b> Comune, Raro, Epico, Leggendario. Le probabilità di ogni baule sono sempre scritte: tocca «Probabilità» accanto a ciascuno. Sono le stesse per tutti.</p><p><b>I doppioni.</b> Un oggetto che hai già non va perso: diventa polvere di stelle e lo fa salire di livello, fino al quinto.</p><p><b>La polvere di stelle.</b> Non si compra. Arriva dallo scrigno di ogni giorno, dalle tre cose per oggi, dall'esplorare le sezioni e dai doppioni.</p><p><b>La garanzia.</b> Almeno un Epico ogni " + T.PITY.epico + " oggetti trovati, almeno un Leggendario ogni " + T.PITY.leggendario + ".</p><p><b>Restano tuoi.</b> Gli oggetti non scadono e non hanno valore in denaro. Sono salvati su questo dispositivo" + (MA.conto ? " e, se hai un account, anche online" : "") + ".</p></div></details></section></div>";
    return h;
  }

  /* ================= pagina: Collezione ================= */
  let fil = { r: -1, own: 0 };
  function grid(items) {
    return '<div class="tz-grid">' + items.map((it) => '<button type="button" class="tz-cell" data-tz="item:' + it.id + '" aria-label="' + esc(it.n + ", " + T.RAR[it.r].n + (T.has(it.id) ? "" : ", da trovare")) + '">' + T.card(it) + "</button>").join("") + "</div>";
  }
  function pCollezione(arg) {
    if (!T.me()) return "";
    const set = arg && T.SETS.find((s) => s.id === arg), total = T.ITEMS.length, own = T.owned(), sc = T.score();
    if (set) {
      const all = T.ITEMS.filter((i) => i.set === set.id), p = T.setProgress(set.id), ev = set.event && T.eventState(set.id);
      const items = all.filter((i) => (fil.r < 0 || i.r === fil.r) && (!fil.own || (fil.own === 1 ? T.has(i.id) : !T.has(i.id))));
      const rs = [...new Set(all.map((i) => i.r))].sort();
      const chests = Object.keys(T.CHESTS).filter((k) => { const c = T.CHESTS[k]; return !c.scripted && (c.sets.includes(set.id) || (c.first && c.first.set === set.id)) && !set.special; });
      return '<div class="tz-page"><div class="tz-hero"><div class="eyebrow">Raccolta</div><h1>' + esc(set.n) + "</h1><p>" + esc(set.say) + (p.have === p.all ? " Completa: 50 punti." : "") + '</p><div class="tz-prog">' + bar(p.have, p.all) + "<span>" + p.have + " di " + p.all + "</span></div></div>" +
        (ev && ev.phase !== "on" ? '<p class="tz-banner">' + (ev.phase === "after" ? "L'evento è finito: gli oggetti che hai restano tuoi." : "Si apre dal " + day(ev.ev.from + "T12:00:00", { day: "numeric", month: "long" }) + " al " + day(ev.ev.to + "T12:00:00", { day: "numeric", month: "long" }) + ".") + "</p>" : "") +
        '<div class="tz-fil" role="group" aria-label="Filtri"><button type="button" class="chip' + (fil.r < 0 ? " on" : "") + '" data-tz="fr:-1" aria-pressed="' + (fil.r < 0) + '">Tutte</button>' + rs.map((r) => '<button type="button" class="chip' + (fil.r === r ? " on" : "") + '" data-tz="fr:' + r + '" aria-pressed="' + (fil.r === r) + '">' + T.RAR[r].n + "</button>").join("") + '<span class="tz-fil-s"></span><button type="button" class="chip' + (fil.own === 1 ? " on" : "") + '" data-tz="fo:1" aria-pressed="' + (fil.own === 1) + '">Trovati</button><button type="button" class="chip' + (fil.own === 2 ? " on" : "") + '" data-tz="fo:2" aria-pressed="' + (fil.own === 2) + '">Da trovare</button></div>' +
        (items.length ? grid(items) : '<p class="tz-empty">Nessun oggetto con questi filtri.</p>') +
        '<div class="tz-foot">' + (chests.length ? "<p>Si trovano in: " + chests.map((k) => '<button type="button" class="tz-link" data-tz="odds:' + k + '">' + esc(T.CHESTS[k].n) + "</button>").join(", ") + ".</p>" : "") + '<div class="tz-row"><a class="btn" href="#/collezione">Tutte le raccolte</a>' + (set.link && set.link !== "#/tesoro" ? '<a class="btn ghost" href="' + esc(set.link) + '">Approfondisci nell\'app</a>' : "") + "</div></div></div>";
    }
    const best = (id) => { const a = T.ITEMS.filter((i) => i.set === id), o = a.filter((i) => T.has(i.id)).sort((x, y) => y.r - x.r); return o.concat(a.filter((i) => !T.has(i.id)).sort((x, y) => y.r - x.r)).slice(0, 3); };
    const rc = [0, 1, 2, 3].map((r) => { const a = T.ITEMS.filter((i) => i.r === r); return [a.filter((i) => T.has(i.id)).length, a.length]; });
    return '<div class="tz-page"><div class="tz-hero"><div class="eyebrow">' + nf(sc) + " punti, " + esc(T.title(sc)) + "</div><h1>La tua collezione</h1><p>Ogni oggetto ha una storia vera e un uso. Quelli in ombra ti aspettano ancora.</p>" +
      '<div class="tz-prog">' + bar(own, total) + "<span>" + own + " di " + total + '</span></div><ul class="tz-rar">' + rc.map((c, r) => '<li style="--rc:' + T.RAR[r].col + '"><i></i>' + T.RAR[r].n + " <b>" + c[0] + "</b> di " + c[1] + "</li>").join("") + "</ul></div>" +
      '<div class="tz-albums">' + T.SETS.map((s) => { const p = T.setProgress(s.id), ev = s.event && T.eventState(s.id); if (ev && ev.phase === "off" && !p.have) return ""; return '<a class="tz-album' + (p.have === p.all ? " is-full" : "") + '" href="#/collezione/' + s.id + '" style="--hue:' + s.hue + '"><span class="tz-fan">' + best(s.id).map((it) => T.card(it, { plain: true })).join("") + '</span><span class="tz-album-t"><h3>' + esc(s.n) + "</h3><p>" + esc(s.say) + "</p>" + bar(p.have, p.all) + "<small>" + p.have + " di " + p.all + (p.have === p.all ? ", completa" : "") + "</small></span></a>"; }).join("") + "</div>" +
      '<div class="tz-foot"><div class="tz-row"><a class="btn gold" href="#/tesoro">Vai ai bauli</a><a class="btn" href="#/vetrina">La tua vetrina</a></div></div></div>';
  }

  /* ================= pagina: Vetrina ================= */
  const BGS = [["notte", "Notte"], ["alba", "Alba"], ["nebulosa", "Nebulosa"], ["oro", "Oro"]];
  function stats() {
    const S = T.state(), own = Object.keys(S.own).map((id) => T.item(id)).filter(Boolean);
    return [[own.length, "oggetti"], [T.score(), "punti"], [own.filter((i) => i.r === 3).length, "leggendari"], [T.SETS.filter((s) => { const p = T.setProgress(s.id); return p.all && p.have === p.all; }).length, "raccolte complete"], [S.daily.streak, S.daily.streak === 1 ? "giorno di fila" : "giorni di fila"]];
  }
  function pVetrina() {
    const me = T.me(); if (!me) return "";
    const S = T.state(), show = T.showcase().slice(); while (show.length < 6) show.push("");
    const bg = BGS.some((b) => b[0] === S.bg) ? S.bg : "notte", n = show.filter(Boolean).length;
    return '<div class="tz-page"><div class="tz-hero"><div class="eyebrow">' + esc(T.title()) + "</div><h1>La vetrina di " + esc(me.name) + "</h1><p>Sei posti per gli oggetti che parlano di te. Tocca un posto per scegliere cosa metterci.</p></div>" +
      '<div class="tz-case bg-' + bg + '"><div class="tz-case-g">' + show.map((id, i) => { const it = id && T.item(id); return '<button type="button" class="tz-slot' + (it ? "" : " is-empty") + '" data-tz="slot:' + i + '" aria-label="' + (it ? esc(it.n) + ", posto " + (i + 1) + ": cambia" : "Posto " + (i + 1) + " vuoto: scegli un oggetto") + '">' + (it ? T.card(it, { plain: true }) : IC.plus) + "</button>"; }).join("") + '</div><ul class="tz-case-s">' + stats().map((s) => "<li><b>" + nf(s[0]) + "</b><span>" + s[1] + "</span></li>").join("") + "</ul></div>" +
      '<div class="tz-fil" role="group" aria-label="Sfondo della vetrina"><span class="tz-fil-l">Sfondo</span>' + BGS.map((b) => '<button type="button" class="chip' + (b[0] === bg ? " on" : "") + '" data-tz="bg:' + b[0] + '" aria-pressed="' + (b[0] === bg) + '">' + b[1] + "</button>").join("") + "</div>" +
      '<div class="tz-foot"><div class="tz-row"><button type="button" class="btn gold" data-tz="shareshow"' + (n ? "" : " disabled") + '>Condividi la vetrina</button><a class="btn" href="#/collezione">La collezione</a></div>' + (n ? "" : '<p class="tz-it-note">Metti almeno un oggetto per poterla condividere.</p>') + "</div></div>";
  }
  function pickSlot(slot) {
    const own = T.ITEMS.filter((i) => T.has(i.id)).sort((a, b) => b.r - a.r || T.affinity(b) - T.affinity(a)), cur = T.showcase()[slot];
    if (!own.length) { toast("Apri prima uno scrigno: la vetrina si riempie con ciò che trovi."); return; }
    sheet("<h2>Posto " + (slot + 1) + "</h2><p class=\"tz-sub\">Scegli l'oggetto da mettere qui.</p>" + (cur ? '<div class="tz-row"><button type="button" class="btn" data-tz="put:' + slot + ':">Lascia vuoto</button><button type="button" class="btn" data-tz="item:' + cur + '">Apri la scheda</button></div>' : "") +
      '<div class="tz-grid tz-grid-s">' + own.map((it) => '<button type="button" class="tz-cell' + (it.id === cur ? " is-cur" : "") + '" data-tz="put:' + slot + ":" + it.id + '" aria-label="' + esc(it.n) + '">' + T.card(it, { plain: true }) + "</button>").join("") + "</div>", { cls: "tz-sheet-pick", label: "Scegli un oggetto" });
  }

  /* ================= cartoline ================= */
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function wrap(x, text, maxW) { const ws = String(text).split(/\s+/), L = []; let l = ""; ws.forEach((w) => { const y = l ? l + " " + w : w; if (x.measureText(y).width > maxW && l) { L.push(l); l = w; } else l = y; }); if (l) L.push(l); return L; }
  const fontsReady = () => (document.fonts && document.fonts.load ? Promise.all([document.fonts.load('600 60px "Cifre"', "0123456789%"), document.fonts.load('500 60px "Bodoni Moda"'), document.fonts.load('italic 500 60px "Bodoni Moda"'), document.fonts.load('500 30px "Instrument Sans"')]).catch(() => {}) : Promise.resolve());
  const SERIF = '"Cifre","Bodoni Moda",Didot,Georgia,serif', SANS = '"Instrument Sans",Helvetica,Arial,sans-serif';
  const siteLine = () => (location.host + location.pathname.replace(/index\.html$/, "").replace(/\/$/, "")) || "MyAstro";
  function backdrop(x, W, H, glow, seed, tone) {
    const g = x.createLinearGradient(0, 0, 0, H); const T2 = { notte: ["#04050d", "#14113a"], alba: ["#0b0714", "#4a2530"], nebulosa: ["#05061a", "#2a1a5e"], oro: ["#0a0805", "#3a2a10"] }[tone || "notte"];
    g.addColorStop(0, T2[0]); g.addColorStop(0.6, T2[1]); g.addColorStop(1, "#04050d"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const r1 = x.createRadialGradient(W / 2, H * 0.4, 30, W / 2, H * 0.4, W * 0.85); r1.addColorStop(0, "rgba(" + glow + ",.34)"); r1.addColorStop(1, "rgba(" + glow + ",0)"); x.fillStyle = r1; x.fillRect(0, 0, W, H);
    let s = seed || 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 220; i++) { x.globalAlpha = 0.2 + rnd() * 0.7; x.fillStyle = "#fff"; x.beginPath(); x.arc(rnd() * W, rnd() * H, rnd() * 1.8 + 0.3, 0, 7); x.fill(); } x.globalAlpha = 1;
  }
  function drawCard(x, it, img, a, b, w) {
    const h = w * 1.4, r = w * 0.075, rar = T.RAR[it.r], artH = h * 0.8;
    x.save(); x.shadowColor = "rgba(" + rar.glow + ",.75)"; x.shadowBlur = w * 0.16; rr(x, a, b, w, h, r); x.fillStyle = "#090a18"; x.fill(); x.restore();
    x.save(); rr(x, a, b, w, h, r); x.clip();
    const g = x.createRadialGradient(a + w / 2, b + artH * 0.4, 10, a + w / 2, b + artH * 0.4, w * 0.9); g.addColorStop(0, "#221a44"); g.addColorStop(1, "#07081a"); x.fillStyle = g; x.fillRect(a, b, w, h);
    if (img) { const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      if (it.tall) { const k = Math.min(w / iw, (artH * 0.9) / ih), dw = iw * k, dh = ih * k; x.drawImage(img, a + (w - dw) / 2, b + artH * 0.07, dw, dh); }
      else { const k = Math.max(w / iw, artH / ih), dw = iw * k, dh = ih * k; x.save(); x.beginPath(); x.rect(a, b, w, artH); x.clip(); x.drawImage(img, a + (w - dw) / 2, b + (artH - dh) / 2, dw, dh); x.restore(); } }
    const pg = x.createLinearGradient(0, b + h * 0.73, 0, b + h); pg.addColorStop(0, "rgba(7,8,20,0)"); pg.addColorStop(0.3, "rgba(7,8,20,.9)"); pg.addColorStop(0.62, "#070814"); x.fillStyle = pg; x.fillRect(a, b + h * 0.73, w, h * 0.27);
    x.textAlign = "center"; x.fillStyle = "#f3eff9"; let fs = w * 0.09; x.font = "500 " + fs + "px " + SERIF; let L = wrap(x, it.n, w * 0.86); if (L.length > 2) { fs = w * 0.075; x.font = "500 " + fs + "px " + SERIF; L = wrap(x, it.n, w * 0.86).slice(0, 2); }
    const base = b + h - w * 0.15; L.forEach((l, i) => x.fillText(l, a + w / 2, base - (L.length - 1 - i) * fs * 1.06));
    x.fillStyle = rar.col; x.font = "600 " + w * 0.058 + "px " + SANS; x.fillText(rar.n, a + w / 2, b + h - w * 0.065);
    x.restore();
    x.save(); rr(x, a + 1, b + 1, w - 2, h - 2, r); x.strokeStyle = "rgba(" + rar.glow + ",.85)"; x.lineWidth = Math.max(2, w * 0.008); x.stroke(); rr(x, a + w * 0.03, b + w * 0.03, w * 0.94, h - w * 0.06, r * 0.7); x.strokeStyle = "rgba(" + rar.glow + ",.3)"; x.lineWidth = 1.5; x.stroke(); x.restore();
  }
  function footer(x, W, H) { x.textAlign = "center"; x.fillStyle = "#f3eff9"; x.font = "500 58px " + SERIF; x.fillText("MyAstro", W / 2, H - 150); x.fillStyle = "#ffd9ae"; x.font = "400 30px " + SANS; x.fillText(siteLine(), W / 2, H - 96); }
  const toFile = (c, name) => new Promise((res) => { try { c.toBlob((b) => res(b ? new File([b], name, { type: "image/jpeg" }) : null), "image/jpeg", 0.92); } catch (e) { res(null); } });
  const baseUrl = () => location.href.replace(/[#?].*$/, "");
  function itemImage(it) {
    return Promise.all([T.artImage(it), fontsReady()]).then(([img]) => {
      const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), rar = T.RAR[it.r], me = T.me();
      backdrop(x, W, H, rar.glow, it.no * 97 + 13);
      x.textAlign = "center"; x.fillStyle = "#ffd9ae"; x.font = "500 38px " + SANS; x.fillText(tr("Ho trovato"), W / 2, 190);
      drawCard(x, it, img, (W - 620) / 2, 260, 620);
      x.fillStyle = "#c2bed6"; x.font = "500 42px " + SERIF; let y = 1260; wrap(x, it.d, W - 220).slice(0, 5).forEach((l, i, a) => { x.fillText(i === 4 && a.length === 5 ? l.replace(/[,;:.]?\s*\S*$/, "…") : l, W / 2, y); y += 60; });
      const aff = T.affinity(it); if (aff === 2 && me) { x.fillStyle = "#ffd9ae"; x.font = "500 34px " + SANS; x.fillText(tr("Mi appartiene per nascita"), W / 2, y + 30); }
      footer(x, W, H); return toFile(c, "myastro-" + it.id + ".jpg");
    });
  }
  function showImage() {
    const ids = T.showcase().filter(Boolean), items = ids.map((id) => T.item(id)), S = T.state(), me = T.me();
    return Promise.all([fontsReady()].concat(items.map((it) => T.artImage(it)))).then((a) => {
      const imgs = a.slice(1), W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
      const top = items.slice().sort((p, q) => q.r - p.r)[0]; backdrop(x, W, H, T.RAR[top.r].glow, 4242, S.bg || "notte");
      x.textAlign = "center"; x.fillStyle = "#ffd9ae"; x.font = "500 36px " + SANS; x.fillText(T.title(), W / 2, 170);
      x.fillStyle = "#f3eff9"; let fs = 84; do { x.font = "500 " + fs + "px " + SERIF; fs -= 4; } while (x.measureText(tr("La vetrina di") + " " + me.name).width > W - 140 && fs > 44); x.fillText(tr("La vetrina di") + " " + me.name, W / 2, 270);
      const n = items.length, cols = n <= 1 ? 1 : n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), w = cols === 1 ? 560 : cols === 2 ? 400 : 290, gap = 34, h = w * 1.4, gw = cols * w + (cols - 1) * gap, gh = rows * h + (rows - 1) * gap, y0 = 350 + Math.max(0, (1180 - gh) / 2);
      items.forEach((it, i) => { const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), rowW = inRow * w + (inRow - 1) * gap; drawCard(x, it, imgs[i], (W - rowW) / 2 + (i % cols) * (w + gap), y0 + r * (h + gap), w); });
      const st = stats().slice(0, 3); x.font = "400 34px " + SANS; x.fillStyle = "#c2bed6"; x.fillText(st.map((s) => nf(s[0]) + " " + tr(s[1])).join("  ·  "), W / 2, H - 250);
      footer(x, W, H); return toFile(c, "myastro-vetrina.jpg");
    });
  }
  function shareOut(filePromise, text) { return filePromise.then((f) => (MA.share ? MA.share({ file: f || undefined, title: "MyAstro", text: tr(text), url: baseUrl() }) : null)); }

  /* ================= azioni ================= */
  function redraw() {
    const pg = pageNow(), arg = (location.hash.replace(/^#\/?/, "").split("/")[1]) || "", box = $("#view .page"); if (!box || !PAGES[pg]) return;
    const y = scrollY; box.innerHTML = PAGES[pg](arg); after(pg); scrollTo(0, y);
  }
  const ACT = {
    daily() { open(T.claimDaily()); },
    inbox(i) { open(T.openInbox(+i)); },
    event(id) { open(T.claimEvent(id)); },
    buy(k) { const ch = T.CHESTS[k]; if (!ch) return; if (T.dust() < ch.price) { toast("Ti manca ancora un po' di polvere di stelle."); return; } open(T.buy(k)); },
    odds(k) { showOdds(k); },
    item(id) { T.show(id); },
    track() { const out = T.claimTrack(); if (!out.length) return; const d = out.filter((s) => s[1] === "dust").reduce((a, s) => a + s[2], 0), c = out.filter((s) => s[1] !== "dust").length; toast((d ? "+" + nf(d) + " polvere di stelle" : "") + (d && c ? " e " : "") + (c ? (c === 1 ? "un baule nuovo ti aspetta" : c + " bauli nuovi ti aspettano") : "")); redraw(); topDot(); if (c) scrollTo({ top: 0, behavior: "smooth" }); },
    show(id) { const r = T.toggleShow(id); if (r === null) toast("La vetrina è piena: libera un posto dalla pagina Vetrina."); else toast(r ? "È in vetrina." : "Tolto dalla vetrina."); if (openSheet) T.show(id); if (pageNow() === "vetrina") redraw(); },
    tal(id) { T.setTalisman(id); const it = T.item(id); toast(it.n + " è con te fino a mezzanotte."); T.show(id); if (pageNow() === "tesoro") redraw(); },
    share(id, b) { const it = T.item(id); if (!it) return; b.disabled = true; shareOut(itemImage(it), "Guarda cosa ho trovato su MyAstro: " + it.n + ". Scopri cosa ti appartiene per nascita.").then(() => { b.disabled = false; T.markEvent("share"); }); },
    shareshow(_, b) { b.disabled = true; shareOut(showImage(), "Questa è la mia vetrina su MyAstro. Vieni a scoprire la tua.").then(() => { b.disabled = false; T.markEvent("share"); }); },
    slot(i) { pickSlot(+i); },
    put(a) { const k = a.indexOf(":"), slot = +a.slice(0, k), id = a.slice(k + 1); T.setShow(slot, id); if (openSheet) openSheet.close(); redraw(); },
    bg(b) { T.state().bg = b; T.save(); redraw(); },
    fr(r) { fil.r = +r; redraw(); },
    fo(o) { fil.own = fil.own === +o ? 0 : +o; redraw(); },
    invite() { const me = T.me(); if (MA.share) MA.share({ title: "MyAstro", text: tr("Ti ho lasciato uno scrigno su MyAstro. Dentro c'è qualcosa che ti appartiene per nascita: aprilo."), url: T.inviteLink() }); },
    thanks() { const l = T.thanksLink(); if (l && MA.share) MA.share({ title: "MyAstro", text: tr("Grazie dell'invito. Tocca qui: c'è uno scrigno dell'amicizia anche per te."), url: l }); }
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tz]"); if (!b || b.disabled || T.playing()) return;
    const v = b.dataset.tz, k = v.indexOf(":"), act = k < 0 ? v : v.slice(0, k); if (!ACT[act]) return;
    e.preventDefault(); ACT[act](k < 0 ? "" : v.slice(k + 1), b);
  });

  /* ---------- inviti: chi arriva da un collegamento ---------- */
  function links() {
    const seg = location.hash.replace(/^#\/?/, "").split("/"); if (seg[0] !== "tesoro" || !seg[2] || !T.me()) return;
    const kind = seg[1], code = decodeURIComponent(seg.slice(2).join("/"));
    try { history.replaceState(null, "", "#/tesoro"); } catch (e) {}
    if (kind === "invito") {
      const r = T.acceptInvite(code);
      if (r.ok) { redraw(); topDot(); sheet('<div class="tz-gift">' + mini("amicizia") + "<h2>" + (r.name ? esc(r.name) + " ti ha lasciato uno scrigno" : "Qualcuno ti ha lasciato uno scrigno") + "</h2><p>È uno scrigno dell'amicizia: quattro oggetti, almeno uno Epico, e il Nodo d'amicizia che si riceve solo così.</p><p>Quando lo hai aperto, manda il tuo grazie" + (r.name ? " a " + esc(r.name) : "") + ": lo stesso scrigno arriverà anche a chi ti ha invitato.</p><div class=\"tz-row\"><button type=\"button\" class=\"btn gold\" data-tz=\"inbox:" + (T.state().inbox.length - 1) + '">Apri lo scrigno</button><button type="button" class="btn" data-tz="thanks">Manda il grazie</button></div></div>', { cls: "tz-sheet-gift", label: "Un invito per te" }); }
      else toast(r.why === "self" ? "Questo è il tuo invito: mandalo a qualcuno a cui vuoi bene." : r.why === "already" ? "Hai già accolto un invito. Ora puoi mandare il tuo." : "Questo invito non è valido.");
    } else if (kind === "grazie") {
      const r = T.acceptThanks(code);
      if (r.ok) { redraw(); topDot(); sheet('<div class="tz-gift">' + mini("amicizia") + "<h2>Ti hanno detto grazie</h2><p>Qualcuno è entrato con il tuo invito e ha pensato a te. Lo scrigno dell'amicizia è tuo.</p><div class=\"tz-row\"><button type=\"button\" class=\"btn gold\" data-tz=\"inbox:" + (T.state().inbox.length - 1) + '">Apri lo scrigno</button></div></div>', { cls: "tz-sheet-gift", label: "Un grazie per te" }); }
      else toast(r.why === "notyou" ? "Questo grazie è per un'altra persona." : r.why === "already" ? "Questo grazie lo hai già ricevuto." : r.why === "max" ? "Hai già ricevuto tutti gli scrigni dell'amicizia." : "Questo collegamento non è valido.");
    }
  }

  /* ---------- dopo ogni pagina ---------- */
  let tick = 0;
  /* veste Ottocento: testata, fregi e cornici incise, solo se la veste è attiva */
  function veste(root) {
    const F = MA.fregi; if (!F || !root || !document.documentElement.classList.contains("arte")) return;
    const fg = (html, cls) => { const d = document.createElement("div"); d.className = "fg-box " + cls; d.setAttribute("aria-hidden", "true"); d.innerHTML = html; requestAnimationFrame(() => requestAnimationFrame(() => d.querySelectorAll("svg.fregio").forEach((v) => v.classList.add("fg-go")))); return d; };
    try {
      root.querySelectorAll(".tz-hero").forEach((h) => { if (h.dataset.fg) return; h.dataset.fg = 1; const e = h.querySelector(".eyebrow") || h.querySelector("h1"); if (e) e.insertAdjacentElement("beforebegin", fg(F.testata({ w: 230 }), "ar-testa")); });
      root.querySelectorAll(".tz-sec>h2").forEach((h) => { if (h.dataset.fg) return; h.dataset.fg = 1; h.insertAdjacentElement("afterend", fg(F.fregio({ w: 200 }), "ar-sotto")); });
      root.querySelectorAll(".tz-today,.tz-ev,.tz-case").forEach((c) => { if (c.dataset.crn) return; c.dataset.crn = 1; const i = document.createElement("i"); i.className = "crn"; i.setAttribute("aria-hidden", "true"); c.appendChild(i); });
    } catch (e) {}
  }
  function after(pg) {
    veste($("#view .page"));
    clearInterval(tick);
    if (pg === "tesoro") { tick = setInterval(() => { const e = document.getElementById("tz-left"); if (!e) return clearInterval(tick); const d = T.daily(); if (d.ready) { clearInterval(tick); redraw(); topDot(); } else e.textContent = left(d.msLeft); }, 30000); if (MA.onLeave) MA.onLeave(() => clearInterval(tick)); }
  }
  const PAGES = { tesoro: pTesoro, collezione: pCollezione, vetrina: pVetrina };
  U.P.tesoro = () => pTesoro(); U.P.collezione = (a) => { if (a !== (pCollezione.last || "")) fil = { r: -1, own: 0 }; pCollezione.last = a || ""; return pCollezione(a); }; U.P.vetrina = () => pVetrina();
  U.A.tesoro = () => { after("tesoro"); links(); }; U.A.collezione = () => after("collezione"); U.A.vetrina = () => after("vetrina");

  /* menu, immagini, titoli */
  const NAV = U.NAV || [], g = NAV.find((x) => x[1].some((y) => y[0] === "profilo" || y[0] === "oroscopo")) || NAV[0];
  if (g && !g[1].some((x) => x[0] === "tesoro")) g[1].push(["tesoro", "", "Tesoro e bauli"], ["collezione", "", "Collezione"], ["vetrina", "", "Vetrina"]);
  if (MA.IMG) { const im = MA.IMG.fortuna || MA.IMG.default; ["tesoro", "collezione", "vetrina"].forEach((k) => { if (!MA.IMG[k]) MA.IMG[k] = im; }); }

  /* ---------- pulsante in alto, con il punto quando c'è qualcosa da aprire ---------- */
  function waiting() { try { if (!T.me()) return 0; const ev = T.eventState("capodanno"); return T.state().inbox.length + (T.daily().ready ? 1 : 0) + (ev && ev.ready ? 1 : 0) + (T.track().ready.length ? 1 : 0); } catch (e) { return 0; } }
  function topDot() {
    const top = document.getElementById("x-top"); if (!top) return; let b = document.getElementById("tz-top");
    if (!b) { const snd = document.getElementById("x-snd"); if (!snd) return; b = document.createElement("a"); b.id = "tz-top"; b.className = "x-btn tz-top"; b.href = "#/tesoro"; b.innerHTML = IC.chest + "<i></i>"; snd.parentNode.insertBefore(b, snd); root.classList.add("tz-has-top"); }
    const n = waiting(); b.classList.toggle("has", n > 0); b.setAttribute("aria-label", tr("Tesoro") + (n ? ": " + (n === 1 ? tr("c'è qualcosa da aprire") : n + " " + tr("cose da aprire")) : ""));
  }

  /* ---------- tessera in home ---------- */
  function homeTile() {
    const strip = $("#view .h27-strip"); if (!strip || strip.querySelector(".tz-home") || !T.me()) return;
    const S = T.state(), d = T.daily(), gift = S.inbox.find((e) => e.t === "dono"), n = waiting();
    const a = document.createElement("a"); a.className = "h27-t tz-home"; a.href = "#/tesoro";
    const type = gift ? "dono" : d.ready ? d.type : "alba";
    a.innerHTML = '<span class="k">' + (gift ? "Un dono per te" : "Il tuo tesoro") + "</span>" + mini(type, n ? "" : "is-off") + "<h3>" + (gift ? "Il dono del tuo cielo" : d.ready ? "Lo scrigno di oggi è pronto" : S.inbox.length ? "Un baule ti aspetta" : T.owned() + " oggetti su " + T.ITEMS.length) + "</h3><p>" + (gift ? "Dentro c'è ciò che ti appartiene per nascita. Aprilo." : d.ready ? "Giorno " + d.next + (d.next > 1 ? " di fila" : "") + ". Tre oggetti con la loro storia." : S.inbox.length ? "Aprilo quando vuoi." : "Il prossimo scrigno arriva a mezzanotte.") + "</p>";
    if (n) strip.insertBefore(a, strip.children[1] || null); else strip.appendChild(a);
  }

  /* ---------- crediti ---------- */
  function credits() {
    const v = $("#view"); if (!v || v.querySelector(".tz-cred")) return; const f = v.querySelector(".footer");
    const d = document.createElement("div"); d.className = "section panel tz-cred";
    d.innerHTML = "<h2>Tesoro e collezione</h2><p>Le fotografie di Sole e pianeti nella collezione sono della NASA e del Jet Propulsion Laboratory, di pubblico dominio. Le carte degli arcani sono quelle Rider-Waite-Smith del 1909, di pubblico dominio. Costellazioni, talismani, rune, cristalli e amuleti sono disegnati dall'app: le costellazioni seguono le posizioni reali delle stelle.</p>";
    f ? f.before(d) : v.appendChild(d);
  }

  const ar = MA.afterRoute;
  MA.afterRoute = (p, a) => {
    ar && ar(p, a);
    try { if (T.me()) { T.ensureWelcome(); T.markPage(p, a); if (p === "home") homeTile(); if (p === "crediti") credits(); } topDot(); } catch (e) {}
  };
  T.on("mission", (o) => toast("Fatto: " + o.m.t.charAt(0).toLowerCase() + o.m.t.slice(1) + ". +" + o.n + " polvere di stelle"));
  T.on("missions-all", (o) => toast("Tre su tre. +" + o.n + " polvere di stelle"));
  T.on("inbox", topDot);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", topDot); else setTimeout(topDot, 0);
  T.redraw = redraw; T.itemImage = itemImage; T.showImage = showImage; T.showOdds = showOdds;
})();
