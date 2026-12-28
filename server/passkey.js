// LOOK GOOD – echtes Face ID / Touch ID / Fingerabdruck über Passkeys (WebAuthn). Keine Zusatz-Pakete.
// Das Handy prüft das Gesicht bzw. den Finger und unterschreibt eine Zufallszahl vom Server; der Server prüft die
// Unterschrift mit dem öffentlichen Schlüssel, den er beim Einrichten bekommen hat. Das Gesicht verlässt nie das Handy.
"use strict";
const crypto = require("crypto");

const TTL = 120e3;                                  // Zufallszahl (Challenge) gilt 2 Minuten
const CH = new Map();                               // challenge -> { kind, uid, exp, origin, rpId }
const b64 = b => Buffer.from(b).toString("base64url");
const sha = b => crypto.createHash("sha256").update(b).digest();
const clip = (s, n) => (typeof s === "string" ? s.slice(0, n) : "");

async function init(q) {
  await q(`create table if not exists passkeys(
      id text primary key, user_id text not null references users(id) on delete cascade,
      jwk jsonb not null, alg integer not null, sign_count bigint not null default 0, name text,
      created_at timestamptz not null default now(), last_used timestamptz);
    create index if not exists passkeys_user on passkeys(user_id);`);
}

/* ---- kleiner CBOR-Leser (nur was WebAuthn braucht) ---- */
function cbor(buf) {
  let p = 0;
  const len = ai => {
    if (ai < 24) return ai;
    if (ai === 24) return buf[p++];
    if (ai === 25) { const v = buf.readUInt16BE(p); p += 2; return v; }
    if (ai === 26) { const v = buf.readUInt32BE(p); p += 4; return v; }
    if (ai === 27) { const v = Number(buf.readBigUInt64BE(p)); p += 8; return v; }
    throw new Error("cbor");
  };
  const item = () => {
    if (p >= buf.length) throw new Error("cbor");
    const ib = buf[p++], mt = ib >> 5, ai = ib & 31;
    if (mt === 7) { if (ai === 20) return false; if (ai === 21) return true; if (ai === 22 || ai === 23) return null; throw new Error("cbor"); }
    const n = len(ai);
    if (mt === 0) return n;
    if (mt === 1) return -1 - n;
    if (mt === 2) { const v = buf.subarray(p, p + n); p += n; return v; }
    if (mt === 3) { const v = buf.toString("utf8", p, p + n); p += n; return v; }
    if (mt === 4) { const a = []; for (let i = 0; i < n; i++) a.push(item()); return a; }
    if (mt === 5) { const m = new Map(); for (let i = 0; i < n; i++) { const k = item(); m.set(k, item()); } return m; }
    if (mt === 6) return item();
    throw new Error("cbor");
  };
  return item();
}
function parseAuth(ad) {
  if (ad.length < 37) throw new Error("authdata");
  const flags = ad[32], out = { rpIdHash: ad.subarray(0, 32), up: !!(flags & 1), uv: !!(flags & 4), count: ad.readUInt32BE(33) };
  if (flags & 0x40) {
    let o = 37 + 16; const L = ad.readUInt16BE(o); o += 2;
    out.credId = ad.subarray(o, o + L); o += L;
    out.cose = cbor(ad.subarray(o));
  }
  return out;
}
function coseJwk(m) {
  if (!(m instanceof Map)) throw new Error("key");
  const kty = m.get(1);
  if (kty === 2 && m.get(-1) === 1) return { alg: -7, jwk: { kty: "EC", crv: "P-256", x: b64(m.get(-2)), y: b64(m.get(-3)) } };
  if (kty === 3) return { alg: -257, jwk: { kty: "RSA", n: b64(m.get(-1)), e: b64(m.get(-2)) } };
  if (kty === 1 && m.get(-1) === 6) return { alg: -8, jwk: { kty: "OKP", crv: "Ed25519", x: b64(m.get(-2)) } };
  throw new Error("key type");
}
function where(req) {
  const host = String(req.headers.host || "").toLowerCase();
  const proto = String(req.headers["x-forwarded-proto"] || (req.socket && req.socket.encrypted ? "https" : "http")).split(",")[0].trim();
  return { origin: proto + "://" + host, rpId: host.replace(/:\d+$/, "") };
}
function newChallenge(kind, uid, req) {
  const now = Date.now();
  if (CH.size > 5000) for (const [k, v] of CH) if (v.exp < now) CH.delete(k);
  const c = b64(crypto.randomBytes(32)), w = where(req);
  CH.set(c, { kind, uid, exp: now + TTL, origin: w.origin, rpId: w.rpId });
  return { c, w };
}
function takeChallenge(cd, kind, type) {
  const c = CH.get(cd.challenge); CH.delete(cd.challenge);
  if (!c || c.exp < Date.now() || c.kind !== kind) throw { code: 401, error: "expired" };
  if (cd.type !== type) throw { code: 400, error: "bad_type" };
  if (cd.origin !== c.origin) throw { code: 400, error: "bad_origin" };
  return c;
}
const PARAMS = [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -8 }, { type: "public-key", alg: -257 }];

/* ctx: { req, res, url, M, b, q, send, session, payload, newId, userOf, limited, ip } */
async function route(x) {
  const { req, res, url, M, b, q, send } = x;
  if (x.limited("pk:" + x.ip, 40, 60e3)) return send(res, 429, { error: "slow_down" });
  try {
    // 1) Zufallszahl + Einstellungen fürs Handy
    if (M === "POST" && url === "/api/passkey/options") {
      const kind = b.kind;
      if (kind === "login") {
        const { c, w } = newChallenge("login", null, req);
        return send(res, 200, { publicKey: { challenge: c, rpId: w.rpId, timeout: TTL, userVerification: "required", allowCredentials: [] } });
      }
      let uid, name, shown, exclude = [];
      if (kind === "signup") { uid = x.newId(); name = "LOOK GOOD"; shown = "LOOK GOOD"; }
      else if (kind === "add") {
        const me = await x.userOf(req); if (!me) return send(res, 401, { error: "login_required" });
        const u = (await q("select id, username, nick, first, last from users where id = $1", [me.uid])).rows[0];
        const mail = (await q("select key from identities where user_id = $1 and key like 'mail:%' limit 1", [me.uid])).rows[0];
        uid = me.uid; name = (u.username ? "@" + u.username : mail ? mail.key.slice(5) : "LOOK GOOD"); shown = [u.first, u.last].filter(Boolean).join(" ") || u.nick || name;
        exclude = (await q("select id from passkeys where user_id = $1", [me.uid])).rows.map(r => ({ type: "public-key", id: r.id }));
      } else return send(res, 400, { error: "bad_kind" });
      const { c, w } = newChallenge(kind, uid, req);
      return send(res, 200, { publicKey: {
        challenge: c, rp: { name: "LOOK GOOD", id: w.rpId }, user: { id: b64(Buffer.from(uid)), name, displayName: shown },
        pubKeyCredParams: PARAMS, timeout: TTL, attestation: "none", excludeCredentials: exclude,
        authenticatorSelection: { residentKey: "required", requireResidentKey: true, userVerification: "required" } } });
    }
    // 2) Antwort vom Handy prüfen
    if (M === "POST" && url === "/api/passkey/finish") {
      const kind = b.kind, cdRaw = Buffer.from(String(b.clientDataJSON || ""), "base64url");
      let cd; try { cd = JSON.parse(cdRaw.toString("utf8")); } catch (e) { return send(res, 400, { error: "bad_request" }); }
      if (kind === "signup" || kind === "add") {
        const c = takeChallenge(cd, kind, "webauthn.create");
        const att = cbor(Buffer.from(String(b.attestationObject || ""), "base64url"));
        const ad = parseAuth(Buffer.from(att.get("authData")));
        if (!ad.rpIdHash.equals(sha(c.rpId))) return send(res, 400, { error: "bad_rp" });
        if (!ad.up || !ad.uv) return send(res, 401, { error: "not_verified" });
        if (!ad.credId || !ad.cose) return send(res, 400, { error: "no_key" });
        const key = coseJwk(ad.cose), id = b64(ad.credId);
        crypto.createPublicKey({ key: key.jwk, format: "jwk" });          // Schlüssel muss gültig sein
        if ((await q("select 1 from passkeys where id = $1", [id])).rows.length) return send(res, 409, { error: "exists" });
        let uid = c.uid;
        if (kind === "add") { const me = await x.userOf(req); if (!me || me.uid !== uid) return send(res, 401, { error: "login_required" }); }
        else {
          const ag = x.ageGate(req, res, b.birth); if (ag) return send(res, x.ageCode(ag), { error: ag });
          await q("insert into users(id, login, birth) values($1, 'Face ID', $2)", [uid, b.birth]);
          await q("insert into identities(key, user_id) values($1,$2)", ["pk:" + id, uid]);
        }
        await q("insert into passkeys(id, user_id, jwk, alg, sign_count, name) values($1,$2,$3,$4,$5,$6)", [id, uid, key.jwk, key.alg, ad.count, clip(b.name, 40) || null]);
        if (kind === "add") return send(res, 200, { ok: true, id });
        return send(res, 200, await x.payload(uid, await x.session(uid)));
      }
      if (kind === "login") {
        takeChallenge(cd, "login", "webauthn.get");
        const w = where(req), id = String(b.id || "");
        const pk = (await q("select id, user_id, jwk, alg, sign_count from passkeys where id = $1", [id])).rows[0];
        if (!pk) return send(res, 404, { error: "unknown_passkey" });
        const adBuf = Buffer.from(String(b.authenticatorData || ""), "base64url"), ad = parseAuth(adBuf);
        if (!ad.rpIdHash.equals(sha(w.rpId))) return send(res, 400, { error: "bad_rp" });
        if (!ad.up || !ad.uv) return send(res, 401, { error: "not_verified" });
        if (b.userHandle && Buffer.from(String(b.userHandle), "base64url").toString("utf8") !== pk.user_id) return send(res, 401, { error: "bad_user" });
        const ok = crypto.verify(pk.alg === -8 ? null : "sha256", Buffer.concat([adBuf, sha(cdRaw)]),
          { key: crypto.createPublicKey({ key: pk.jwk, format: "jwk" }), dsaEncoding: "der" }, Buffer.from(String(b.signature || ""), "base64url"));
        if (!ok) return send(res, 401, { error: "bad_signature" });
        if (ad.count && Number(pk.sign_count) && ad.count <= Number(pk.sign_count)) return send(res, 401, { error: "cloned" });
        await q("update passkeys set sign_count = $1, last_used = now() where id = $2", [ad.count, pk.id]);
        return send(res, 200, await x.payload(pk.user_id, await x.session(pk.user_id)));
      }
      return send(res, 400, { error: "bad_kind" });
    }
    // 3) eigene Passkeys ansehen / entfernen
    const me = await x.userOf(req);
    if (!me) return send(res, 401, { error: "login_required" });
    if (M === "GET" && url === "/api/passkeys") {
      const r = await q("select id, name, created_at, last_used from passkeys where user_id = $1 order by created_at", [me.uid]);
      return send(res, 200, { passkeys: r.rows.map(p => ({ id: p.id, name: p.name || "", at: p.created_at, used: p.last_used })) });
    }
    let m;
    if (M === "DELETE" && (m = /^\/api\/passkeys\/([\w-]{8,400})$/.exec(url))) {
      const u = (await q("select pw_hash from users where id = $1", [me.uid])).rows[0];
      const others = (await q("select count(*)::int as n from identities where user_id = $1 and key not like 'pk:%'", [me.uid])).rows[0].n;
      const left = (await q("select count(*)::int as n from passkeys where user_id = $1 and id <> $2", [me.uid, m[1]])).rows[0].n;
      if (!others && !left && !(u && u.pw_hash)) return send(res, 409, { error: "last_login" });   // sonst käme niemand mehr ins Konto
      await q("delete from passkeys where user_id = $1 and id = $2", [me.uid, m[1]]);
      await q("delete from identities where user_id = $1 and key = $2", [me.uid, "pk:" + m[1]]);
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: "not_found" });
  } catch (e) {
    if (e && e.code && e.error) return send(res, e.code, { error: e.error });
    console.error("passkey", e && e.message);
    return send(res, 400, { error: "bad_request" });
  }
}

/* für das Kontrollsystem (admin.js): dieselbe Prüfung, eigene Schlüssel */
const createOptions = (c, w, uid, name, exclude) => ({ challenge: c, rp: { name: "LOOK GOOD", id: w.rpId }, user: { id: b64(Buffer.from(uid)), name, displayName: name }, pubKeyCredParams: PARAMS, timeout: TTL, attestation: "none",
  excludeCredentials: (exclude || []).map(k => ({ type: "public-key", id: k.id })), authenticatorSelection: { residentKey: "preferred", userVerification: "required" } });
function verifyCreate(b, kind) {
  const cd = JSON.parse(Buffer.from(String(b.clientDataJSON || ""), "base64url").toString("utf8")), c = takeChallenge(cd, kind, "webauthn.create");
  const ad = parseAuth(Buffer.from(cbor(Buffer.from(String(b.attestationObject || ""), "base64url")).get("authData")));
  if (!ad.rpIdHash.equals(sha(c.rpId))) throw { code: 400, error: "bad_rp" };
  if (!ad.up || !ad.uv) throw { code: 401, error: "not_verified" };
  if (!ad.credId || !ad.cose) throw { code: 400, error: "no_key" };
  const key = coseJwk(ad.cose); crypto.createPublicKey({ key: key.jwk, format: "jwk" });
  return { id: b64(ad.credId), jwk: key.jwk, alg: key.alg, count: ad.count };
}
function verifyGet(req, b, kind, pk) {
  const raw = Buffer.from(String(b.clientDataJSON || ""), "base64url"); takeChallenge(JSON.parse(raw.toString("utf8")), kind, "webauthn.get");
  const adBuf = Buffer.from(String(b.authenticatorData || ""), "base64url"), ad = parseAuth(adBuf);
  if (!ad.rpIdHash.equals(sha(where(req).rpId))) throw { code: 400, error: "bad_rp" };
  if (!ad.up || !ad.uv) throw { code: 401, error: "not_verified" };
  const ok = crypto.verify(pk.alg === -8 ? null : "sha256", Buffer.concat([adBuf, sha(raw)]), { key: crypto.createPublicKey({ key: pk.jwk, format: "jwk" }), dsaEncoding: "der" }, Buffer.from(String(b.signature || ""), "base64url"));
  if (!ok) throw { code: 401, error: "bad_signature" };
  if (ad.count && Number(pk.sign_count) && ad.count <= Number(pk.sign_count)) throw { code: 401, error: "cloned" };
  return ad.count;
}
module.exports = { init, route, newChallenge, createOptions, verifyCreate, verifyGet };
