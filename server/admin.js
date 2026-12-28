// LOOK GOOD – Kontrollsystem (27.12.2026): eigene Seite unter /admin, nur für den Inhaber. Aus der App führt kein Weg dorthin.
//  Anmelden: ADMIN_USER + ADMIN_PASSWORD (Render → Environment) UND danach Face ID / Fingerabdruck / Windows Hello.
//  Beim ersten Mal wird das Gerät eingerichtet. Wird ADMIN_PASSWORD geändert, gelten alte Geräte nicht mehr (Handy verloren → Passwort ändern).
//  Zu sehen sind nur gemeldete Inhalte und Konto-Angaben. Private Chats kann hier niemand öffnen – dafür gibt es absichtlich keine Funktion.
"use strict";
const crypto = require("crypto"), fs = require("fs"), path = require("path");
const passkey = require("./passkey");
const tryon = require("./tryon");
const backup = require("./backup");
let webpush = null; try { webpush = require("web-push"); } catch (e) {}
const sha = s => crypto.createHash("sha256").update(String(s)).digest("hex");
const clip = (s, n) => String(s == null ? "" : s).slice(0, n);
const HOURS = 12;
const PRIO = { "Gefahr für Kinder": 3, "Selbstverletzung": 3, "Drohung oder Gewalt": 3, "Nacktheit oder sexuelle Inhalte": 2, "Hass oder Diskriminierung": 2, "Könnte jünger als 13 sein": 2, "Belästigung oder Mobbing": 1 };
const BK = "Sicherung heruntergeladen";
const FOREVER = "2100-01-01T00:00:00Z";

async function init(q) {
  await q(`
    alter table reports drop constraint if exists reports_reporter_fkey;
    alter table reports alter column reporter drop not null;
    update reports set reporter = null where reporter is not null and not exists(select 1 from users u where u.id = reports.reporter);
    alter table reports add constraint reports_reporter_fkey foreign key (reporter) references users(id) on delete set null;
    alter table reports add column if not exists kind text not null default 'user';
    alter table reports add column if not exists story_id text;
    alter table reports add column if not exists text text;
    alter table reports add column if not exists evidence jsonb not null default '{}';
    alter table reports add column if not exists media text;
    alter table reports add column if not exists status text not null default 'open';
    alter table reports add column if not exists prio integer not null default 0;
    alter table reports add column if not exists action text;
    alter table reports add column if not exists handled_at timestamptz;
    create index if not exists reports_open on reports(status, prio desc, id desc);
    create index if not exists reports_target on reports(target);
    create table if not exists flags(
      id bigserial primary key, uid text not null references users(id) on delete cascade, other text, kind text not null, why text not null, text text,
      created_at timestamptz not null default now(), done boolean not null default false);
    create table if not exists notices(
      id bigserial primary key, uid text not null references users(id) on delete cascade, kind text not null, why text, created_at timestamptz not null default now(), seen boolean not null default false);
    create index if not exists notices_uid on notices(uid) where not seen;
    create table if not exists admin_keys(id text primary key, jwk jsonb not null, alg integer not null, sign_count bigint not null default 0, pwh text not null, name text, created_at timestamptz not null default now());
    create table if not exists admin_sessions(th text primary key, pwh text not null, created_at timestamptz not null default now(), last_seen timestamptz not null default now());
    create table if not exists admin_subs(endpoint text primary key, keys jsonb not null, created_at timestamptz not null default now());
    create table if not exists admin_log(id bigserial primary key, at timestamptz not null default now(), action text not null, target text, info text);
    alter table users add column if not exists blocked_h text[] not null default '{}';`);
}

/* ---------- vom Rest des Servers benutzt ---------- */
async function notify(q, title, body) {
  if (!webpush) return;
  try {
    const subs = (await q("select endpoint, keys from admin_subs")).rows, pl = JSON.stringify({ title: "LOOK GOOD Kontrolle: " + title, body: clip(body, 140), url: "/admin" });
    for (const s of subs) webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, pl, { TTL: 86400 * 3, urgency: "high" })
      .catch(e => { if (e && (e.statusCode === 404 || e.statusCode === 410)) q("delete from admin_subs where endpoint = $1", [s.endpoint]).catch(() => {}); });
  } catch (e) { console.error("admin push", e.message); }
}
async function report(q, r) {
  const prio = PRIO[r.reason] || 0;
  // dieselbe Sache noch einmal gemeldet: nicht doppelt anlegen
  const dup = (await q("select id from reports where status = 'open' and reporter = $1 and target = $2 and kind = $3 and coalesce(msg_id::text, '') = $4 and coalesce(story_id, '') = $5 and reason = $6 limit 1",
    [r.reporter, r.target, r.kind, r.msg || "", r.story || "", r.reason])).rows[0];
  if (dup && r.kind !== "mo") return dup.id;
  const id = (await q("insert into reports(reporter, target, kind, msg_id, story_id, reason, text, evidence, media, prio) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id",
    [r.reporter, r.target, r.kind, r.msg || null, r.story || null, r.reason, r.text || null, JSON.stringify(r.evidence || {}), r.media || null, prio])).rows[0].id;
  console.log("REPORT", id, r.kind, "prio", prio);
  notify(q, prio === 3 ? "DRINGENDE Meldung" : "Neue Meldung", { user: "Profil", message: "Nachricht", story: "Story", mo: "Antwort von Mo" }[r.kind] + " · " + (r.reason || ""));
  return id;
}
async function flag(q, f) {
  try {
    const n = (await q("select count(*)::int as n from flags where uid = $1 and kind = $2 and created_at > now() - interval '1 hour'", [f.uid, f.kind])).rows[0].n;
    if (n >= 5) return;
    await q("insert into flags(uid, other, kind, why, text) values($1,$2,$3,$4,$5)", [f.uid, f.other || null, f.kind, clip(f.why, 200), f.text || null]);
    console.log("FLAG", f.kind, f.uid);
    if (!n && f.kind === "groom") notify(q, "Automatisch gestoppt", clip(f.why, 120));
  } catch (e) { console.error("flag", e.message); }
}
const notices = async (q, uid) => (await q("select id, kind, why, created_at as at from notices where uid = $1 and not seen order by id limit 5", [uid])).rows.map(n => ({ id: String(n.id), kind: n.kind, why: n.why || "", at: n.at }));

/* ---------- Anmeldung ---------- */
const PRE = new Map();                                // Zwischenschritt nach dem Passwort: Marke -> Ablauf
function cookie(req, name) { const m = new RegExp("(?:^|;\\s*)" + name + "=([\\w-]{20,100})").exec(req.headers.cookie || ""); return m ? m[1] : ""; }
function setCookie(req, res, v, maxAge) {
  const https = String(req.headers["x-forwarded-proto"] || "").startsWith("https") || process.env.RENDER;
  res.setHeader("Set-Cookie", "lg_adm=" + v + "; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=" + maxAge + (https ? "; Secure" : ""));
}
const same = (a, b) => crypto.timingSafeEqual(Buffer.from(sha(a), "hex"), Buffer.from(sha(b), "hex"));

const PRICE = [[/opus-5-[56]/, 4, 20], [/opus/, 5, 25], [/sonnet-4/, 3, 15], [/sonnet/, 2, 10], [/haiku-4/, 1, 5], [/haiku/, 0.1, 0.5]];
const mask = k => { const t = k.slice(0, k.indexOf(":")), v = k.slice(k.indexOf(":") + 1); return t === "tel" ? "Telefon " + v.slice(0, 3) + "…" + v.slice(-2) : t === "mail" ? "E-Mail " + v.slice(0, 2) + "…" + v.slice(v.indexOf("@")) : t === "pk" ? "Face ID / Passkey" : t; };
const age = d => { if (!d) return null; const b = new Date(d), n = new Date(); let a = n.getUTCFullYear() - b.getUTCFullYear(); if (n.getUTCMonth() < b.getUTCMonth() || (n.getUTCMonth() === b.getUTCMonth() && n.getUTCDate() < b.getUTCDate())) a--; return a; };

async function route(x) {
  const { req, res, url, q, send, ENV } = x, M = req.method;
  const USER = String(ENV.ADMIN_USER || "").trim(), PASS = String(ENV.ADMIN_PASSWORD || ""), ON = USER.length >= 3 && PASS.length >= 12;
  res.setHeader("X-Robots-Tag", "noindex, nofollow"); res.setHeader("Cache-Control", "no-store");
  const file = (name, type) => fs.readFile(path.join(__dirname, "admin", name), (e, d) => { if (e) return send(res, 404, { error: "not found" }); res.writeHead(200, { "Content-Type": type }); res.end(d); });
  // Solange ADMIN_USER/ADMIN_PASSWORD (mind. 12 Zeichen) in Render fehlen, gibt es die Seite nach außen gar nicht
  if (!ON) return send(res, 404, { error: "not found" });
  if (M === "GET" && (url === "/admin" || url === "/admin/")) return file("index.html", "text/html; charset=utf-8");
  if (M === "GET" && url === "/admin/sw.js") return file("sw.js", "application/javascript");
  if (M === "GET" && url === "/admin/app.webmanifest") return file("app.webmanifest", "application/manifest+json");
  if (M === "GET" && url === "/admin/icon.png") return file("icon.png", "image/png");
  if (!url.startsWith("/api/admin/")) return send(res, 404, { error: "not found" });
  if (!q) return send(res, 503, { error: "no_db" });
  // Anfragen von fremden Seiten ablehnen
  const org = req.headers.origin; if (org) { let h = ""; try { h = new URL(org).host; } catch (e) {} if (h !== req.headers.host) return send(res, 403, { error: "origin" }); }
  const b = M === "GET" || M === "DELETE" || url === "/api/admin/restore" ? {} : await x.json(req); if (b === null) return send(res, 400, { error: "bad_request" });
  const pwh = sha("adm|" + USER + "|" + PASS), log = (a, t, i) => q("insert into admin_log(action, target, info) values($1,$2,$3)", [a, t || null, i ? clip(i, 300) : null]);

  /* Schritt 1: Name + Passwort */
  if (M === "POST" && url === "/api/admin/login") {
    if (x.limited("adm:" + x.ip, 6, 900e3) || x.limited("adm:all", 60, 3600e3)) return send(res, 429, { error: "slow_down" });
    if (!(same(clip(b.user, 200).trim(), USER) & same(clip(b.pass, 400), PASS))) { x.secLog("admin_login_failed", {}); await log("Anmeldung fehlgeschlagen", null, "falscher Name oder falsches Passwort"); return send(res, 401, { error: "wrong" }); }
    for (const [k, v] of PRE) if (v < Date.now()) PRE.delete(k);
    const pre = crypto.randomBytes(24).toString("base64url"); PRE.set(pre, Date.now() + 180e3);
    const keys = (await q("select id from admin_keys where pwh = $1", [pwh])).rows;
    const kind = keys.length ? "admin-login" : "admin-add", { c, w } = passkey.newChallenge(kind, "admin", req);
    return send(res, 200, { pre, setup: !keys.length, publicKey: keys.length
      ? { challenge: c, rpId: w.rpId, timeout: 120e3, userVerification: "required", allowCredentials: keys.map(k => ({ type: "public-key", id: k.id })) }
      : passkey.createOptions(c, w, "admin-" + sha(USER).slice(0, 20), "LOOK GOOD Kontrolle", []) });
  }
  /* Schritt 2: Face ID / Fingerabdruck / Windows Hello */
  const register = async () => {
    const k = passkey.verifyCreate(b, "admin-add");
    await q("insert into admin_keys(id, jwk, alg, sign_count, pwh, name) values($1,$2,$3,$4,$5,$6)", [k.id, k.jwk, k.alg, k.count, pwh, clip(x.account.deviceOf(req.headers["user-agent"]), 60)]);
    x.secLog("admin_key_added", {}); await log("Gerät eingerichtet", null, x.account.deviceOf(req.headers["user-agent"]));
    notify(q, "Neues Gerät", "Für das Kontrollsystem wurde ein Gerät eingerichtet.");
  };
  if (M === "POST" && url === "/api/admin/key") {
    if (x.limited("admk:" + x.ip, 12, 900e3)) return send(res, 429, { error: "slow_down" });
    const exp = PRE.get(b.pre); PRE.delete(b.pre); if (!exp || exp < Date.now()) return send(res, 401, { error: "expired" });
    try {
      if (b.setup) { if ((await q("select 1 from admin_keys where pwh = $1", [pwh])).rows.length) return send(res, 403, { error: "exists" }); await register(); }
      else {
        const k = (await q("select id, jwk, alg, sign_count from admin_keys where id = $1 and pwh = $2", [clip(b.id, 500), pwh])).rows[0]; if (!k) return send(res, 401, { error: "unknown" });
        const cnt = passkey.verifyGet(req, b, "admin-login", k); await q("update admin_keys set sign_count = $1 where id = $2", [cnt, k.id]);
      }
    } catch (e) { x.secLog("admin_key_failed", {}); return send(res, 401, { error: (e && e.error) || "bad_key" }); }
    const t = crypto.randomBytes(32).toString("base64url");
    await q("delete from admin_sessions where created_at < now() - make_interval(hours => $1) or pwh <> $2", [HOURS, pwh]);
    await q("insert into admin_sessions(th, pwh) values($1,$2)", [sha(t), pwh]); setCookie(req, res, t, HOURS * 3600);
    x.secLog("admin_login", {}); await log("Angemeldet", null, x.account.deviceOf(req.headers["user-agent"]));
    return send(res, 200, { ok: true });
  }
  /* ab hier nur mit gültiger Sitzung */
  const ck = cookie(req, "lg_adm"), ses = ck ? (await q("update admin_sessions set last_seen = now() where th = $1 and pwh = $2 and created_at > now() - make_interval(hours => $3) and last_seen > now() - interval '2 hours' returning th", [sha(ck), pwh, HOURS])).rows[0] : null;
  if (!ses) return send(res, 401, { error: "login" });
  if (M === "POST" && url === "/api/admin/logout") { await q("delete from admin_sessions where th = $1", [ses.th]); setCookie(req, res, "", 0); return send(res, 200, { ok: true }); }
  if (M === "POST" && url === "/api/admin/addkey") {           // weiteres Gerät (z. B. Laptop zum Handy)
    if (!b.id) { const { c, w } = passkey.newChallenge("admin-add", "admin", req), ks = (await q("select id from admin_keys where pwh = $1", [pwh])).rows; return send(res, 200, { publicKey: passkey.createOptions(c, w, "admin-" + sha(USER).slice(0, 20), "LOOK GOOD Kontrolle", ks) }); }
    try { await register(); } catch (e) { return send(res, 400, { error: (e && e.error) || "bad_key" }); } return send(res, 200, { ok: true });
  }

  /* ----- Sicherung: ganze Datenbank als verschlüsselte Datei ----- */
  if (M === "POST" && url === "/api/admin/backup") {
    if (String(b.pass || "").length < 10) return send(res, 400, { error: "short_pass" });
    if (x.limited("adm:bk", 6, 3600e3)) return send(res, 429, { error: "slow_down" });
    res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Disposition": 'attachment; filename="lookgood-sicherung-' + new Date().toISOString().slice(0, 10) + '.lgb"' });
    try { const n = await backup.dump(x.pool, b.pass, res); x.secLog("backup", { rows: n }); await log(BK, null, n + " Einträge"); } catch (e) { console.error("backup", e.message); res.destroy(); }
    return;
  }
  if (M === "POST" && url === "/api/admin/restore") {
    if (x.limited("adm:rs", 8, 3600e3)) return send(res, 429, { error: "slow_down" });
    let pw = ""; try { pw = decodeURIComponent(String(req.headers["x-backup-key"] || "")); } catch (e) {}
    try { const r = await backup.restore(x.pool, pw, req); x.secLog("restore_db", { rows: r.rows }); await log("Sicherung zurückgeholt", null, r.rows + " Einträge, Stand " + r.at); return send(res, 200, { ok: true, ...r }); }
    catch (e) { if (!e.bk) console.error("restore", e.message); req.resume(); return send(res, e.bk ? e.code : 500, { error: e.bk || "server" }); }
  }

  const one = async (sql, a) => (await q(sql, a)).rows[0], num = async (sql, a) => (await one(sql, a)).n;
  let m;
  if (M === "GET" && url === "/api/admin/overview") {
    const days = (await q(`select to_char(d, 'YYYY-MM-DD') as day, (select count(*)::int from users u where u.created_at >= d and u.created_at < d + interval '1 day') as n
        from generate_series(date_trunc('day', now()) - interval '29 days', date_trunc('day', now()), interval '1 day') d order by d`)).rows;
    const use = (await q("select kind, sum(n)::int as n, sum(tin)::float8 as tin, sum(tout)::float8 as tout, sum(n) filter (where day = current_date)::int as today from usage_day where day >= date_trunc('month', current_date) group by kind")).rows;
    const p = PRICE.find(r => r[0].test(x.caps.model)) || [0, 0, 0], u = k => use.find(r => r.kind === k) || { n: 0, tin: 0, tout: 0, today: 0 };
    const moC = u("mo").tin / 1e6 * p[1] + u("mo").tout / 1e6 * p[2];
    return send(res, 200, {
      users: await num("select count(*)::int as n from users"), today: days[29].n, week: days.slice(-7).reduce((a, d) => a + d.n, 0), days,
      active1: await num("select count(distinct user_id)::int as n from sessions where last_seen > now() - interval '1 day'"), active7: await num("select count(distinct user_id)::int as n from sessions where last_seen > now() - interval '7 days'"),
      minors: await num("select count(*)::int as n from users where birth > current_date - interval '18 years'"), banned: await num("select count(*)::int as n from users where ban_until > now()"),
      open: await one("select count(*)::int as n, count(*) filter (where prio = 3)::int as urgent from reports where status = 'open'"), flags: await num("select ((select count(*) from flags where not done) + (select count(*) from age_flags))::int as n"),
      recovery: await num("select count(*)::int as n from recovery where not handled"), feedback: await num("select count(*)::int as n from feedback where not done"),
      msgs: await num("select count(*)::int as n from messages where created_at > now() - interval '1 day'"), stories: await num("select count(*)::int as n from stories where created_at > now() - interval '1 day'"),
      cost: { mo: { n: u("mo").n, today: u("mo").today || 0, usd: p[1] ? moC : null }, sms: { n: u("sms").n, today: u("sms").today || 0, usd: u("sms").n * 0.144 }, mail: { n: u("email").n, today: u("email").today || 0 }, tryon: await tryon.stats(q) },
      db: await num("select pg_database_size(current_database())::float8 as n"), up: Math.round(process.uptime()), mem: Math.round(process.memoryUsage().rss / 1048576), caps: x.caps,
      push: await num("select count(*)::int as n from admin_subs"), backup: ((await one("select max(at) as at from admin_log where action = $1", [BK])) || {}).at || null
    });
  }
  /* ----- Meldungen ----- */
  const who = async id => { const u = id ? await one("select id, first, last, username, photo_ver, birth, ban_until from users where id = $1", [id]) : null; return u ? { id: u.id, name: [u.first, u.last].filter(Boolean).join(" "), user: u.username || "", age: age(u.birth), ban: !!(u.ban_until && new Date(u.ban_until) > new Date()) } : null; };
  if (M === "GET" && url === "/api/admin/reports") {
    const done = /[?&]done=1/.test(req.url), rows = (await q(`select r.id, r.reporter, r.target, r.kind, r.reason, r.text, r.prio, r.status, r.action, r.created_at, r.handled_at, r.media is not null as has_media,
        (select count(*)::int from reports x where x.target = r.target and r.target <> '') as total from reports r where r.status ${done ? "<>" : "="} 'open' order by ${done ? "r.handled_at desc nulls last" : "r.prio desc, r.id desc"} limit 100`)).rows, out = [];
    for (const r of rows) out.push({ id: String(r.id), kind: r.kind, reason: r.reason || "", text: r.text || "", prio: r.prio, status: r.status, action: r.action || "", at: r.created_at, handled: r.handled_at, media: r.has_media, total: r.total, target: await who(r.target), targetId: r.target, reporter: await who(r.reporter) });
    return send(res, 200, { list: out });
  }
  if (M === "GET" && (m = /^\/api\/admin\/reports\/(\d{1,18})$/.exec(url))) {
    const r = await one("select * from reports where id = $1", [m[1]]); if (!r) return send(res, 404, { error: "gone" });
    await log("Meldung angesehen", r.target, "#" + r.id);
    return send(res, 200, { id: String(r.id), kind: r.kind, reason: r.reason || "", text: r.text || "", evidence: r.evidence, media: r.media, prio: r.prio, status: r.status, action: r.action || "", at: r.created_at, target: await who(r.target), reporter: await who(r.reporter) });
  }
  const tell = async (uid, kind, why) => { if (!(await one("select 1 as n from users where id = $1", [uid]))) return; await q("insert into notices(uid, kind, why) values($1,$2,$3)", [uid, kind, why || null]); x.social.bump(uid); };
  const dropMedia = async id => { if (id) await q("delete from media m where m.id = $1 and not exists(select 1 from messages a where a.media_id = m.id) and not exists(select 1 from stories s where s.media_id = m.id)", [id]); };
  const ban = async (uid, days, why) => {
    const until = days ? new Date(Date.now() + days * 864e5).toISOString() : FOREVER;
    await q("update users set ban_until = $1, ban_why = $2 where id = $3", [until, clip(why, 80), uid]);
    await q("delete from push_subs where uid = $1", [uid]);
    for (const r of (await q("select key from identities where user_id = $1", [uid])).rows) await q("insert into banned_ids(h, until) values($1,$2) on conflict(h) do update set until = excluded.until", [x.bannedHash(r.key), until]);
    x.social.bump(uid);
  };
  const unban = async uid => { await q("update users set ban_until = null, ban_why = null where id = $1", [uid]); for (const r of (await q("select key from identities where user_id = $1", [uid])).rows) await q("delete from banned_ids where h = $1", [x.bannedHash(r.key)]); x.social.bump(uid); };
  // Profil-Teil entfernen: auch aus den gespeicherten App-Daten, und derselbe Inhalt kann nicht gleich wieder hochgeladen werden
  const strip = async (uid, part) => {
    const u = await one("select first, last, bio, photo, username, data from users where id = $1", [uid]); if (!u) return;
    const val = part === "photo" ? u.photo : part === "bio" ? u.bio : part === "name" ? [u.first, u.last].filter(Boolean).join(" ") : u.username; if (!val) return;
    await q("update users set blocked_h = array_append(blocked_h, $1) where id = $2", [sha(part + "|" + val), uid]);
    if (part === "photo") await q("update users set photo = '', photo_ver = photo_ver + 1 where id = $1", [uid]);
    if (part === "bio") await q("update users set bio = '' where id = $1", [uid]);
    if (part === "name") await q("update users set first = '', last = '' where id = $1", [uid]);
    if (part === "username") await q("update users set username = null where id = $1", [uid]);
    try { const d = u.data || {}, p = JSON.parse(d.lg_prof || "{}"); if (part === "photo") p.photo = ""; if (part === "bio") p.bio = ""; if (part === "name") { p.first = ""; p.last = ""; p.name = ""; } if (part === "username") p.user = ""; d.lg_prof = JSON.stringify(p); await q("update users set data = $1, ver = ver + 1 where id = $2", [d, uid]); } catch (e) {}
  };
  const DAYS = [1, 3, 7, 30, 0];
  if (M === "POST" && (m = /^\/api\/admin\/reports\/(\d{1,18})$/.exec(url))) {
    const r = await one("select * from reports where id = $1", [m[1]]); if (!r) return send(res, 404, { error: "gone" });
    const why = clip(b.why || r.reason, 80), acts = Array.isArray(b.do) ? b.do : [], did = [], T = r.target && (await one("select 1 as n from users where id = $1", [r.target])) ? r.target : "";
    if (acts.includes("delete")) {
      if (r.kind === "message" && r.msg_id) { const o = await one("select media_id, sender, rcpt from messages where id = $1", [r.msg_id]); await q("update messages set kind = 'deleted', body = '', media_id = null, meta = '{}'::jsonb where id = $1", [r.msg_id]); await q("delete from trash where msg_id = $1", [r.msg_id]); if (o) { await dropMedia(o.media_id); x.social.bump(o.sender); x.social.bump(o.rcpt); } }
      if (r.kind === "story" && r.story_id) { const o = await one("delete from stories where id = $1 returning media_id", [r.story_id]); if (o) await dropMedia(o.media_id); }
      if (r.kind === "user" && T) for (const p of ["photo", "bio", "name", "username"]) if ((Array.isArray(b.parts) ? b.parts : ["photo", "bio"]).includes(p)) await strip(T, p);
      did.push("Inhalt gelöscht"); if (T && !acts.includes("ban")) await tell(T, "removed", why);
    }
    if (T && acts.includes("warn")) { await tell(T, "warn", why); did.push("verwarnt"); }
    if (T && acts.includes("ban")) { const d = DAYS.includes(+b.days) ? +b.days : 7; await ban(T, d, why); did.push(d ? d + " Tage gesperrt" : "dauerhaft gesperrt"); }
    if (!did.length) did.push("kein Verstoß");
    await q("update reports set status = 'done', action = $1, handled_at = now() where id = $2", [did.join(", "), m[1]]);
    if (r.reporter && r.status === "open") await tell(r.reporter, did[0] === "kein Verstoß" ? "report_none" : "report_done", r.reason);
    await log("Meldung entschieden", r.target, "#" + r.id + ": " + did.join(", "));
    return send(res, 200, { ok: true, action: did.join(", ") });
  }
  /* ----- automatisch Erkanntes ----- */
  if (M === "GET" && url === "/api/admin/flags") {
    const a = (await q("select id, uid, other, kind, why, text, created_at from flags where not done order by id desc limit 100")).rows, g = (await q("select uid, why, created_at from age_flags order by created_at desc limit 100")).rows, out = [];
    for (const f of a) out.push({ id: String(f.id), kind: f.kind, why: f.why, text: f.text || "", at: f.created_at, user: await who(f.uid), other: await who(f.other) });
    for (const f of g) out.push({ id: "age:" + f.uid, kind: "age", why: "Könnte jünger als 13 sein", text: f.why, at: f.created_at, user: await who(f.uid), other: null });
    return send(res, 200, { list: out });
  }
  if (M === "POST" && url === "/api/admin/flags/done") { const id = String(b.id || ""); if (id.startsWith("age:")) await q("delete from age_flags where uid = $1", [id.slice(4)]); else if (/^\d{1,18}$/.test(id)) await q("update flags set done = true where id = $1", [id]); await log("Hinweis erledigt", null, id); return send(res, 200, { ok: true }); }
  /* ----- Konten (nur Angaben zum Konto, keine Chats) ----- */
  if (M === "GET" && url === "/api/admin/users") {
    const t = decodeURIComponent((/[?&]q=([^&]*)/.exec(req.url) || [])[1] || "").trim().slice(0, 80), esc = t.toLowerCase().replace(/^@/, "").replace(/[\\%_]/g, c => "\\" + c);
    const tel = t.replace(/[\s()\/-]/g, ""), rows = (await q(`select u.id from users u where $1 = '' or u.id = $2 or lower(coalesce(u.username,'')) like $3 or lower(coalesce(u.first,'') || ' ' || coalesce(u.last,'')) like $3
        or exists(select 1 from identities i where i.user_id = u.id and (i.key = 'tel:' || $4 or i.key = 'mail:' || lower($2))) order by u.created_at desc limit 40`, [t, t, "%" + esc + "%", tel])).rows, out = [];
    for (const r of rows) out.push(Object.assign(await who(r.id), { at: (await one("select created_at from users where id = $1", [r.id])).created_at }));
    return send(res, 200, { list: out });
  }
  if ((m = /^\/api\/admin\/users\/([\w-]{1,40})$/.exec(url))) {
    const u = await one("select id, first, last, username, bio, photo, birth::text as birth, login, created_at, ban_until, ban_why, lang from users where id = $1", [m[1]]); if (!u) return send(res, 404, { error: "gone" });
    if (M === "GET") {
      await log("Konto angesehen", u.id);
      const s = await one("select max(last_seen) as last, count(*)::int as n from sessions where user_id = $1", [u.id]);
      return send(res, 200, { id: u.id, first: u.first || "", last: u.last || "", user: u.username || "", bio: u.bio || "", photo: u.photo || "", birth: u.birth || "", age: age(u.birth), login: u.login || "", lang: u.lang || "", at: u.created_at, seen: s.last, devices: s.n,
        ids: (await q("select key from identities where user_id = $1", [u.id])).rows.map(r => mask(r.key)), friends: await num("select count(*)::int as n from friendships where (lo = $1 or hi = $1) and status = 'accepted'", [u.id]),
        ban: u.ban_until && new Date(u.ban_until) > new Date() ? { until: new Date(u.ban_until).getUTCFullYear() > 2090 ? null : u.ban_until, why: u.ban_why } : null,
        reports: (await q("select id, kind, reason, status, action, created_at from reports where target = $1 order by id desc limit 30", [u.id])).rows.map(r => ({ id: String(r.id), kind: r.kind, reason: r.reason, status: r.status, action: r.action || "", at: r.created_at })),
        notices: (await q("select kind, why, created_at from notices where uid = $1 and kind in ('warn', 'removed') order by id desc limit 20", [u.id])).rows });
    }
    if (M === "POST") {
      const why = clip(b.why, 80), a = String(b.do || "");
      if (a === "warn") { await tell(u.id, "warn", why); await log("Verwarnt", u.id, why); }
      else if (a === "ban") { const d = DAYS.includes(+b.days) ? +b.days : 7; await ban(u.id, d, why); await log(d ? d + " Tage gesperrt" : "Dauerhaft gesperrt", u.id, why); }
      else if (a === "unban") { await unban(u.id); await log("Sperre aufgehoben", u.id); }
      else if (/^strip:(photo|bio|name|username)$/.test(a)) { await strip(u.id, a.slice(6)); await tell(u.id, "removed", why || "Etwas anderes"); await log("Entfernt: " + a.slice(6), u.id, why); }
      else if (a === "logout") { for (const t of ["sessions", "restores"]) await q(`delete from ${t} where user_id = $1`, [u.id]); await q("delete from push_subs where uid = $1", [u.id]); await log("Überall abgemeldet", u.id); }
      else if (a === "birth") { if (!/^\d{4}-\d{2}-\d{2}$/.test(b.birth || "") || isNaN(new Date(b.birth)) || age(b.birth) < 0 || age(b.birth) > 110) return send(res, 400, { error: "bad_birth" }); await q("update users set birth = $1 where id = $2", [b.birth, u.id]);
        try { const d = (await one("select data from users where id = $1", [u.id])).data || {}, p = JSON.parse(d.lg_prof || "{}"); p.birth = b.birth; d.lg_prof = JSON.stringify(p); await q("update users set data = $1, ver = ver + 1 where id = $2", [d, u.id]); } catch (e) {}
        await log("Geburtsdatum geändert", u.id, u.birth + " → " + b.birth); }
      else if (a === "delete") { if (b.confirm !== (u.username || u.id)) return send(res, 400, { error: "confirm" }); await q("delete from users where id = $1", [u.id]); await log("Konto gelöscht", u.id, u.username || ""); }
      else return send(res, 400, { error: "bad_action" });
      return send(res, 200, { ok: true });
    }
  }
  /* ----- Konto zurückgeben ----- */
  if (M === "GET" && url === "/api/admin/recovery") {
    const rows = (await q("select id, name, username, contact, text, created_at, handled from recovery order by handled, id desc limit 60")).rows, out = [];
    for (const r of rows) { const u = r.username ? await one("select id from users where lower(username) = lower($1)", [r.username]) : null; out.push({ id: String(r.id), name: r.name || "", user: r.username || "", contact: r.contact, text: r.text || "", at: r.created_at, handled: r.handled, match: u ? await who(u.id) : null }); }
    return send(res, 200, { list: out });
  }
  if (M === "POST" && (m = /^\/api\/admin\/recovery\/(\d{1,18})$/.exec(url))) {
    const r = await one("select id from recovery where id = $1", [m[1]]); if (!r) return send(res, 404, { error: "gone" });
    if (b.do === "assign") {
      const tel = clip(b.phone, 30).replace(/[^\d+]/g, ""); if (!/^\+[1-9]\d{6,14}$/.test(tel)) return send(res, 400, { error: "bad_phone" });
      const u = await one("select id from users where id = $1", [clip(b.uid, 40)]); if (!u) return send(res, 404, { error: "no_user" });
      const o = await one("select user_id from identities where key = $1", ["tel:" + tel]); if (o && o.user_id !== u.id) return send(res, 409, { error: "exists" });
      x.social.pushTo(q, u.id, T => ({ title: "LOOK GOOD", body: T("newnumber"), tag: "recov", url: "/?security=1" }), null, "-");   // bisherige Geräte erfahren es
      if (!o) { await q("delete from identities where user_id = $1 and key like 'tel:%'", [u.id]); await q("insert into identities(key, user_id, kind) values($1,$2,'phone')", ["tel:" + tel, u.id]); }
      for (const t of ["sessions", "restores"]) await q(`delete from ${t} where user_id = $1`, [u.id]);
      await q("update recovery set handled = true where id = $1", [r.id]); await log("Konto zurückgegeben", u.id, "neue Nummer " + tel.slice(0, 3) + "…" + tel.slice(-2));
      return send(res, 200, { ok: true });
    }
    await q("update recovery set handled = true where id = $1", [r.id]); await log("Anfrage geschlossen", null, "#" + r.id); return send(res, 200, { ok: true });
  }
  /* ----- Fehler und Widersprüche ----- */
  if (M === "GET" && url === "/api/admin/feedback") {
    const rows = (await q("select id, uid, text, info, done, created_at from feedback order by done, id desc limit 100")).rows, out = [];
    for (const r of rows) out.push({ id: String(r.id), text: r.text, info: r.info, done: r.done, at: r.created_at, user: await who(r.uid) }); return send(res, 200, { list: out });
  }
  if (M === "POST" && (m = /^\/api\/admin\/feedback\/(\d{1,18})$/.exec(url))) { await q("update feedback set done = not done where id = $1", [m[1]]); return send(res, 200, { ok: true }); }
  if (M === "GET" && url === "/api/admin/log") return send(res, 200, { list: (await q("select at, action, target, info from admin_log order by id desc limit 200")).rows, keys: (await q("select name, created_at from admin_keys where pwh = $1 order by created_at", [pwh])).rows });
  /* ----- Mitteilungen aufs Handy des Inhabers ----- */
  if (M === "GET" && url === "/api/admin/push") return send(res, 200, { key: x.social.vapidKey() });
  if (M === "POST" && url === "/api/admin/push") {
    const s = b.sub || {}; if (typeof s.endpoint !== "string" || !/^https:\/\//.test(s.endpoint) || s.endpoint.length > 1000 || !s.keys || typeof s.keys.p256dh !== "string" || typeof s.keys.auth !== "string") return send(res, 400, { error: "bad_sub" });
    await q("insert into admin_subs(endpoint, keys) values($1,$2) on conflict(endpoint) do update set keys = excluded.keys", [s.endpoint, { p256dh: s.keys.p256dh, auth: s.keys.auth }]); notify(q, "Mitteilungen sind an", "Neue Meldungen kommen ab jetzt hier an."); return send(res, 200, { ok: true });
  }
  return send(res, 404, { error: "not_found" });
}
// Aufräumen: erledigte Meldungen nach 180 Tagen, Hinweise und Protokoll nach einem Jahr
async function cleanup(q) {
  await q("delete from reports where status <> 'open' and handled_at < now() - interval '180 days'"); await q("delete from flags where done and created_at < now() - interval '180 days'");
  await q("delete from notices where created_at < now() - interval '180 days'"); await q("delete from admin_log where at < now() - interval '365 days'"); await q("delete from banned_ids where until < now()");
  await q("delete from recovery where handled and created_at < now() - interval '180 days'"); await q("delete from usage_day where day < current_date - 400");
  // einmal pro Woche an die Sicherung erinnern
  const r = (await q(`select (select max(at) from admin_log where action = $1) as last, (select max(at) from admin_log where action = 'Erinnerung Sicherung') as nag, (select min(created_at) from users) as born, (select count(*)::int from admin_subs) as subs`, [BK])).rows[0], old = d => !d || Date.now() - new Date(d) > 7 * 864e5;
  if (r.subs && r.born && old(r.last || r.born) && old(r.nag)) { await q("insert into admin_log(action) values('Erinnerung Sicherung')"); notify(q, "Sicherung", "Die letzte Sicherung ist älter als 7 Tage. Lade unter „Mehr“ eine neue herunter."); }
}
module.exports = { init, route, report, flag, notify, notices, cleanup };
