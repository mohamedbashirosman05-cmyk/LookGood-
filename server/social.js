// LOOK GOOD – friends, chat, Flash and stories (all routes need a logged-in user).
// Used by server.js:  const social = require("./social");  await social.init(q);  await social.route(ctx)
"use strict";
const crypto = require("crypto");
let webpush = null; try { webpush = require("web-push"); } catch (e) { console.warn("web-push missing: no push notifications"); }

const MAX_MEDIA = 7 * 1024 * 1024;           // one photo / video as data URL
const MEDIA_RE = /^data:(image\/(jpeg|png|webp)|video\/(webm|mp4|quicktime)|audio\/(webm|mp4|mpeg|ogg|x-m4a|aac|wav))(;codecs=[^;]+)?;base64,[A-Za-z0-9+/=]+$/;
// Inhalt prüfen, nicht nur den Namen: die ersten Bytes müssen wirklich zu Bild / Video / Ton passen
function realMedia(d) {
  const i = d.indexOf(","); if (i < 0) return false;
  const h = Buffer.from(d.slice(i + 1, i + 1 + 64), "base64"), t = d.slice(5, d.indexOf(";"));
  const hex = h.toString("hex"), asc = h.toString("latin1");
  if (t === "image/jpeg") return hex.startsWith("ffd8ff");
  if (t === "image/png") return hex.startsWith("89504e47");
  if (t === "image/webp") return asc.startsWith("RIFF") && asc.slice(8, 12) === "WEBP";
  if (t === "audio/wav") return asc.startsWith("RIFF") && asc.slice(8, 12) === "WAVE";
  if (/webm/.test(t)) return hex.startsWith("1a45dfa3");
  if (/ogg/.test(t)) return asc.startsWith("OggS");
  if (/mp4|quicktime|x-m4a|aac/.test(t)) return /^(ftyp|wide|mdat|moov|free|skip)$/.test(asc.slice(4, 8)) || /^fff[1-9]/.test(hex) || asc.startsWith("ID3");
  if (t === "audio/mpeg") return asc.startsWith("ID3") || /^fff[2-9a-f]/.test(hex);
  return false;
}
const typing = new Map();                      // "from>to" -> time
const nid = () => crypto.randomBytes(9).toString("base64url");

/* ---- live updates: a phone asks "anything new since version v?" and the answer comes the moment something
   happens for this user (message, typing, seen, reaction, request …) or after 25 s. One server instance (Render) is enough. ---- */
const LIVE = new Map();                         // uid -> { v, waiters:Set }
function liveOf(uid) { let l = LIVE.get(uid); if (!l) { l = { v: 1, waiters: new Set() }; LIVE.set(uid, l); } return l; }
function bump(uid) { if (!uid) return; const l = liveOf(uid); l.v++; for (const w of l.waiters) w(); l.waiters.clear(); }

async function init(q) {
  await q(`
    alter table users add column if not exists first text;
    alter table users add column if not exists last text;
    alter table users add column if not exists nick text;
    alter table users add column if not exists photo text;
    alter table users add column if not exists photo_ver integer not null default 0;
    alter table users add column if not exists findable boolean not null default true;
    create table if not exists friendships(
      lo text not null references users(id) on delete cascade, hi text not null references users(id) on delete cascade,
      requester text not null, status text not null default 'pending', created_at timestamptz not null default now(),
      primary key(lo, hi));
    create table if not exists blocks(
      blocker text not null references users(id) on delete cascade, blocked text not null references users(id) on delete cascade,
      primary key(blocker, blocked));
    create table if not exists media(
      id text primary key, owner text not null references users(id) on delete cascade, data text not null,
      created_at timestamptz not null default now());
    create table if not exists messages(
      id bigserial primary key, sender text not null references users(id) on delete cascade,
      rcpt text not null references users(id) on delete cascade, kind text not null, body text,
      media_id text, meta jsonb not null default '{}', created_at timestamptz not null default now(),
      read_at timestamptz, saved boolean not null default false);
    create index if not exists messages_pair on messages(sender, rcpt, id);
    create index if not exists messages_rcpt on messages(rcpt, id);
    create table if not exists stories(
      id text primary key, owner text not null references users(id) on delete cascade, media_id text not null,
      meta jsonb not null default '{}', created_at timestamptz not null default now());
    create index if not exists stories_owner on stories(owner, created_at);
    create table if not exists story_views(
      story_id text not null references stories(id) on delete cascade, viewer text not null references users(id) on delete cascade,
      at timestamptz not null default now(), primary key(story_id, viewer));
    create table if not exists story_likes(
      story_id text not null references stories(id) on delete cascade, uid text not null references users(id) on delete cascade,
      at timestamptz not null default now(), primary key(story_id, uid));`);
  await q(`
    alter table users add column if not exists username text;
    alter table users add column if not exists bio text;
    alter table users add column if not exists lang text;
    create unique index if not exists users_username on users(lower(username)) where username is not null;
    alter table friendships add column if not exists accepted_at timestamptz;
    create table if not exists chat_prefs(
      uid text not null references users(id) on delete cascade, other text not null references users(id) on delete cascade,
      muted boolean not null default false, cleared_id bigint not null default 0, primary key(uid, other));
    create table if not exists reactions(
      msg_id bigint not null references messages(id) on delete cascade, uid text not null references users(id) on delete cascade,
      emoji text not null, primary key(msg_id, uid));
    create table if not exists reports(
      id bigserial primary key, reporter text not null references users(id) on delete cascade, target text not null,
      msg_id bigint, reason text, created_at timestamptz not null default now());
    create table if not exists push_subs(
      endpoint text primary key, uid text not null references users(id) on delete cascade, keys jsonb not null,
      created_at timestamptz not null default now());
    create index if not exists push_subs_uid on push_subs(uid);
    create table if not exists kv(k text primary key, v jsonb not null);`);
  await pushInit(q);
}

/* ---------- Web Push (Benachrichtigungen, auch wenn die App zu ist) ---------- */
let VAPID = null;
async function pushInit(q) {
  if (!webpush) return;
  const E = process.env;
  if (E.VAPID_PUBLIC_KEY && E.VAPID_PRIVATE_KEY) VAPID = { publicKey: E.VAPID_PUBLIC_KEY, privateKey: E.VAPID_PRIVATE_KEY };
  else {
    const r = (await q("select v from kv where k = 'vapid'")).rows[0];
    if (r) VAPID = r.v;
    else { VAPID = webpush.generateVAPIDKeys(); await q("insert into kv(k, v) values('vapid', $1) on conflict(k) do nothing", [VAPID]); VAPID = (await q("select v from kv where k = 'vapid'")).rows[0].v; }
  }
  webpush.setVapidDetails(E.VAPID_SUBJECT || E.RENDER_EXTERNAL_URL || "mailto:admin@example.com", VAPID.publicKey, VAPID.privateKey);
}
// Texte für Benachrichtigungen in der Sprache des Empfängers
const PT = {
  msg:    ["Neue Nachricht", "New message", "Nouveau message", "Nuevo mensaje", "Nova mensagem", "رسالة جديدة", "नया संदेश", "新消息"],
  photo:  ["📷 Foto", "📷 Photo", "📷 Photo", "📷 Foto", "📷 Foto", "📷 صورة", "📷 फ़ोटो", "📷 照片"],
  voice:  ["🎤 Sprachnachricht", "🎤 Voice message", "🎤 Message vocal", "🎤 Mensaje de voz", "🎤 Mensagem de voz", "🎤 رسالة صوتية", "🎤 वॉइस मैसेज", "🎤 语音消息"],
  flash:  ["Neuer Flash", "New Flash", "Nouveau Flash", "Nuevo Flash", "Novo Flash", "Flash جديد", "नया Flash", "新 Flash"],
  slike:  ["❤️ gefällt deine Story", "❤️ liked your story", "❤️ a aimé ta story", "❤️ le gustó tu historia", "❤️ gostou da tua story", "❤️ أعجبته قصتك", "❤️ को आपकी स्टोरी पसंद आई", "❤️ 赞了你的快拍"],
  outfit: ["👕 Hat ein Outfit geteilt", "👕 Shared an outfit", "👕 A partagé une tenue", "👕 Compartió un outfit", "👕 Partilhou um outfit", "👕 شارك إطلالة", "👕 एक आउटफ़िट शेयर किया", "👕 分享了一套穿搭"],
  weather:["☀️ Wetter-Tipp", "☀️ Weather tip", "☀️ Conseil météo", "☀️ Consejo del tiempo", "☀️ Dica do tempo", "☀️ نصيحة الطقس", "☀️ मौसम टिप", "☀️ 天气提示"],
  req:    ["möchte dein Freund sein", "wants to be your friend", "veut être ton ami", "quiere ser tu amigo", "quer ser teu amigo", "يريد أن يكون صديقك", "आपका दोस्त बनना चाहता है", "想加你为好友"],
  acc:    ["hat deine Anfrage angenommen", "accepted your friend request", "a accepté ta demande", "aceptó tu solicitud", "aceitou o teu pedido", "قبل طلب صداقتك", "ने आपकी फ़्रेंड रिक्वेस्ट स्वीकार की", "接受了你的好友请求"],
  streak: ["Eure Serie endet heute um Mitternacht. Schreib kurz, dann läuft sie weiter.", "Your streak ends tonight at midnight. Send a quick message to keep it going.", "Votre série se termine ce soir à minuit. Envoie un petit message pour la garder.", "Vuestra racha termina esta noche a medianoche. Escribe algo para mantenerla.", "A vossa série termina hoje à meia-noite. Escreve algo para a manter.", "تنتهي سلسلتكما الليلة عند منتصف الليل. أرسل رسالة قصيرة لتستمر.", "आपकी स्ट्रीक आज रात 12 बजे खत्म हो जाएगी। इसे जारी रखने के लिए एक छोटा मैसेज भेजें।", "你们的连续记录今晚午夜结束。发条消息让它继续吧。"],
  newlogin: ["Neue Anmeldung bei LOOK GOOD", "New login to LOOK GOOD", "Nouvelle connexion à LOOK GOOD", "Nuevo inicio de sesión en LOOK GOOD", "Novo início de sessão no LOOK GOOD", "تسجيل دخول جديد إلى LOOK GOOD", "LOOK GOOD में नया लॉगिन", "LOOK GOOD 有新的登录"],
  newlogin2: ["Warst du das nicht? Tippe hier.", "Wasn't you? Tap here.", "Ce n'était pas toi ? Touche ici.", "¿No fuiste tú? Toca aquí.", "Não foste tu? Toca aqui.", "لم تكن أنت؟ اضغط هنا.", "यह आप नहीं थे? यहाँ टैप करें।", "不是你本人？点这里。"],
  react:  ["hat reagiert", "reacted", "a réagi", "reaccionó", "reagiu", "تفاعل", "ने प्रतिक्रिया दी", "回应了"],
};
const LNAMES = ["Deutsch", "English", "Français", "Español", "Português", "العربية", "हिन्दी", "中文"];
async function pushTo(q, uid, build, fromUid, exceptTh) {
  bump(uid);
  if (!webpush || !VAPID) return;
  try {
    if (fromUid) { const m = (await q("select muted from chat_prefs where uid = $1 and other = $2", [uid, fromUid])).rows[0]; if (m && m.muted) return; }
    const subs = (await q("select s.endpoint, s.keys, u.lang from push_subs s join users u on u.id = s.uid where s.uid = $1 and ($2::text is null or s.th is null or s.th <> $2)", [uid, exceptTh || null])).rows;
    for (const sub of subs) {
      const li = Math.max(0, LNAMES.indexOf(sub.lang || "English"));
      const payload = JSON.stringify(build(k => PT[k][li] || PT[k][1]));
      webpush.sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, payload, { TTL: 86400, urgency: "high" })
        .catch(e => { if (e && (e.statusCode === 404 || e.statusCode === 410)) q("delete from push_subs where endpoint = $1", [sub.endpoint]).catch(() => {}); });
    }
  } catch (e) { console.error("push", e.message); }
}

const pairOf = (a, b) => (a < b ? [a, b] : [b, a]);
const clip = (s, n) => (typeof s === "string" ? s.slice(0, n) : "");
const pub = u => ({ id: u.id, first: u.first || "", last: u.last || "", nick: u.nick || "", user: u.username || "", pv: u.photo_ver || 0 });
const USERCOLS = "u.id, u.first, u.last, u.nick, u.username, u.photo_ver";
const USER_RE = /^(?![._])(?!.*[._]{2})[a-z0-9._]{3,20}(?<![._])$/;
const RESERVED = new Set(["admin", "lookgood", "look.good", "support", "help", "team", "official", "system", "root", "moderator"]);
const nameOf = u => (u && (u.first || u.nick)) || "LOOK GOOD";

/* ---- Serie (ruhig): Tage am Stück, an denen BEIDE einander geschrieben haben. Tag = Kalendertag in STREAK_TZ.
   Läuft weiter, solange heute oder gestern ein gemeinsamer Tag war; endet um Mitternacht nach dem letzten offenen Tag. ---- */
const STREAK_TZ = process.env.STREAK_TZ || "Europe/Berlin";
async function streaksOf(q, uid, other) {
  const args = other ? [uid, STREAK_TZ, other] : [uid, STREAK_TZ];
  const r = await q(`with d as (
      select case when sender = $1 then rcpt else sender end as f, (created_at at time zone $2)::date as day,
             bool_or(sender = $1) as a, bool_or(sender <> $1) as b
      from messages where (sender = $1 or rcpt = $1) ${other ? "and (sender = $3 or rcpt = $3)" : ""} and created_at > now() - interval '400 days'
      group by 1, 2)
    select f, array_agg(to_char(day, 'YYYY-MM-DD') order by day desc) as days,
      to_char((now() at time zone $2)::date, 'YYYY-MM-DD') as today,
      ((((now() at time zone $2)::date + 1)::timestamp) at time zone $2) as eod
    from d where a and b group by f`, args);
  const out = new Map();
  for (const row of r.rows) {
    const days = row.days, today = row.today, t0 = Date.parse(today + "T00:00:00Z");
    const dayN = s => Math.round((t0 - Date.parse(s + "T00:00:00Z")) / 864e5);   // 0 = heute, 1 = gestern
    if (!days.length || dayN(days[0]) > 1) continue;
    let n = 1;
    for (let i = 1; i < days.length && dayN(days[i]) === dayN(days[i - 1]) + 1; i++) n++;
    const done = dayN(days[0]) === 0, eod = new Date(row.eod).getTime();
    out.set(row.f, { n, done, ends: new Date(done ? eod + 864e5 : eod).toISOString() });
  }
  return out;
}
// einmal am Abend erinnern (3 Std. vor Mitternacht), nur ab 3 Tagen, nur wer Serien nicht ausgeschaltet hat
async function streakTick(q, force) {
  const left = (await q(`select extract(epoch from ((((now() at time zone $1)::date + 1)::timestamp) at time zone $1) - now()) as s,
      to_char((now() at time zone $1)::date, 'YYYY-MM-DD') as today`, [STREAK_TZ])).rows[0];
  if (!left || (!force && (left.s > 3 * 3600 || left.s < 600))) return;
  const pairs = (await q(`with d as (select least(sender, rcpt) as lo, greatest(sender, rcpt) as hi, (created_at at time zone $1)::date as day,
        bool_or(sender < rcpt) as x, bool_or(sender > rcpt) as y from messages where created_at > now() - interval '3 days' group by 1, 2, 3)
      select v.lo, v.hi from d v join friendships f on f.lo = v.lo and f.hi = v.hi and f.status = 'accepted'
      where v.day = (now() at time zone $1)::date - 1 and v.x and v.y
        and not exists(select 1 from d t where t.lo = v.lo and t.hi = v.hi and t.day = (now() at time zone $1)::date and t.x and t.y)`, [STREAK_TZ])).rows;
  for (const p of pairs) {
    const key = "sr:" + p.lo + ":" + p.hi + ":" + left.today;
    const ins = await q("insert into kv(k, v) values($1, 'true') on conflict do nothing", [key]);
    if (!ins.rowCount) continue;
    const st = (await streaksOf(q, p.lo, p.hi)).get(p.hi);
    if (!st || st.n < 3) continue;
    const us = (await q("select id, first, nick, data->>'lg_prof' as pr from users where id in ($1, $2)", [p.lo, p.hi])).rows;
    const off = u => { try { return JSON.parse(u.pr || "{}").stk === false; } catch (e) { return false; } };
    for (const u of us) {
      const o = us.find(x => x.id !== u.id); if (!o || off(u)) continue;
      pushTo(q, u.id, T => ({ title: nameOf(o), body: T("streak"), tag: "streak-" + o.id, url: "/?chat=" + o.id }), o.id);
    }
  }
  await q("delete from kv where k like 'sr:%' and right(k, 10) < to_char((now() at time zone $1)::date - 2, 'YYYY-MM-DD')", [STREAK_TZ]).catch(() => {});
}

function makeRoute(q, send, limited) {
  async function relation(me, other) {
    const [lo, hi] = pairOf(me, other);
    const f = (await q("select requester, status from friendships where lo = $1 and hi = $2", [lo, hi])).rows[0];
    const bl = (await q("select blocker from blocks where (blocker = $1 and blocked = $2) or (blocker = $2 and blocked = $1)", [me, other])).rows;
    if (bl.length) return bl.some(r => r.blocker === me) ? "blocked" : "blockedby";
    if (!f) return "none";
    if (f.status === "accepted") return "friend";
    return f.requester === me ? "sent" : "incoming";
  }
  const isFriend = async (a, b) => (await relation(a, b)) === "friend";

  async function putMedia(owner, data) {
    const id = nid();
    await q("insert into media(id, owner, data) values($1,$2,$3)", [id, owner, data]);
    return id;
  }
  // drop a media file when nothing needs it any more
  async function gcMedia(id) {
    if (!id) return;
    const u = (await q(`select (select count(*) from messages where media_id = $1 and read_at is null and kind = 'flash')::int as a,
                               (select count(*) from stories where media_id = $1)::int as b,
                               (select count(*) from messages where media_id = $1 and kind <> 'flash')::int as c`, [id])).rows[0];
    if (!u.a && !u.b && !u.c) await q("delete from media where id = $1", [id]);
  }

  return async function route(req, res, url, M, b, me) {
    const qs = new URLSearchParams((req.url.split("?")[1]) || "");
    if (!/^\/api\/(me\/profile|users|friends|blocks|inbox|chat|messages|flash|stories|media|typing|activity|reports|push|live)/.test(url)) return false;
    if (limited("soc:" + me.uid, 600, 60e3)) { send(res, 429, { error: "slow_down" }); return true; }
    let m;

    /* ----- live updates (see bump) ----- */
    if (M === "GET" && url === "/api/live") {
      const l = liveOf(me.uid), v = +qs.get("v") || 0;
      if (v !== l.v) { send(res, 200, { v: l.v }); return true; }
      await new Promise(done => {
        let t = null; const w = () => { clearTimeout(t); l.waiters.delete(w); done(); };
        t = setTimeout(w, 25000); l.waiters.add(w); req.on("close", w);
      });
      if (!res.writableEnded && !res.destroyed) send(res, 200, { v: l.v });
      return true;
    }
    /* ----- my public profile (name, nickname, photo) ----- */
    if (M === "PUT" && url === "/api/me/profile") {
      const first = clip(b.first, 40).trim(), last = clip(b.last, 40).trim(), nick = clip(b.nick, 30).trim();
      const photo = typeof b.photo === "string" && b.photo.length <= 150000 && (b.photo === "" || /^data:image\/(jpeg|png|webp);base64,/.test(b.photo)) ? b.photo : null;
      const findable = b.vis !== "Niemand";
      if (typeof b.user === "string" && b.user) {
        const un = b.user.toLowerCase();
        if (!USER_RE.test(un) || RESERVED.has(un)) { send(res, 400, { error: "bad_username" }); return true; }
        const t = (await q("select id from users where lower(username) = $1 and id <> $2", [un, me.uid])).rows[0];
        if (t) { send(res, 409, { error: "taken" }); return true; }
        await q("update users set username = $1 where id = $2", [un, me.uid]);
      }
      if (typeof b.bio === "string") await q("update users set bio = $1 where id = $2", [clip(b.bio, 150).replace(/\n{3,}/g, "\n\n").trim(), me.uid]);
      if (typeof b.lang === "string") await q("update users set lang = $1 where id = $2", [clip(b.lang, 20), me.uid]);
      if (photo !== null) {
        const old = (await q("select photo from users where id = $1", [me.uid])).rows[0];
        const changed = !old || (old.photo || "") !== photo;
        await q("update users set first=$1,last=$2,nick=$3,findable=$4,photo=$5,photo_ver=photo_ver+$6 where id=$7", [first, last, nick, findable, photo, changed ? 1 : 0, me.uid]);
      } else await q("update users set first=$1,last=$2,nick=$3,findable=$4 where id=$5", [first, last, nick, findable, me.uid]);
      const u = (await q("select username, bio from users where id = $1", [me.uid])).rows[0];
      send(res, 200, { ok: true, user: u.username || "", bio: u.bio || "" }); return true;
    }
    // Ist der Benutzername frei?
    if (M === "GET" && url === "/api/users/check") {
      const un = clip(qs.get("u") || "", 30).toLowerCase();
      if (!USER_RE.test(un) || RESERVED.has(un)) { send(res, 200, { valid: false, available: false }); return true; }
      const t = (await q("select id from users where lower(username) = $1", [un])).rows[0];
      const available = !t || t.id === me.uid; let alt = [];
      if (!available) {
        // freie Vorschläge: momo2 … momo9, momo_47, momo.318 (nur was es wirklich noch nicht gibt)
        const base = un.replace(/[._]+$/, "").slice(0, 16), rnd = (a, b) => a + Math.floor(Math.random() * (b - a));
        const seq = [2, 3, 4, 5, 6, 7, 8, 9].map(n => base + n), mix = [];
        for (let i = 0; i < 4; i++) { mix.push(base + "_" + rnd(10, 100)); mix.push(base + "." + rnd(100, 1000)); }
        const cand = seq.concat(mix).filter(x => x.length <= 20 && USER_RE.test(x) && !RESERVED.has(x));
        const used = new Set((await q("select lower(username) as u from users where lower(username) = any($1::text[])", [cand])).rows.map(r => r.u));
        const free = cand.filter(x => !used.has(x)), a1 = free.find(x => seq.includes(x));
        const a2 = free.find(x => x.indexOf("_", base.length) >= 0), a3 = free.find(x => x.indexOf(".", base.length) >= 0);
        alt = [a1, a2, a3].filter(Boolean);
      }
      send(res, 200, { valid: true, available, alt }); return true;
    }
    // Profil ansehen (über Einladungslink per Benutzername oder per ID)
    if (M === "GET" && ((m = /^\/api\/users\/by\/([\w.]{1,30})$/.exec(url)) || (m = /^\/api\/users\/([\w-]{1,40})\/profile$/.exec(url)))) {
      const byName = url.indexOf("/by/") > 0;
      const u = (await q(`select ${USERCOLS}, u.bio, u.findable from users u where ${byName ? "lower(u.username) = lower($1)" : "u.id = $1"}`, [m[1]])).rows[0];
      if (!u) { send(res, 404, { error: "no_user" }); return true; }
      const rel = u.id === me.uid ? "me" : await relation(me.uid, u.id);
      if (rel === "blockedby" || (!u.findable && !byName && rel === "none")) { send(res, 404, { error: "no_user" }); return true; }
      const [lo, hi] = pairOf(me.uid, u.id);
      const f = (await q("select accepted_at, created_at from friendships where lo = $1 and hi = $2", [lo, hi])).rows[0];
      const pr = (await q("select muted from chat_prefs where uid = $1 and other = $2", [me.uid, u.id])).rows[0];
      const sk = rel === "friend" ? (await streaksOf(q, me.uid, u.id)).get(u.id) : null;
      send(res, 200, { user: Object.assign(pub(u), { bio: u.bio || "", rel, since: f && (f.accepted_at || f.created_at), muted: !!(pr && pr.muted), streak: sk || null }) }); return true;
    }
    if (M === "GET" && (m = /^\/api\/users\/([\w-]{1,40})\/photo$/.exec(url))) {
      const r = (await q("select photo, photo_ver, findable from users where id = $1", [m[1]])).rows[0];
      if (r && m[1] !== me.uid) { const rel = await relation(me.uid, m[1]); if (rel === "blockedby" || (!r.findable && rel === "none")) { send(res, 404, { error: "no_user" }); return true; } }
      send(res, 200, { photo: (r && r.photo) || "", pv: r ? r.photo_ver : 0 }); return true;
    }

    /* ----- search ----- */
    if (M === "GET" && url === "/api/users/search") {
      const raw = clip(qs.get("q") || "", 40).trim().toLowerCase(), at = raw.startsWith("@");
      const t = raw.replace(/^@/, "").replace(/[\\%_]/g, c => "\\" + c);
      if (t.length < 2) { send(res, 200, { users: [] }); return true; }
      // Reihenfolge: genauer Benutzername → Benutzername beginnt so → gemeinsame Freunde → Name beginnt so → Rest
      const rows = (await q(`with mine as (select case when lo = $1 then hi else lo end as id from friendships where (lo = $1 or hi = $1) and status = 'accepted')
        select ${USERCOLS},
          (select count(*) from friendships f where f.status = 'accepted' and ((f.lo = u.id and f.hi in (select id from mine)) or (f.hi = u.id and f.lo in (select id from mine))))::int as mutual
        from users u where u.id <> $1 and u.findable
          and (lower(coalesce(u.username,'')) like $3 or (not $5 and (lower(coalesce(u.first,'') || ' ' || coalesce(u.last,'')) like $2 or lower(coalesce(u.nick,'')) like $2 or lower(coalesce(u.last,'') || ' ' || coalesce(u.first,'')) like $2)))
          and not exists(select 1 from blocks k where (k.blocker = $1 and k.blocked = u.id) or (k.blocker = u.id and k.blocked = $1))
        order by (lower(coalesce(u.username,'')) = $4) desc, (lower(coalesce(u.username,'')) like $3) desc, mutual desc,
          (lower(coalesce(u.nick,'')) like $6 or lower(coalesce(u.first,'')) like $6) desc, u.first limit 25`,
        [me.uid, "%" + t + "%", t + "%", t, at, t + "%"])).rows;
      const out = [];
      for (const u of rows) out.push(Object.assign(pub(u), { rel: await relation(me.uid, u.id), mutual: u.mutual }));
      send(res, 200, { users: out }); return true;
    }
    // Leute, die du kennen könntest: Freunde von Freunden, sortiert nach gemeinsamen Freunden
    if (M === "GET" && url === "/api/users/suggest") {
      const rows = (await q(`with mine as (select case when lo = $1 then hi else lo end as id from friendships where (lo = $1 or hi = $1) and status = 'accepted'),
          fof as (select case when f.lo = m.id then f.hi else f.lo end as id from friendships f join mine m on (f.lo = m.id or f.hi = m.id) where f.status = 'accepted')
        select ${USERCOLS}, count(*)::int as mutual from fof join users u on u.id = fof.id
        where u.id <> $1 and u.findable and u.id not in (select id from mine)
          and not exists(select 1 from friendships x where ((x.lo = $1 and x.hi = u.id) or (x.hi = $1 and x.lo = u.id)))
          and not exists(select 1 from blocks k where (k.blocker = $1 and k.blocked = u.id) or (k.blocker = u.id and k.blocked = $1))
        group by u.id, u.first, u.last, u.nick, u.username, u.photo_ver order by mutual desc, u.first limit 10`, [me.uid])).rows;
      send(res, 200, { users: rows.map(u => Object.assign(pub(u), { rel: "none", mutual: u.mutual })) }); return true;
    }

    /* ----- friends ----- */
    if (M === "POST" && url === "/api/friends/request") {
      const to = String(b.to || ""); if (to === me.uid) { send(res, 400, { error: "self" }); return true; }
      if (!(await q("select 1 from users where id = $1", [to])).rows.length) { send(res, 404, { error: "no_user" }); return true; }
      const rel = await relation(me.uid, to);
      if (rel === "blocked" || rel === "blockedby") { send(res, 403, { error: "blocked" }); return true; }
      const [lo, hi] = pairOf(me.uid, to);
      const meU = (await q("select nick, first from users where id = $1", [me.uid])).rows[0];
      if (rel === "none") { await q("insert into friendships(lo, hi, requester) values($1,$2,$3) on conflict do nothing", [lo, hi, me.uid]);
        pushTo(q, to, T => ({ title: nameOf(meU), body: T("req"), tag: "req-" + me.uid, url: "/?activity=1" })); }
      else if (rel === "incoming") { await q("update friendships set status = 'accepted', accepted_at = now() where lo = $1 and hi = $2", [lo, hi]);
        pushTo(q, to, T => ({ title: nameOf(meU), body: T("acc"), tag: "acc-" + me.uid, url: "/?chat=" + me.uid })); }
      send(res, 200, { rel: await relation(me.uid, to) }); return true;
    }
    if (M === "POST" && (url === "/api/friends/accept" || url === "/api/friends/decline")) {
      const from = String(b.from || ""), [lo, hi] = pairOf(me.uid, from);
      if (url.endsWith("accept")) {
        const r = await q("update friendships set status = 'accepted', accepted_at = now() where lo = $1 and hi = $2 and requester = $3 and status = 'pending'", [lo, hi, from]);
        if (r.rowCount) { const meU = (await q("select nick, first from users where id = $1", [me.uid])).rows[0];
          pushTo(q, from, T => ({ title: nameOf(meU), body: T("acc"), tag: "acc-" + me.uid, url: "/?chat=" + me.uid })); }
      }
      else await q("delete from friendships where lo = $1 and hi = $2 and requester = $3 and status = 'pending'", [lo, hi, from]);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "DELETE" && (m = /^\/api\/friends\/([\w-]{1,40})$/.exec(url))) {
      const [lo, hi] = pairOf(me.uid, m[1]);
      await q("delete from friendships where lo = $1 and hi = $2", [lo, hi]);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "POST" && url === "/api/blocks") {
      const t = String(b.id || ""); if (t === me.uid) { send(res, 400, { error: "self" }); return true; }
      const [lo, hi] = pairOf(me.uid, t);
      await q("delete from friendships where lo = $1 and hi = $2", [lo, hi]);
      await q("insert into blocks(blocker, blocked) select $1, id from users where id = $2 on conflict do nothing", [me.uid, t]);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "DELETE" && (m = /^\/api\/blocks\/([\w-]{1,40})$/.exec(url))) {
      await q("delete from blocks where blocker = $1 and blocked = $2", [me.uid, m[1]]);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "GET" && url === "/api/friends") {
      const fr = (await q(`select ${USERCOLS}, f.status, f.requester from friendships f
          join users u on u.id = case when f.lo = $1 then f.hi else f.lo end where f.lo = $1 or f.hi = $1`, [me.uid])).rows;
      const bl = (await q(`select ${USERCOLS} from blocks k join users u on u.id = k.blocked where k.blocker = $1`, [me.uid])).rows;
      send(res, 200, {
        friends: fr.filter(r => r.status === "accepted").map(pub),
        incoming: fr.filter(r => r.status === "pending" && r.requester !== me.uid).map(pub),
        sent: fr.filter(r => r.status === "pending" && r.requester === me.uid).map(pub),
        blocked: bl.map(pub)
      }); return true;
    }

    /* ----- Aktivität: offene Anfragen + angenommene Anfragen (30 Tage) ----- */
    if (M === "GET" && url === "/api/activity") {
      const inc = (await q(`select ${USERCOLS}, f.created_at as at from friendships f join users u on u.id = f.requester
          where (f.lo = $1 or f.hi = $1) and f.status = 'pending' and f.requester <> $1 order by f.created_at desc`, [me.uid])).rows;
      const acc = (await q(`select ${USERCOLS}, f.accepted_at as at from friendships f join users u on u.id = case when f.lo = $1 then f.hi else f.lo end
          where (f.lo = $1 or f.hi = $1) and f.status = 'accepted' and f.requester = $1 and f.accepted_at > now() - interval '30 days' order by f.accepted_at desc limit 30`, [me.uid])).rows;
      send(res, 200, { incoming: inc.map(u => Object.assign(pub(u), { at: u.at })), accepted: acc.map(u => Object.assign(pub(u), { at: u.at })) }); return true;
    }
    /* ----- Chat-Einstellungen: stumm, leeren ----- */
    if (M === "POST" && (m = /^\/api\/chat\/([\w-]{1,40})\/(mute|clear)$/.exec(url))) {
      if (!(await q("select 1 from users where id = $1", [m[1]])).rows.length) { send(res, 404, { error: "no_user" }); return true; }
      if (m[2] === "mute") await q(`insert into chat_prefs(uid, other, muted) values($1,$2,$3) on conflict(uid, other) do update set muted = excluded.muted`, [me.uid, m[1], !!b.on]);
      else await q(`insert into chat_prefs(uid, other, cleared_id) values($1,$2,(select coalesce(max(id),0) from messages)) on conflict(uid, other) do update set cleared_id = excluded.cleared_id`, [me.uid, m[1]]);
      send(res, 200, { ok: true }); return true;
    }
    /* ----- Melden ----- */
    if (M === "POST" && url === "/api/reports") {
      if (limited("rep:" + me.uid, 20, 3600e3)) { send(res, 429, { error: "slow_down" }); return true; }
      await q("insert into reports(reporter, target, msg_id, reason) values($1,$2,$3,$4)", [me.uid, clip(String(b.user || ""), 40), /^\d{1,18}$/.test(String(b.msg || "")) ? b.msg : null, clip(b.reason, 60)]);
      console.log("REPORT", me.uid, "->", b.user, b.reason);
      send(res, 200, { ok: true }); return true;
    }
    /* ----- Push-Abo ----- */
    if (M === "GET" && url === "/api/push/key") { send(res, 200, { key: VAPID ? VAPID.publicKey : null }); return true; }
    if (M === "POST" && url === "/api/push/sub") {
      const sub = b.sub || {};
      if (typeof sub.endpoint !== "string" || !/^https:\/\//.test(sub.endpoint) || sub.endpoint.length > 1000 || !sub.keys || typeof sub.keys.p256dh !== "string" || typeof sub.keys.auth !== "string") { send(res, 400, { error: "bad_sub" }); return true; }
      await q(`insert into push_subs(endpoint, uid, keys, th) values($1,$2,$3,$4) on conflict(endpoint) do update set uid = excluded.uid, keys = excluded.keys, th = excluded.th`, [sub.endpoint, me.uid, { p256dh: sub.keys.p256dh, auth: sub.keys.auth }, me.th || null]);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "DELETE" && url === "/api/push/sub") { await q("delete from push_subs where uid = $1 and ($2 = '' or endpoint = $2)", [me.uid, String(b.endpoint || "")]); send(res, 200, { ok: true }); return true; }

    /* ----- inbox: friends + last message + unread + stories ----- */
    if (M === "GET" && url === "/api/inbox") {
      const fr = (await q(`select ${USERCOLS}, f.status, f.requester from friendships f
          join users u on u.id = case when f.lo = $1 then f.hi else f.lo end
          where (f.lo = $1 or f.hi = $1) and not exists(select 1 from blocks k where (k.blocker = $1 and k.blocked = u.id) or (k.blocker = u.id and k.blocked = $1))`, [me.uid])).rows;
      const prefs = (await q("select other, muted, cleared_id from chat_prefs where uid = $1", [me.uid])).rows;
      const last = (await q(`select distinct on (case when m.sender = $1 then m.rcpt else m.sender end)
          m.id, m.sender, m.rcpt, m.kind, left(coalesce(m.body,''), 80) as body, m.created_at, m.read_at, m.meta
          from messages m left join chat_prefs p on p.uid = $1 and p.other = case when m.sender = $1 then m.rcpt else m.sender end
          where (m.sender = $1 or m.rcpt = $1) and m.id > coalesce(p.cleared_id, 0)
          order by case when m.sender = $1 then m.rcpt else m.sender end, m.id desc`, [me.uid])).rows;
      const unread = (await q(`select sender, count(*) filter (where kind = 'flash')::int as fl, count(*) filter (where kind <> 'flash' and kind <> 'deleted')::int as tx
          from messages where rcpt = $1 and read_at is null group by sender`, [me.uid])).rows;
      const stories = (await q(`select s.owner, count(*)::int as n, max(s.created_at) as latest,
          count(*) filter (where not exists(select 1 from story_views v where v.story_id = s.id and v.viewer = $1))::int as unseen
          from stories s where s.created_at > now() - interval '24 hours' group by s.owner`, [me.uid])).rows;
      const mine = (await q(`select s.id, (select count(*) from story_views v where v.story_id = s.id)::int as views from stories s
          where s.owner = $1 and s.created_at > now() - interval '24 hours' order by s.created_at`, [me.uid])).rows;
      const now = Date.now(), sks = await streaksOf(q, me.uid).catch(e => { console.error("streak", e.message); return new Map(); });
      const friends = [];
      for (const u of fr.filter(r => r.status === "accepted")) {
        const l = last.find(x => (x.sender === me.uid ? x.rcpt : x.sender) === u.id), un = unread.find(x => x.sender === u.id), st = stories.find(x => x.owner === u.id);
        friends.push(Object.assign(pub(u), {
          lm: l ? { id: l.id, mine: l.sender === me.uid, kind: l.kind, body: l.body, at: l.created_at, read: !!l.read_at, gone: !!(l.meta && l.meta.gone) } : null,
          newFlash: un ? un.fl : 0, newText: un ? un.tx : 0, muted: !!(prefs.find(x => x.other === u.id) || {}).muted,
          typing: (now - (typing.get(u.id + ">" + me.uid) || 0)) < 5000,
          story: st ? { n: st.n, unseen: st.unseen } : null, streak: sks.get(u.id) || null
        }));
      }
      send(res, 200, {
        friends,
        incoming: fr.filter(r => r.status === "pending" && r.requester !== me.uid).map(pub),
        mystory: { n: mine.length, views: mine.reduce((a, r) => a + r.views, 0) }
      }); return true;
    }

    /* ----- 1-to-1 chat ----- */
    if (M === "GET" && (m = /^\/api\/chat\/([\w-]{1,40})$/.exec(url))) {
      const other = m[1];
      if (!(await isFriend(me.uid, other))) { send(res, 403, { error: "not_friends" }); return true; }
      if (qs.get("open") === "1") { const ur = await q("update messages set read_at = now() where rcpt = $1 and sender = $2 and read_at is null and kind <> 'flash'", [me.uid, other]); if (ur.rowCount) bump(other); }
      const pr = (await q("select muted, cleared_id from chat_prefs where uid = $1 and other = $2", [me.uid, other])).rows[0] || { muted: false, cleared_id: 0 };
      const rows = (await q(`select id, sender, kind, body, media_id, meta, created_at, read_at, saved from (
          select * from messages where ((sender = $1 and rcpt = $2) or (sender = $2 and rcpt = $1)) and id > $3 order by id desc limit 120) t order by id`, [me.uid, other, pr.cleared_id])).rows;
      const ids = rows.map(r => r.id);
      const rx = ids.length ? (await q("select msg_id, uid, emoji from reactions where msg_id = any($1::bigint[])", [ids])).rows : [];
      send(res, 200, {
        messages: rows.map(r => ({ id: String(r.id), mine: r.sender === me.uid, kind: r.kind, body: r.body, media: r.kind === "flash" ? (r.meta && r.meta.gone ? "" : "flash") : (r.media_id || ""),
          meta: r.meta, at: r.created_at, read: !!r.read_at, saved: r.saved,
          rx: rx.filter(x => String(x.msg_id) === String(r.id)).map(x => ({ e: x.emoji, mine: x.uid === me.uid })) })),
        typing: (Date.now() - (typing.get(other + ">" + me.uid) || 0)) < 5000, muted: pr.muted
      }); return true;
    }
    if (M === "POST" && (m = /^\/api\/chat\/([\w-]{1,40})$/.exec(url))) {
      const other = m[1];
      if (limited("msg:" + me.uid, 120, 60e3)) { send(res, 429, { error: "slow_down" }); return true; }
      if (!(await isFriend(me.uid, other))) { send(res, 403, { error: "not_friends" }); return true; }
      const kind = ["text", "photo", "voice", "weather", "outfit"].includes(b.kind) ? b.kind : "text";
      let body = clip(b.body, 2000), mid = null;
      if (kind === "text" && !body.trim()) { send(res, 400, { error: "empty" }); return true; }
      if (kind === "photo" || kind === "voice" || kind === "outfit") {
        if (typeof b.media !== "string" || b.media.length > MAX_MEDIA || !MEDIA_RE.test(b.media) || !realMedia(b.media)) { send(res, 400, { error: "bad_media" }); return true; }
        mid = await putMedia(me.uid, b.media);
      }
      const meta = {};
      if (b.meta && typeof b.meta === "object") {
        if (b.meta.reply && typeof b.meta.reply === "object") {
          const rid = String(b.meta.reply.id || "");
          if (/^\d{1,18}$/.test(rid)) {
            const o = (await q("select id, sender, kind, body from messages where id = $1 and ((sender = $2 and rcpt = $3) or (sender = $3 and rcpt = $2))", [rid, me.uid, other])).rows[0];
            if (o) meta.reply = { id: String(o.id), kind: o.kind, text: clip(o.body || "", 80), from: o.sender };
          } else meta.reply = { text: clip(b.meta.reply.text, 80), kind: clip(b.meta.reply.kind, 12) };
        }
        if (kind === "outfit") meta.o = { names: Array.isArray(b.meta.names) ? b.meta.names.slice(0, 12).map(x => clip(String(x), 40)) : [], city: clip(b.meta.city, 60), temp: clip(String(b.meta.temp || ""), 8) };
        if (kind === "weather") meta.w = { city: clip(b.meta.city, 60), temp: clip(String(b.meta.temp), 8), cond: clip(b.meta.cond, 40), tip: clip(b.meta.tip, 160) };
        if (kind === "voice") { meta.sec = Math.min(180, Math.max(0, +b.meta.sec || 0));
          if (Array.isArray(b.meta.wave)) meta.wave = b.meta.wave.slice(0, 64).map(x => Math.max(0, Math.min(100, Math.round(+x || 0)))); }
      }
      const r = (await q("insert into messages(sender, rcpt, kind, body, media_id, meta) values($1,$2,$3,$4,$5,$6) returning id", [me.uid, other, kind, body, mid, meta])).rows[0];
      typing.delete(me.uid + ">" + other); bump(me.uid); bump(other);
      const meU = (await q("select nick, first from users where id = $1", [me.uid])).rows[0];
      pushTo(q, other, T => ({ title: nameOf(meU), body: kind === "text" ? clip(body, 120) : T(kind), tag: "chat-" + me.uid, url: "/?chat=" + me.uid }), me.uid);
      send(res, 200, { id: String(r.id) }); return true;
    }
    if (M === "POST" && (m = /^\/api\/messages\/(\d{1,18})\/react$/.exec(url))) {
      const msg = (await q("select sender, rcpt from messages where id = $1 and (sender = $2 or rcpt = $2) and kind <> 'deleted'", [m[1], me.uid])).rows[0];
      if (!msg) { send(res, 404, { error: "gone" }); return true; }
      const e = ["❤️", "😂", "😮", "😢", "🔥", "👍"].includes(b.emoji) ? b.emoji : "";
      const old = (await q("select emoji from reactions where msg_id = $1 and uid = $2", [m[1], me.uid])).rows[0];
      if (!e || (old && old.emoji === e)) await q("delete from reactions where msg_id = $1 and uid = $2", [m[1], me.uid]);
      else {
        await q("insert into reactions(msg_id, uid, emoji) values($1,$2,$3) on conflict(msg_id, uid) do update set emoji = excluded.emoji", [m[1], me.uid, e]);
        const other = msg.sender === me.uid ? msg.rcpt : msg.sender;
        if (msg.sender !== me.uid) { const meU = (await q("select nick, first from users where id = $1", [me.uid])).rows[0];
          pushTo(q, other, T => ({ title: nameOf(meU), body: T("react") + " " + e, tag: "chat-" + me.uid, url: "/?chat=" + me.uid }), me.uid); }
      }
      bump(msg.sender); bump(msg.rcpt);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "POST" && url === "/api/typing") { const to = String(b.to || ""); typing.set(me.uid + ">" + to, Date.now()); if (await isFriend(me.uid, to)) bump(to); send(res, 200, { ok: true }); return true; }
    if (M === "POST" && (m = /^\/api\/messages\/(\d{1,18})\/(save)$/.exec(url))) {
      const sv = (await q("update messages set saved = not saved where id = $1 and (sender = $2 or rcpt = $2) returning sender, rcpt", [m[1], me.uid])).rows[0];
      if (sv) { bump(sv.sender); bump(sv.rcpt); }
      send(res, 200, { ok: true }); return true;
    }
    if (M === "DELETE" && (m = /^\/api\/messages\/(\d{1,18})$/.exec(url))) {
      const old = (await q("select media_id, kind, rcpt from messages where id = $1 and sender = $2", [m[1], me.uid])).rows[0];
      if (old) { bump(old.rcpt); bump(me.uid); }
      if (old && old.kind === "flash") { await q("delete from messages where id = $1", [m[1]]); await gcMedia(old.media_id); }
      else if (old) {
        await q("update messages set kind = 'deleted', body = '', media_id = null, meta = '{}'::jsonb where id = $1", [m[1]]);
        await q("delete from reactions where msg_id = $1", [m[1]]);
        await gcMedia(old.media_id);
      }
      send(res, 200, { ok: true }); return true;
    }
    // open a received Flash: returns the picture once, then it is gone
    if (M === "POST" && (m = /^\/api\/messages\/(\d{1,18})\/open$/.exec(url))) {
      const r = (await q("select media_id, meta, read_at from messages where id = $1 and rcpt = $2 and kind = 'flash'", [m[1], me.uid])).rows[0];
      if (!r || r.read_at || !r.media_id) { send(res, 410, { error: "gone" }); return true; }
      const d = (await q("select data from media where id = $1", [r.media_id])).rows[0];
      await q(`update messages set read_at = now(), media_id = null, meta = meta || '{"gone":true}' where id = $1`, [m[1]]);
      await gcMedia(r.media_id);
      send(res, 200, { data: d ? d.data : "", meta: r.meta }); return true;
    }

    /* ----- media (chat photos, voice, stories) ----- */
    if (M === "GET" && (m = /^\/api\/media\/([\w-]{1,20})$/.exec(url))) {
      const md = (await q("select owner, data from media where id = $1", [m[1]])).rows[0];
      if (!md) { send(res, 404, { error: "gone" }); return true; }
      let ok = md.owner === me.uid;
      if (!ok) ok = (await q("select 1 from messages where media_id = $1 and (rcpt = $2 or sender = $2) and kind <> 'flash'", [m[1], me.uid])).rows.length > 0;
      if (!ok && (await q("select 1 from stories where media_id = $1 and created_at > now() - interval '24 hours'", [m[1]])).rows.length) ok = await isFriend(me.uid, md.owner);
      if (!ok) { send(res, 403, { error: "no" }); return true; }
      send(res, 200, { data: md.data }); return true;
    }

    /* ----- send a Flash to friends and / or my story ----- */
    if (M === "POST" && url === "/api/flash") {
      if (limited("flash:" + me.uid, 40, 60e3)) { send(res, 429, { error: "slow_down" }); return true; }
      if (typeof b.media !== "string" || b.media.length > MAX_MEDIA || !MEDIA_RE.test(b.media) || !realMedia(b.media) || /^data:audio/.test(b.media)) { send(res, 400, { error: "bad_media" }); return true; }
      const to = Array.isArray(b.to) ? b.to.map(String).slice(0, 50) : [];
      if (!to.length && !b.story) { send(res, 400, { error: "no_target" }); return true; }
      const timer = [3, 5, 10, 0].includes(+b.timer) ? +b.timer : 5;
      const meta = { timer, video: /^data:video/.test(b.media) };
      if (typeof b.ov === "string" && b.ov.length < 400000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(b.ov)) meta.ov = b.ov;
      if (Number.isInteger(b.filter) && b.filter >= 0 && b.filter <= 8) meta.filter = b.filter;
      if (b.mirror) meta.mirror = true;
      const mid = await putMedia(me.uid, b.media);
      let sent = 0;
      for (const t of to) {
        if (await isFriend(me.uid, t)) { await q("insert into messages(sender, rcpt, kind, media_id, meta) values($1,$2,'flash',$3,$4)", [me.uid, t, mid, meta]); sent++;
          const meU = (await q("select nick, first from users where id = $1", [me.uid])).rows[0];
          pushTo(q, t, T => ({ title: nameOf(meU), body: T("flash"), tag: "chat-" + me.uid, url: "/?chat=" + me.uid }), me.uid); }
      }
      if (b.story) await q("insert into stories(id, owner, media_id, meta) values($1,$2,$3,$4)", [nid(), me.uid, mid, meta]);
      if (!sent && !b.story) await gcMedia(mid);
      send(res, 200, { sent, story: !!b.story }); return true;
    }

    /* ----- stories (24 h) ----- */
    if (M === "GET" && (m = /^\/api\/stories\/([\w-]{1,40})$/.exec(url))) {
      const own = m[1] === me.uid;
      if (!own && !(await isFriend(me.uid, m[1]))) { send(res, 403, { error: "not_friends" }); return true; }
      const rows = (await q(`select s.id, s.media_id, s.meta, s.created_at,
          exists(select 1 from story_views v where v.story_id = s.id and v.viewer = $2) as seen,
          exists(select 1 from story_likes l where l.story_id = s.id and l.uid = $2) as liked,
          (select count(*) from story_likes l where l.story_id = s.id)::int as likes,
          (select count(*) from story_views v where v.story_id = s.id)::int as views from stories s
          where s.owner = $1 and s.created_at > now() - interval '24 hours' order by s.created_at`, [m[1], me.uid])).rows;
      send(res, 200, { items: rows.map(r => ({ id: r.id, media: r.media_id, meta: r.meta, at: r.created_at, seen: r.seen, liked: r.liked, views: own ? r.views : undefined, likes: own ? r.likes : undefined })) }); return true;
    }
    if (M === "POST" && (m = /^\/api\/stories\/item\/([\w-]{1,20})\/view$/.exec(url))) {
      const s = (await q("select owner from stories where id = $1", [m[1]])).rows[0];
      if (s && s.owner !== me.uid && (await isFriend(me.uid, s.owner))) await q("insert into story_views(story_id, viewer) values($1,$2) on conflict do nothing", [m[1], me.uid]);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "POST" && (m = /^\/api\/stories\/item\/([\w-]{1,20})\/like$/.exec(url))) {
      const st = (await q("select owner from stories where id = $1 and created_at > now() - interval '24 hours'", [m[1]])).rows[0];
      if (!st || st.owner === me.uid || !(await isFriend(me.uid, st.owner))) { send(res, 404, { error: "gone" }); return true; }
      const on = b.on !== false;
      if (on) {
        const r = await q("insert into story_likes(story_id, uid) values($1,$2) on conflict do nothing", [m[1], me.uid]);
        await q("insert into story_views(story_id, viewer) values($1,$2) on conflict do nothing", [m[1], me.uid]);
        if (r.rowCount) { const meU = (await q("select nick, first from users where id = $1", [me.uid])).rows[0];
          pushTo(q, st.owner, T => ({ title: nameOf(meU), body: T("slike"), tag: "slike-" + m[1], url: "/" })); }
      } else { await q("delete from story_likes where story_id = $1 and uid = $2", [m[1], me.uid]); bump(st.owner); }
      send(res, 200, { liked: on }); return true;
    }
    if (M === "GET" && (m = /^\/api\/stories\/item\/([\w-]{1,20})\/viewers$/.exec(url))) {
      const rows = (await q(`select ${USERCOLS}, v.at, exists(select 1 from story_likes l where l.story_id = v.story_id and l.uid = v.viewer) as liked
          from story_views v join stories s on s.id = v.story_id join users u on u.id = v.viewer
          where v.story_id = $1 and s.owner = $2 order by v.at desc`, [m[1], me.uid])).rows;
      const lk = (await q(`select ${USERCOLS}, l.at from story_likes l join stories s on s.id = l.story_id join users u on u.id = l.uid
          where l.story_id = $1 and s.owner = $2 order by l.at desc`, [m[1], me.uid])).rows;
      send(res, 200, { viewers: rows.map(r => Object.assign(pub(r), { at: r.at, liked: r.liked })), likes: lk.map(r => Object.assign(pub(r), { at: r.at })) }); return true;
    }
    if (M === "DELETE" && (m = /^\/api\/stories\/item\/([\w-]{1,20})$/.exec(url))) {
      const r = (await q("delete from stories where id = $1 and owner = $2 returning media_id", [m[1], me.uid])).rows[0];
      if (r) await gcMedia(r.media_id);
      send(res, 200, { ok: true }); return true;
    }
    return false;
  };
}

// housekeeping: old stories, unopened Flashes (30 days), orphaned media
async function cleanup(q) {
  await q("delete from stories where created_at < now() - interval '24 hours'");
  await q("delete from messages where kind = 'flash' and read_at is null and created_at < now() - interval '30 days'");
  await q(`delete from media m where not exists(select 1 from messages x where x.media_id = m.id)
           and not exists(select 1 from stories s where s.media_id = m.id) and m.created_at < now() - interval '1 hour'`);
}

module.exports = { init, makeRoute, cleanup, streakTick, streaksOf, pushTo };
