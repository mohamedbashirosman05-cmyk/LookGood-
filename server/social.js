// LOOK GOOD – friends, chat and stories (all routes need a logged-in user).
// Used by server.js:  const social = require("./social");  await social.init(q);  await social.route(ctx)
"use strict";
const crypto = require("crypto");
const schutz = require("./schutz"), bild = require("./bildpruefung"), admin = require("./admin");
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
  // v4 Paket 6: Haken (zugestellt), Lesebestätigungen, Alter für Nachrichtenanfragen, „Mein Stil“, Story-Publikum, enge Freunde
  await q(`
    alter table messages add column if not exists delivered_at timestamptz;
    alter table users add column if not exists birth date;
    alter table users add column if not exists style text[];
    alter table users add column if not exists rr boolean not null default true;
    alter table users add column if not exists dm text;
    alter table users add column if not exists sug boolean;
    alter table users add column if not exists tz text;
    create table if not exists age_flags(uid text primary key references users(id) on delete cascade, why text not null, created_at timestamptz not null default now());
    alter table stories add column if not exists aud text not null default 'friends';
    alter table stories add column if not exists thumb text;
    create table if not exists close_friends(
      owner text not null references users(id) on delete cascade, friend text not null references users(id) on delete cascade,
      primary key(owner, friend));`);
  // Prüfliste 27.12.: Schutz-Einstellungen, gelöschte Nachrichten 7 Tage nur für Meldungen, Grenzen bei Freundschaftsanfragen
  await q(`
    alter table users add column if not exists cover boolean not null default true;
    delete from messages where kind = 'flash';
    create table if not exists trash(
      msg_id bigint primary key, sender text not null references users(id) on delete cascade, rcpt text not null references users(id) on delete cascade,
      kind text not null, body text, media_id text, meta jsonb not null default '{}', sent_at timestamptz, deleted_at timestamptz not null default now());
    create index if not exists trash_media on trash(media_id);
    create table if not exists fr_log(uid text not null references users(id) on delete cascade, other text not null references users(id) on delete cascade, at timestamptz not null default now());
    create index if not exists fr_log_uid on fr_log(uid, at);
    create table if not exists fr_declined(
      uid text not null references users(id) on delete cascade, by_uid text not null references users(id) on delete cascade, at timestamptz not null default now(), primary key(uid, by_uid));`);
  // Geburtsdatum einmal aus den gespeicherten App-Daten übernehmen (danach kommt es mit jedem Profil-Abgleich)
  const nb = (await q("select id, data->>'lg_prof' as pr from users where birth is null and data ? 'lg_prof' limit 5000")).rows;
  for (const u of nb) { let b0 = ""; try { b0 = String(JSON.parse(u.pr || "{}").birth || ""); } catch (e) {} if (BIRTH_RE.test(b0)) await q("update users set birth = $1 where id = $2", [b0, u.id]).catch(() => {}); }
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
  video:  ["🎬 Video", "🎬 Video", "🎬 Vidéo", "🎬 Vídeo", "🎬 Vídeo", "🎬 فيديو", "🎬 वीडियो", "🎬 视频"],
  voice:  ["🎤 Sprachnachricht", "🎤 Voice message", "🎤 Message vocal", "🎤 Mensaje de voz", "🎤 Mensagem de voz", "🎤 رسالة صوتية", "🎤 वॉइस मैसेज", "🎤 语音消息"],
  slike:  ["❤️ gefällt deine Story", "❤️ liked your story", "❤️ a aimé ta story", "❤️ le gustó tu historia", "❤️ gostou da tua story", "❤️ أعجبته قصتك", "❤️ को आपकी स्टोरी पसंद आई", "❤️ 赞了你的快拍"],
  outfit: ["👕 Hat ein Outfit geteilt", "👕 Shared an outfit", "👕 A partagé une tenue", "👕 Compartió un outfit", "👕 Partilhou um outfit", "👕 شارك إطلالة", "👕 एक आउटफ़िट शेयर किया", "👕 分享了一套穿搭"],
  weather:["☀️ Wetter-Tipp", "☀️ Weather tip", "☀️ Conseil météo", "☀️ Consejo del tiempo", "☀️ Dica do tempo", "☀️ نصيحة الطقس", "☀️ मौसम टिप", "☀️ 天气提示"],
  req:    ["möchte dein Freund sein", "wants to be your friend", "veut être ton ami", "quiere ser tu amigo", "quer ser teu amigo", "يريد أن يكون صديقك", "आपका दोस्त बनना चाहता है", "想加你为好友"],
  acc:    ["hat deine Anfrage angenommen", "accepted your friend request", "a accepté ta demande", "aceptó tu solicitud", "aceitou o teu pedido", "قبل طلب صداقتك", "ने आपकी फ़्रेंड रिक्वेस्ट स्वीकार की", "接受了你的好友请求"],
  newlogin: ["Neue Anmeldung bei LOOK GOOD", "New login to LOOK GOOD", "Nouvelle connexion à LOOK GOOD", "Nuevo inicio de sesión en LOOK GOOD", "Novo início de sessão no LOOK GOOD", "تسجيل دخول جديد إلى LOOK GOOD", "LOOK GOOD में नया लॉगिन", "LOOK GOOD 有新的登录"],
  newlogin2: ["Warst du das nicht? Tippe hier.", "Wasn't you? Tap here.", "Ce n'était pas toi ? Touche ici.", "¿No fuiste tú? Toca aquí.", "Não foste tu? Toca aqui.", "لم تكن أنت؟ اضغط هنا.", "यह आप नहीं थे? यहाँ टैप करें।", "不是你本人？点这里。"],
  newnumber: ["Für dein Konto wurde eine neue Telefonnummer eingerichtet.", "A new phone number was set up for your account.", "Un nouveau numéro a été configuré pour ton compte.", "Se ha configurado un nuevo número para tu cuenta.", "Foi configurado um novo número para a tua conta.", "تم إعداد رقم هاتف جديد لحسابك.", "आपके अकाउंट के लिए नया फ़ोन नंबर सेट किया गया।", "你的账号已设置新的手机号。"],
  mreq:   ["Neue Nachrichtenanfrage", "New message request", "Nouvelle demande de message", "Nueva solicitud de mensaje", "Novo pedido de mensagem", "طلب مراسلة جديد", "नया मैसेज अनुरोध", "新的消息请求"],
  react:  ["hat reagiert", "reacted", "a réagi", "reaccionó", "reagiu", "تفاعل", "ने प्रतिक्रिया दी", "回应了"],
};
const LNAMES = ["Deutsch", "English", "Français", "Español", "Português", "العربية", "हिन्दी", "中文"];
async function pushTo(q, uid, build, fromUid, exceptTh) {
  bump(uid);
  if (!webpush || !VAPID) return;
  try {
    if (fromUid) { const m = (await q("select muted from chat_prefs where uid = $1 and other = $2", [uid, fromUid])).rows[0]; if (m && m.muted) return; }
    // Nachtruhe wie TikTok: 13–15 ab 21 Uhr, 16–17 ab 22 Uhr, jeweils bis 8 Uhr (Hinweise zu neuen Anmeldungen kommen immer)
    if (!exceptTh) { const w = (await q("select birth, tz from users where id = $1", [uid])).rows[0]; if (w && quietNow(ageOf(w.birth), w.tz)) return; }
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
// Fremden (Suche, Vorschläge, Listen „gesehen/gefällt“) zeigen wir nur @Benutzername und Bild – nie den Namen
const pubX = u => ({ id: u.id, first: "", last: "", nick: "", user: u.username || "", pv: u.photo_ver || 0 });
const pub = u => ({ id: u.id, first: u.first || "", last: u.last || "", nick: u.nick || "", user: u.username || "", pv: u.photo_ver || 0 });
const USERCOLS = "u.id, u.first, u.last, u.nick, u.username, u.photo_ver";
const USER_RE = /^(?![._])(?!.*[._]{2})[a-z0-9._]{3,20}(?<![._])$/;
const atOf = u => (u && u.username ? "@" + u.username : "LOOK GOOD");      // für Leute, die (noch) keine Freunde sind
const nameOf = u => (u && (u.first || u.nick)) || "LOOK GOOD";
const BIRTH_RE = /^\d{4}-\d{2}-\d{2}$/;
const STYLES = ["Minimalistisch", "Lässig", "Klassisch", "Elegant", "Streetwear", "Sportlich", "Business", "Vintage", "Boho", "Techwear", "Preppy", "Oversized", "Monochrom", "Farbenfroh", "Skandinavisch", "Y2K"];
const AUDS = ["public", "friends", "close", "me"];
// Alter in vollen Jahren (selbst angegeben bei der Registrierung); unbekannt = wie minderjährig behandeln
function ageOf(birth) {
  if (!birth) return 0; const d = new Date(birth); if (isNaN(d)) return 0;
  const n = new Date(); let a = n.getUTCFullYear() - d.getUTCFullYear();
  if (n.getUTCMonth() < d.getUTCMonth() || (n.getUTCMonth() === d.getUTCMonth() && n.getUTCDate() < d.getUTCDate())) a--;
  return a;
}

/* Regeln wie TikTok (27.12.2026, Entscheidung des Inhabers „eins zu eins wie TikTok“):
   Folgen/Befreunden geht in jedem Alter (mit Annehmen). Nur das Schreiben hängt am Alter:
   13–15 keine Nachrichten · 16–17 automatisch „Freunde“ (Wunsch des Inhabers; TikTok startet mit „Niemand“), abschaltbar · ab 18 „Alle“ (Fremde → Anfragen), „Freunde“ oder „Niemand“. */
const DMS = ["all", "friends", "none"];
function dmMode(u) {
  const a = ageOf(u && u.birth);
  if (a < 16) return "young";
  if (a < 18) return u.dm === "none" ? "none" : "friends";       // ab 16 automatisch an, nur für Freunde (Wunsch des Inhabers, 27.12.)
  return u.dm === "friends" || u.dm === "none" ? u.dm : "all";
}
function dmFriends(m, o) { return m === "young" ? "me_young" : m === "none" ? "me_off" : o === "young" || o === "none" ? "other_off" : ""; }
function tzOk(t) { try { new Intl.DateTimeFormat("en-GB", { timeZone: t }); return true; } catch (e) { return false; } }
function quietNow(age, tz) {
  if (age < 13 || age >= 18) return false;
  let h = 12; try { h = +new Intl.DateTimeFormat("en-GB", { timeZone: tz || "Europe/Berlin", hour: "2-digit", hourCycle: "h23" }).format(new Date()); } catch (e) {}
  return h < 8 || h >= (age < 16 ? 21 : 22);
}
// Hinweise auf Kinder unter 13 im Profiltext („ich bin 11“, „born 2016“): nur vormerken, ein Mensch entscheidet
function youngHint(t) {
  t = String(t || "").toLowerCase(); let m = /\b(?:ich bin|bin|i am|i'm|im|j'ai|tengo|tenho)\s+(\d{1,2})\b(?!\s*(?:cm|m\b|kg|%|km|min|h\b|std|sec|pro))/.exec(t);
  if (m && +m[1] >= 5 && +m[1] <= 12) return "bio: " + m[0];
  m = /\b(?:geboren|geb\.?|born|née?|nacid[oa]|nascid[oa])\s+(?:in\s+|en\s+|em\s+)?(20\d{2})\b/.exec(t);
  return m && new Date().getFullYear() - +m[1] <= 12 ? "bio: " + m[0] : "";
}
const FR_DAY = 20, FR_PAUSE = 30;                    // Freundschaftsanfragen: höchstens 20 am Tag, nach einer Ablehnung 30 Tage Pause
// Bilder prüfen, bevor sie jemand sieht: das Bild selbst, bei Videos die kleinen Standbilder, die das Handy mitschickt
async function nude(media, frames) {
  const list = /^data:image/.test(media || "") ? [media] : (Array.isArray(frames) ? frames : []).slice(0, 4).filter(f => typeof f === "string" && f.length < 120000 && MEDIA_RE.test(f) && realMedia(f));
  for (const f of list) { const r = await bild.check(f); if (r && r.bad) return true; }
  return false;
}

// Verdeckt beim Empfänger? Drohung und Nacktbild immer; Beleidigung, wenn der Schutz an ist (unter 18 immer an)
function covered(why, on, young) { return !why ? "" : why === "rude" ? (young || on !== false ? "rude" : "") : why; }
// Serien (Streaks) wurden am 24.12.2026 entfernt (Entscheidung des Inhabers: „keine Serien, die App ist neu“).
async function streakTick() {}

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
  const adult = async id => { const r = (await q("select birth from users where id = $1", [id])).rows[0]; return !!r && ageOf(r.birth) >= 18; };
  // Chat erlaubt? (Regeln wie TikTok, siehe dmMode) – Fremde nur Erwachsene ↔ Erwachsene als Nachrichtenanfrage
  async function chatOk(meId, other) {
    if (meId === other) return { ok: false, err: "self" };
    const rel = await relation(meId, other);
    if (rel === "blocked" || rel === "blockedby") return { ok: false, err: "blocked", rel };
    const us = (await q("select id, birth, dm, findable from users where id in ($1, $2)", [meId, other])).rows;
    const mu = us.find(x => x.id === meId), u = us.find(x => x.id === other);
    if (!u || !mu) return { ok: false, err: "no_user", rel };
    const M = dmMode(mu), O = dmMode(u);
    if (rel === "friend") { const e = dmFriends(M, O); return e ? { ok: false, err: e, rel } : { ok: true, req: false, rel }; }
    if (M === "young") return { ok: false, err: "me_young", rel };
    if (ageOf(mu.birth) < 18 || ageOf(u.birth) < 18) return { ok: false, err: "minor", rel };
    if (M !== "all") return { ok: false, err: "me_off", rel };
    if (O !== "all") return { ok: false, err: "other_off", rel };
    const replied = (await q("select 1 from messages where sender = $1 and rcpt = $2 and kind <> 'deleted' limit 1", [other, meId])).rows.length > 0;
    const started = replied || (await q("select 1 from messages where sender = $1 and rcpt = $2 limit 1", [meId, other])).rows.length > 0;
    if (!u.findable && !started) return { ok: false, err: "hidden", rel };
    return { ok: true, req: true, replied, rel };
  }
  const ckErr = e => (["blocked", "minor", "me_young", "me_off", "other_off"].includes(e) ? e : "not_friends");
  // Lesebestätigungen: nur wenn beide sie an haben (wie WhatsApp)
  const rrBoth = async (a, b) => (await q("select bool_and(rr) as ok from users where id in ($1, $2)", [a, b])).rows[0].ok !== false;
  // Story-Publikum: was darf `viewer` von `owner` sehen?
  async function storyAuds(viewer, owner) {
    if (viewer === owner) return AUDS;
    if ((await q("select 1 from users where id = $1 and ban_until > now()", [owner])).rows.length) return [];
    const rel = await relation(viewer, owner);
    if (rel === "blocked" || rel === "blockedby") return [];
    if (rel !== "friend") return ["public"];
    const cf = (await q("select 1 from close_friends where owner = $1 and friend = $2", [owner, viewer])).rows.length > 0;
    return cf ? ["public", "friends", "close"] : ["public", "friends"];
  }

  async function putMedia(owner, data) {
    const id = nid();
    await q("insert into media(id, owner, data) values($1,$2,$3)", [id, owner, data]);
    return id;
  }
  // drop a media file when nothing needs it any more
  async function gcMedia(id) {
    if (!id) return;
    const u = (await q(`select (select count(*) from trash where media_id = $1)::int as a,
                               (select count(*) from stories where media_id = $1)::int as b,
                               (select count(*) from messages where media_id = $1)::int as c`, [id])).rows[0];
    if (!u.a && !u.b && !u.c) await q("delete from media where id = $1", [id]);
  }

  return async function route(req, res, url, M, b, me) {
    const qs = new URLSearchParams((req.url.split("?")[1]) || "");
    if (!/^\/api\/(me\/profile|users|friends|blocks|inbox|chat|messages|flash|stories|media|typing|activity|reports|push|live|names)/.test(url)) return false;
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
      // Namen und Text prüfen, bevor sie jemand anderes sehen kann
      const cur = (await q("select first, last, bio, photo, blocked_h from users where id = $1", [me.uid])).rows[0] || {};
      // vom Team entfernte Inhalte kommen nicht einfach wieder zurück
      const gone = (part, v) => !!v && (cur.blocked_h || []).includes(crypto.createHash("sha256").update(part + "|" + v).digest("hex"));
      if (photo && gone("photo", photo)) { send(res, 400, { error: "photo_blocked" }); return true; }
      if (typeof b.bio === "string" && gone("bio", clip(b.bio, 150).trim())) { send(res, 400, { error: "bad_bio" }); return true; }
      if (gone("name", [first, last].filter(Boolean).join(" "))) { send(res, 400, { error: "bad_name" }); return true; }
      if (typeof b.user === "string" && gone("username", b.user.toLowerCase())) { send(res, 400, { error: "username_blocked", why: "removed" }); return true; }
      if ((first && first !== cur.first && schutz.badName(first)) || (last && last !== cur.last && schutz.badName(last)) || (first !== cur.first && schutz.badName(first + " " + last))) { send(res, 400, { error: "bad_name" }); return true; }
      if (typeof b.bio === "string" && b.bio && clip(b.bio, 150).trim() !== cur.bio && schutz.badBio(clip(b.bio, 150))) { send(res, 400, { error: "bad_bio" }); return true; }
      if (photo && photo !== cur.photo && await nude(photo)) { admin.flag(q, { uid: me.uid, kind: "nudity", why: "Profilfoto gestoppt" }); send(res, 400, { error: "photo_blocked" }); return true; }
      if (typeof b.user === "string" && b.user) {
        const un = b.user.toLowerCase();
        const mine = (await q("select lower(username) as u from users where id = $1", [me.uid])).rows[0];
        if (!mine || mine.u !== un) { const bu = USER_RE.test(un) ? schutz.badUsername(un) : "form"; if (bu) { send(res, 400, { error: bu === "form" ? "bad_username" : "username_blocked", why: bu }); return true; } }
        const t = (await q("select id from users where lower(username) = $1 and id <> $2", [un, me.uid])).rows[0];
        if (t) { send(res, 409, { error: "taken" }); return true; }
        await q("update users set username = $1 where id = $2", [un, me.uid]);
      }
      if (typeof b.bio === "string") await q("update users set bio = $1 where id = $2", [clip(b.bio, 150).replace(/\n{3,}/g, "\n\n").trim(), me.uid]);
      if (typeof b.lang === "string") await q("update users set lang = $1 where id = $2", [clip(b.lang, 20), me.uid]);
      if (typeof b.birth === "string" && BIRTH_RE.test(b.birth) && ageOf(b.birth) >= 13 && ageOf(b.birth) <= 110) {
        // einmal festgelegt: das Geburtsdatum lässt sich danach nicht mehr selbst ändern (wie TikTok; nur auf Anfrage)
        await q("update users set birth = $1 where id = $2 and birth is null", [b.birth, me.uid]);
      }
      if (DMS.includes(b.dm) || typeof b.sug === "boolean") {
        const o = (await q("select dm, sug from users where id = $1", [me.uid])).rows[0] || {};
        await q("update users set dm = $1, sug = $2 where id = $3", [DMS.includes(b.dm) ? b.dm : o.dm, typeof b.sug === "boolean" ? b.sug : o.sug, me.uid]);
        if (DMS.includes(b.dm) && b.dm !== o.dm) (await q("select case when lo = $1 then hi else lo end as id from friendships where (lo = $1 or hi = $1) and status = 'accepted'", [me.uid])).rows.forEach(r => bump(r.id));
      }
      if (typeof b.tz === "string" && b.tz.length <= 60 && /^[\w+\-/]+$/.test(b.tz) && tzOk(b.tz)) await q("update users set tz = $1 where id = $2 and tz is distinct from $1", [b.tz, me.uid]);
      { const yh = youngHint(b.bio); if (yh) { const r = await q("insert into age_flags(uid, why) values($1,$2) on conflict(uid) do nothing", [me.uid, clip(yh, 60)]); if (r.rowCount) console.log("AGEFLAG", me.uid, yh); } }
      if (Array.isArray(b.style)) await q("update users set style = $1 where id = $2", [[...new Set(b.style.map(String).filter(x => STYLES.includes(x)))].slice(0, 3), me.uid]);
      if (typeof b.cover === "boolean") await q("update users set cover = $1 where id = $2", [b.cover, me.uid]);
      if (typeof b.rr === "boolean") { const o = (await q("select rr from users where id = $1", [me.uid])).rows[0]; await q("update users set rr = $1 where id = $2", [b.rr, me.uid]);
        if (o && o.rr !== b.rr) { const ps = (await q("select distinct case when sender = $1 then rcpt else sender end as o from messages where (sender = $1 or rcpt = $1) and created_at > now() - interval '30 days'", [me.uid])).rows; ps.forEach(r => bump(r.o)); } }
      if (photo !== null) {
        const old = (await q("select photo from users where id = $1", [me.uid])).rows[0];
        const changed = !old || (old.photo || "") !== photo;
        await q("update users set first=$1,last=$2,nick=$3,findable=$4,photo=$5,photo_ver=photo_ver+$6 where id=$7", [first, last, nick, findable, photo, changed ? 1 : 0, me.uid]);
      } else await q("update users set first=$1,last=$2,nick=$3,findable=$4 where id=$5", [first, last, nick, findable, me.uid]);
      const u = (await q("select username, bio, birth::text as birth from users where id = $1", [me.uid])).rows[0];
      send(res, 200, { ok: true, user: u.username || "", bio: u.bio || "", birth: u.birth || "" }); return true;
    }
    // Ist der Benutzername frei?
    if (M === "GET" && url === "/api/users/check") {
      const un = clip(qs.get("u") || "", 30).toLowerCase();
      if (!USER_RE.test(un)) { send(res, 200, { valid: false, available: false }); return true; }
      const bad = schutz.badUsername(un), own = bad ? (await q("select 1 from users where id = $1 and lower(username) = $2", [me.uid, un])).rows.length > 0 : true;
      if (bad && !own) { send(res, 200, { valid: true, available: false, blocked: bad, alt: [] }); return true; }
      const t = (await q("select id from users where lower(username) = $1", [un])).rows[0];
      const available = !t || t.id === me.uid; let alt = [];
      if (!available) {
        // freie Vorschläge: momo2 … momo9, momo_47, momo.318 (nur was es wirklich noch nicht gibt)
        const base = un.replace(/[._]+$/, "").slice(0, 16), rnd = (a, b) => a + Math.floor(Math.random() * (b - a));
        const seq = [2, 3, 4, 5, 6, 7, 8, 9].map(n => base + n), mix = [];
        for (let i = 0; i < 4; i++) { mix.push(base + "_" + rnd(10, 100)); mix.push(base + "." + rnd(100, 1000)); }
        const cand = seq.concat(mix).filter(x => x.length <= 20 && USER_RE.test(x) && !schutz.badUsername(x));
        const used = new Set((await q("select lower(username) as u from users where lower(username) = any($1::text[])", [cand])).rows.map(r => r.u));
        const free = cand.filter(x => !used.has(x)), a1 = free.find(x => seq.includes(x));
        const a2 = free.find(x => x.indexOf("_", base.length) >= 0), a3 = free.find(x => x.indexOf(".", base.length) >= 0);
        alt = [a1, a2, a3].filter(Boolean);
      }
      send(res, 200, { valid: true, available, alt }); return true;
    }
    // Vorname / Nachname in Ordnung? (gleich beim Tippen, bevor es weitergeht)
    if (M === "POST" && url === "/api/names/check") { const f = clip(b.first, 40), l = clip(b.last, 40); send(res, 200, { ok: !(schutz.badName(f) || schutz.badName(l) || schutz.badName(f + " " + l)) }); return true; }
    // Profil ansehen (über Einladungslink per Benutzername oder per ID)
    if (M === "GET" && ((m = /^\/api\/users\/by\/([\w.]{1,30})$/.exec(url)) || (m = /^\/api\/users\/([\w-]{1,40})\/profile$/.exec(url)))) {
      const byName = url.indexOf("/by/") > 0;
      const u = (await q(`select ${USERCOLS}, u.bio, u.findable, u.style from users u where ${byName ? "lower(u.username) = lower($1)" : "u.id = $1"}`, [m[1]])).rows[0];
      if (!u) { send(res, 404, { error: "no_user" }); return true; }
      const rel = u.id === me.uid ? "me" : await relation(me.uid, u.id);
      const talked = rel === "none" && (await q("select 1 from messages where (sender = $1 and rcpt = $2) or (sender = $2 and rcpt = $1) limit 1", [me.uid, u.id])).rows.length > 0;
      if (rel === "blockedby" || (!u.findable && !byName && rel === "none" && !talked)) { send(res, 404, { error: "no_user" }); return true; }
      const [lo, hi] = pairOf(me.uid, u.id);
      const f = (await q("select accepted_at, created_at from friendships where lo = $1 and hi = $2", [lo, hi])).rows[0];
      const pr = (await q("select muted from chat_prefs where uid = $1 and other = $2", [me.uid, u.id])).rows[0];
      const close = rel === "friend" || rel === "me";
      // gemeinsame Freunde (Anzahl + bis zu 3 Namen/Bilder)
      let mutual = { n: 0, list: [] };
      if (rel !== "me" && rel !== "blocked") {
        const mu = (await q(`with a as (select case when lo = $1 then hi else lo end as id from friendships where (lo = $1 or hi = $1) and status = 'accepted'),
            b as (select case when lo = $2 then hi else lo end as id from friendships where (lo = $2 or hi = $2) and status = 'accepted')
            select ${USERCOLS}, count(*) over()::int as n from users u where u.id in (select id from a intersect select id from b) order by u.first limit 3`, [me.uid, u.id])).rows;
        mutual = { n: mu.length ? mu[0].n : 0, list: mu.map(pub) };
      }
      // Story nur, wenn das Publikum es erlaubt
      const auds = rel === "blocked" ? [] : await storyAuds(me.uid, u.id);
      const st = auds.length ? (await q(`select count(*)::int as n, count(*) filter (where not exists(select 1 from story_views v where v.story_id = s.id and v.viewer = $3))::int as unseen
          from stories s where s.owner = $1 and s.aud = any($2::text[]) and s.created_at > now() - interval '24 hours'`, [u.id, auds, me.uid])).rows[0] : null;
      const ck = rel !== "me" ? await chatOk(me.uid, u.id) : null;
      const out = Object.assign(close ? pub(u) : pubX(u), { bio: close ? (u.bio || "") : "", style: u.style || [], rel, since: rel === "friend" && f ? (f.accepted_at || f.created_at) : null,
        muted: !!(pr && pr.muted), mutual, story: st && st.n ? { n: st.n, unseen: st.unseen } : null, canMsg: !!(ck && ck.ok), why: ck && !ck.ok ? ckErr(ck.err) : "", talked });
      send(res, 200, { user: out }); return true;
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
      // nur nach dem @Benutzernamen (Namen werden in der Suche nicht gezeigt) – Reihenfolge: genauer Benutzername → beginnt so → gemeinsame Freunde → Rest
      const rows = (await q(`with mine as (select case when lo = $1 then hi else lo end as id from friendships where (lo = $1 or hi = $1) and status = 'accepted')
        select ${USERCOLS},
          (select count(*) from friendships f where f.status = 'accepted' and ((f.lo = u.id and f.hi in (select id from mine)) or (f.hi = u.id and f.lo in (select id from mine))))::int as mutual
        from users u where u.id <> $1 and u.findable and (u.ban_until is null or u.ban_until < now())
          and lower(coalesce(u.username,'')) like (case when $5 then $3 else $2 end)
          and not exists(select 1 from blocks k where (k.blocker = $1 and k.blocked = u.id) or (k.blocker = u.id and k.blocked = $1))
        order by (lower(coalesce(u.username,'')) = $4) desc, (lower(coalesce(u.username,'')) like $3) desc, mutual desc,
          length(coalesce(u.username,'')), lower(coalesce(u.username,'')) limit 25`,
        [me.uid, "%" + t + "%", t + "%", t, at])).rows;
      const out = [];
      for (const u of rows) { const rel = await relation(me.uid, u.id); out.push(Object.assign(rel === "friend" ? pub(u) : pubX(u), { rel, mutual: u.mutual })); }
      send(res, 200, { users: out }); return true;
    }
    // Leute, die du kennen könntest: Freunde von Freunden, sortiert nach gemeinsamen Freunden.
    // Wie TikTok: Konten unter 18 werden nur vorgeschlagen, wenn sie es selbst einschalten – und nie Erwachsenen.
    if (M === "GET" && url === "/api/users/suggest") {
      const rows = (await q(`with mine as (select case when lo = $1 then hi else lo end as id from friendships where (lo = $1 or hi = $1) and status = 'accepted'),
          fof as (select case when f.lo = m.id then f.hi else f.lo end as id from friendships f join mine m on (f.lo = m.id or f.hi = m.id) where f.status = 'accepted')
        select ${USERCOLS}, count(*)::int as mutual from fof join users u on u.id = fof.id
        where u.id <> $1 and u.findable and u.username is not null and (u.ban_until is null or u.ban_until < now()) and u.id not in (select id from mine)
          and case when u.birth <= current_date - interval '18 years' then coalesce(u.sug, true) else coalesce(u.sug, false) and $2 end
          and not exists(select 1 from friendships x where ((x.lo = $1 and x.hi = u.id) or (x.hi = $1 and x.lo = u.id)))
          and not exists(select 1 from blocks k where (k.blocker = $1 and k.blocked = u.id) or (k.blocker = u.id and k.blocked = $1))
        group by u.id, u.first, u.last, u.nick, u.username, u.photo_ver order by mutual desc, u.first limit 10`, [me.uid, !(await adult(me.uid))])).rows;
      send(res, 200, { users: rows.map(u => Object.assign(pubX(u), { rel: "none", mutual: u.mutual })) }); return true;
    }

    /* ----- friends ----- */
    if (M === "POST" && url === "/api/friends/request") {
      const to = String(b.to || ""); if (to === me.uid) { send(res, 400, { error: "self" }); return true; }
      if (!(await q("select 1 from users where id = $1", [to])).rows.length) { send(res, 404, { error: "no_user" }); return true; }
      const rel = await relation(me.uid, to);
      if (rel === "blocked" || rel === "blockedby") { send(res, 403, { error: "blocked" }); return true; }
      const [lo, hi] = pairOf(me.uid, to);
      const meU = (await q("select nick, first, username from users where id = $1", [me.uid])).rows[0];
      if (rel === "none") {
        if ((await q("select 1 from fr_declined where uid = $1 and by_uid = $2 and at > now() - make_interval(days => $3)", [me.uid, to, FR_PAUSE])).rows.length) { send(res, 429, { error: "request_pause" }); return true; }
        const lg = (await q("select count(distinct other)::int as n, count(*) filter (where other = $2)::int as same from fr_log where uid = $1 and at > now() - interval '1 day'", [me.uid, to])).rows[0];
        if ((lg.n >= FR_DAY && !lg.same) || lg.same >= 3) { send(res, 429, { error: "request_limit" }); return true; }
        await q("insert into friendships(lo, hi, requester) values($1,$2,$3) on conflict do nothing", [lo, hi, me.uid]);
        await q("insert into fr_log(uid, other) values($1,$2)", [me.uid, to]);
        if (!lg.same) pushTo(q, to, T => ({ title: atOf(meU), body: T("req"), tag: "req-" + me.uid, url: "/?activity=1" })); }
      else if (rel === "incoming") { await q("update friendships set status = 'accepted', accepted_at = now() where lo = $1 and hi = $2", [lo, hi]);
        pushTo(q, to, T => ({ title: nameOf(meU), body: T("acc"), tag: "acc-" + me.uid, url: "/?chat=" + me.uid })); }
      send(res, 200, { rel: await relation(me.uid, to) }); return true;
    }
    if (M === "POST" && (url === "/api/friends/accept" || url === "/api/friends/decline")) {
      const from = String(b.from || ""), [lo, hi] = pairOf(me.uid, from);
      if (url.endsWith("accept")) {
        const r = await q("update friendships set status = 'accepted', accepted_at = now() where lo = $1 and hi = $2 and requester = $3 and status = 'pending'", [lo, hi, from]);
        if (r.rowCount) { const meU = (await q("select nick, first, username from users where id = $1", [me.uid])).rows[0];
          pushTo(q, from, T => ({ title: nameOf(meU), body: T("acc"), tag: "acc-" + me.uid, url: "/?chat=" + me.uid })); }
      }
      else { const r = await q("delete from friendships where lo = $1 and hi = $2 and requester = $3 and status = 'pending'", [lo, hi, from]);
        if (r.rowCount) await q("insert into fr_declined(uid, by_uid) values($1,$2) on conflict(uid, by_uid) do update set at = now()", [from, me.uid]); }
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
        incoming: fr.filter(r => r.status === "pending" && r.requester !== me.uid).map(pubX),
        sent: fr.filter(r => r.status === "pending" && r.requester === me.uid).map(pubX),
        blocked: bl.map(pubX)
      }); return true;
    }

    /* ----- Aktivität: offene Anfragen + angenommene Anfragen (30 Tage) ----- */
    if (M === "GET" && url === "/api/activity") {
      const inc = (await q(`select ${USERCOLS}, f.created_at as at from friendships f join users u on u.id = f.requester
          where (f.lo = $1 or f.hi = $1) and f.status = 'pending' and f.requester <> $1 order by f.created_at desc`, [me.uid])).rows;
      const acc = (await q(`select ${USERCOLS}, f.accepted_at as at from friendships f join users u on u.id = case when f.lo = $1 then f.hi else f.lo end
          where (f.lo = $1 or f.hi = $1) and f.status = 'accepted' and f.requester = $1 and f.accepted_at > now() - interval '30 days' order by f.accepted_at desc limit 30`, [me.uid])).rows;
      send(res, 200, { incoming: inc.map(u => Object.assign(pubX(u), { at: u.at })), accepted: acc.map(u => Object.assign(pub(u), { at: u.at })) }); return true;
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
      const kind = ["message", "story", "mo"].includes(b.kind) ? b.kind : b.msg ? "message" : "user", R = { reporter: me.uid, kind, reason: clip(b.reason, 60), text: clip(b.text, 500).trim(), evidence: {} };
      if (kind === "mo") { R.target = ""; R.evidence = { answer: clip(b.answer, 1500), question: clip(b.question, 500) }; }
      else if (kind === "message") {
        // nur Nachrichten, die wirklich an mich gingen; auch wenn der Absender sie danach gelöscht hat (7 Tage)
        const id = /^\d{1,18}$/.test(String(b.msg || "")) ? String(b.msg) : "0";
        const x = (await q("select id, sender, kind, body, media_id, meta, created_at from messages where id = $1 and rcpt = $2", [id, me.uid])).rows[0];
        const t = x && x.kind === "deleted" ? (await q("select kind, body, media_id, meta, sent_at as created_at from trash where msg_id = $1", [id])).rows[0] : null;
        if (!x) { send(res, 404, { error: "gone" }); return true; }
        const e = t || x; R.target = x.sender; R.msg = id;
        R.evidence = { kind: e.kind, body: e.body || "", at: e.created_at, deleted: x.kind === "deleted", ov: (e.meta && e.meta.ov) || undefined };
        if (e.media_id) R.media = ((await q("select data from media where id = $1", [e.media_id])).rows[0] || {}).data;
      } else if (kind === "story") {
        const x = (await q("select id, owner, media_id, meta, aud, created_at from stories where id = $1", [clip(String(b.story || ""), 20)])).rows[0];
        if (!x || x.owner === me.uid || !(await storyAuds(me.uid, x.owner)).includes(x.aud)) { send(res, 404, { error: "gone" }); return true; }
        R.target = x.owner; R.story = x.id; R.evidence = { kind: "story", at: x.created_at, aud: x.aud, ov: (x.meta && x.meta.ov) || undefined };
        R.media = ((await q("select data from media where id = $1", [x.media_id])).rows[0] || {}).data;
      } else {
        R.target = clip(String(b.user || ""), 40); if (R.target === me.uid) { send(res, 400, { error: "self" }); return true; }
        const u = (await q("select first, last, username, bio, photo from users where id = $1", [R.target])).rows[0];
        if (!u) { send(res, 404, { error: "no_user" }); return true; }
        R.evidence = { kind: "profile", first: u.first || "", last: u.last || "", username: u.username || "", bio: u.bio || "" }; R.media = u.photo || null;
      }
      await admin.report(q, R);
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

    /* ----- inbox: Freunde + Nachrichtenanfragen (Nicht-Freunde) + letzte Nachricht + ungelesen + Storys ----- */
    if (M === "GET" && url === "/api/inbox") {
      // was jetzt auf diesem Gerät angekommen ist, gilt als zugestellt (zweiter grauer Haken beim Absender)
      const dl = (await q("update messages set delivered_at = now() where rcpt = $1 and delivered_at is null returning sender", [me.uid])).rows;
      [...new Set(dl.map(r => r.sender))].forEach(bump);
      const meM = (await q("select birth, birth::text as bt, dm, sug from users where id = $1", [me.uid])).rows[0] || {}, myDm = dmMode(meM);
      const fr = (await q(`select ${USERCOLS}, u.birth, u.dm, f.status, f.requester from friendships f
          join users u on u.id = case when f.lo = $1 then f.hi else f.lo end
          where (f.lo = $1 or f.hi = $1) and not exists(select 1 from blocks k where (k.blocker = $1 and k.blocked = u.id) or (k.blocker = u.id and k.blocked = $1))`, [me.uid])).rows;
      const prefs = (await q("select other, muted, cleared_id from chat_prefs where uid = $1", [me.uid])).rows;
      const last = (await q(`select distinct on (case when m.sender = $1 then m.rcpt else m.sender end)
          m.id, m.sender, m.rcpt, m.kind, left(coalesce(m.body,''), 80) as body, m.meta->>'cover' as cover, m.created_at, m.read_at, m.delivered_at, m.meta
          from messages m left join chat_prefs p on p.uid = $1 and p.other = case when m.sender = $1 then m.rcpt else m.sender end
          where (m.sender = $1 or m.rcpt = $1) and m.id > coalesce(p.cleared_id, 0)
          order by case when m.sender = $1 then m.rcpt else m.sender end, m.id desc`, [me.uid])).rows;
      const unread = (await q(`select sender, count(*) filter (where kind <> 'deleted')::int as tx
          from messages where rcpt = $1 and read_at is null group by sender`, [me.uid])).rows;
      // Storys der Freunde – nur, was das Publikum erlaubt (Öffentlich, Freunde, Enge Freunde wenn ich auf ihrer Liste bin)
      const stories = (await q(`select s.owner, count(*)::int as n, max(s.created_at) as latest, (array_agg(s.id order by s.created_at desc))[1] as sid,
          count(*) filter (where not exists(select 1 from story_views v where v.story_id = s.id and v.viewer = $1))::int as unseen
          from stories s where s.created_at > now() - interval '24 hours' and not exists(select 1 from users z where z.id = s.owner and z.ban_until > now())
            and (s.aud in ('public', 'friends') or (s.aud = 'close' and exists(select 1 from close_friends c where c.owner = s.owner and c.friend = $1)))
          group by s.owner`, [me.uid])).rows;
      const mine = (await q(`select s.id, (select count(*) from story_views v where v.story_id = s.id)::int as views from stories s
          where s.owner = $1 and s.created_at > now() - interval '24 hours' order by s.created_at`, [me.uid])).rows;
      const rrMe = (await q("select rr, cover from users where id = $1", [me.uid])).rows[0], young = ageOf(meM.birth) < 18;
      const others = [...new Set(last.map(l => l.sender === me.uid ? l.rcpt : l.sender))];
      const ou = others.length ? (await q(`select ${USERCOLS}, u.rr, u.birth, u.dm from users u where u.id = any($1::text[])`, [others])).rows : [];
      const replied = new Set((await q("select distinct sender from messages where rcpt = $1 and kind <> 'deleted'", [me.uid])).rows.map(r => r.sender));
      const iWrote = new Set((await q("select distinct rcpt from messages where sender = $1 and kind <> 'deleted'", [me.uid])).rows.map(r => r.rcpt));
      const bl = new Set((await q("select blocked as id from blocks where blocker = $1 union select blocker from blocks where blocked = $1", [me.uid])).rows.map(r => r.id));
      const now = Date.now();
      // Haken: 1 = gesendet, 2 grau = zugestellt, 2 farbig = gelesen (gelesen nur, wenn beide Lesebestätigungen an haben
      // und – bei Anfragen – erst nach der ersten Antwort)
      const lmOf = (l, other, isReq) => {
        if (!l) return null;
        const o = ou.find(x => x.id === other), rrOk = !!(rrMe && rrMe.rr !== false) && !!(o && o.rr !== false);
        const read = !!l.read_at && rrOk && (!isReq || replied.has(other));
        const cv = l.sender !== me.uid && covered(l.cover, rrMe && rrMe.cover, young);
        return { id: l.id, mine: l.sender === me.uid, kind: l.kind, body: cv ? "" : l.body, cover: cv || undefined, at: l.created_at, read, dlv: !!l.delivered_at || !!l.read_at, gone: !!(l.meta && l.meta.gone) };
      };
      const friends = [], fid = new Set();
      for (const u of fr.filter(r => r.status === "accepted")) {
        fid.add(u.id);
        const no = dmFriends(myDm, dmMode(u));       // Nachrichten zwischen uns nicht möglich: Freund bleibt in der Liste, ohne Chat
        const l = no ? null : last.find(x => (x.sender === me.uid ? x.rcpt : x.sender) === u.id), un = no ? null : unread.find(x => x.sender === u.id), st = stories.find(x => x.owner === u.id);
        friends.push(Object.assign(pub(u), {
          canMsg: !no, why: no, lm: lmOf(l, u.id, false),
          newFlash: 0, newText: un ? un.tx : 0, muted: !!(prefs.find(x => x.other === u.id) || {}).muted,
          typing: !no && (now - (typing.get(u.id + ">" + me.uid) || 0)) < 5000,
          story: st ? { n: st.n, unseen: st.unseen, sid: st.sid } : null
        }));
      }
      // Nachrichtenanfragen: jeder Chat mit jemandem, der (noch) kein Freund ist – bleibt dort, bis ihr Freunde seid
      const requests = [];
      for (const l of last) {
        const other = l.sender === me.uid ? l.rcpt : l.sender;
        if (fid.has(other) || bl.has(other)) continue;
        const u = ou.find(x => x.id === other); if (!u || myDm !== "all" || dmMode(u) !== "all") continue;
        const un = unread.find(x => x.sender === other);
        requests.push(Object.assign(pubX(u), { lm: lmOf(l, other, true), newFlash: 0, newText: un ? un.tx : 0,
          muted: !!(prefs.find(x => x.other === other) || {}).muted, req: true, theyWrote: replied.has(other), iWrote: iWrote.has(other),
          typing: replied.has(other) && iWrote.has(other) && (now - (typing.get(other + ">" + me.uid) || 0)) < 5000, story: null }));
      }
      send(res, 200, {
        friends, requests, me: { notices: await admin.notices(q, me.uid), dm: myDm, birth: meM.bt || "", sug: meM.sug == null ? ageOf(meM.birth) >= 18 : meM.sug },
        incoming: fr.filter(r => r.status === "pending" && r.requester !== me.uid).map(pubX),
        mystory: { n: mine.length, views: mine.reduce((a, r) => a + r.views, 0), sid: mine.length ? mine[mine.length - 1].id : null }
      }); return true;
    }

    /* ----- 1-to-1 chat ----- */
    if (M === "GET" && (m = /^\/api\/chat\/([\w-]{1,40})$/.exec(url))) {
      const other = m[1];
      const ck = await chatOk(me.uid, other);
      if (!ck.ok) { send(res, 403, { error: ckErr(ck.err) }); return true; }
      const dv = await q("update messages set delivered_at = now() where rcpt = $1 and sender = $2 and delivered_at is null", [me.uid, other]); if (dv.rowCount) bump(other);
      if (qs.get("open") === "1") { const ur = await q("update messages set read_at = now(), delivered_at = coalesce(delivered_at, now()) where rcpt = $1 and sender = $2 and read_at is null", [me.uid, other]); if (ur.rowCount) bump(other); }
      const iWrote = ck.req ? (await q("select 1 from messages where sender = $1 and rcpt = $2 and kind <> 'deleted' limit 1", [me.uid, other])).rows.length > 0 : true;
      // „gelesen“ nur, wenn beide Lesebestätigungen an haben; bei Anfragen erst, wenn die andere Person geantwortet hat
      const showRead = (await rrBoth(me.uid, other)) && (!ck.req || ck.replied);
      const pr = (await q("select muted, cleared_id from chat_prefs where uid = $1 and other = $2", [me.uid, other])).rows[0] || { muted: false, cleared_id: 0 };
      const rows = (await q(`select id, sender, kind, body, media_id, meta, created_at, read_at, delivered_at, saved from (
          select * from messages where ((sender = $1 and rcpt = $2) or (sender = $2 and rcpt = $1)) and id > $3 order by id desc limit 120) t order by id`, [me.uid, other, pr.cleared_id])).rows;
      const ids = rows.map(r => r.id), mc = (await q("select cover, birth from users where id = $1", [me.uid])).rows[0] || {}, young = ageOf(mc.birth) < 18;
      const metaOf = r => { const x = Object.assign({}, r.meta), cv = r.sender !== me.uid && covered(x.cover, mc.cover, young); if (cv) x.cover = cv; else delete x.cover; return x; };
      const rx = ids.length ? (await q("select msg_id, uid, emoji from reactions where msg_id = any($1::bigint[])", [ids])).rows : [];
      send(res, 200, {
        messages: rows.map(r => ({ id: String(r.id), mine: r.sender === me.uid, kind: r.kind, body: r.body, media: r.media_id || "",
          meta: metaOf(r), at: r.created_at, read: r.sender === me.uid ? (!!r.read_at && showRead) : !!r.read_at, dlv: !!r.delivered_at || !!r.read_at, saved: r.saved,
          rx: rx.filter(x => String(x.msg_id) === String(r.id)).map(x => ({ e: x.emoji, mine: x.uid === me.uid })) })),
        typing: (!ck.req || (ck.replied && iWrote)) && (Date.now() - (typing.get(other + ">" + me.uid) || 0)) < 5000, muted: pr.muted,
        req: ck.req ? { theyWrote: !!ck.replied, iWrote } : null
      }); return true;
    }
    if (M === "POST" && (m = /^\/api\/chat\/([\w-]{1,40})$/.exec(url))) {
      const other = m[1];
      if (limited("msg:" + me.uid, 120, 60e3)) { send(res, 429, { error: "slow_down" }); return true; }
      const ck = await chatOk(me.uid, other);
      if (!ck.ok) { send(res, 403, { error: ckErr(ck.err) }); return true; }
      const kind = ["text", "photo", "video", "voice", "weather", "outfit"].includes(b.kind) ? b.kind : "text";
      if (ck.req && !ck.replied) {
        // Nachrichtenanfrage: bis zur ersten Antwort nur Text, höchstens 5 Nachrichten, höchstens 20 neue Personen am Tag
        if (kind !== "text") { send(res, 403, { error: "text_only" }); return true; }
        const mine = (await q("select count(*)::int as n from messages where sender = $1 and rcpt = $2 and kind <> 'deleted'", [me.uid, other])).rows[0].n;
        if (mine >= 5) { send(res, 429, { error: "wait_reply" }); return true; }
        if (!mine) {
          const nNew = (await q(`select count(distinct m.rcpt)::int as n from messages m where m.sender = $1 and m.created_at > now() - interval '1 day'
              and not exists(select 1 from messages x where x.sender = $1 and x.rcpt = m.rcpt and x.created_at <= now() - interval '1 day')
              and not exists(select 1 from friendships f where f.lo = least($1, m.rcpt) and f.hi = greatest($1, m.rcpt) and f.status = 'accepted')`, [me.uid])).rows[0].n;
          if (nNew >= 20) { send(res, 429, { error: "slow_down" }); return true; }
        }
      }
      let body = clip(b.body, 2000), mid = null, cover = "";
      const both = (await q("select id, birth from users where id in ($1, $2)", [me.uid, other])).rows, minor = both.some(x => ageOf(x.birth) < 18);
      if (kind !== "voice") {
        // auch die kleinen Textfelder in Karten und Antworten prüfen (sonst ließe sich der Filter dort umgehen)
        const mt = b.meta && typeof b.meta === "object" ? b.meta : {}, extra = [mt.city, mt.cond, mt.tip, mt.reply && mt.reply.text].concat(Array.isArray(mt.names) ? mt.names.slice(0, 12) : []).filter(x => typeof x === "string").map(x => clip(x, 160)).join(" ");
        const c = schutz.checkMsg((body + " " + extra).trim(), { young: minor, stranger: ck.req });
        if (c.act === "block") {
          if (c.why === "groom") admin.flag(q, { uid: me.uid, other, kind: "groom", why: "Sexuelle Nachricht mit einer Person unter 18 – nicht zugestellt", text: clip(body, 300) });
          else if (c.why === "threat") admin.flag(q, { uid: me.uid, other, kind: "threat", why: "Drohung an eine fremde Person – nicht zugestellt", text: clip(body, 300) });
          send(res, 400, { error: "text_blocked" }); return true;
        }
        if (c.act === "cover") cover = c.why;
      }
      if (kind === "text" && !body.trim()) { send(res, 400, { error: "empty" }); return true; }
      if (kind === "photo" || kind === "video" || kind === "voice" || kind === "outfit") {
        if (typeof b.media !== "string" || b.media.length > MAX_MEDIA || !MEDIA_RE.test(b.media) || !realMedia(b.media)) { send(res, 400, { error: "bad_media" }); return true; }
        const mt = b.media.slice(5, b.media.indexOf("/"));
        if ((kind === "video") !== (mt === "video") || (kind === "voice") !== (mt === "audio")) { send(res, 400, { error: "bad_media" }); return true; }
        if (kind !== "voice" && await nude(b.media, b.frames)) {
          if (minor || ck.req) { if (minor) admin.flag(q, { uid: me.uid, other, kind: "nudity", why: "Mögliches Nacktbild mit einer Person unter 18 – nicht zugestellt (das Bild wurde nicht gespeichert)" }); send(res, 400, { error: "photo_blocked" }); return true; }
          cover = "nudity";
        }
        mid = await putMedia(me.uid, b.media);
      }
      const meta = cover ? { cover } : {};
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
        if (kind === "video") {
          if (typeof b.meta.ov === "string" && b.meta.ov.length < 400000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(b.meta.ov)) meta.ov = b.meta.ov;
          if (Number.isInteger(b.meta.filter) && b.meta.filter >= 0 && b.meta.filter <= 8) meta.filter = b.meta.filter;
          if (b.meta.mirror) meta.mirror = true;
        }
        if (b.meta.story === true && (kind === "photo" || kind === "video")) meta.story = true;
        if (kind === "voice") { meta.sec = Math.min(180, Math.max(0, +b.meta.sec || 0));
          if (Array.isArray(b.meta.wave)) meta.wave = b.meta.wave.slice(0, 64).map(x => Math.max(0, Math.min(100, Math.round(+x || 0)))); }
      }
      const r = (await q("insert into messages(sender, rcpt, kind, body, media_id, meta) values($1,$2,$3,$4,$5,$6) returning id", [me.uid, other, kind, body, mid, meta])).rows[0];
      typing.delete(me.uid + ">" + other); bump(me.uid); bump(other);
      const meU = (await q("select nick, first, username from users where id = $1", [me.uid])).rows[0];
      const reqNew = ck.req && !ck.replied;
      pushTo(q, other, T => ({ title: ck.req ? atOf(meU) : nameOf(meU), body: reqNew ? T("mreq") : kind === "text" ? (cover ? T("msg") : clip(body, 120)) : T(kind), tag: "chat-" + me.uid, url: "/?chat=" + me.uid }), me.uid);
      send(res, 200, { id: String(r.id) }); return true;
    }
    if (M === "POST" && (m = /^\/api\/messages\/(\d{1,18})\/react$/.exec(url))) {
      const msg = (await q("select sender, rcpt from messages where id = $1 and (sender = $2 or rcpt = $2) and kind <> 'deleted'", [m[1], me.uid])).rows[0];
      if (!msg) { send(res, 404, { error: "gone" }); return true; }
      { const ck = await chatOk(me.uid, msg.sender === me.uid ? msg.rcpt : msg.sender); if (!ck.ok) { send(res, 403, { error: ckErr(ck.err) }); return true; } }
      const e = ["❤️", "😂", "😮", "😢", "🔥", "👍"].includes(b.emoji) ? b.emoji : "";
      const old = (await q("select emoji from reactions where msg_id = $1 and uid = $2", [m[1], me.uid])).rows[0];
      if (!e || (old && old.emoji === e)) await q("delete from reactions where msg_id = $1 and uid = $2", [m[1], me.uid]);
      else {
        await q("insert into reactions(msg_id, uid, emoji) values($1,$2,$3) on conflict(msg_id, uid) do update set emoji = excluded.emoji", [m[1], me.uid, e]);
        const other = msg.sender === me.uid ? msg.rcpt : msg.sender;
        if (msg.sender !== me.uid) { const fr2 = (await relation(me.uid, other)) === "friend", meU = (await q("select nick, first, username from users where id = $1", [me.uid])).rows[0];
          pushTo(q, other, T => ({ title: fr2 ? nameOf(meU) : atOf(meU), body: T("react") + " " + e, tag: "chat-" + me.uid, url: "/?chat=" + me.uid }), me.uid); }
      }
      bump(msg.sender); bump(msg.rcpt);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "POST" && url === "/api/typing") { const to = String(b.to || ""); typing.set(me.uid + ">" + to, Date.now()); { const ck = await chatOk(me.uid, to); if (ck.ok && (!ck.req || ck.replied)) bump(to); } send(res, 200, { ok: true }); return true; }
    /* ----- Kontaktinfo (aus dem Chat-Kopf, wie WhatsApp): Fotos und Videos, Sprachnachrichten, Links dieses Chats ----- */
    if (M === "GET" && (m = /^\/api\/chat\/([\w-]{1,40})\/info$/.exec(url))) {
      const other = m[1], ck = await chatOk(me.uid, other);
      if (!ck.ok) { send(res, 403, { error: "no" }); return true; }
      const pr = (await q("select cleared_id from chat_prefs where uid = $1 and other = $2", [me.uid, other])).rows[0] || { cleared_id: 0 };
      const rows = (await q(`select id, sender, kind, body, media_id, meta, created_at from messages
          where ((sender = $1 and rcpt = $2) or (sender = $2 and rcpt = $1)) and id > $3 and kind in ('photo', 'video', 'outfit', 'voice', 'text')
          order by id desc limit 600`, [me.uid, other, pr.cleared_id])).rows;
      const LINK = /\bhttps?:\/\/[^\s<>"]{3,300}/gi, links = [];
      rows.filter(r => r.kind === "text").forEach(r => { (String(r.body || "").match(LINK) || []).forEach(u => links.push({ id: String(r.id), url: u.replace(/[).,!?]+$/, ""), at: r.created_at, mine: r.sender === me.uid })); });
      send(res, 200, {
        media: rows.filter(r => (r.kind === "photo" || r.kind === "video" || r.kind === "outfit") && r.media_id).slice(0, 120).map(r => ({ id: String(r.id), media: r.media_id, kind: r.kind, at: r.created_at, mine: r.sender === me.uid })),
        voice: rows.filter(r => r.kind === "voice" && r.media_id).slice(0, 100).map(r => ({ id: String(r.id), media: r.media_id, at: r.created_at, mine: r.sender === me.uid, sec: (r.meta && r.meta.sec) || 0, wave: (r.meta && r.meta.wave) || [] })),
        links: links.slice(0, 100)
      }); return true;
    }
    if (M === "POST" && (m = /^\/api\/messages\/(\d{1,18})\/(save)$/.exec(url))) {
      const sv = (await q("update messages set saved = not saved where id = $1 and (sender = $2 or rcpt = $2) returning sender, rcpt", [m[1], me.uid])).rows[0];
      if (sv) { bump(sv.sender); bump(sv.rcpt); }
      send(res, 200, { ok: true }); return true;
    }
    if (M === "DELETE" && (m = /^\/api\/messages\/(\d{1,18})$/.exec(url))) {
      const old = (await q("select media_id, kind, rcpt from messages where id = $1 and sender = $2", [m[1], me.uid])).rows[0];
      if (old) { bump(old.rcpt); bump(me.uid); }
      if (old && old.kind !== "deleted") {
        // 7 Tage geschützt aufheben, damit der Empfänger sie noch melden kann – niemand sieht sie sonst (danach endgültig weg)
        await q("insert into trash(msg_id, sender, rcpt, kind, body, media_id, meta, sent_at) select id, sender, rcpt, kind, body, media_id, meta, created_at from messages where id = $1 on conflict do nothing", [m[1]]);
        await q("update messages set kind = 'deleted', body = '', media_id = null, meta = '{}'::jsonb where id = $1", [m[1]]);
        await q("delete from reactions where msg_id = $1", [m[1]]);
        await gcMedia(old.media_id);
      }
      send(res, 200, { ok: true }); return true;
    }
    /* ----- media (chat photos, voice, stories) ----- */
    if (M === "GET" && (m = /^\/api\/media\/([\w-]{1,20})$/.exec(url))) {
      const md = (await q("select owner, data from media where id = $1", [m[1]])).rows[0];
      if (!md) { send(res, 404, { error: "gone" }); return true; }
      let ok = md.owner === me.uid;
      if (!ok) ok = (await q("select 1 from messages where media_id = $1 and (rcpt = $2 or sender = $2)", [m[1], me.uid])).rows.length > 0;
      if (!ok) { const ss = (await q("select aud from stories where media_id = $1 and created_at > now() - interval '24 hours'", [m[1]])).rows;
        if (ss.length) { const au = await storyAuds(me.uid, md.owner); ok = ss.some(x => au.includes(x.aud)); } }
      if (!ok) { send(res, 403, { error: "no" }); return true; }
      send(res, 200, { data: md.data }); return true;
    }

    /* ----- Foto oder Video in meine Story ----- */
    if (M === "POST" && url === "/api/flash") {
      if (limited("flash:" + me.uid, 40, 60e3)) { send(res, 429, { error: "slow_down" }); return true; }
      if (typeof b.media !== "string" || b.media.length > MAX_MEDIA || !MEDIA_RE.test(b.media) || !realMedia(b.media) || /^data:audio/.test(b.media)) { send(res, 400, { error: "bad_media" }); return true; }
      if (!b.story) { send(res, 400, { error: "no_target" }); return true; }
      if (await nude(b.media, Array.isArray(b.frames) && b.frames.length ? b.frames : [b.thumb])) { admin.flag(q, { uid: me.uid, kind: "nudity", why: "Story gestoppt (mögliches Nacktbild, nicht gespeichert)" }); send(res, 400, { error: "photo_blocked" }); return true; }
      const timer = [3, 5, 10, 0].includes(+b.timer) ? +b.timer : 5;
      const meta = { timer, video: /^data:video/.test(b.media) };
      if (typeof b.ov === "string" && b.ov.length < 400000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(b.ov)) meta.ov = b.ov;
      if (Number.isInteger(b.filter) && b.filter >= 0 && b.filter <= 8) meta.filter = b.filter;
      if (b.mirror) meta.mirror = true;
      const mid = await putMedia(me.uid, b.media);
      {
        let aud = AUDS.includes(b.aud) ? b.aud : "friends";
        if (aud === "public" && !(await adult(me.uid))) aud = "friends";      // unter 18 nie öffentlich
        // kleines Vorschaubild für die Story-Reihe (vom Handy erzeugt, nur JPEG, max. ~60 KB)
        const thumb = typeof b.thumb === "string" && b.thumb.length < 80000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.thumb) ? b.thumb : null;
        await q("insert into stories(id, owner, media_id, meta, aud, thumb) values($1,$2,$3,$4,$5,$6)", [nid(), me.uid, mid, meta, aud, thumb]);
      }
      send(res, 200, { sent: 0, story: true }); return true;
    }

    /* ----- Enge Freunde (für Storys mit Publikum „Enge Freunde“) ----- */
    if (M === "GET" && url === "/api/stories/close") {
      const r = (await q(`select c.friend from close_friends c join friendships f on f.lo = least(c.owner, c.friend) and f.hi = greatest(c.owner, c.friend) and f.status = 'accepted' where c.owner = $1`, [me.uid])).rows;
      send(res, 200, { ids: r.map(x => x.friend) }); return true;
    }
    if (M === "PUT" && url === "/api/stories/close") {
      const ids = Array.isArray(b.ids) ? [...new Set(b.ids.map(String))].slice(0, 500) : [];
      const ok = [];
      for (const id of ids) if (/^[\w-]{1,40}$/.test(id) && await isFriend(me.uid, id)) ok.push(id);
      await q("delete from close_friends where owner = $1", [me.uid]);
      if (ok.length) await q("insert into close_friends(owner, friend) select $1, unnest($2::text[]) on conflict do nothing", [me.uid, ok]);
      send(res, 200, { ids: ok }); return true;
    }
    /* ----- stories (24 h) ----- */
    if (M === "GET" && (m = /^\/api\/stories\/thumb\/([\w-]{1,20})$/.exec(url))) {
      const s = (await q("select owner, aud, thumb from stories where id = $1 and created_at > now() - interval '24 hours'", [m[1]])).rows[0];
      if (!s || !(await storyAuds(me.uid, s.owner)).includes(s.aud)) { send(res, 404, { error: "gone" }); return true; }
      send(res, 200, { thumb: s.thumb || null }); return true;
    }
    if (M === "GET" && (m = /^\/api\/stories\/([\w-]{1,40})$/.exec(url))) {
      const own = m[1] === me.uid, auds = await storyAuds(me.uid, m[1]);
      if (!auds.length) { send(res, 403, { error: "not_friends" }); return true; }
      const rows = (await q(`select s.id, s.media_id, s.meta, s.created_at, s.aud,
          exists(select 1 from story_views v where v.story_id = s.id and v.viewer = $2) as seen,
          exists(select 1 from story_likes l where l.story_id = s.id and l.uid = $2) as liked,
          (select count(*) from story_likes l where l.story_id = s.id)::int as likes,
          (select count(*) from story_views v where v.story_id = s.id)::int as views from stories s
          where s.owner = $1 and s.aud = any($3::text[]) and s.created_at > now() - interval '24 hours' order by s.created_at`, [m[1], me.uid, auds])).rows;
      const ck = own ? null : await chatOk(me.uid, m[1]);
      send(res, 200, { canReply: own ? false : !!(ck && ck.ok), items: rows.map(r => ({ id: r.id, media: r.media_id, meta: r.meta, at: r.created_at, seen: r.seen, liked: r.liked, aud: own ? r.aud : undefined, views: own ? r.views : undefined, likes: own ? r.likes : undefined })) }); return true;
    }
    if (M === "POST" && (m = /^\/api\/stories\/item\/([\w-]{1,20})\/view$/.exec(url))) {
      const s = (await q("select owner, aud from stories where id = $1", [m[1]])).rows[0];
      if (s && s.owner !== me.uid && (await storyAuds(me.uid, s.owner)).includes(s.aud)) { const vi = await q("insert into story_views(story_id, viewer) values($1,$2) on conflict do nothing", [m[1], me.uid]); if (vi.rowCount) bump(s.owner); }
      send(res, 200, { ok: true }); return true;
    }
    if (M === "POST" && (m = /^\/api\/stories\/item\/([\w-]{1,20})\/like$/.exec(url))) {
      const st = (await q("select owner, aud from stories where id = $1 and created_at > now() - interval '24 hours'", [m[1]])).rows[0];
      if (!st || st.owner === me.uid || !(await storyAuds(me.uid, st.owner)).includes(st.aud)) { send(res, 404, { error: "gone" }); return true; }
      const on = b.on !== false;
      if (on) {
        const r = await q("insert into story_likes(story_id, uid) values($1,$2) on conflict do nothing", [m[1], me.uid]);
        await q("insert into story_views(story_id, viewer) values($1,$2) on conflict do nothing", [m[1], me.uid]);
        if (r.rowCount) { const fr2 = (await relation(me.uid, st.owner)) === "friend", meU = (await q("select nick, first, username from users where id = $1", [me.uid])).rows[0];
          pushTo(q, st.owner, T => ({ title: fr2 ? nameOf(meU) : atOf(meU), body: T("slike"), tag: "slike-" + m[1], url: "/" })); }
      } else { await q("delete from story_likes where story_id = $1 and uid = $2", [m[1], me.uid]); bump(st.owner); }
      send(res, 200, { liked: on }); return true;
    }
    if (M === "GET" && (m = /^\/api\/stories\/item\/([\w-]{1,20})\/viewers$/.exec(url))) {
      const rows = (await q(`select ${USERCOLS}, v.at, exists(select 1 from story_likes l where l.story_id = v.story_id and l.uid = v.viewer) as liked
          from story_views v join stories s on s.id = v.story_id join users u on u.id = v.viewer
          where v.story_id = $1 and s.owner = $2 order by v.at desc`, [m[1], me.uid])).rows;
      const lk = (await q(`select ${USERCOLS}, l.at from story_likes l join stories s on s.id = l.story_id join users u on u.id = l.uid
          where l.story_id = $1 and s.owner = $2 order by l.at desc`, [m[1], me.uid])).rows;
      const fs = new Set((await q("select case when lo = $1 then hi else lo end as id from friendships where (lo = $1 or hi = $1) and status = 'accepted'", [me.uid])).rows.map(r => r.id)), P = r => (fs.has(r.id) ? pub(r) : pubX(r));
      send(res, 200, { viewers: rows.map(r => Object.assign(P(r), { at: r.at, liked: r.liked })), likes: lk.map(r => Object.assign(P(r), { at: r.at })) }); return true;
    }
    if (M === "DELETE" && (m = /^\/api\/stories\/item\/([\w-]{1,20})$/.exec(url))) {
      const r = (await q("delete from stories where id = $1 and owner = $2 returning media_id", [m[1], me.uid])).rows[0];
      if (r) await gcMedia(r.media_id);
      send(res, 200, { ok: true }); return true;
    }
    return false;
  };
}

// housekeeping: old stories, deleted messages after 7 days, orphaned media
async function cleanup(q) {
  await q("delete from stories where created_at < now() - interval '24 hours'");
  await q("delete from trash where deleted_at < now() - interval '7 days'");
  await q("delete from fr_log where at < now() - interval '2 days'"); await q("delete from fr_declined where at < now() - interval '40 days'");
  await q(`delete from media m where not exists(select 1 from messages x where x.media_id = m.id)
           and not exists(select 1 from stories s where s.media_id = m.id) and not exists(select 1 from trash t where t.media_id = m.id) and m.created_at < now() - interval '1 hour'`);
}

module.exports = { init, makeRoute, cleanup, streakTick, pushTo, ageOf, bump, vapidKey: () => (VAPID ? VAPID.publicKey : null) };
