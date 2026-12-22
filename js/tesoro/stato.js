/* ===== MyAstro · Tesoro: regole =====
   Polvere di stelle, bauli, estrazioni, serie di giorni, missioni, punteggio, inviti.
   Tutto è salvato in localStorage alla chiave "myastro.bauli" (un solo oggetto JSON, campo v:1).
   Le estrazioni usano crypto.getRandomValues e il risultato viene salvato PRIMA dell'animazione:
   chiudere l'app a metà apertura non fa perdere né ripetere nulla. */
(function () {
  const T = MA.tz, U = MA.ui;
  const KEY = "myastro.bauli";
  const E = T.ECON;

  /* ---------- tempo (ora locale del telefono) ---------- */
  const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const now = () => { let o = null; try { o = sessionStorage.getItem("tz.now"); } catch (e) {} return o ? new Date(o) : new Date(); };
  const today = () => iso(now());
  const shift = (day, n) => { const d = new Date(day + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
  const daysBetween = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  T.today = today; T.now = now; T.iso = iso;

  /* ---------- stato ---------- */
  const blank = () => ({
    v: 1, uid: "", dust: 0, tot: { dust: 0, open: 0, items: 0 }, own: {},
    daily: { last: "", streak: 0, grace: "" }, mis: { d: "", ids: [], done: [], bonus: false }, vis: { d: "", p: [], n: 0 },
    inbox: [], pity: { e: 0, l: 0 }, claimed: [], show: [], bg: 0, tal: { id: "", d: "" },
    ev: {}, inv: { from: "", thanks: [] }, log: [], welcome: false, t0: Date.now()
  });
  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    const b = blank();
    if (!s || typeof s !== "object") return b;
    Object.keys(b).forEach((k) => { if (s[k] == null) s[k] = b[k]; else if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k])) s[k] = Object.assign({}, b[k], s[k]); });
    return s;
  }
  let S = load();
  const listeners = {};
  T.on = (evt, fn) => { (listeners[evt] = listeners[evt] || []).push(fn); return fn; };
  const emit = (evt, data) => (listeners[evt] || []).forEach((f) => { try { f(data); } catch (e) {} });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} emit("save", S); }
  T.state = () => S;
  T.save = save;
  T.reload = () => { S = load(); emit("save", S); };

  /* ---------- oggetti ---------- */
  let BY = {};
  const index = () => { BY = {}; T.ITEMS.forEach((i, k) => { BY[i.id] = i; i.no = k + 1; }); };
  index();
  T.item = (id) => BY[id];
  T.addItems = (list) => { (list || []).forEach((i) => { if (i && i.id && !BY[i.id]) T.ITEMS.push(i); }); index(); };
  T.addChest = (id, def) => { if (id && def) T.CHESTS[id] = def; };
  T.addSet = (def) => { if (def && def.id && !T.SETS.some((s) => s.id === def.id)) T.SETS.push(def); };
  T.count = (id) => (S.own[id] ? S.own[id].n : 0);
  T.has = (id) => T.count(id) > 0;
  const lvlOf = (n) => T.LEVELS.filter((x) => n >= x).length;
  T.level = (id) => lvlOf(T.count(id));
  T.nextLevelAt = (id) => T.LEVELS.find((x) => x > T.count(id)) || 0;

  /* chi sei: serve per dire quali oggetti ti appartengono */
  const me = () => { try { return U.me(); } catch (e) { return null; } };
  T.me = me;
  /* 2 = è tuo (segno, pianeta che ti governa), 1 = stesso elemento, 0 = nessun legame particolare */
  T.affinity = (it) => {
    const p = me(); if (!p || !it) return 0;
    if (it.segni && it.segni.includes(p.sign)) return 2;
    if (it.planet && p.z && String(p.z.ruler || "").toLowerCase().includes(it.planet)) return 2;
    return it.el && it.el === p.el ? 1 : 0;
  };

  /* ---------- polvere di stelle ---------- */
  T.talisman = () => (S.tal.id && S.tal.d === today() && T.has(S.tal.id) ? BY[S.tal.id] : null);
  T.talismanBonus = () => { const t = T.talisman(); return t ? E.talisman[t.r] + T.affinity(t) * E.affinity : 0; };
  T.setTalisman = (id) => { S.tal = { id: id || "", d: today() }; save(); emit("talisman", id); };
  T.dust = () => S.dust;
  T.addDust = (n, why, opt) => {
    n = Math.max(0, Math.round(+n || 0)); if (!n) return 0;
    if (!(opt && opt.raw)) n = Math.round(n * (1 + T.talismanBonus() / 100));
    S.dust += n; S.tot.dust += n; save(); emit("dust", { n, why: why || "", total: S.dust });
    return n;
  };
  T.spend = (n) => { n = Math.round(+n || 0); if (n < 0 || S.dust < n) return false; S.dust -= n; save(); emit("dust", { n: -n, why: "spesa", total: S.dust }); return true; };

  /* ---------- dare un oggetto ---------- */
  T.give = (id, opt) => {
    const it = BY[id]; if (!it) return null;
    const o = S.own[id], before = o ? lvlOf(o.n) : 0;
    let refund = 0;
    if (o) { o.n++; refund = T.RAR[it.r].dup; S.dust += refund; S.tot.dust += refund; } else S.own[id] = { n: 1, t: now().getTime(), ed: 1 };
    S.tot.items++;
    const n = S.own[id].n, res = { id, item: it, nuovo: !o, n, lvl: lvlOf(n), lvlUp: !!o && lvlOf(n) > before, refund, aff: T.affinity(it) };
    if (!(opt && opt.hold)) { save(); emit("item", res); }
    return res;
  };

  /* ---------- estrazione ---------- */
  const rnd = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); } };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const poolOf = (sets) => T.ITEMS.filter((i) => sets.includes(i.set) && !i.special);
  /* se una rarità non ha oggetti in quel baule, la sua percentuale passa alla rarità più vicina che ne ha */
  function landing(pool, r) { for (let d = 0; d < 4; d++) { for (const x of [r - d, r + d]) if (x >= 0 && x < 4 && pool.some((i) => i.r === x)) return x; } return -1; }
  function rollRarity(odds, pool, floor) {
    let o = odds.map((p, r) => (r >= (floor || 0) ? p : 0));
    let sum = o.reduce((a, b) => a + b, 0);
    if (!sum) { o = o.map((p, r) => (r === (floor || 0) ? 1 : 0)); sum = 1; }
    let x = rnd() * sum, r = 0;
    for (let i = 0; i < 4; i++) { if (x < o[i]) { r = i; break; } x -= o[i]; r = i; }
    return landing(pool, r);
  }
  function drawOne(odds, pool, floor, taken) {
    /* garanzie: valgono per ogni baule e sono scritte nella tabella delle probabilità */
    let f = floor || 0;
    if (S.pity.l + 1 >= T.PITY.leggendario && pool.some((i) => i.r === 3)) f = 3;
    else if (S.pity.e + 1 >= T.PITY.epico && pool.some((i) => i.r >= 2)) f = Math.max(f, 2);
    const r = rollRarity(odds, pool, f);
    let cand = pool.filter((i) => i.r === r);
    const fresh = cand.filter((i) => !taken.includes(i.id));
    if (fresh.length) cand = fresh; /* niente due volte lo stesso oggetto nello stesso baule, se si può */
    const it = pick(cand);
    S.pity.e = it.r >= 2 ? 0 : S.pity.e + 1;
    S.pity.l = it.r === 3 ? 0 : S.pity.l + 1;
    return it;
  }
  const SIGN_IAU = { ariete: "Ari", toro: "Tau", gemelli: "Gem", cancro: "Cnc", leone: "Leo", vergine: "Vir", bilancia: "Lib", scorpione: "Sco", sagittario: "Sgr", capricorno: "Cap", acquario: "Aqr", pesci: "Psc" };
  function scripted() {
    const p = me(), ids = [];
    if (p) {
      ids.push("zod-" + p.sign, "cos-" + SIGN_IAU[p.sign]);
      const cr = T.ITEMS.find((i) => i.set === "cristalli" && i.segni.includes(p.sign)); if (cr) ids.push(cr.id);
    }
    ids.push("spe-primaluce");
    return ids.filter((id) => BY[id]);
  }
  /* apre davvero un baule: decide gli oggetti, li consegna, salva. L'animazione viene dopo. */
  function drawChest(type, extra) {
    const ch = T.CHESTS[type]; if (!ch) return null;
    const got = [];
    if (ch.scripted) scripted().forEach((id) => got.push(BY[id]));
    else {
      const pool = poolOf(ch.sets);
      for (let i = 0; i < ch.count; i++) {
        const taken = got.map((g) => g.id);
        if (i === 0 && ch.first) {
          const ev = ch.event && T.EVENTS[ch.event], gift = ev && ev.gift;
          if (gift && gift.day === today() && !T.has(gift.item) && BY[gift.item]) { got.push(BY[gift.item]); continue; }
          const fp = T.ITEMS.filter((x) => x.set === ch.first.set);
          const fr = rollRarity(ch.first.odds, fp, 0);
          got.push(pick(fp.filter((x) => x.r === fr))); continue;
        }
        const need = ch.min && i === ch.count - 1 && !got.some((g) => g.r >= ch.min) ? ch.min : 0;
        got.push(drawOne(ch.odds, pool, need, taken));
      }
    }
    (extra || []).forEach((id) => { if (BY[id]) got.push(BY[id]); });
    const items = got.map((it) => T.give(it.id, { hold: true }));
    let dust = 0;
    if (type === "alba" || type === "radioso") dust = E.dailyBase + E.dailyStep * Math.min(S.daily.streak, E.dailyCapDays);
    if (type === "dono") dust = 100;
    const bonus = T.talismanBonus();
    if (dust) { dust = Math.round(dust * (1 + bonus / 100)); S.dust += dust; S.tot.dust += dust; }
    S.tot.open++;
    S.log.unshift({ ts: now().getTime(), t: type, items: items.map((i) => i.id) }); S.log = S.log.slice(0, 40);
    save();
    items.forEach((r) => emit("item", r));
    const res = { type, chest: ch, items, dust, refund: items.reduce((a, b) => a + b.refund, 0) };
    emit("open", res); emit("dust", { n: dust + res.refund, why: "baule", total: S.dust });
    markEvent("open");
    return res;
  }

  /* ---------- probabilità dichiarate: calcolate dalle stesse regole dell'estrazione ---------- */
  T.oddsFor = (type) => {
    const ch = T.CHESTS[type]; if (!ch || ch.scripted) return null;
    const table = (odds, pool) => {
      const eff = [0, 0, 0, 0];
      odds.forEach((p, r) => { if (!p) return; const l = landing(pool, r); if (l >= 0) eff[l] += p; });
      return eff.map((p, r) => { const c = pool.filter((i) => i.r === r).length; return { r, pct: p, count: c, each: c ? p / c : 0 }; }).filter((x) => x.count);
    };
    const out = { rows: table(ch.odds, poolOf(ch.sets)), count: ch.count, notes: [] };
    if (ch.first) { out.first = table(ch.first.odds, T.ITEMS.filter((x) => x.set === ch.first.set)); out.firstSet = (T.SETS.find((s) => s.id === ch.first.set) || {}).n; }
    if (ch.min) out.notes.push("Se nessuno dei primi oggetti è almeno " + T.RAR[ch.min].n + ", l'ultimo lo è di sicuro.");
    const ev = ch.event && T.EVENTS[ch.event];
    if (ev && ev.gift && BY[ev.gift.item]) out.notes.push("Il " + new Date(ev.gift.day + "T12:00:00").toLocaleDateString("it-IT", { day: "numeric", month: "long" }) + " il primo oggetto è «" + BY[ev.gift.item].n + "», per chi non lo ha ancora.");
    out.notes.push("Garanzia: almeno un oggetto Epico ogni " + T.PITY.epico + " oggetti trovati e almeno un Leggendario ogni " + T.PITY.leggendario + ", contando tutti i bauli.");
    out.notes.push("Dentro la stessa rarità ogni oggetto ha la stessa probabilità. Un oggetto che hai già diventa polvere di stelle e fa salire il suo livello.");
    return out;
  };

  /* ---------- lo scrigno di ogni giorno ---------- */
  T.daily = () => {
    const t = today(), ready = S.daily.last !== t;
    let next = S.daily.streak;
    if (ready) {
      if (S.daily.last === shift(t, -1)) next = S.daily.streak + 1;
      else if (S.daily.last === shift(t, -2) && (!S.daily.grace || daysBetween(S.daily.grace, t) >= 7)) next = S.daily.streak + 1;
      else next = 1;
    }
    const mid = now(); mid.setHours(24, 0, 0, 0);
    return { ready, streak: S.daily.streak, next, type: next % 7 === 0 ? "radioso" : "alba", msLeft: mid - now(), forgiven: ready && S.daily.last === shift(t, -2) && next > 1 };
  };
  T.claimDaily = () => {
    const d = T.daily(); if (!d.ready) return null;
    if (d.forgiven) S.daily.grace = today();
    S.daily.streak = d.next; S.daily.last = today();
    const res = drawChest(d.type); if (res) { res.streak = d.next; res.forgiven = d.forgiven; }
    return res;
  };

  /* ---------- bauli in attesa e bauli da prendere con la polvere ---------- */
  T.grantChest = (type, why, extra) => { if (!T.CHESTS[type]) return false; S.inbox.push({ t: type, why: why || "", ts: now().getTime(), x: extra || [] }); save(); emit("inbox", S.inbox); return true; };
  T.openInbox = (i) => { const e = S.inbox[i]; if (!e) return null; S.inbox.splice(i, 1); const r = drawChest(e.t, e.x); if (r) r.why = e.why; emit("inbox", S.inbox); return r; };
  T.buy = (type) => { const ch = T.CHESTS[type]; if (!ch || !ch.price || S.dust < ch.price) return null; S.dust -= ch.price; return drawChest(type); };

  /* ---------- eventi a tempo ---------- */
  T.eventState = (id) => {
    const ev = T.EVENTS[id]; if (!ev) return null; const t = today();
    const phase = t < ev.teaser ? "off" : t < ev.from ? "teaser" : t <= ev.to ? "on" : "after";
    return { ev, phase, daysTo: daysBetween(t, ev.from), daysLeft: daysBetween(t, ev.to), ready: phase === "on" && (S.ev[id] || "") !== t };
  };
  T.claimEvent = (id) => { const st = T.eventState(id); if (!st || !st.ready) return null; S.ev[id] = today(); return drawChest(st.ev.chest); };

  /* ---------- missioni del giorno ---------- */
  function seeded(seed) { let h = 2166136261; for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h += 0x6d2b79f5; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function ensureDay() {
    const t = today(); let ch = false;
    if (S.mis.d !== t) {
      const r = seeded(t + "|" + T.uid()), pool = T.MISSIONS.slice(), ids = [];
      while (ids.length < 3 && pool.length) ids.push(pool.splice(Math.floor(r() * pool.length), 1)[0].id);
      S.mis = { d: t, ids, done: [], bonus: false }; ch = true;
    }
    if (S.vis.d !== t) { S.vis = { d: t, p: [], n: 0 }; ch = true; }
    if (ch) save();
  }
  T.missions = () => { ensureDay(); return S.mis.ids.map((id) => Object.assign({ done: S.mis.done.includes(id) }, T.MISSIONS.find((m) => m.id === id))).filter((m) => m.t); };
  function complete(m) {
    S.mis.done.push(m.id); const n = T.addDust(E.mission, "missione");
    emit("mission", { m, n });
    if (!S.mis.bonus && S.mis.ids.every((id) => S.mis.done.includes(id))) { S.mis.bonus = true; const b = T.addDust(E.missionAll, "missioni"); emit("missions-all", { n: b }); }
    save();
  }
  function markEvent(evt) { if (!me()) return; ensureDay(); T.missions().forEach((m) => { if (!m.done && m.event === evt) complete(m); }); }
  T.markEvent = markEvent;
  const MINE = ["tesoro", "collezione", "home", "benvenuto"];
  T.markPage = (page, arg) => {
    if (!me()) return; ensureDay();
    T.missions().forEach((m) => { if (!m.done && m.page === page && (!m.arg || arg)) complete(m); });
    /* esplorare l'app dà un po' di polvere: una volta al giorno per sezione */
    if (!MINE.includes(page) && !S.vis.p.includes(page) && S.vis.n < E.visitCap) { S.vis.p.push(page); const n = T.addDust(Math.min(E.visit, E.visitCap - S.vis.n), "esplora"); S.vis.n += E.visit; save(); emit("explore", { page, n }); }
  };

  /* ---------- punteggio, titoli, cammino ---------- */
  T.setProgress = (setId) => { const it = T.ITEMS.filter((i) => i.set === setId); return { have: it.filter((i) => T.has(i.id)).length, all: it.length }; };
  T.score = () => {
    let s = 0;
    Object.keys(S.own).forEach((id) => { const it = BY[id]; if (it) s += T.RAR[it.r].pts * lvlOf(S.own[id].n); });
    T.SETS.forEach((st) => { if (st.special) return; const p = T.setProgress(st.id); if (p.all && p.have === p.all) s += 50; });
    return s;
  };
  T.title = (sc) => { sc = sc == null ? T.score() : sc; let t = T.TITLES[0][1]; T.TITLES.forEach(([n, name]) => { if (sc >= n) t = name; }); return t; };
  T.owned = () => Object.keys(S.own).filter((id) => BY[id]).length;
  T.track = () => {
    const sc = T.score(), ready = T.TRACK.filter((s) => sc >= s[0] && !S.claimed.includes(s[0])), next = T.TRACK.find((s) => sc < s[0]);
    const prev = T.TRACK.filter((s) => sc >= s[0]).pop();
    return { score: sc, ready, next, from: prev ? prev[0] : 0 };
  };
  T.claimTrack = () => {
    const tr = T.track(), out = [];
    tr.ready.forEach((s) => { S.claimed.push(s[0]); if (s[1] === "dust") { S.dust += s[2]; S.tot.dust += s[2]; } else S.inbox.push({ t: s[1], why: "Cammino delle stelle", ts: now().getTime(), x: [] }); out.push(s); });
    if (out.length) { save(); emit("inbox", S.inbox); emit("dust", { n: 0, why: "cammino", total: S.dust }); }
    return out;
  };

  /* ---------- vetrina ---------- */
  T.showcase = () => { S.show = S.show.filter((id) => !id || T.has(id)); return S.show; };
  T.setShow = (slot, id) => { const a = S.show.slice(); while (a.length < 6) a.push(""); const j = a.indexOf(id); if (id && j >= 0) a[j] = ""; a[slot] = id || ""; S.show = a; save(); emit("showcase", a); markEvent("vetrina"); };
  T.inShow = (id) => S.show.includes(id);
  T.toggleShow = (id) => { const a = S.show.slice(); while (a.length < 6) a.push(""); const j = a.indexOf(id); if (j >= 0) { a[j] = ""; S.show = a; save(); emit("showcase", a); return false; } const free = a.indexOf(""); if (free < 0) return null; a[free] = id; S.show = a; save(); emit("showcase", a); return true; };

  /* ---------- inviti ----------
     Senza un server l'invito non si può verificare davvero: il codice di ringraziamento è firmato
     con una somma di controllo, abbastanza per il gioco tra amici. Con gli account andrà verificato online. */
  T.uid = () => {
    if (!S.uid) { let id = ""; try { id = MA.conto && MA.conto.id && MA.conto.id(); } catch (e) {} if (!id) { const a = "abcdefghjkmnpqrstuvwxyz23456789"; id = ""; for (let i = 0; i < 10; i++) id += a[Math.floor(rnd() * a.length)]; } S.uid = String(id); save(); }
    return S.uid;
  };
  const sig = (a, b) => { let h = 2166136261; const s = a + "|" + b + "|nodo-myastro"; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const base = () => location.href.replace(/[#?].*$/, "");
  T.inviteLink = () => { const p = me(); return base() + "#/tesoro/invito/" + T.uid() + (p ? "." + encodeURIComponent(p.name) : ""); };
  T.thanksLink = () => (S.inv.from ? base() + "#/tesoro/grazie/" + S.inv.from + "." + T.uid() + "." + sig(S.inv.from, T.uid()) : "");
  T.acceptInvite = (code) => {
    const [from, name] = String(code || "").split("."); if (!from || !/^[a-z0-9]{6,16}$/i.test(from)) return { ok: false, why: "bad" };
    if (from === T.uid()) return { ok: false, why: "self" };
    if (S.inv.from) return { ok: false, why: "already" };
    S.inv.from = from; S.inv.fromName = name ? decodeURIComponent(name).slice(0, 30) : "";
    T.grantChest("amicizia", "Invito" + (S.inv.fromName ? " di " + S.inv.fromName : ""), ["spe-amicizia"]);
    return { ok: true, name: S.inv.fromName };
  };
  T.acceptThanks = (code) => {
    const [to, from, s] = String(code || "").split("."); if (!to || !from || !s) return { ok: false, why: "bad" };
    if (to !== T.uid()) return { ok: false, why: "notyou" };
    if (sig(to, from) !== s) return { ok: false, why: "bad" };
    if (S.inv.thanks.includes(from)) return { ok: false, why: "already" };
    if (S.inv.thanks.length >= 20) return { ok: false, why: "max" };
    S.inv.thanks.push(from); T.grantChest("amicizia", "Un amico ti ha ringraziato", ["spe-amicizia"]);
    return { ok: true };
  };

  /* ---------- primo ingresso: lo scrigno con ciò che ti appartiene ---------- */
  T.ensureWelcome = () => { if (S.welcome || !me()) return false; S.welcome = true; T.uid(); T.grantChest("dono", "Benvenuto"); return true; };

  /* ---------- agganci con gli altri moduli ---------- */
  /* account: unione vera tra due telefoni (mai perdere oggetti, mai raddoppiare la polvere) */
  (MA.CONTO_UNISCI = MA.CONTO_UNISCI || {})[KEY] = function (a, b) {
    if (!a) return b; if (!b) return a;
    const newer = (a.tot && b.tot && (b.tot.open || 0) > (a.tot.open || 0)) ? b : a, older = newer === a ? b : a;
    const out = JSON.parse(JSON.stringify(newer));
    Object.keys(older.own || {}).forEach((id) => { const o = older.own[id], n = out.own[id]; if (!n) out.own[id] = o; else { n.n = Math.max(n.n, o.n); n.t = Math.min(n.t || o.t, o.t || n.t); } });
    out.claimed = [...new Set([...(out.claimed || []), ...(older.claimed || [])])];
    out.inv = out.inv || { from: "", thanks: [] }; out.inv.thanks = [...new Set([...(out.inv.thanks || []), ...((older.inv || {}).thanks || [])])]; if (!out.inv.from && older.inv) out.inv.from = older.inv.from || "";
    out.welcome = !!(out.welcome || older.welcome); out.uid = (older.t0 || 0) < (out.t0 || 0) ? older.uid || out.uid : out.uid || older.uid; out.t0 = Math.min(out.t0 || Date.now(), older.t0 || Date.now());
    const seen = new Set((out.log || []).map((l) => l.ts)); out.log = (out.log || []).concat((older.log || []).filter((l) => !seen.has(l.ts))).sort((x, y) => y.ts - x.ts).slice(0, 40);
    return out;
  };
  /* notifica del giorno */
  /* i testi sono preparati per i giorni futuri: la frase vale per ogni giorno, perché lo scrigno c'è sempre */
  (MA.AVVISO_RIGHE = MA.AVVISO_RIGHE || []).push(function () { return "Il tuo scrigno di oggi ti aspetta."; });
  /* se un altro telefono o il ripristino cambiano i dati, si ricarica */
  addEventListener("storage", (e) => { if (e.key === KEY) T.reload(); });
  addEventListener("ma:dati", () => { if (T.playing && T.playing()) return; T.reload(); if (T.redraw) T.redraw(); });
})();
