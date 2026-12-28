// LOOK GOOD server
// - serves the app (index.html)
// - forwards AI chat requests to Anthropic (the key stays on the server)
// - accounts + database (PostgreSQL): one account per Apple ID, e-mail/Google address and phone number;
//   profile, settings, cities, figure, outfit, looks, AI chat and wardrobe items (with photos) are stored per account.
// Needs Node 18+ and the package "pg" (npm install).
//
// Environment variables (set them on render.com, never in the code):
//   ANTHROPIC_API_KEY   AI chat
//   AI_MODEL            optional, default claude-opus-5-5
//   DATABASE_URL        PostgreSQL connection string (Neon, Supabase, Render …). Without it: no accounts on the server.
//   RESEND_API_KEY, MAIL_FROM            real e-mail codes (resend.com), e.g. MAIL_FROM="LOOK GOOD <code@deine-domain.de>"
//   TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM real SMS codes (twilio.com)
//   GOOGLE_CLIENT_ID    real "Sign in with Google" (Google Cloud console)
//   APPLE_CLIENT_ID     real "Sign in with Apple" (Apple Developer, Services ID)
//   STRICT_AUTH=1       for the store release: no test codes, no test Apple/Google logins
//   OPENAI_API_KEY      puts the user's clothes on the photo characters (Anprobe, server/tryon.js). Every outfit is paid once and then stored.
//                       Optional: OPENAI_IMAGE_MODEL, OPENAI_IMAGE_QUALITY, TRYON_PER_USER_DAY (20), TRYON_USD_DAY (5 dollars per day for everybody together), TRYON_KEEP (300 per person)
//   GEMINI_API_KEY      Google AI Studio key, only for tests together with GOOGLE_AI=1
//   GEMINI_TEXT_MODEL   optional, default gemini-flash-latest: Mo answers with Google when ANTHROPIC_API_KEY is missing
//                       (or when Anthropic fails). AI_PROVIDER=gemini forces Google for the chat.
//   GOOGLE_AI=1         only for tests: switches Google AI on (its terms forbid apps that under-18s are likely to use)
//   REVIEW_PHONE, REVIEW_CODE  one phone number with a fixed 6-digit code for the store reviewers (no SMS is sent)
//   SMS_PER_DAY         optional, default 150: at most this many SMS codes per day in total (cost protection)
//   ADMIN_USER, ADMIN_PASSWORD  the control centre at /admin (server/admin.js)
//   DB_SSL_INSECURE=1   only if the database has no valid certificate (not needed for Neon)
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const zlib = require("zlib");
const social = require("./social");
const tryon = require("./tryon");
const passkey = require("./passkey");
const bild = require("./bildpruefung");
const account = require("./account");
const schutz = require("./schutz");
const admin = require("./admin");
const mo = require("./mo_regeln");
const seiten = require("./seiten");

const ENV = process.env;
const PORT = ENV.PORT || 3000;
const KEY = ENV.AI_PROVIDER === "gemini" ? "" : ENV.ANTHROPIC_API_KEY;
const MODEL = ENV.AI_MODEL || "claude-opus-5-5"; // chosen here, never by the browser
const GKEY = ENV.GOOGLE_AI === "1" ? ENV.GEMINI_API_KEY || "" : "";
const GMODEL = ENV.GEMINI_TEXT_MODEL || "gemini-flash-latest";
const STRICT = ENV.STRICT_AUTH === "1";
const MAIL_OK = !!(ENV.RESEND_API_KEY && ENV.MAIL_FROM);
const SMS_OK = !!(ENV.TWILIO_SID && ENV.TWILIO_TOKEN && ENV.TWILIO_FROM);
// Testmodus = Codes stehen in der App. Sobald EIN echter Versand (SMS oder E-Mail) eingerichtet ist oder STRICT_AUTH=1 gilt, gibt es
// nirgends mehr Test-Codes und keine Test-Anmeldung – sonst könnte man über den noch offenen Weg in fremde Konten.
const TESTMODE = !STRICT && !MAIL_OK && !SMS_OK;
const MAX_BODY = 11 * 1024 * 1024; // photos and short videos are sent as base64
const LIMIT = 30, WINDOW = 60 * 1000; // 30 AI messages per minute per visitor

if (!KEY && !GKEY) console.warn("WARNING: neither ANTHROPIC_API_KEY nor GEMINI_API_KEY is set. Mo (the AI chat) will not answer.");
else if (!KEY) console.warn("NOTE: ANTHROPIC_API_KEY is not set. Mo answers with Google (" + GMODEL + ").");
if (!ENV.DATABASE_URL) console.warn("WARNING: DATABASE_URL is not set. Accounts stay on the device only.");
if (!MAIL_OK) console.warn("NOTE: no e-mail service set (RESEND_API_KEY, MAIL_FROM). E-mail codes are shown in the app (test mode).");
if (!SMS_OK) console.warn("NOTE: no SMS service set (TWILIO_*). SMS codes are shown in the app (test mode).");

/* ---------- small helpers ---------- */
const hits = new Map();
function limited(key, max, win) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter(t => now - t < win);
  list.push(now); hits.set(key, list);
  return list.length > max;
}
setInterval(() => { const now = Date.now(); for (const [k, l] of hits) if (!l.some(t => now - t < 3600e3)) hits.delete(k); }, 600e3).unref();
/* Sicherheits-Protokoll: fehlgeschlagene Anmeldungen werden mitgeschrieben; viele in kurzer Zeit = ALARM im Server-Log */
function secLog(ev, o) { console.log("SECURITY " + ev + " " + JSON.stringify(Object.assign({ at: new Date().toISOString() }, o || {}))); }
// im Protokoll nie ganze Nummern, Adressen oder Internet-Adressen („+49…51“, „mo…@gmail.com“, „84.112.x.x“)
function mask(v) { v = String(v || "").slice(0, 80); if (/^\+\d/.test(v)) return v.slice(0, 3) + "…" + v.slice(-2); const at = v.indexOf("@"); return at > 0 ? v.slice(0, 2) + "…" + v.slice(at) : v; }
function maskIp(ip) { ip = String(ip || ""); return ip.includes(":") ? ip.split(":").slice(0, 3).join(":") + "::" : ip.split(".").slice(0, 2).join(".") + ".x.x"; }
const fails = new Map();
function failed(kind, who, ip) {
  const now = Date.now(), k = kind + ":" + who, l = (fails.get(k) || []).filter(t => now - t < 60e3); l.push(now); fails.set(k, l);
  secLog("login_failed", { kind, who: mask(who), ip: maskIp(ip) });
  if (l.length === 5) console.warn("SECURITY ALARM: " + l.length + " failed " + kind + " attempts in " + Math.round((now - l[0]) / 1000) + " s for " + mask(who) + " (ip " + maskIp(ip) + ")");
}
setInterval(() => { const now = Date.now(); for (const [k, l] of fails) if (!l.some(t => now - t < 60e3)) fails.delete(k); }, 300e3).unref();
// Internet-Adresse des Besuchers. Auf Render steht Cloudflare davor und setzt „cf-connecting-ip“ immer selbst – der Besucher kann es
// nicht fälschen. „x-forwarded-for“ kann dagegen jeder frei erfinden, deshalb zählt dort nur der letzte Eintrag.
function ipOf(req) {
  const h = req.headers, last = s => String(s || "").split(",").pop().trim();
  if (ENV.RENDER) return String(h["cf-connecting-ip"] || h["true-client-ip"] || last(h["x-forwarded-for"]) || req.socket.remoteAddress || "").trim().slice(0, 60);
  return String((ENV.TRUST_PROXY === "1" && last(h["x-forwarded-for"])) || req.socket.remoteAddress || "");
}
function send(res, code, obj) {
  if (res.headersSent) return res.end();
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", c => { size += c.length; if (size > MAX_BODY) { reject(new Error("too big")); req.destroy(); } else chunks.push(c); });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}
async function json(req) { try { return JSON.parse(await readBody(req) || "{}"); } catch { return null; } }
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const newId = () => "u" + crypto.randomBytes(9).toString("base64url");
const mailOk = v => typeof v === "string" && v.length <= 200 && /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v);
const phoneOk = v => typeof v === "string" && /^\+\d{7,16}$/.test(v);
const pwStrong = p => typeof p === "string" && p.length >= 8 && p.length <= 200 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p) && /[^\w\s]/.test(p);
function pwHash(p) { const salt = crypto.randomBytes(16).toString("hex"); return "s1$" + salt + "$" + crypto.scryptSync(p, salt, 32).toString("hex"); }
function pwCheck(p, h) {
  if (typeof p !== "string" || !h) return false;
  const [, salt, hex] = h.split("$"); const a = crypto.scryptSync(p, salt, 32), b = Buffer.from(hex, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* ---------- database ---------- */
let db = null;
async function dbInit() {
  if (!ENV.DATABASE_URL) return;
  const { Pool } = require("pg");
  const local = /@(localhost|127\.0\.0\.1)[:/]|host=\/|^postgres(ql)?:\/\/\/?[^@]*$/.test(ENV.DATABASE_URL);
  db = new Pool({ connectionString: local ? ENV.DATABASE_URL : ENV.DATABASE_URL.replace(/([?&])sslmode=[^&]*&?/, "$1").replace(/[?&]$/, ""), max: 5, ssl: local ? false : { rejectUnauthorized: ENV.DB_SSL_INSECURE !== "1" } });   // Zertifikat der Datenbank wird geprüft
  await db.query(`
    create table if not exists users(
      id text primary key, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
      login text not null, pw_hash text, data jsonb not null default '{}', ver integer not null default 0);
    create table if not exists identities(
      key text primary key, user_id text not null references users(id) on delete cascade, kind text not null default 'main',
      created_at timestamptz not null default now());
    create index if not exists identities_user on identities(user_id);
    create table if not exists sessions(
      token_hash text primary key, user_id text not null references users(id) on delete cascade,
      created_at timestamptz not null default now(), last_seen timestamptz not null default now());
    create table if not exists restores(
      token_hash text primary key, user_id text not null references users(id) on delete cascade,
      created_at timestamptz not null default now(), last_used timestamptz not null default now());
    create index if not exists restores_user on restores(user_id);
    create table if not exists codes(
      target text primary key, code_hash text not null, expires_at timestamptz not null, tries integer not null default 0);
    create table if not exists items(
      user_id text not null references users(id) on delete cascade, id text not null, item jsonb not null,
      updated_at timestamptz not null default now(), primary key(user_id, id));
    create table if not exists feedback(
      id bigserial primary key, uid text references users(id) on delete set null, text text not null,
      info jsonb not null default '{}', created_at timestamptz not null default now());
    alter table feedback drop constraint if exists feedback_uid_fkey;
    delete from feedback where uid is null or not exists(select 1 from users u where u.id = feedback.uid);
    alter table feedback add constraint feedback_uid_fkey foreign key (uid) references users(id) on delete cascade;
    alter table feedback add column if not exists done boolean not null default false;
    alter table users add column if not exists ai_ok timestamptz;
    alter table users add column if not exists ban_until timestamptz;
    alter table users add column if not exists ban_why text;
    create table if not exists banned_ids(h text primary key, until timestamptz not null);
    create table if not exists usage_day(day date not null, kind text not null, n integer not null default 0, tin bigint not null default 0, tout bigint not null default 0, primary key(day, kind));`);
  await social.init(q);
  await passkey.init(q);
  await account.init(q);
  await tryon.init(q); tryon.hooks.notify = (t, b) => admin.notify(q, t, b);
  await admin.init(q);
  setInterval(() => social.cleanup(q).then(() => admin.cleanup(q)).then(() => tryon.cleanup(q)).catch(e => console.error("cleanup", e.message)), 3600e3).unref();
  console.log("Database ready.");
}
const q = (sql, args) => db.query(sql, args);
/* Zähler pro Tag (Mo, SMS, E-Mail …) für die Kostenübersicht im Kontrollsystem */
async function count(kind, n, tin, tout) {
  try { await q(`insert into usage_day(day, kind, n, tin, tout) values(current_date, $1, $2, $3, $4) on conflict(day, kind) do update set n = usage_day.n + $2, tin = usage_day.tin + $3, tout = usage_day.tout + $4`, [kind, n || 1, tin || 0, tout || 0]); }
  catch (e) { console.error("count", e.message); }
}
const usedToday = async kind => ((await q("select n from usage_day where day = current_date and kind = $1", [kind])).rows[0] || { n: 0 }).n;
let socialRoute = null;

/* ---------- codes (e-mail / SMS) ---------- */
async function deliver(kind, to, code) {
  let text = code + " ist dein LOOK GOOD Code. Teile ihn mit niemandem. / " + code + " is your LOOK GOOD code. Don't share it.";
  if (kind === "email" && MAIL_OK) {
    const r = await fetch("https://api.resend.com/emails", { method: "POST",
      headers: { Authorization: "Bearer " + ENV.RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ from: ENV.MAIL_FROM, to: [to], subject: "LOOK GOOD Code: " + code, text }) });
    if (!r.ok) throw new Error("mail " + r.status + " " + await r.text());
    return true;
  }
  if (kind === "sms" && SMS_OK) {
    const host = String(ENV.PUBLIC_HOST || ENV.RENDER_EXTERNAL_HOSTNAME || "").replace(/[^\w.-]/g, "");
    if (host) text = code + " ist dein LOOK GOOD Code. Teile ihn mit niemandem.\n\n@" + host + " #" + code;
    const r = await fetch("https://api.twilio.com/2010-04-01/Accounts/" + ENV.TWILIO_SID + "/Messages.json", { method: "POST",
      headers: { Authorization: "Basic " + Buffer.from(ENV.TWILIO_SID + ":" + ENV.TWILIO_TOKEN).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ To: to, From: ENV.TWILIO_FROM, Body: text }) });
    if (!r.ok) throw new Error("sms " + r.status + " " + await r.text());
    return true;
  }
  return false;
}
const CODE_TTL = Math.max(60, Number(process.env.CODE_TTL) || 120);   // Codes gelten 2 Minuten
const REVIEW = /^\+\d{7,16}$/.test(ENV.REVIEW_PHONE || "") && /^\d{6}$/.test(ENV.REVIEW_CODE || "") ? { phone: ENV.REVIEW_PHONE, code: ENV.REVIEW_CODE } : null;
const SMS_PER_DAY = +ENV.SMS_PER_DAY || 150;
async function makeCode(target, kind) {
  const review = REVIEW && target === REVIEW.phone;                      // Prüfer von Apple und Google: fester Code, keine SMS
  if (kind === "sms" && SMS_OK && !review && await usedToday("sms") >= SMS_PER_DAY) { console.warn("SECURITY ALARM: daily SMS limit reached (" + SMS_PER_DAY + ")"); throw new Error("sms_limit"); }
  const code = review ? REVIEW.code : String(crypto.randomInt(100000, 1000000));
  await q(`insert into codes(target, code_hash, expires_at, tries) values($1,$2, now() + make_interval(secs => $3), 0)
           on conflict(target) do update set code_hash = excluded.code_hash, expires_at = excluded.expires_at, tries = 0`, [target, sha(target + "|" + code), CODE_TTL]);
  if (review) return null;
  const sent = await deliver(kind, target, code);
  if (sent) await count(kind);
  if (!sent && !TESTMODE) throw new Error("no_delivery");
  return sent ? null : code; // without e-mail/SMS service the code is shown in the app (test mode)
}
async function useCode(target, code) {
  const r = await q("select code_hash, expires_at, tries from codes where target = $1", [target]);
  const c = r.rows[0];
  if (!c || c.tries >= 5) return false;
  if (c.expires_at < new Date()) { await q("delete from codes where target = $1", [target]); throw { code: 401, error: "code_expired" }; }
  if (sha(target + "|" + String(code || "")) !== c.code_hash) { await q("update codes set tries = tries + 1 where target = $1", [target]); return false; }
  await q("delete from codes where target = $1", [target]);
  return true;
}

async function exportOf(uid) {
  const one = async (sql, a) => (await q(sql, a)).rows;
  const parse = v => { try { return JSON.parse(v); } catch (e) { return v; } };
  const u = (await one("select * from users where id = $1", [uid]))[0] || {};
  const data = {};
  for (const [k, v] of Object.entries(u.data || {})) data[k] = parse(v);
  if (data.lg_prof && typeof data.lg_prof === "object") { delete data.lg_prof.pw; delete data.lg_prof.acc; }
  const names = {};
  const nameOf = async id => {
    if (!(id in names)) { const r = (await one("select username, first, last from users where id = $1", [id]))[0]; names[id] = r ? { username: r.username || null, name: [r.first, r.last].filter(Boolean).join(" ") || null } : { username: null, name: "(gelöscht)" }; }
    return names[id];
  };
  const friends = [];
  for (const f of await one("select lo, hi, requester, status, created_at, accepted_at from friendships where lo = $1 or hi = $1", [uid]))
    friends.push(Object.assign({}, await nameOf(f.lo === uid ? f.hi : f.lo), { status: f.status, requested_by_me: f.requester === uid, since: f.accepted_at || f.created_at }));
  const messages = [];
  for (const m of await one("select id, sender, rcpt, kind, body, meta, media_id, created_at, read_at from messages where sender = $1 or rcpt = $1 order by id limit 50000", [uid])) {
    const other = m.sender === uid ? m.rcpt : m.sender;
    const meta = Object.assign({}, m.meta || {}); delete meta.wave;
    messages.push({ with: (await nameOf(other)).username, sent_by_me: m.sender === uid, kind: m.kind, text: m.body || null, has_media: !!m.media_id, meta, at: m.created_at, read_at: m.read_at });
  }
  const blocked = [];
  for (const r of await one("select blocked from blocks where blocker = $1", [uid])) blocked.push((await nameOf(r.blocked)).username);
  const safe = async (sql, a) => { try { return await one(sql, a); } catch (e) { return []; } };
  return {
    about: "LOOK GOOD – deine Daten / your data. Exported " + new Date().toISOString(),
    account: { id: u.id, created_at: u.created_at, login: u.login, username: u.username || null, first: u.first || null, last: u.last || null, bio: u.bio || null, language: u.lang || null, findable: u.findable,
      sign_in: (await one("select key, kind, created_at from identities where user_id = $1", [uid])).map(r => ({ type: r.key.split(":")[0], value: /^(mail|tel):/.test(r.key) ? r.key.slice(r.key.indexOf(":") + 1) : "(id)", kind: r.kind, since: r.created_at })),
      passkeys: (await safe("select created_at from passkeys where user_id = $1", [uid])).map(r => ({ created_at: r.created_at })),
      devices_logged_in: (await one("select created_at, last_seen from sessions where user_id = $1 order by last_seen desc", [uid])) },
    profile_photo: u.photo || null,
    app_data: data,
    wardrobe: (await one("select item from items where user_id = $1 order by updated_at", [uid])).map(r => r.item),
    friends, blocked, messages,
    stories: (await one("select id, meta, created_at from stories where owner = $1", [uid])),
    ai_permission_since: u.ai_ok || null, tryon_permission_since: u.try_ok || null,
    outfit_pictures: (await one("select created_at, data from tryons where user_id = $1 order by coalesce(used_at, created_at) desc limit 60", [uid])).map(r => ({ created_at: r.created_at, image: r.data })), account_status: { banned_until: u.ban_until || null, reason: u.ban_why || null, notices: await one("select kind, why, created_at from notices where uid = $1", [uid]) },
    reports_made: (await one("select kind, target, reason, created_at from reports where reporter = $1", [uid])),
    feedback_sent: (await one("select text, created_at from feedback where uid = $1", [uid])),
    note: "Fotos, Videos und Sprachnachrichten aus Chats sind als has_media markiert. Storys werden nach 24 Stunden gelöscht. / Chat photos, videos and voice notes are marked has_media."
  };
}

/* ---------- Google / Apple tokens (only used when the client IDs are set) ---------- */
const jwksCache = new Map();
async function jwks(url) {
  const c = jwksCache.get(url);
  if (c && Date.now() - c.at < 3600e3) return c.keys;
  const r = await fetch(url); const keys = (await r.json()).keys || [];
  jwksCache.set(url, { at: Date.now(), keys }); return keys;
}
async function verifyJwt(token, url, issuers, aud) {
  const [h, p, s] = String(token || "").split(".");
  if (!s) throw new Error("bad token");
  const head = JSON.parse(Buffer.from(h, "base64url")), body = JSON.parse(Buffer.from(p, "base64url"));
  if (head.alg !== "RS256") throw new Error("bad alg");
  const jwk = (await jwks(url)).find(k => k.kid === head.kid);
  if (!jwk) throw new Error("unknown key");
  const ok = crypto.verify("RSA-SHA256", Buffer.from(h + "." + p), crypto.createPublicKey({ key: jwk, format: "jwk" }), Buffer.from(s, "base64url"));
  if (!ok) throw new Error("bad signature");
  if (!issuers.includes(body.iss)) throw new Error("bad issuer");
  if (body.aud !== aud) throw new Error("bad audience");
  if (!body.exp || body.exp * 1000 < Date.now()) throw new Error("expired");
  return body;
}

/* ---------- who is it? method -> identity key ---------- */
const LABEL = { email: "E-Mail", phone: "Telefonnummer", google: "Google", apple: "Apple" };
async function identity(b) {
  if (b.method === "email") { const e = String(b.email || "").trim().toLowerCase(); if (!mailOk(e)) throw { code: 400, error: "bad_email" }; return { key: "mail:" + e, target: e, email: e }; }
  if (b.method === "phone") { const t = String(b.phone || "").replace(/[^\d+]/g, ""); if (!phoneOk(t)) throw { code: 400, error: "bad_phone" }; return { key: "tel:" + t, target: t }; }
  if (b.method === "google") {
    /* echtes Google-Fenster (Google Identity Services, Token-Client): das Zugangs-Token wird direkt bei Google geprüft –
       es muss für UNSERE Client-ID ausgestellt sein, noch gültig sein und die E-Mail muss von Google bestätigt sein */
    if (ENV.GOOGLE_CLIENT_ID && typeof b.accessToken === "string") {
      if (!/^[\w.\-~+/=]{20,4096}$/.test(b.accessToken)) throw { code: 401, error: "bad_token" };
      const t = await fetch("https://oauth2.googleapis.com/tokeninfo?access_token=" + encodeURIComponent(b.accessToken), { signal: AbortSignal.timeout(8000) })
        .then(r => r.ok ? r.json() : null).catch(() => null);
      const cid = ENV.GOOGLE_CLIENT_ID;
      if (!t || (t.aud !== cid && t.azp !== cid) || !t.email || String(t.email_verified) !== "true" || !(+t.expires_in > 0)) throw { code: 401, error: "bad_token" };
      const e = String(t.email).toLowerCase();
      return { key: "mail:" + e, email: e, verified: true };
    }
    if (ENV.GOOGLE_CLIENT_ID && b.idToken) {
      const t = await verifyJwt(b.idToken, "https://www.googleapis.com/oauth2/v3/certs", ["accounts.google.com", "https://accounts.google.com"], ENV.GOOGLE_CLIENT_ID).catch(() => null);
      if (!t || !t.email || t.email_verified === false) throw { code: 401, error: "bad_token" };
      return { key: "mail:" + t.email.toLowerCase(), email: t.email.toLowerCase(), verified: true };
    }
    /* früher: Testmodus mit getippter E-Mail – entfernt (16.12.2026), sonst könnte sich jeder in fremde Google-Konten einloggen */
    throw { code: 401, error: "bad_token" };
  }
  if (b.method === "apple") {
    if (ENV.APPLE_CLIENT_ID && b.idToken) {
      const t = await verifyJwt(b.idToken, "https://appleid.apple.com/auth/keys", ["https://appleid.apple.com"], ENV.APPLE_CLIENT_ID).catch(() => null);
      if (!t || !t.sub) throw { code: 401, error: "bad_token" };
      return { key: "apple:" + t.sub, email: t.email ? String(t.email).toLowerCase() : "", verified: true };
    }
    if (!TESTMODE) throw { code: 401, error: "bad_token" };
    const d = String(b.devId || ""); if (!/^[\w-]{8,64}$/.test(d)) throw { code: 400, error: "bad_device" };
    return { key: "apple:" + d, verified: true }; // test mode: the Apple ID of this device
  }
  throw { code: 400, error: "bad_method" };
}
async function ownerOf(key) { const r = await q("select u.id, u.login, u.pw_hash from identities i join users u on u.id = i.user_id where i.key = $1", [key]); return r.rows[0] || null; }
async function session(uid) {
  const token = crypto.randomBytes(32).toString("base64url");
  await q("insert into sessions(token_hash, user_id) values($1,$2)", [sha(token), uid]);
  return token;
}
async function payload(uid, token) {
  const u = (await q("select id, login, data, ver, pw_hash, ban_until, ban_why, ai_ok, try_ok from users where id = $1", [uid])).rows[0];
  const items = (await q("select item from items where user_id = $1 order by updated_at", [uid])).rows.map(r => r.item);
  const ids = (await q("select key, kind from identities where user_id = $1", [uid])).rows;
  return { token, uid: u.id, login: u.login, ban: banOf(u), ai: !!u.ai_ok, aiTry: !!u.try_ok, notices: await admin.notices(q, u.id), data: u.data, ver: u.ver, items, hasPw: !!u.pw_hash, ids };
}
// gesperrtes Konto? → { until, why } (until = null: dauerhaft)
function banOf(u) { if (!u || !u.ban_until || new Date(u.ban_until) <= new Date()) return null; const d = new Date(u.ban_until); return { until: d.getUTCFullYear() > 2090 ? null : d.toISOString(), why: u.ban_why || "" }; }
const idHash = key => sha("lg-ban|" + key);
async function bannedId(key) { return (await q("select 1 from banned_ids where h = $1 and until > now()", [idHash(key)])).rows.length > 0; }
async function userOf(req) {
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || "");
  if (!m) return null;
  if (m[1].length > 100) return null;
  const r = await q(`update sessions set last_seen = now() where token_hash = $1
      and last_seen > now() - interval '365 days' and created_at > now() - interval '730 days' returning user_id`, [sha(m[1])]);
  if (!r.rows[0]) return null;
  const u = (await q("select ban_until, ban_why from users where id = $1", [r.rows[0].user_id])).rows[0];
  return { uid: r.rows[0].user_id, th: sha(m[1]), ban: banOf(u) };
}

/* ---------- angemeldet bleiben (21.12.2026) ----------
   Nach jeder Anmeldung bekommt das Gerät ein Merk-Cookie (HttpOnly = für Skripte unsichtbar, SameSite=Strict, nur für /api/auth).
   Löscht Safari nach 7 Tagen den Website-Speicher oder fehlt das Zugangs-Token, holt die App damit still eine neue Sitzung –
   man bleibt angemeldet, bis man sich selbst abmeldet. Abmelden, Konto löschen und Passwort ändern machen das Cookie ungültig. */
const RT_DAYS = 400;
function cookieOf(req, name) {
  for (const part of String(req.headers.cookie || "").split(";")) { const i = part.indexOf("="); if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim(); }
  return "";
}
function httpsReq(req) { return req.headers["x-forwarded-proto"] === "https" || !!ENV.RENDER || ENV.FORCE_HTTPS === "1"; }
function rtCookie(req, val, maxAge) { return "lg_rt=" + val + "; Path=/api/auth; Max-Age=" + maxAge + "; HttpOnly; SameSite=Strict" + (httpsReq(req) ? "; Secure" : ""); }
async function rtFind(req) {
  const t = cookieOf(req, "lg_rt");
  if (!/^[\w-]{40,60}$/.test(t)) return null;
  const r = await q(`update restores set last_used = now() where token_hash = $1 and last_used > now() - make_interval(days => $2) returning user_id`, [sha(t), RT_DAYS]);
  return r.rows[0] ? { uid: r.rows[0].user_id, th: sha(t), t } : null;
}
async function giveRestore(req, res, uid, th) {
  const old = await rtFind(req);
  let t = old && old.uid === uid ? old.t : "";
  if (t && th) await q("update restores set th = $1 where token_hash = $2", [th, sha(t)]);
  if (!t) {
    if (old) await q("delete from restores where token_hash = $1", [old.th]);
    t = crypto.randomBytes(32).toString("base64url");
    await q("insert into restores(token_hash, user_id, th) values($1,$2,$3)", [sha(t), uid, th || null]);
  }
  res.setHeader("Set-Cookie", rtCookie(req, t, RT_DAYS * 86400));
}
async function dropRestore(req, res) {
  const t = cookieOf(req, "lg_rt");
  if (t) await q("delete from restores where token_hash = $1", [sha(t)]);
  res.setHeader("Set-Cookie", rtCookie(req, "", 0));
}

/* ---------- Altersfrage bei der Anmeldung (27.12.2026, wie TikTok) ----------
   Neutral: niemand sagt, welches Alter nötig ist. Unter 13 = kein Konto; dasselbe Gerät kann es nicht sofort
   mit einem anderen Datum neu versuchen (Cookie, AGE_LOCK_H Stunden). Anmelden mit einem bestehenden Konto geht immer. */
const AGE_LOCK_H = +ENV.AGE_LOCK_H || 24;
function ageGate(req, res, birth) {
  if (cookieOf(req, "lg_ag") === "1") return "not_eligible";
  const v = String(birth || ""), d = new Date(v + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || isNaN(d) || d.toISOString().slice(0, 10) !== v) return "age_required";
  const a = social.ageOf(v);
  if (d > new Date() || a > 110) return "bad_birth";
  if (a >= 13) return "";
  res.setHeader("Set-Cookie", "lg_ag=1; Path=/api; Max-Age=" + Math.round(AGE_LOCK_H * 3600) + "; HttpOnly; SameSite=Strict" + (httpsReq(req) ? "; Secure" : ""));
  return "not_eligible";
}
const ageCode = e => (e === "not_eligible" ? 403 : 400);

/* ---------- account routes ---------- */
async function api(req, res, url) {
  if (!db) return send(res, 503, { error: "no_db" });
  const ip = ipOf(req);
  if (url.startsWith("/api/auth") && limited("auth:" + ip, 40, 60e3)) return send(res, 429, { error: "slow_down" });
  const M = req.method;
  const b = M === "GET" || M === "DELETE" ? {} : await json(req);
  if (b === null) return send(res, 400, { error: "bad_request" });
  const sendA = async (r2, code, obj) => {
    if (code === 200 && obj && obj.token && obj.uid) {
      try { await giveRestore(req, r2, obj.uid, sha(obj.token)); } catch (e) { console.error("restore", e.message); }
      try { await account.afterLogin(q, req, obj.uid, sha(obj.token), url === "/api/auth/restore" ? "restore" : "login", social.pushTo); } catch (e) { console.error("afterLogin", e.message); }
    }
    return send(r2, code, obj);
  };
  try {
    if (url.startsWith("/api/passkey")) return passkey.route({ ageGate, ageCode, req, res, url, M, b, q, send: sendA, session, payload, newId, userOf, limited, ip });
    // Angemeldet bleiben: neue Sitzung über das Merk-Cookie (kein Passwort, kein Code)
    if (M === "POST" && url === "/api/auth/restore") {
      const r = await rtFind(req);
      if (!r) { if (cookieOf(req, "lg_rt")) res.setHeader("Set-Cookie", rtCookie(req, "", 0)); return send(res, 401, { error: "no_restore" }); }
      secLog("restore", { uid: r.uid, ip: maskIp(ip) });
      return sendA(res, 200, await payload(r.uid, await session(r.uid)));
    }
    // Geburtsdatum prüfen (erster Schritt beim Registrieren)
    if (M === "POST" && url === "/api/auth/age") { const e = ageGate(req, res, b.birth); return e ? send(res, ageCode(e), { error: e }) : send(res, 200, { ok: true }); }
    // Is this e-mail / number / Apple ID already in use?
    if (M === "POST" && url === "/api/auth/check") {
      const id = await identity(b), o = await ownerOf(id.key);
      return send(res, 200, { exists: !!o, login: o ? o.login : null, hasPw: o ? !!o.pw_hash : false });
    }
    // Send a 6-digit code by e-mail or SMS
    if (M === "POST" && url === "/api/auth/code") {
      const id = await identity(b);
      if (b.method !== "email" && b.method !== "phone") return send(res, 400, { error: "bad_method" });
      if (limited("code:" + id.target, 5, 3600e3) || limited("coded:" + id.target, 10, 864e5) || limited("codeip:" + ip, b.method === "phone" && SMS_OK ? 6 : 20, 3600e3)) return send(res, 429, { error: "slow_down" });
      let dev;
      try { dev = await makeCode(id.target, b.method === "phone" ? "sms" : "email"); }
      catch (e) { console.error("CODE send failed:", String(e && e.message || e).slice(0, 300)); return send(res, e && e.message === "sms_limit" ? 429 : 502, { error: e && e.message === "sms_limit" ? "slow_down" : "send_failed" }); }
      return send(res, 200, dev ? { sent: false, dev, ttl: CODE_TTL } : { sent: true, ttl: CODE_TTL });
    }
    // Create an account or log in
    if (M === "POST" && url === "/api/auth") {
      const id = await identity(b), o = await ownerOf(id.key);
      if (b.mode === "signup") {
        if (o) return send(res, 409, { error: "exists", login: o.login });
        if (await bannedId(id.key)) return send(res, 403, { error: "banned_id" });
        const ag = ageGate(req, res, b.birth); if (ag) return send(res, ageCode(ag), { error: ag });
        if (b.method === "email" && !pwStrong(b.password)) return send(res, 400, { error: "weak_password" });
        if ((b.method === "email" || b.method === "phone") && !(await useCode(id.target, b.code))) return send(res, 401, { error: "bad_code" });
        const uid = newId();
        await q("insert into users(id, login, pw_hash, birth) values($1,$2,$3,$4)", [uid, LABEL[b.method], b.method === "email" ? pwHash(b.password) : null, b.birth]);
        try { await q("insert into identities(key, user_id) values($1,$2)", [id.key, uid]); }
        catch { await q("delete from users where id = $1", [uid]); return send(res, 409, { error: "exists" }); }
        if (id.email && id.key !== "mail:" + id.email) await q("insert into identities(key, user_id, kind) values($1,$2,'email') on conflict do nothing", ["mail:" + id.email, uid]);
        return sendA(res, 200, await payload(uid, await session(uid)));
      }
      if (b.mode === "login") {
        if (!o) return send(res, 404, { error: "no_account" });
        if (b.method === "email") {
          if (!o.pw_hash) return send(res, 409, { error: "uses_other", login: o.login });
          if (limited("pw:" + o.id, 10, 900e3)) return send(res, 429, { error: "slow_down" });
          if (!pwCheck(b.password, o.pw_hash)) { failed("password", o.id, ip); return send(res, 401, { error: "wrong_password" }); }
        }
        if (b.method === "phone" && !(await useCode(id.target, b.code))) { failed("code", id.target, ip); return send(res, 401, { error: "bad_code" }); }
        secLog("login", { uid: o.id, method: b.method, ip: maskIp(ip) });
        return sendA(res, 200, await payload(o.id, await session(o.id)));
      }
      return send(res, 400, { error: "bad_mode" });
    }
    // Forgot password: code by e-mail + new password
    if (M === "POST" && url === "/api/auth/reset") {
      const id = await identity({ method: "email", email: b.email }), o = await ownerOf(id.key);
      if (!o) return send(res, 404, { error: "no_account" });
      if (!pwStrong(b.password)) return send(res, 400, { error: "weak_password" });
      if (!(await useCode(id.target, b.code))) { failed("reset_code", id.target, ip); return send(res, 401, { error: "bad_code" }); }
      await q("update users set pw_hash = $1 where id = $2", [pwHash(b.password), o.id]);
      secLog("password_reset", { uid: o.id, ip: maskIp(ip) });
      await q("delete from sessions where user_id = $1", [o.id]);
      await q("delete from restores where user_id = $1", [o.id]);
      await q("delete from push_subs where uid = $1", [o.id]);
      return sendA(res, 200, await payload(o.id, await session(o.id)));
    }

    const AX = { q, req, res, url, M, b, send, limited, ip, ENV, identity, ownerOf, useCode, bannedId, pushTo: social.pushTo };
    if ((url === "/api/legal" || url === "/api/recovery") && await account.route(Object.assign({ me: null }, AX))) return;
    const me = await userOf(req);
    if (!me) return send(res, 401, { error: "login_required" });
    // gesperrt: nur noch Daten herunterladen, Konto löschen, abmelden und Widerspruch
    if (me.ban && !(url === "/api/appeal" || url === "/api/me/export" || url === "/api/auth/logout" || (url === "/api/me" && (M === "GET" || M === "DELETE")))) return send(res, 403, { error: "banned", until: me.ban.until, why: me.ban.why });
    if (M === "POST" && url === "/api/appeal") {
      if (limited("appeal:" + me.uid, 3, 864e5)) return send(res, 429, { error: "slow_down" });
      const text = String(b.text || "").trim().slice(0, 1500); if (text.length < 10) return send(res, 400, { error: "too_short" });
      await q("insert into feedback(uid, text, info) values($1,$2,$3)", [me.uid, text, { appeal: true }]); console.log("APPEAL", me.uid);
      return send(res, 200, { ok: true });
    }
    // Hinweise des Teams (Verwarnung, entfernter Inhalt, Ergebnis einer Meldung)
    if (M === "POST" && url === "/api/me/notices/seen") { await q("update notices set seen = true where uid = $1 and id <= $2", [me.uid, /^\d{1,18}$/.test(String(b.id)) ? b.id : 0]); return send(res, 200, { ok: true }); }
    // Erlaubnis, dass Nachrichten an Mo zum KI-Anbieter geschickt werden (jederzeit widerrufbar)
    if (M === "PUT" && url === "/api/me/ai") { const col = b.what === "try" ? "try_ok" : "ai_ok"; await q(`update users set ${col} = case when $2 then coalesce(${col}, now()) else null end where id = $1`, [me.uid, b.on === true]); return send(res, 200, { on: b.on === true }); }
    if ((url.startsWith("/api/me/sessions") || url.startsWith("/api/me/alerts") || url.startsWith("/api/me/methods")) && await account.route(Object.assign({ me }, AX))) return;
    if (M === "POST" && url === "/api/auth/logout") { await account.dropSession(q, me.uid, me.th); await dropRestore(req, res); return send(res, 200, { ok: true }); }
    // ältere Anmeldungen (vor dem Merk-Cookie) bekommen es beim nächsten Start
    if (M === "POST" && url === "/api/auth/remember") { await giveRestore(req, res, me.uid, me.th); return send(res, 200, { ok: true }); }
    if (M === "GET" && url === "/api/me") return send(res, 200, await payload(me.uid));
    if (M === "PUT" && url === "/api/me/data") {
      if (!b.data || typeof b.data !== "object") return send(res, 400, { error: "bad_data" });
      const clean = {};
      let total = 0;
      for (const k of ["lg_prof", "lg_cities", "lg_avatar", "lg_outfit", "lg_looks", "lg_aichat", "lg_aichats"]) if (typeof b.data[k] === "string") { clean[k] = b.data[k]; total += b.data[k].length; }
      if (total > 4 * 1024 * 1024) return send(res, 413, { error: "too_big" });
      const r = await q("update users set data = $1, ver = ver + 1, updated_at = now() where id = $2 returning ver", [clean, me.uid]);
      return send(res, 200, { ver: r.rows[0].ver });
    }
    let m = /^\/api\/me\/items\/([\w-]{1,40})$/.exec(url);
    if (m && M === "PUT") {
      if (!b.item || typeof b.item !== "object" || Array.isArray(b.item) || b.item.id !== m[1]) return send(res, 400, { error: "bad_item" });
      if (JSON.stringify(b.item).length > 3 * 1024 * 1024) return send(res, 413, { error: "too_big" });
      for (const f of ["img", "photo", "cut", "src"]) if (b.item[f] != null && (typeof b.item[f] !== "string" || (b.item[f] && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.item[f])))) return send(res, 400, { error: "bad_item" });
      const n = (await q("select count(*)::int as n from items where user_id = $1", [me.uid])).rows[0].n;
      if (n >= 500) return send(res, 400, { error: "too_many" });
      await q(`insert into items(user_id, id, item) values($1,$2,$3) on conflict(user_id, id) do update set item = excluded.item, updated_at = now()`, [me.uid, m[1], b.item]);
      return send(res, 200, { ok: true });
    }
    if (m && M === "DELETE") { await q("delete from items where user_id = $1 and id = $2", [me.uid, m[1]]); await tryon.forget(q, me.uid, m[1]); return send(res, 200, { ok: true }); }
    // Add or change the e-mail of an account (with code)
    if (M === "POST" && url === "/api/me/email") {
      const id = await identity({ method: "email", email: b.email }), o = await ownerOf(id.key);
      if (o && o.id !== me.uid) return send(res, 409, { error: "exists" });
      if (!(await useCode(id.target, b.code))) return send(res, 401, { error: "bad_code" });
      if (!o) {
        const login = (await q("select login from users where id = $1", [me.uid])).rows[0].login;
        // account made with e-mail: the login e-mail moves; otherwise the e-mail is an extra address of the account
        if (login === "E-Mail") await q("update identities set key = $1 where user_id = $2 and kind = 'main'", [id.key, me.uid]);
        else { await q("delete from identities where user_id = $1 and kind = 'email'", [me.uid]); await q("insert into identities(key, user_id, kind) values($1,$2,'email')", [id.key, me.uid]); }
      }
      return send(res, 200, { ok: true });
    }
    if (M === "PUT" && url === "/api/me/password") {
      const u = (await q("select pw_hash from users where id = $1", [me.uid])).rows[0];
      if (limited("pw:" + me.uid, 10, 900e3)) return send(res, 429, { error: "slow_down" });
      if (u.pw_hash && !pwCheck(b.old, u.pw_hash)) { failed("pw_change", me.uid, ip); return send(res, 401, { error: "wrong_password" }); }
      if (!pwStrong(b.password)) return send(res, 400, { error: "weak_password" });
      await q("update users set pw_hash = $1 where id = $2", [pwHash(b.password), me.uid]);
      // neues Passwort: alle anderen Geräte werden abgemeldet (dieses bleibt angemeldet)
      await q("delete from sessions where user_id = $1 and token_hash <> $2", [me.uid, me.th]);
      await q("delete from restores where user_id = $1", [me.uid]);
      await q("delete from push_subs where uid = $1 and th is not null and th <> $2", [me.uid, me.th]);
      await giveRestore(req, res, me.uid, me.th);
      secLog("password_changed", { uid: me.uid, ip: maskIp(ip) });
      return send(res, 200, { ok: true });
    }
    // "Problem melden" aus den Einstellungen (steht im Server-Log als FEEDBACK und in der Tabelle feedback)
    if (M === "POST" && url === "/api/feedback") {
      if (limited("fb:" + me.uid, 5, 3600e3)) return send(res, 429, { error: "slow_down" });
      const text = String(b.text || "").trim().slice(0, 2000);
      if (text.length < 5) return send(res, 400, { error: "too_short" });
      const info = {};
      if (b.info && typeof b.info === "object") for (const k of ["v", "lang", "ua", "w", "h", "theme"]) if (b.info[k] != null) info[k] = String(b.info[k]).slice(0, 200);
      await q("insert into feedback(uid, text, info) values($1,$2,$3)", [me.uid, text, info]);
      console.log("FEEDBACK", me.uid);
      return send(res, 200, { ok: true });
    }
    // "Meine Daten herunterladen" (DSGVO Art. 15 + 20): alles, was über die Person gespeichert ist, als JSON-Datei
    if (M === "GET" && url === "/api/me/export") {
      if (limited("export:" + me.uid, 3, 3600e3)) return send(res, 429, { error: "slow_down" });
      const json = JSON.stringify(await exportOf(me.uid), null, 1);
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
        "Content-Disposition": 'attachment; filename="lookgood-daten-' + new Date().toISOString().slice(0, 10) + '.json"' });
      return res.end(json);
    }
    if (url.startsWith("/api/tryon")) { if (limited("try:" + me.uid, 60, 60e3)) return send(res, 429, { error: "slow_down" }); if (await tryon.route(q, req, res, url, M, b, me, send, limited)) return; }
    if (!socialRoute) socialRoute = social.makeRoute(q, send, limited);
    if (await socialRoute(req, res, url, M, b, me)) return;
    if (M === "DELETE" && url === "/api/me") {
      // ein gesperrtes Konto löschen und neu anmelden umgeht die Sperre nicht: nur ein nicht zurückrechenbarer Wert der Nummer bleibt bis zum Ende der Sperre
      if (me.ban) for (const r of (await q("select key from identities where user_id = $1", [me.uid])).rows) await q("insert into banned_ids(h, until) select $1, ban_until from users where id = $2 on conflict(h) do update set until = greatest(banned_ids.until, excluded.until)", [idHash(r.key), me.uid]);
      await dropRestore(req, res); await q("delete from users where id = $1", [me.uid]); return send(res, 200, { ok: true }); }
    return send(res, 404, { error: "not_found" });
  } catch (e) {
    if (e && e.code && e.error) return send(res, e.code, { error: e.error });
    console.error(e);
    return send(res, e && e.message === "no_delivery" ? 503 : 500, { error: e && e.message === "no_delivery" ? "no_delivery" : "server" });
  }
}

/* ---------- AI chat (Mo) ----------
   Anthropic when ANTHROPIC_API_KEY is set, otherwise (or if Anthropic fails) Google Gemini with GEMINI_API_KEY.
   The browser always sends and receives the Anthropic Messages format. */
/* Die Anweisung für Mo baut der Server selbst (mo_regeln.js). „fixed“ ist für alle gleich und wird beim Anbieter zwischengespeichert. */
async function askAnthropic(sys, messages) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: MODEL, max_tokens: 1500, output_config: { effort: "low" }, system: [{ type: "text", text: sys.fixed, cache_control: { type: "ephemeral" } }, { type: "text", text: sys.person }], messages })
  });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) { console.error("Anthropic error:", r.status, JSON.stringify(out).slice(0, 400)); const e = new Error(/credit/i.test(JSON.stringify(out)) ? "no_credit" : "upstream"); throw e; }
  const u = out.usage || {}; if (db) count("mo", 1, (u.input_tokens || 0) + Math.round((u.cache_creation_input_tokens || 0) * 1.25) + Math.round((u.cache_read_input_tokens || 0) * 0.05), u.output_tokens || 0);
  const text = (out.content || []).filter(p => p.type === "text").map(p => p.text || "").join("").trim();
  if (!text) { console.error("Anthropic: no text", out.stop_reason); throw new Error(out.stop_reason === "refusal" ? "refusal" : "upstream"); }
  return [{ type: "text", text }];
}
function toGemini(messages) {
  const out = [];
  for (const m of messages) {
    const role = m.role === "assistant" ? "model" : "user";
    const list = Array.isArray(m.content) ? m.content : [{ type: "text", text: String(m.content || "") }];
    const parts = list.map(p => p && p.type === "image" && p.source && p.source.data
      ? { inline_data: { mime_type: p.source.media_type || "image/jpeg", data: p.source.data } }
      : { text: String((p && p.text) || "") }).filter(p => p.inline_data || p.text);
    if (!parts.length) continue;
    const last = out[out.length - 1];
    if (last && last.role === role) last.parts.push(...parts); else out.push({ role, parts });
  }
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}
async function askGemini(sys, messages) {
  const system = sys.fixed + sys.person;
  const contents = toGemini(messages);
  if (!contents.length) throw new Error("bad");
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(GMODEL) + ":generateContent", {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": GKEY },
    body: JSON.stringify({ system_instruction: { parts: [{ text: system }] }, contents, generationConfig: { maxOutputTokens: 2048, temperature: 0.9 } })
  });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) { console.error("Gemini chat error:", r.status, JSON.stringify(out).slice(0, 400)); throw new Error(r.status === 402 || /prepay|credit|billing/i.test(JSON.stringify(out)) ? "no_credit" : "upstream"); }
  const c = out.candidates && out.candidates[0];
  const text = ((c && c.content && c.content.parts) || []).filter(p => !p.thought).map(p => p.text || "").join("").trim();
  if (!text) { console.error("Gemini chat: empty answer", c && c.finishReason); throw new Error("upstream"); }
  return [{ type: "text", text }];
}
async function chat(req, res) {
  if (!KEY && !GKEY) return send(res, 500, { error: "no_key" });
  if (limited("chat:" + ipOf(req), LIMIT, WINDOW)) return send(res, 429, { error: "slow down" });
  // Mo nur für angemeldete Nutzer (sonst könnte jeder im Internet auf deine Kosten mit der KI schreiben)
  let U = null;
  if (db) {
    const me = await userOf(req).catch(() => null);
    if (!me) return send(res, 401, { error: "login_required" });
    if (me.ban) return send(res, 403, { error: "banned", until: me.ban.until, why: me.ban.why });
    U = (await q("select first, birth, ai_ok from users where id = $1", [me.uid])).rows[0];
    if (!U || !U.ai_ok) return send(res, 403, { error: "ai_consent" });      // ohne Erlaubnis geht nichts an die KI
    if (limited("chatu:" + me.uid, 20, 60e3) || limited("chatd:" + me.uid, +ENV.CHAT_PER_DAY || 100, 864e5)) return send(res, 429, { error: "slow down" });
  }
  const data = await json(req);
  if (!data) return send(res, 400, { error: "bad request" });
  if (!Array.isArray(data.messages) || !data.messages.length || data.messages.length > 40) return send(res, 400, { error: "bad messages" });
  // nur Text und Bilder durchlassen, Länge begrenzen; „system“ vom Handy wird nicht mehr angenommen
  const messages = [];
  for (const m of data.messages) {
    const list = Array.isArray(m && m.content) ? m.content : [{ type: "text", text: String((m && m.content) || "") }], parts = [];
    for (const p of list.slice(0, 4)) {
      if (p && p.type === "text" && typeof p.text === "string" && p.text.trim()) parts.push({ type: "text", text: p.text.slice(0, 4000) });
      else if (p && p.type === "image" && p.source && /^image\/(jpeg|png|webp)$/.test(p.source.media_type) && typeof p.source.data === "string" && p.source.data.length < 4e6 && /^[A-Za-z0-9+/=]+$/.test(p.source.data)) parts.push({ type: "image", source: { type: "base64", media_type: p.source.media_type, data: p.source.data } });
    }
    if (parts.length) messages.push({ role: m.role === "assistant" ? "assistant" : "user", content: parts });
  }
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return send(res, 400, { error: "bad messages" });
  // Nacktbilder gehen nicht an die KI
  for (const p of messages[messages.length - 1].content) if (p.type === "image") { const v = await bild.check("data:" + p.source.media_type + ";base64," + p.source.data); if (v && v.bad) return send(res, 400, { error: "photo_blocked" }); }
  const cx = data.ctx && typeof data.ctx === "object" ? data.ctx : {}, S = (k, n) => String(cx[k] == null ? "" : cx[k]).slice(0, n);
  const system = mo.prompt({ name: (U && U.first) || S("name", 40), age: U ? social.ageOf(U.birth) : +cx.age || 0, gender: S("gender", 20), lang: mo.SPR.includes(cx.lang) ? cx.lang : "English",
    style: S("style", 160), now: S("now", 80), wardrobe: S("wardrobe", 4000), on: S("on", 600), weather: S("weather", 500) });
  try {
    let content;
    if (KEY) {
      try { content = await askAnthropic(system, messages); }
      catch (e) { if (!GKEY) throw e; console.error("Anthropic failed, using Google for this answer."); content = await askGemini(system, messages); }
    } else content = await askGemini(system, messages);
    send(res, 200, { content });
  } catch (e) { send(res, 502, { error: e && ["no_credit", "refusal"].includes(e.message) ? e.message : "upstream" }); }
}

/* ---------- Dateien für das Freistellen auf dem Gerät (einmal geladen, danach im Browser zwischengespeichert) ---------- */
const MDIST = path.join(__dirname, "node_modules", "onnxruntime-web", "dist");
const MFILES = {
  "ort.wasm.min.js": ["application/javascript", path.join(MDIST, "ort.wasm.min.js")],
  "ort-wasm-simd-threaded.mjs": ["text/javascript", path.join(MDIST, "ort-wasm-simd-threaded.mjs")],
  "ort-wasm-simd-threaded.wasm": ["application/wasm", path.join(MDIST, "ort-wasm-simd-threaded.wasm")],
  "u2netp.onnx": ["application/octet-stream", path.join(__dirname, "public", "m", "u2netp.onnx")]
};
const MCACHE = {};
function mload(name) {
  if (!MCACHE[name]) MCACHE[name] = new Promise((ok, no) => fs.readFile(MFILES[name][1], (e, raw) => {
    if (e) return no(e);
    zlib.gzip(raw, { level: 9 }, (e2, gz) => ok({ raw, gz: e2 ? null : gz }));
  })).catch(e => { delete MCACHE[name]; throw e; });
  return MCACHE[name];
}
function mfile(req, res, name) {
  if (!Object.prototype.hasOwnProperty.call(MFILES, name)) return send(res, 404, { error: "not found" });
  mload(name).then(f => {
    const useGz = f.gz && /\bgzip\b/.test(String(req.headers["accept-encoding"] || "")), body = useGz ? f.gz : f.raw;
    res.writeHead(200, { "Content-Type": MFILES[name][0], "Content-Length": body.length, "Cache-Control": "public, max-age=2592000, immutable", "Vary": "Accept-Encoding", ...(useGz ? { "Content-Encoding": "gzip" } : {}) });
    res.end(req.method === "HEAD" ? undefined : body);
  }).catch(() => send(res, 404, { error: "not found" }));
}

/* ---------- start ---------- */
/* Sicherheits-Header für jede Antwort (Schutz gegen fremde Skripte, Einbetten in fremde Seiten, MIME-Tricks) */
const CSP = ["default-src 'self'", "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://accounts.google.com/gsi/client https://appleid.cdn-apple.com", "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
  "font-src 'self' data:", "img-src 'self' data: blob: https://lh3.googleusercontent.com", "media-src 'self' data: blob:",
  "connect-src 'self' https://api.open-meteo.com https://geocoding-api.open-meteo.com https://accounts.google.com https://www.googleapis.com https://appleid.apple.com",
  "frame-src https://accounts.google.com https://appleid.apple.com", "worker-src 'self' blob:", "manifest-src 'self'",
  "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"].join("; ");
function secHeaders(res) {
  res.setHeader("Content-Security-Policy", CSP);
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), interest-cohort=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups"); // Google-Fenster (Pop-up) muss antworten dürfen
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  if (ENV.RENDER || ENV.FORCE_HTTPS === "1") res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
}
const server = http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  secHeaders(res);
  // nur verschlüsselt (https): wer über http kommt, wird umgeleitet
  if ((ENV.RENDER || ENV.FORCE_HTTPS === "1") && req.headers["x-forwarded-proto"] === "http") {
    res.writeHead(301, { Location: "https://" + String(req.headers.host || "").replace(/[^\w.:-]/g, "") + req.url }); return res.end();
  }
  if (!/^(GET|POST|PUT|DELETE|HEAD)$/.test(req.method)) return send(res, 405, { error: "method" });
  if (req.method === "GET" && url === "/api/health")
    return send(res, 200, { ok: true, chat: !!(KEY || GKEY), db: !!db, mail: MAIL_OK, sms: SMS_OK, tryon: tryon.enabled(), item: tryon.item(), turn: tryon.turn(), google: ENV.GOOGLE_CLIENT_ID || null, apple: ENV.APPLE_CLIENT_ID || null, appleRedirect: ENV.APPLE_REDIRECT_URI || null, passkey: true, codeTtl: CODE_TTL, strict: !TESTMODE });
  if (url === "/admin" || url.startsWith("/admin/") || url.startsWith("/api/admin")) return admin.route({ req, res, url, q: db ? q : null, pool: db, send, json, limited, ip: ipOf(req), secLog, social, account, bannedHash: idHash, ENV, caps: { mail: MAIL_OK, sms: SMS_OK, chat: !!KEY, tryon: tryon.enabled(), google: !!ENV.GOOGLE_CLIENT_ID, apple: !!ENV.APPLE_CLIENT_ID, strict: !TESTMODE, model: MODEL } }).catch(e => { console.error("admin", e); if (!res.headersSent) send(res, 500, { error: "server" }); });
  if (req.method === "POST" && url === "/api/chat") return chat(req, res);
  if (req.method === "GET" && seiten.has(url)) return seiten.show(res, url, ENV);
  if (url.startsWith("/api/")) return api(req, res, url).catch(e => { console.error(e); send(res, 500, { error: "server" }); });
  // Kleidungsfotos kostenlos auf dem Gerät freistellen: Laufzeit (onnxruntime-web, MIT) + Modell u2netp (Apache-2.0)
  if ((req.method === "GET" || req.method === "HEAD") && url.startsWith("/m/v1/")) return mfile(req, res, url.slice(6));
  // App-Dateien für den Home-Bildschirm (Symbol, Manifest) und Benachrichtigungen (Service Worker)
  const STATIC = { "/sw.js": "application/javascript", "/manifest.webmanifest": "application/manifest+json", "/icon-192.png": "image/png", "/icon-512.png": "image/png", "/apple-touch-icon.png": "image/png" };
  if (req.method === "GET" && STATIC[url]) {
    return fs.readFile(path.join(__dirname, "public", url.slice(1)), (err, data) => {
      if (err) return send(res, 404, { error: "not found" });
      res.writeHead(200, { "Content-Type": STATIC[url], "Cache-Control": url === "/sw.js" ? "no-cache" : "public, max-age=86400", ...(url === "/sw.js" ? { "Service-Worker-Allowed": "/" } : {}) });
      res.end(data);
    });
  }
  if (req.method === "GET" && (url === "/" || url === "/index.html" || url === "/LookGood.html")) {
    return page().then(p => {
      // „no-cache“ + ETag: der Browser fragt jedes Mal kurz nach; hat sich nichts geändert, wird nichts übertragen (304)
      const h = { "Cache-Control": "no-cache", ETag: p.tag, Vary: "Accept-Encoding" };
      if (String(req.headers["if-none-match"] || "").replace(/W\//g, "").split(/\s*,\s*/).includes(p.tag)) { res.writeHead(304, h); return res.end(); }
      const a = String(req.headers["accept-encoding"] || ""), enc = p.br && /\bbr\b/.test(a) ? "br" : p.gz && /\bgzip\b/.test(a) ? "gzip" : "", body = enc ? p[enc === "br" ? "br" : "gz"] : p.raw;
      res.writeHead(200, { ...h, "Content-Type": "text/html; charset=utf-8", "Content-Length": body.length, ...(enc ? { "Content-Encoding": enc } : {}) });
      res.end(body);
    }).catch(() => send(res, 500, { error: "index.html missing" }));
  }
  send(res, 404, { error: "not found" });
});
/* Die App-Seite liegt gepackt im Speicher: zuerst schnell (gzip), kurz danach kleiner (brotli) – beides einmal je Serverstart */
let PAGE = null;
function page() {
  if (PAGE) return PAGE;
  PAGE = fs.promises.readFile(path.join(__dirname, "index.html")).then(raw => new Promise(ok => {
    const p = { raw, gz: null, br: null, tag: '"' + sha(raw).slice(0, 24) + '"' };
    zlib.gzip(raw, { level: 6 }, (e, gz) => {
      if (!e) p.gz = gz; ok(p);
      zlib.brotliCompress(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_LGWIN]: 22, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length } }, (e2, br) => { if (!e2) p.br = br; });
    });
  }));
  PAGE.catch(() => { PAGE = null; });
  return PAGE;
}
/* Datenbank nicht erreichbar: 5 Versuche, dann beenden. Render behält dann die alte Version bzw. startet neu –
   besser als eine App, die ohne Konten läuft. Ungültiges Zertifikat: sofort beenden (siehe DB_SSL_INSECURE). */
async function dbStart() {
  for (let n = 1; ; n++) {
    try { return await dbInit(); }
    catch (e) {
      const cert = /certificate|self.signed|altname/i.test(e.message + " " + (e.code || ""));
      console.error("Database error (try " + n + "): " + e.message + (cert ? " – The database certificate is not valid. Set DB_SSL_INSECURE=1 only if you trust this database." : ""));
      try { if (db) await db.end(); } catch (x) { /* schon zu */ }
      db = null;
      if (cert || n >= 5) process.exit(1);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
}
dbStart().then(() => server.listen(PORT, () => { page().catch(() => {}); console.log("Look Good runs on http://localhost:" + PORT); }));
