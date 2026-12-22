// MyAstro · notifica del giorno (Supabase Edge Function, chiamata ogni ora dal database).
// Manda a ogni iscritto, nell'ora che ha scelto, un "risveglio" senza contenuto: il testo lo compone
// il telefono con i dati che ha già, quindi il server non sa nulla della persona.

const BASE = Deno.env.get("SUPABASE_URL")!;
const SITO = "https://mattiazanaga94.github.io/myastro/";

function chiaveServer(): string {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); if (k && k.default) return k.default; } catch (_) { /* chiavi nuove assenti */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
}
async function rpc(fn: string, args: Record<string, unknown> = {}) {
  const key = chiaveServer();
  const h: Record<string, string> = { "Content-Type": "application/json", apikey: key };
  if (!key.startsWith("sb_")) h.Authorization = "Bearer " + key;
  const r = await fetch(`${BASE}/rest/v1/rpc/${fn}`, { method: "POST", headers: h, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${await r.text()}`);
  return r.json();
}

const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const testo = (s: string) => new TextEncoder().encode(s);

type Vapid = { pub: string; key: CryptoKey };
async function vapid(segreti: Record<string, string>): Promise<Vapid> {
  let v = segreti.vapid;
  if (!v) { // prima esecuzione: la coppia di chiavi nasce qui e la parte privata non esce mai dal server
    const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
    const priv = await crypto.subtle.exportKey("jwk", k.privateKey);
    const pub = b64u(await crypto.subtle.exportKey("raw", k.publicKey));
    v = await rpc("ma_srv_segreto", { p_nome: "vapid", p_valore: JSON.stringify({ priv, pub }) });
  }
  const o = JSON.parse(v);
  const key = await crypto.subtle.importKey("jwk", o.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return { pub: o.pub, key };
}
const gettoni = new Map<string, { t: string; exp: number }>();
async function gettone(origine: string, v: Vapid) {
  const ora = Math.floor(Date.now() / 1000), c = gettoni.get(origine);
  if (c && c.exp - ora > 600) return c.t;
  const exp = ora + 12 * 3600;
  const capo = b64u(testo(JSON.stringify({ typ: "JWT", alg: "ES256" }))) + "." + b64u(testo(JSON.stringify({ aud: origine, exp, sub: SITO })));
  const firma = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, v.key, testo(capo));
  const t = capo + "." + b64u(firma);
  gettoni.set(origine, { t, exp });
  return t;
}
async function invia(endpoint: string, v: Vapid): Promise<number> {
  try {
    const t = await gettone(new URL(endpoint).origin, v);
    const r = await fetch(endpoint, { method: "POST", headers: { TTL: "43200", Urgency: "normal", Topic: "myastro-giorno", Authorization: `vapid t=${t}, k=${v.pub}`, "Content-Length": "0" } });
    await r.body?.cancel();
    return r.status;
  } catch (_) { return 0; }
}

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, apikey, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json({ ok: false }, 405);
  let corpo: Record<string, unknown> = {};
  try { corpo = await req.json(); } catch (_) { /* corpo vuoto */ }
  try {
    const segreti = await rpc("ma_srv_segreti");
    const v = await vapid(segreti);
    if (corpo.chiave === true) return json({ ok: true, pub: v.pub });
    if (typeof corpo.prova === "string") { // "Prova ora" dall'app: solo verso un indirizzo già iscritto
      if (!(await rpc("ma_srv_ha", { p_endpoint: corpo.prova }))) return json({ ok: false, err: "assente" }, 404);
      const s = await invia(corpo.prova, v);
      return json({ ok: s >= 200 && s < 300, stato: s });
    }
    if (!segreti.cron || req.headers.get("x-ma-cron") !== segreti.cron) return json({ ok: false }, 401);
    const lista: string[] = await rpc("ma_srv_dovuti", { p_max: 5000 });
    let inviati = 0, errori = 0; const via: string[] = [];
    let i = 0;
    const lavoro = async () => { while (i < lista.length) { const e = lista[i++]; const s = await invia(e, v); if (s >= 200 && s < 300) inviati++; else if (s === 404 || s === 410) via.push(e); else errori++; } };
    await Promise.all(Array.from({ length: Math.min(25, lista.length) }, lavoro));
    if (via.length) await rpc("ma_srv_via", { p_endpoints: via });
    return json({ ok: true, dovuti: lista.length, inviati, tolti: via.length, errori });
  } catch (e) {
    console.error(e);
    return json({ ok: false, err: "server" }, 500);
  }
});
