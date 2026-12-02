# Server: Chat auf Profi-Niveau (2.12.2026)
# Benutzername (eindeutig), Bio, Profilansicht, Aktivität (Anfragen + angenommen), Antworten, Reaktionen,
# für alle löschen, stumm, Chat leeren, Melden, Outfit-Karte, Web-Push.
# Aufruf: python3 patch_social2.py server/social.js
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    assert n == cnt, (n, old[:120])
    s = s.replace(old, new)

rep('''const crypto = require("crypto");
''', '''const crypto = require("crypto");
let webpush = null; try { webpush = require("web-push"); } catch (e) { console.warn("web-push missing: no push notifications"); }
''')

# ---------- Tabellen ----------
rep('''      at timestamptz not null default now(), primary key(story_id, viewer));`);
}''', '''      at timestamptz not null default now(), primary key(story_id, viewer));`);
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
  outfit: ["👕 Hat ein Outfit geteilt", "👕 Shared an outfit", "👕 A partagé une tenue", "👕 Compartió un outfit", "👕 Partilhou um outfit", "👕 شارك إطلالة", "👕 एक आउटफ़िट शेयर किया", "👕 分享了一套穿搭"],
  weather:["☀️ Wetter-Tipp", "☀️ Weather tip", "☀️ Conseil météo", "☀️ Consejo del tiempo", "☀️ Dica do tempo", "☀️ نصيحة الطقس", "☀️ मौसम टिप", "☀️ 天气提示"],
  req:    ["möchte dein Freund sein", "wants to be your friend", "veut être ton ami", "quiere ser tu amigo", "quer ser teu amigo", "يريد أن يكون صديقك", "आपका दोस्त बनना चाहता है", "想加你为好友"],
  acc:    ["hat deine Anfrage angenommen", "accepted your friend request", "a accepté ta demande", "aceptó tu solicitud", "aceitou o teu pedido", "قبل طلب صداقتك", "ने आपकी फ़्रेंड रिक्वेस्ट स्वीकार की", "接受了你的好友请求"],
  react:  ["hat reagiert", "reacted", "a réagi", "reaccionó", "reagiu", "تفاعل", "ने प्रतिक्रिया दी", "回应了"],
};
const LNAMES = ["Deutsch", "English", "Français", "Español", "Português", "العربية", "हिन्दी", "中文"];
async function pushTo(q, uid, build, fromUid) {
  if (!webpush || !VAPID) return;
  try {
    if (fromUid) { const m = (await q("select muted from chat_prefs where uid = $1 and other = $2", [uid, fromUid])).rows[0]; if (m && m.muted) return; }
    const subs = (await q("select s.endpoint, s.keys, u.lang from push_subs s join users u on u.id = s.uid where s.uid = $1", [uid])).rows;
    for (const sub of subs) {
      const li = Math.max(0, LNAMES.indexOf(sub.lang || "English"));
      const payload = JSON.stringify(build(k => PT[k][li] || PT[k][1]));
      webpush.sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, payload, { TTL: 86400, urgency: "high" })
        .catch(e => { if (e && (e.statusCode === 404 || e.statusCode === 410)) q("delete from push_subs where endpoint = $1", [sub.endpoint]).catch(() => {}); });
    }
  } catch (e) { console.error("push", e.message); }
}''')

# ---------- öffentliches Profil ----------
rep('''const pub = u => ({ id: u.id, first: u.first || "", last: u.last || "", nick: u.nick || "", pv: u.photo_ver || 0 });
const USERCOLS = "u.id, u.first, u.last, u.nick, u.photo_ver";''',
'''const pub = u => ({ id: u.id, first: u.first || "", last: u.last || "", nick: u.nick || "", user: u.username || "", pv: u.photo_ver || 0 });
const USERCOLS = "u.id, u.first, u.last, u.nick, u.username, u.photo_ver";
const USER_RE = /^(?![._])(?!.*[._]{2})[a-z0-9._]{3,20}(?<![._])$/;
const RESERVED = new Set(["admin", "lookgood", "look.good", "support", "help", "team", "official", "system", "root", "moderator"]);
const nameOf = u => (u && (u.nick || u.first)) || "LOOK GOOD";''')

rep('''if (!/^\\/api\\/(me\\/profile|users|friends|blocks|inbox|chat|messages|flash|stories|media|typing)/.test(url)) return false;''',
    '''if (!/^\\/api\\/(me\\/profile|users|friends|blocks|inbox|chat|messages|flash|stories|media|typing|activity|reports|push)/.test(url)) return false;''')

rep('''      const findable = b.vis !== "Niemand";
      if (photo !== null) {''', '''      const findable = b.vis !== "Niemand";
      if (typeof b.user === "string" && b.user) {
        const un = b.user.toLowerCase();
        if (!USER_RE.test(un) || RESERVED.has(un)) { send(res, 400, { error: "bad_username" }); return true; }
        const t = (await q("select id from users where lower(username) = $1 and id <> $2", [un, me.uid])).rows[0];
        if (t) { send(res, 409, { error: "taken" }); return true; }
        await q("update users set username = $1 where id = $2", [un, me.uid]);
      }
      if (typeof b.bio === "string") await q("update users set bio = $1 where id = $2", [clip(b.bio, 150).replace(/\\n{3,}/g, "\\n\\n").trim(), me.uid]);
      if (typeof b.lang === "string") await q("update users set lang = $1 where id = $2", [clip(b.lang, 20), me.uid]);
      if (photo !== null) {''')
rep('''      } else await q("update users set first=$1,last=$2,nick=$3,findable=$4 where id=$5", [first, last, nick, findable, me.uid]);
      send(res, 200, { ok: true }); return true;
    }''', '''      } else await q("update users set first=$1,last=$2,nick=$3,findable=$4 where id=$5", [first, last, nick, findable, me.uid]);
      const u = (await q("select username, bio from users where id = $1", [me.uid])).rows[0];
      send(res, 200, { ok: true, user: u.username || "", bio: u.bio || "" }); return true;
    }
    // Ist der Benutzername frei?
    if (M === "GET" && url === "/api/users/check") {
      const un = clip(qs.get("u") || "", 30).toLowerCase();
      if (!USER_RE.test(un) || RESERVED.has(un)) { send(res, 200, { valid: false, available: false }); return true; }
      const t = (await q("select id from users where lower(username) = $1", [un])).rows[0];
      send(res, 200, { valid: true, available: !t || t.id === me.uid }); return true;
    }
    // Profil ansehen (über Einladungslink per Benutzername oder per ID)
    if (M === "GET" && ((m = /^\\/api\\/users\\/by\\/([\\w.]{1,30})$/.exec(url)) || (m = /^\\/api\\/users\\/([\\w-]{1,40})\\/profile$/.exec(url)))) {
      const byName = url.indexOf("/by/") > 0;
      const u = (await q(`select ${USERCOLS}, u.bio, u.findable from users u where ${byName ? "lower(u.username) = lower($1)" : "u.id = $1"}`, [m[1]])).rows[0];
      if (!u) { send(res, 404, { error: "no_user" }); return true; }
      const rel = u.id === me.uid ? "me" : await relation(me.uid, u.id);
      if (rel === "blockedby" || (!u.findable && !byName && rel === "none")) { send(res, 404, { error: "no_user" }); return true; }
      const [lo, hi] = pairOf(me.uid, u.id);
      const f = (await q("select accepted_at, created_at from friendships where lo = $1 and hi = $2", [lo, hi])).rows[0];
      const pr = (await q("select muted from chat_prefs where uid = $1 and other = $2", [me.uid, u.id])).rows[0];
      send(res, 200, { user: Object.assign(pub(u), { bio: u.bio || "", rel, since: f && (f.accepted_at || f.created_at), muted: !!(pr && pr.muted) }) }); return true;
    }''')

# Suche: auch Benutzername
rep('''          and (lower(coalesce(u.first,'') || ' ' || coalesce(u.last,'')) like $2 or lower(coalesce(u.nick,'')) like $2 or lower(coalesce(u.last,'') || ' ' || coalesce(u.first,'')) like $2)''',
    '''          and (lower(coalesce(u.first,'') || ' ' || coalesce(u.last,'')) like $2 or lower(coalesce(u.nick,'')) like $2 or lower(coalesce(u.last,'') || ' ' || coalesce(u.first,'')) like $2
               or lower(coalesce(u.username,'')) like $3)''')
rep('''          order by u.first limit 20`, [me.uid, "%" + t + "%"])).rows;''',
    '''          order by (lower(coalesce(u.username,'')) = $4) desc, u.first limit 20`, [me.uid, "%" + t + "%", t.replace(/^@/, "") + "%", t.replace(/^@/, "")])).rows;''')

# Freundschaft: Zeitpunkt + Push
rep('''      if (rel === "none") await q("insert into friendships(lo, hi, requester) values($1,$2,$3) on conflict do nothing", [lo, hi, me.uid]);
      else if (rel === "incoming") await q("update friendships set status = 'accepted' where lo = $1 and hi = $2", [lo, hi]);''',
    '''      const meU = (await q("select nick, first from users where id = $1", [me.uid])).rows[0];
      if (rel === "none") { await q("insert into friendships(lo, hi, requester) values($1,$2,$3) on conflict do nothing", [lo, hi, me.uid]);
        pushTo(q, to, T => ({ title: nameOf(meU), body: T("req"), tag: "req-" + me.uid, url: "/?activity=1" })); }
      else if (rel === "incoming") { await q("update friendships set status = 'accepted', accepted_at = now() where lo = $1 and hi = $2", [lo, hi]);
        pushTo(q, to, T => ({ title: nameOf(meU), body: T("acc"), tag: "acc-" + me.uid, url: "/?chat=" + me.uid })); }''')
rep('''      if (url.endsWith("accept")) await q("update friendships set status = 'accepted' where lo = $1 and hi = $2 and requester = $3 and status = 'pending'", [lo, hi, from]);''',
    '''      if (url.endsWith("accept")) {
        const r = await q("update friendships set status = 'accepted', accepted_at = now() where lo = $1 and hi = $2 and requester = $3 and status = 'pending'", [lo, hi, from]);
        if (r.rowCount) { const meU = (await q("select nick, first from users where id = $1", [me.uid])).rows[0];
          pushTo(q, from, T => ({ title: nameOf(meU), body: T("acc"), tag: "acc-" + me.uid, url: "/?chat=" + me.uid })); }
      }''')

# Aktivität (Glocke)
rep('''    /* ----- inbox: friends + last message + unread + stories ----- */''',
'''    /* ----- Aktivität: offene Anfragen + angenommene Anfragen (30 Tage) ----- */
    if (M === "GET" && url === "/api/activity") {
      const inc = (await q(`select ${USERCOLS}, f.created_at as at from friendships f join users u on u.id = f.requester
          where (f.lo = $1 or f.hi = $1) and f.status = 'pending' and f.requester <> $1 order by f.created_at desc`, [me.uid])).rows;
      const acc = (await q(`select ${USERCOLS}, f.accepted_at as at from friendships f join users u on u.id = case when f.lo = $1 then f.hi else f.lo end
          where (f.lo = $1 or f.hi = $1) and f.status = 'accepted' and f.requester = $1 and f.accepted_at > now() - interval '30 days' order by f.accepted_at desc limit 30`, [me.uid])).rows;
      send(res, 200, { incoming: inc.map(u => Object.assign(pub(u), { at: u.at })), accepted: acc.map(u => Object.assign(pub(u), { at: u.at })) }); return true;
    }
    /* ----- Chat-Einstellungen: stumm, leeren ----- */
    if (M === "POST" && (m = /^\\/api\\/chat\\/([\\w-]{1,40})\\/(mute|clear)$/.exec(url))) {
      if (m[2] === "mute") await q(`insert into chat_prefs(uid, other, muted) values($1,$2,$3) on conflict(uid, other) do update set muted = excluded.muted`, [me.uid, m[1], !!b.on]);
      else await q(`insert into chat_prefs(uid, other, cleared_id) values($1,$2,(select coalesce(max(id),0) from messages)) on conflict(uid, other) do update set cleared_id = excluded.cleared_id`, [me.uid, m[1]]);
      send(res, 200, { ok: true }); return true;
    }
    /* ----- Melden ----- */
    if (M === "POST" && url === "/api/reports") {
      if (limited("rep:" + me.uid, 20, 3600e3)) { send(res, 429, { error: "slow_down" }); return true; }
      await q("insert into reports(reporter, target, msg_id, reason) values($1,$2,$3,$4)", [me.uid, clip(String(b.user || ""), 40), /^\\d{1,18}$/.test(String(b.msg || "")) ? b.msg : null, clip(b.reason, 60)]);
      console.log("REPORT", me.uid, "->", b.user, b.reason);
      send(res, 200, { ok: true }); return true;
    }
    /* ----- Push-Abo ----- */
    if (M === "GET" && url === "/api/push/key") { send(res, 200, { key: VAPID ? VAPID.publicKey : null }); return true; }
    if (M === "POST" && url === "/api/push/sub") {
      const sub = b.sub || {};
      if (typeof sub.endpoint !== "string" || !/^https:\\/\\//.test(sub.endpoint) || sub.endpoint.length > 1000 || !sub.keys || typeof sub.keys.p256dh !== "string" || typeof sub.keys.auth !== "string") { send(res, 400, { error: "bad_sub" }); return true; }
      await q(`insert into push_subs(endpoint, uid, keys) values($1,$2,$3) on conflict(endpoint) do update set uid = excluded.uid, keys = excluded.keys`, [sub.endpoint, me.uid, { p256dh: sub.keys.p256dh, auth: sub.keys.auth }]);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "DELETE" && url === "/api/push/sub") { await q("delete from push_subs where uid = $1 and ($2 = '' or endpoint = $2)", [me.uid, String(b.endpoint || "")]); send(res, 200, { ok: true }); return true; }

    /* ----- inbox: friends + last message + unread + stories ----- */''')

# Posteingang: gelöschte/geleerte Chats, stumm
rep('''      const last = (await q(`select distinct on (case when sender = $1 then rcpt else sender end)
          id, sender, rcpt, kind, left(coalesce(body,''), 80) as body, created_at, read_at, meta
          from messages where sender = $1 or rcpt = $1 order by case when sender = $1 then rcpt else sender end, id desc`, [me.uid])).rows;
      const unread = (await q(`select sender, count(*) filter (where kind = 'flash')::int as fl, count(*) filter (where kind <> 'flash')::int as tx
          from messages where rcpt = $1 and read_at is null group by sender`, [me.uid])).rows;''',
'''      const prefs = (await q("select other, muted, cleared_id from chat_prefs where uid = $1", [me.uid])).rows;
      const last = (await q(`select distinct on (case when m.sender = $1 then m.rcpt else m.sender end)
          m.id, m.sender, m.rcpt, m.kind, left(coalesce(m.body,''), 80) as body, m.created_at, m.read_at, m.meta
          from messages m left join chat_prefs p on p.uid = $1 and p.other = case when m.sender = $1 then m.rcpt else m.sender end
          where (m.sender = $1 or m.rcpt = $1) and m.id > coalesce(p.cleared_id, 0)
          order by case when m.sender = $1 then m.rcpt else m.sender end, m.id desc`, [me.uid])).rows;
      const unread = (await q(`select sender, count(*) filter (where kind = 'flash')::int as fl, count(*) filter (where kind <> 'flash' and kind <> 'deleted')::int as tx
          from messages where rcpt = $1 and read_at is null group by sender`, [me.uid])).rows;''')
rep('''          newFlash: un ? un.fl : 0, newText: un ? un.tx : 0,''',
    '''          newFlash: un ? un.fl : 0, newText: un ? un.tx : 0, muted: !!(prefs.find(x => x.other === u.id) || {}).muted,''')

# Chatverlauf: Reaktionen, geleert
rep('''      const rows = (await q(`select id, sender, kind, body, media_id, meta, created_at, read_at, saved from (
          select * from messages where (sender = $1 and rcpt = $2) or (sender = $2 and rcpt = $1) order by id desc limit 80) t order by id`, [me.uid, other])).rows;
      send(res, 200, {
        messages: rows.map(r => ({ id: String(r.id), mine: r.sender === me.uid, kind: r.kind, body: r.body, media: r.kind === "flash" ? (r.meta && r.meta.gone ? "" : "flash") : (r.media_id || ""),
          meta: r.meta, at: r.created_at, read: !!r.read_at, saved: r.saved })),
        typing: (Date.now() - (typing.get(other + ">" + me.uid) || 0)) < 5000
      }); return true;''',
'''      const pr = (await q("select muted, cleared_id from chat_prefs where uid = $1 and other = $2", [me.uid, other])).rows[0] || { muted: false, cleared_id: 0 };
      const rows = (await q(`select id, sender, kind, body, media_id, meta, created_at, read_at, saved from (
          select * from messages where ((sender = $1 and rcpt = $2) or (sender = $2 and rcpt = $1)) and id > $3 order by id desc limit 120) t order by id`, [me.uid, other, pr.cleared_id])).rows;
      const ids = rows.map(r => r.id);
      const rx = ids.length ? (await q("select msg_id, uid, emoji from reactions where msg_id = any($1::bigint[])", [ids])).rows : [];
      send(res, 200, {
        messages: rows.map(r => ({ id: String(r.id), mine: r.sender === me.uid, kind: r.kind, body: r.body, media: r.kind === "flash" ? (r.meta && r.meta.gone ? "" : "flash") : (r.media_id || ""),
          meta: r.meta, at: r.created_at, read: !!r.read_at, saved: r.saved,
          rx: rx.filter(x => String(x.msg_id) === String(r.id)).map(x => ({ e: x.emoji, mine: x.uid === me.uid })) })),
        typing: (Date.now() - (typing.get(other + ">" + me.uid) || 0)) < 5000, muted: pr.muted
      }); return true;''')

# Senden: Outfit, Antwort mit Zitat, Push
rep('''      const kind = ["text", "photo", "voice", "weather"].includes(b.kind) ? b.kind : "text";''',
    '''      const kind = ["text", "photo", "voice", "weather", "outfit"].includes(b.kind) ? b.kind : "text";''')
rep('''      if (kind === "photo" || kind === "voice") {''', '''      if (kind === "photo" || kind === "voice" || kind === "outfit") {''')
rep('''        if (b.meta.reply && typeof b.meta.reply === "object") meta.reply = { text: clip(b.meta.reply.text, 80), kind: clip(b.meta.reply.kind, 12) };''',
    '''        if (b.meta.reply && typeof b.meta.reply === "object") {
          const rid = String(b.meta.reply.id || "");
          if (/^\\d{1,18}$/.test(rid)) {
            const o = (await q("select id, sender, kind, body from messages where id = $1 and ((sender = $2 and rcpt = $3) or (sender = $3 and rcpt = $2))", [rid, me.uid, other])).rows[0];
            if (o) meta.reply = { id: String(o.id), kind: o.kind, text: clip(o.body || "", 80), from: o.sender };
          } else meta.reply = { text: clip(b.meta.reply.text, 80), kind: clip(b.meta.reply.kind, 12) };
        }
        if (kind === "outfit") meta.o = { names: Array.isArray(b.meta.names) ? b.meta.names.slice(0, 12).map(x => clip(String(x), 40)) : [], city: clip(b.meta.city, 60), temp: clip(String(b.meta.temp || ""), 8) };''')
rep('''      typing.delete(me.uid + ">" + other);
      send(res, 200, { id: String(r.id) }); return true;''',
    '''      typing.delete(me.uid + ">" + other);
      const meU = (await q("select nick, first from users where id = $1", [me.uid])).rows[0];
      pushTo(q, other, T => ({ title: nameOf(meU), body: kind === "text" ? clip(body, 120) : T(kind), tag: "chat-" + me.uid, url: "/?chat=" + me.uid }), me.uid);
      send(res, 200, { id: String(r.id) }); return true;''')

# Reaktion
rep('''    if (M === "POST" && url === "/api/typing")''', '''    if (M === "POST" && (m = /^\\/api\\/messages\\/(\\d{1,18})\\/react$/.exec(url))) {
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
      send(res, 200, { ok: true }); return true;
    }
    if (M === "POST" && url === "/api/typing")''')

# Für alle löschen: Platzhalter statt Lücke
rep('''      const r = (await q("delete from messages where id = $1 and sender = $2 returning media_id", [m[1], me.uid])).rows[0];
      if (r) await gcMedia(r.media_id);''',
    '''      const old = (await q("select media_id, kind from messages where id = $1 and sender = $2", [m[1], me.uid])).rows[0];
      if (old && old.kind === "flash") { await q("delete from messages where id = $1", [m[1]]); await gcMedia(old.media_id); }
      else if (old) {
        await q("update messages set kind = 'deleted', body = '', media_id = null, meta = '{}'::jsonb where id = $1", [m[1]]);
        await q("delete from reactions where msg_id = $1", [m[1]]);
        await gcMedia(old.media_id);
      }''')

# Flash: Push
rep('''        if (await isFriend(me.uid, t)) { await q("insert into messages(sender, rcpt, kind, media_id, meta) values($1,$2,'flash',$3,$4)", [me.uid, t, mid, meta]); sent++; }''',
    '''        if (await isFriend(me.uid, t)) { await q("insert into messages(sender, rcpt, kind, media_id, meta) values($1,$2,'flash',$3,$4)", [me.uid, t, mid, meta]); sent++;
          const meU = (await q("select nick, first from users where id = $1", [me.uid])).rows[0];
          pushTo(q, t, T => ({ title: nameOf(meU), body: T("flash"), tag: "chat-" + me.uid, url: "/?chat=" + me.uid }), me.uid); }''')

open(p, 'w', encoding='utf-8').write(s)
print('ok')
