// LOOK GOOD – friends, chat, Flash and stories (all routes need a logged-in user).
// Used by server.js:  const social = require("./social");  await social.init(q);  await social.route(ctx)
"use strict";
const crypto = require("crypto");

const MAX_MEDIA = 7 * 1024 * 1024;           // one photo / video as data URL
const MEDIA_RE = /^data:(image\/(jpeg|png|webp)|video\/(webm|mp4|quicktime)|audio\/(webm|mp4|mpeg|ogg|x-m4a|aac))(;codecs=[^;]+)?;base64,[A-Za-z0-9+/=]+$/;
const typing = new Map();                      // "from>to" -> time
const nid = () => crypto.randomBytes(9).toString("base64url");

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
      at timestamptz not null default now(), primary key(story_id, viewer));`);
}

const pairOf = (a, b) => (a < b ? [a, b] : [b, a]);
const clip = (s, n) => (typeof s === "string" ? s.slice(0, n) : "");
const pub = u => ({ id: u.id, first: u.first || "", last: u.last || "", nick: u.nick || "", pv: u.photo_ver || 0 });
const USERCOLS = "u.id, u.first, u.last, u.nick, u.photo_ver";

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
    if (!/^\/api\/(me\/profile|users|friends|blocks|inbox|chat|messages|flash|stories|media|typing)/.test(url)) return false;
    if (limited("soc:" + me.uid, 600, 60e3)) { send(res, 429, { error: "slow_down" }); return true; }
    let m;

    /* ----- my public profile (name, nickname, photo) ----- */
    if (M === "PUT" && url === "/api/me/profile") {
      const first = clip(b.first, 40).trim(), last = clip(b.last, 40).trim(), nick = clip(b.nick, 30).trim();
      const photo = typeof b.photo === "string" && b.photo.length <= 150000 && (b.photo === "" || /^data:image\/(jpeg|png|webp);base64,/.test(b.photo)) ? b.photo : null;
      const findable = b.vis !== "Niemand";
      if (photo !== null) {
        const old = (await q("select photo from users where id = $1", [me.uid])).rows[0];
        const changed = !old || (old.photo || "") !== photo;
        await q("update users set first=$1,last=$2,nick=$3,findable=$4,photo=$5,photo_ver=photo_ver+$6 where id=$7", [first, last, nick, findable, photo, changed ? 1 : 0, me.uid]);
      } else await q("update users set first=$1,last=$2,nick=$3,findable=$4 where id=$5", [first, last, nick, findable, me.uid]);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "GET" && (m = /^\/api\/users\/([\w-]{1,40})\/photo$/.exec(url))) {
      const r = (await q("select photo, photo_ver from users where id = $1", [m[1]])).rows[0];
      send(res, 200, { photo: (r && r.photo) || "", pv: r ? r.photo_ver : 0 }); return true;
    }

    /* ----- search ----- */
    if (M === "GET" && url === "/api/users/search") {
      const t = clip(qs.get("q") || "", 40).trim().toLowerCase().replace(/[\\%_]/g, c => "\\" + c);
      if (t.length < 2) { send(res, 200, { users: [] }); return true; }
      const rows = (await q(`select ${USERCOLS} from users u where u.id <> $1 and u.findable
          and (lower(coalesce(u.first,'') || ' ' || coalesce(u.last,'')) like $2 or lower(coalesce(u.nick,'')) like $2 or lower(coalesce(u.last,'') || ' ' || coalesce(u.first,'')) like $2)
          and not exists(select 1 from blocks k where (k.blocker = $1 and k.blocked = u.id) or (k.blocker = u.id and k.blocked = $1))
          order by u.first limit 20`, [me.uid, "%" + t + "%"])).rows;
      const out = [];
      for (const u of rows) out.push(Object.assign(pub(u), { rel: await relation(me.uid, u.id) }));
      send(res, 200, { users: out }); return true;
    }

    /* ----- friends ----- */
    if (M === "POST" && url === "/api/friends/request") {
      const to = String(b.to || ""); if (to === me.uid) { send(res, 400, { error: "self" }); return true; }
      if (!(await q("select 1 from users where id = $1", [to])).rows.length) { send(res, 404, { error: "no_user" }); return true; }
      const rel = await relation(me.uid, to);
      if (rel === "blocked" || rel === "blockedby") { send(res, 403, { error: "blocked" }); return true; }
      const [lo, hi] = pairOf(me.uid, to);
      if (rel === "none") await q("insert into friendships(lo, hi, requester) values($1,$2,$3) on conflict do nothing", [lo, hi, me.uid]);
      else if (rel === "incoming") await q("update friendships set status = 'accepted' where lo = $1 and hi = $2", [lo, hi]);
      send(res, 200, { rel: await relation(me.uid, to) }); return true;
    }
    if (M === "POST" && (url === "/api/friends/accept" || url === "/api/friends/decline")) {
      const from = String(b.from || ""), [lo, hi] = pairOf(me.uid, from);
      if (url.endsWith("accept")) await q("update friendships set status = 'accepted' where lo = $1 and hi = $2 and requester = $3 and status = 'pending'", [lo, hi, from]);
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

    /* ----- inbox: friends + last message + unread + stories ----- */
    if (M === "GET" && url === "/api/inbox") {
      const fr = (await q(`select ${USERCOLS}, f.status, f.requester from friendships f
          join users u on u.id = case when f.lo = $1 then f.hi else f.lo end
          where (f.lo = $1 or f.hi = $1) and not exists(select 1 from blocks k where (k.blocker = $1 and k.blocked = u.id) or (k.blocker = u.id and k.blocked = $1))`, [me.uid])).rows;
      const last = (await q(`select distinct on (case when sender = $1 then rcpt else sender end)
          id, sender, rcpt, kind, left(coalesce(body,''), 80) as body, created_at, read_at, meta
          from messages where sender = $1 or rcpt = $1 order by case when sender = $1 then rcpt else sender end, id desc`, [me.uid])).rows;
      const unread = (await q(`select sender, count(*) filter (where kind = 'flash')::int as fl, count(*) filter (where kind <> 'flash')::int as tx
          from messages where rcpt = $1 and read_at is null group by sender`, [me.uid])).rows;
      const stories = (await q(`select s.owner, count(*)::int as n, max(s.created_at) as latest,
          count(*) filter (where not exists(select 1 from story_views v where v.story_id = s.id and v.viewer = $1))::int as unseen
          from stories s where s.created_at > now() - interval '24 hours' group by s.owner`, [me.uid])).rows;
      const mine = (await q(`select s.id, (select count(*) from story_views v where v.story_id = s.id)::int as views from stories s
          where s.owner = $1 and s.created_at > now() - interval '24 hours' order by s.created_at`, [me.uid])).rows;
      const now = Date.now();
      const friends = [];
      for (const u of fr.filter(r => r.status === "accepted")) {
        const l = last.find(x => (x.sender === me.uid ? x.rcpt : x.sender) === u.id), un = unread.find(x => x.sender === u.id), st = stories.find(x => x.owner === u.id);
        friends.push(Object.assign(pub(u), {
          lm: l ? { id: l.id, mine: l.sender === me.uid, kind: l.kind, body: l.body, at: l.created_at, read: !!l.read_at, gone: !!(l.meta && l.meta.gone) } : null,
          newFlash: un ? un.fl : 0, newText: un ? un.tx : 0,
          typing: (now - (typing.get(u.id + ">" + me.uid) || 0)) < 5000,
          story: st ? { n: st.n, unseen: st.unseen } : null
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
      if (qs.get("open") === "1") await q("update messages set read_at = now() where rcpt = $1 and sender = $2 and read_at is null and kind <> 'flash'", [me.uid, other]);
      const rows = (await q(`select id, sender, kind, body, media_id, meta, created_at, read_at, saved from (
          select * from messages where (sender = $1 and rcpt = $2) or (sender = $2 and rcpt = $1) order by id desc limit 80) t order by id`, [me.uid, other])).rows;
      send(res, 200, {
        messages: rows.map(r => ({ id: String(r.id), mine: r.sender === me.uid, kind: r.kind, body: r.body, media: r.kind === "flash" ? (r.meta && r.meta.gone ? "" : "flash") : (r.media_id || ""),
          meta: r.meta, at: r.created_at, read: !!r.read_at, saved: r.saved })),
        typing: (Date.now() - (typing.get(other + ">" + me.uid) || 0)) < 5000
      }); return true;
    }
    if (M === "POST" && (m = /^\/api\/chat\/([\w-]{1,40})$/.exec(url))) {
      const other = m[1];
      if (limited("msg:" + me.uid, 120, 60e3)) { send(res, 429, { error: "slow_down" }); return true; }
      if (!(await isFriend(me.uid, other))) { send(res, 403, { error: "not_friends" }); return true; }
      const kind = ["text", "photo", "voice", "weather"].includes(b.kind) ? b.kind : "text";
      let body = clip(b.body, 2000), mid = null;
      if (kind === "text" && !body.trim()) { send(res, 400, { error: "empty" }); return true; }
      if (kind === "photo" || kind === "voice") {
        if (typeof b.media !== "string" || b.media.length > MAX_MEDIA || !MEDIA_RE.test(b.media)) { send(res, 400, { error: "bad_media" }); return true; }
        mid = await putMedia(me.uid, b.media);
      }
      const meta = {};
      if (b.meta && typeof b.meta === "object") {
        if (b.meta.reply && typeof b.meta.reply === "object") meta.reply = { text: clip(b.meta.reply.text, 80), kind: clip(b.meta.reply.kind, 12) };
        if (kind === "weather") meta.w = { city: clip(b.meta.city, 60), temp: clip(String(b.meta.temp), 8), cond: clip(b.meta.cond, 40), tip: clip(b.meta.tip, 160) };
        if (kind === "voice") meta.sec = Math.min(120, Math.max(0, +b.meta.sec || 0));
      }
      const r = (await q("insert into messages(sender, rcpt, kind, body, media_id, meta) values($1,$2,$3,$4,$5,$6) returning id", [me.uid, other, kind, body, mid, meta])).rows[0];
      typing.delete(me.uid + ">" + other);
      send(res, 200, { id: String(r.id) }); return true;
    }
    if (M === "POST" && url === "/api/typing") { typing.set(me.uid + ">" + String(b.to || ""), Date.now()); send(res, 200, { ok: true }); return true; }
    if (M === "POST" && (m = /^\/api\/messages\/(\d{1,18})\/(save)$/.exec(url))) {
      await q("update messages set saved = not saved where id = $1 and (sender = $2 or rcpt = $2)", [m[1], me.uid]);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "DELETE" && (m = /^\/api\/messages\/(\d{1,18})$/.exec(url))) {
      const r = (await q("delete from messages where id = $1 and sender = $2 returning media_id", [m[1], me.uid])).rows[0];
      if (r) await gcMedia(r.media_id);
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
      if (typeof b.media !== "string" || b.media.length > MAX_MEDIA || !MEDIA_RE.test(b.media) || /^data:audio/.test(b.media)) { send(res, 400, { error: "bad_media" }); return true; }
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
        if (await isFriend(me.uid, t)) { await q("insert into messages(sender, rcpt, kind, media_id, meta) values($1,$2,'flash',$3,$4)", [me.uid, t, mid, meta]); sent++; }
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
          (select count(*) from story_views v where v.story_id = s.id)::int as views from stories s
          where s.owner = $1 and s.created_at > now() - interval '24 hours' order by s.created_at`, [m[1], me.uid])).rows;
      send(res, 200, { items: rows.map(r => ({ id: r.id, media: r.media_id, meta: r.meta, at: r.created_at, seen: r.seen, views: own ? r.views : undefined })) }); return true;
    }
    if (M === "POST" && (m = /^\/api\/stories\/item\/([\w-]{1,20})\/view$/.exec(url))) {
      const s = (await q("select owner from stories where id = $1", [m[1]])).rows[0];
      if (s && s.owner !== me.uid && (await isFriend(me.uid, s.owner))) await q("insert into story_views(story_id, viewer) values($1,$2) on conflict do nothing", [m[1], me.uid]);
      send(res, 200, { ok: true }); return true;
    }
    if (M === "GET" && (m = /^\/api\/stories\/item\/([\w-]{1,20})\/viewers$/.exec(url))) {
      const rows = (await q(`select ${USERCOLS}, v.at from story_views v join stories s on s.id = v.story_id join users u on u.id = v.viewer
          where v.story_id = $1 and s.owner = $2 order by v.at`, [m[1], me.uid])).rows;
      send(res, 200, { viewers: rows.map(pub) }); return true;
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

module.exports = { init, makeRoute, cleanup };
