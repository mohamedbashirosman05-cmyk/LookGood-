# Suche wie bei großen Apps (5.12.2026): Benutzername zuerst, dann Leute mit gemeinsamen Freunden; Vorschläge.
# Aufruf: python3 patch_search.py server/social.js
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
a = s.index('    if (M === "GET" && url === "/api/users/search") {')
b = s.index('      send(res, 200, { users: out }); return true;\n    }\n', a) + len('      send(res, 200, { users: out }); return true;\n    }\n')
new = r'''    if (M === "GET" && url === "/api/users/search") {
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
'''
s = s[:a] + new + s[b:]
open(p, 'w', encoding='utf-8').write(s); print('ok')
