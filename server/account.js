/* LOOK GOOD – Konto-Sicherheit (24.12.2026)
   - Geräte: wo bin ich angemeldet (Gerät + Browser, nie die volle Browser-Kennung, nie die IP), einzelnes Gerät oder alle anderen abmelden
   - Hinweis bei neuer Anmeldung: Mitteilung an die anderen Geräte + Hinweis in der App („Das war ich nicht“ = Gerät abmelden)
   - Anmeldemethoden wie bei TikTok: Telefon, E-Mail, Google, Face ID/Passkey verbinden oder entfernen; mindestens eine bleibt immer
   - Konto-Wiederherstellung: Anfrage ohne Anmeldung (wird gespeichert und steht im Server-Log als RECOVERY)
   - Impressum-Angaben kommen aus Umgebungsvariablen (IMPRESSUM_NAME, IMPRESSUM_ADDRESS, IMPRESSUM_EMAIL, IMPRESSUM_PHONE) */
"use strict";
const admin = require("./admin");

async function init(q) {
  await q(`
    alter table sessions add column if not exists device text;
    alter table restores add column if not exists th text;
    alter table push_subs add column if not exists th text;
    create table if not exists login_alerts(
      id bigserial primary key, user_id text not null references users(id) on delete cascade, th text not null,
      device text, created_at timestamptz not null default now(), seen_by text[] not null default '{}');
    create index if not exists login_alerts_user on login_alerts(user_id, created_at);
    create table if not exists recovery(
      id bigserial primary key, name text, username text, contact text not null, text text, created_at timestamptz not null default now(),
      handled boolean not null default false);`);
}

/* „iPhone · Safari“ aus der Browser-Kennung (nur grob, nichts Persönliches) */
function deviceOf(ua) {
  ua = String(ua || "");
  const os = /iPad/.test(ua) || (/Macintosh/.test(ua) && /Mobile\//.test(ua)) ? "iPad" : /iPhone|iPod/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android" :
    /Windows/.test(ua) ? "Windows" : /Mac OS X|Macintosh/.test(ua) ? "Mac" : /CrOS/.test(ua) ? "Chromebook" : /Linux/.test(ua) ? "Linux" : "";
  const app = /Instagram/.test(ua) ? "Instagram" : /musical_ly|TikTok|Bytedance/i.test(ua) ? "TikTok" : /FBAN|FBAV/.test(ua) ? "Facebook" : /Snapchat/.test(ua) ? "Snapchat" : "";
  const br = app ? app : /EdgA?\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /OPR\/|Opera/.test(ua) ? "Opera" : /Firefox|FxiOS/.test(ua) ? "Firefox" :
    /CriOS|Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  return [os, br].filter(Boolean).join(" · ") || "Browser";
}
const sid = th => String(th || "").slice(0, 16);

/* nach jeder Anmeldung: Gerät merken; gab es schon andere Geräte, bekommen diese einen Hinweis */
async function afterLogin(q, req, uid, th, kind, pushTo) {
  const dev = deviceOf(req.headers["user-agent"]);
  await q("update sessions set device = $1 where token_hash = $2", [dev, th]);
  if (kind === "restore") return;
  const others = (await q("select count(*)::int as n from sessions where user_id = $1 and token_hash <> $2", [uid, th])).rows[0].n;
  if (!others) return;
  await q("insert into login_alerts(user_id, th, device) values($1,$2,$3)", [uid, th, dev]);
  await q("delete from login_alerts where user_id = $1 and created_at < now() - interval '30 days'", [uid]);
  if (pushTo) pushTo(q, uid, T => ({ title: T("newlogin"), body: dev + " · " + T("newlogin2"), tag: "login-" + sid(th), url: "/?security=1" }), null, th);
}

/* Gerät abmelden: Sitzung, Merk-Cookie und Mitteilungs-Abo dieses Geräts weg */
async function dropSession(q, uid, th) {
  await q("delete from sessions where user_id = $1 and token_hash = $2", [uid, th]);
  await q("delete from restores where user_id = $1 and th = $2", [uid, th]);
  await q("delete from push_subs where uid = $1 and th = $2", [uid, th]);
}

const LBL = { tel: "Telefonnummer", google: "Google", email: "E-Mail", pk: "Face ID", apple: "Apple" };
async function methodsOf(q, uid) {
  const u = (await q("select login, pw_hash from users where id = $1", [uid])).rows[0] || {};
  const ids = (await q("select key, kind, created_at from identities where user_id = $1 order by created_at", [uid])).rows;
  const out = [];
  for (const r of ids) {
    const t = r.key.slice(0, r.key.indexOf(":")), v = r.key.slice(r.key.indexOf(":") + 1);
    if (t === "tel") out.push({ type: "tel", key: r.key, value: v });
    else if (t === "mail") out.push({ type: r.kind === "google" || (r.kind === "main" && u.login === "Google") ? "google" : "email", key: r.key, value: v });
    else if (t === "pk") out.push({ type: "pk", key: r.key });
    else if (t === "apple") out.push({ type: "apple", key: r.key });
  }
  // kann man damit wirklich wieder rein? (E-Mail nur mit Passwort)
  const can = m => m.type !== "email" || !!u.pw_hash;
  return { list: out, can, hasPw: !!u.pw_hash, login: u.login };
}
async function relabel(q, uid) {
  const M = await methodsOf(q, uid), first = M.list.find(M.can);
  if (first) await q("update users set login = $1 where id = $2", [LBL[first.type], uid]);
}

function route(x) {
  const { q, req, res, url, M, b, send, me, limited, ip, ENV, identity, ownerOf, useCode, pushTo } = x;
  return (async () => {
    /* ----- ohne Anmeldung ----- */
    if (M === "GET" && url === "/api/legal") {
      const v = k => String(ENV[k] || "").trim().slice(0, 400);
      send(res, 200, { name: v("IMPRESSUM_NAME"), address: v("IMPRESSUM_ADDRESS"), email: v("IMPRESSUM_EMAIL"), phone: v("IMPRESSUM_PHONE") }); return true;
    }
    if (M === "POST" && url === "/api/recovery") {
      if (limited("rec:" + ip, 3, 3600e3)) { send(res, 429, { error: "slow_down" }); return true; }
      const s = (k, n) => String(b[k] || "").trim().slice(0, n);
      const r = { name: s("name", 80), username: s("username", 40).replace(/^@/, ""), contact: s("contact", 120), text: s("text", 1500) };
      if (r.contact.length < 5 || r.text.length < 10) { send(res, 400, { error: "too_short" }); return true; }
      const id = (await q("insert into recovery(name, username, contact, text) values($1,$2,$3,$4) returning id", [r.name, r.username, r.contact, r.text])).rows[0].id;
      console.log("RECOVERY " + id); admin.notify(q, "Konto-Wiederherstellung", "Neue Anfrage" + (r.username ? " von @" + r.username : ""));
      send(res, 200, { ok: true }); return true;
    }
    if (!me) return false;
    let m;
    /* ----- Geräte ----- */
    if (M === "GET" && url === "/api/me/sessions") {
      const r = (await q("select token_hash, device, created_at, last_seen from sessions where user_id = $1 order by last_seen desc limit 50", [me.uid])).rows;
      send(res, 200, { list: r.map(s => ({ id: sid(s.token_hash), device: s.device || "", created_at: s.created_at, last_seen: s.last_seen, current: s.token_hash === me.th })) }); return true;
    }
    if (M === "POST" && url === "/api/me/sessions/others") {
      const r = (await q("select token_hash from sessions where user_id = $1 and token_hash <> $2", [me.uid, me.th])).rows;
      for (const s of r) await dropSession(q, me.uid, s.token_hash);
      await q("delete from restores where user_id = $1 and (th is null or th <> $2)", [me.uid, me.th]);
      await q("delete from push_subs where uid = $1 and th is not null and th <> $2", [me.uid, me.th]);
      console.log("SECURITY logout_others " + JSON.stringify({ uid: me.uid, n: r.length }));
      send(res, 200, { ok: true, n: r.length }); return true;
    }
    if ((m = /^\/api\/me\/sessions\/([\w-]{16})$/.exec(url)) && M === "DELETE") {
      const s = (await q("select token_hash from sessions where user_id = $1 and left(token_hash, 16) = $2", [me.uid, m[1]])).rows[0];
      if (!s) { send(res, 404, { error: "not_found" }); return true; }
      if (s.token_hash === me.th) { send(res, 400, { error: "current" }); return true; }
      await dropSession(q, me.uid, s.token_hash);
      console.log("SECURITY logout_device " + JSON.stringify({ uid: me.uid }));
      send(res, 200, { ok: true }); return true;
    }
    /* ----- Hinweis bei neuer Anmeldung ----- */
    if (M === "GET" && url === "/api/me/alerts") {
      const r = (await q(`select a.id, a.th, a.device, a.created_at, s.token_hash is not null as active from login_alerts a left join sessions s on s.token_hash = a.th
        where a.user_id = $1 and a.th <> $2 and not ($2 = any(a.seen_by)) and a.created_at > now() - interval '14 days'
        and a.created_at > (select created_at from sessions where token_hash = $2) order by a.id desc limit 5`, [me.uid, me.th])).rows;
      send(res, 200, { list: r.map(a => ({ id: String(a.id), sid: sid(a.th), device: a.device || "", at: a.created_at, active: a.active })) }); return true;
    }
    if (M === "POST" && url === "/api/me/alerts/seen") {
      await q("update login_alerts set seen_by = array_append(seen_by, $2) where user_id = $1 and not ($2 = any(seen_by))", [me.uid, me.th]);
      send(res, 200, { ok: true }); return true;
    }
    /* ----- Anmeldemethoden ----- */
    if (M === "GET" && url === "/api/me/methods") {
      const R = await methodsOf(q, me.uid), capable = R.list.filter(R.can).length;
      send(res, 200, { hasPw: R.hasPw, login: R.login, list: R.list.map(x => ({ type: x.type, value: x.value || "", key: x.key, removable: !(R.can(x) && capable <= 1) })) }); return true;
    }
    if (M === "POST" && url === "/api/me/methods/remove") {
      const R = await methodsOf(q, me.uid), key = String(b.key || "");
      const pick = b.type === "pk" ? R.list.filter(x => x.type === "pk") : R.list.filter(x => x.key === key);
      if (!pick.length) { send(res, 404, { error: "not_found" }); return true; }
      const left = R.list.filter(x => !pick.includes(x) && R.can(x));
      if (!left.length) { send(res, 409, { error: "last_method" }); return true; }
      for (const x of pick) {
        await q("delete from identities where user_id = $1 and key = $2", [me.uid, x.key]);
        if (x.type === "pk") await q("delete from passkeys where user_id = $1 and id = $2", [me.uid, x.key.slice(3)]).catch(() => {});
      }
      await relabel(q, me.uid);
      console.log("SECURITY method_removed " + JSON.stringify({ uid: me.uid, type: pick[0].type }));
      send(res, 200, { ok: true }); return true;
    }
    // Telefonnummer verbinden oder ändern (mit SMS-Code); die alte Nummer ist danach frei
    if (M === "POST" && url === "/api/me/methods/phone") {
      const id = await identity({ method: "phone", phone: b.phone }), o = await ownerOf(id.key);
      if (o && o.id !== me.uid) { send(res, 409, { error: "exists" }); return true; }
      if (o) { send(res, 200, { ok: true }); return true; }
      if (!(await useCode(id.target, b.code))) { send(res, 401, { error: "bad_code" }); return true; }
      if (x.bannedId && await x.bannedId(id.key)) { send(res, 403, { error: "banned_id" }); return true; }
      const old = (await q("select key from identities where user_id = $1 and key like 'tel:%'", [me.uid])).rows;
      await q("insert into identities(key, user_id, kind) values($1,$2,'phone')", [id.key, me.uid]);
      for (const r of old) await q("delete from identities where user_id = $1 and key = $2", [me.uid, r.key]);
      await relabel(q, me.uid);
      console.log("SECURITY phone_changed " + JSON.stringify({ uid: me.uid }));
      send(res, 200, { ok: true }); return true;
    }
    // Google verbinden (echtes Google-Fenster)
    if (M === "POST" && url === "/api/me/methods/google") {
      const id = await identity({ method: "google", accessToken: b.accessToken, idToken: b.idToken }), o = await ownerOf(id.key);
      if (o && o.id !== me.uid) { send(res, 409, { error: "exists" }); return true; }
      if (o) await q("update identities set kind = 'google' where key = $1 and kind <> 'main'", [id.key]);
      else await q("insert into identities(key, user_id, kind) values($1,$2,'google')", [id.key, me.uid]);
      send(res, 200, { ok: true }); return true;
    }
    return false;
  })();
}

module.exports = { init, route, afterLogin, dropSession, deviceOf };
