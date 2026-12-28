// LOOK GOOD – Sicherung (28.12.2026): die ganze Datenbank als EINE verschlüsselte Datei, zum Herunterladen im Kontrollsystem.
//  - verschlüsselt mit einem Passwort, das nur der Inhaber kennt (scrypt + AES-256-GCM). Ohne Passwort ist die Datei wertlos.
//  - läuft Zeile für Zeile durch (wenig Speicher), alle Tabellen aus demselben Moment.
//  - Zurückholen geht nur in eine LEERE Datenbank (keine Konten) – so kann niemand echte Daten überschreiben. Es zählt ganz oder gar nicht:
//    erst wenn die Datei vollständig und unverändert ist, wird gespeichert. Damit klappt auch ein Umzug (z. B. nach Frankfurt).
//  Nicht enthalten: Zugänge zum Kontrollsystem und Einmal-Codes.
"use strict";
const crypto = require("crypto"), zlib = require("zlib");
const { Readable } = require("stream"), { pipeline } = require("stream/promises");
const MAGIC = "LGBK1", SKIP = /^(admin_|codes$)/, BATCH = 1 << 20;
const key = (pw, salt) => crypto.scryptSync(String(pw), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 << 20 });
const id = s => '"' + String(s).replace(/"/g, '""') + '"';

/* Tabellen in der Reihenfolge, in der sie eingefügt werden dürfen (erst Konten, dann alles, was darauf zeigt) */
async function tables(c) {
  const all = (await c.query("select table_name as t from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by 1")).rows.map(r => r.t).filter(t => !SKIP.test(t));
  const fk = (await c.query("select a.relname as t, b.relname as p from pg_constraint k join pg_class a on a.oid = k.conrelid join pg_class b on b.oid = k.confrelid where k.contype = 'f' and a.relnamespace = 'public'::regnamespace")).rows;
  const out = [], left = new Set(all);
  while (left.size) {
    const n = [...left].filter(t => !fk.some(f => f.t === t && f.p !== t && left.has(f.p)));
    if (!n.length) throw new Error("tables");
    for (const t of n) { out.push(t); left.delete(t); }
  }
  return out;
}
async function* rows(c, st) {
  const T = await tables(c);
  yield JSON.stringify({ lookgood: 1, at: new Date().toISOString(), tables: T }) + "\n";
  for (const t of T) {
    await c.query(`declare bk no scroll cursor for select row_to_json(x)::text as j from ${id(t)} x`);
    let n = 1;
    for (;;) {
      const r = (await c.query("fetch " + n + " from bk")).rows; if (!r.length) break;
      let size = 0; for (const x of r) { size += x.j.length; st.n++; yield t + "\t" + x.j + "\n"; }
      n = size > BATCH ? Math.max(1, n >> 1) : Math.min(500, n * 2);                       // große Zeilen (Fotos) einzeln, kleine in Bündeln
    }
    await c.query("close bk");
  }
  yield JSON.stringify({ end: true, rows: st.n }) + "\n";
}
async function dump(pool, pw, out) {
  const c = await pool.connect(), st = { n: 0 };
  try {
    await c.query("begin isolation level repeatable read read only");
    const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12), ci = crypto.createCipheriv("aes-256-gcm", key(pw, salt), iv);
    await pipeline(Readable.from(rows(c, st)), zlib.createGzip({ level: 6 }), async function* (src) {
      yield Buffer.concat([Buffer.from(MAGIC), salt, iv]); for await (const b of src) yield ci.update(b);
      yield ci.final(); yield ci.getAuthTag();
    }, out);
    return st.n;
  } finally { await c.query("rollback").catch(() => {}); c.release(); }
}

const bad = (error, code) => Object.assign(new Error(error), { bk: error, code: code || 400 });
async function restore(pool, pw, src) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("lock table users in exclusive mode");
    if ((await c.query("select 1 from users limit 1")).rows.length) throw bad("not_empty", 409);
    // Kopf lesen, entschlüsseln, entpacken
    let head = Buffer.alloc(0), de = null, tail = Buffer.alloc(0);
    async function* open(s) {
      for await (let b of s) {
        if (!de) {
          head = Buffer.concat([head, b]); if (head.length < 33) continue;
          if (head.subarray(0, 5).toString() !== MAGIC) throw bad("bad_file");
          de = crypto.createDecipheriv("aes-256-gcm", key(pw, head.subarray(5, 21)), head.subarray(21, 33)); b = head.subarray(33);
        }
        b = Buffer.concat([tail, b]); if (b.length <= 16) { tail = b; continue; }
        tail = b.subarray(b.length - 16); yield de.update(b.subarray(0, b.length - 16));
      }
      if (!de || tail.length !== 16) throw bad("bad_file");
      de.setAuthTag(tail); try { yield de.final(); } catch (e) { throw bad("wrong_password", 401); }
    }
    const have = await tables(c), cols = {};
    for (const r of (await c.query("select table_name as t, column_name as c from information_schema.columns where table_schema = 'public'")).rows) (cols[r.t] = cols[r.t] || new Set()).add(r.c);
    let first = null, end = null, n = 0, buf = "", cur = "", pack = [], size = 0;
    const flush = async () => {
      if (!pack.length) return;
      const L = Object.keys(JSON.parse(pack[0])).filter(k => cols[cur].has(k)).map(id).join(", ");
      await c.query(`insert into ${id(cur)}(${L}) select ${L} from json_populate_recordset(null::${id(cur)}, $1::json)`, ["[" + pack.join(",") + "]"]); pack = []; size = 0;
    };
    const line = async s => {
      if (!first) {
        try { first = JSON.parse(s); } catch (e) { throw bad("wrong_password", 401); } if (first.lookgood !== 1) throw bad("bad_file");
        for (const t of have.slice().reverse()) await c.query("delete from " + id(t)); return;       // z. B. Push-Schlüssel, die der neue Server schon angelegt hat
      }
      if (s[0] === "{") { end = JSON.parse(s); return; }
      const i = s.indexOf("\t"), t = s.slice(0, i); n++;
      if (!have.includes(t)) return;                                                               // Tabelle gibt es in dieser Version nicht mehr
      if (t !== cur) { await flush(); cur = t; }
      pack.push(s.slice(i + 1)); size += s.length; if (size > 2 * BATCH || pack.length >= 500) await flush();
    };
    const dec = new (require("string_decoder").StringDecoder)("utf8");
    try {
      await pipeline(src, open, zlib.createGunzip(), async function (s) {
        for await (const b of s) { buf += dec.write(b); let i, a = 0; while ((i = buf.indexOf("\n", a)) >= 0) { await line(buf.slice(a, i)); a = i + 1; } if (a) buf = buf.slice(a); }
      });
    } catch (e) { throw e.bk ? e : /^Z_|incorrect|header|unexpected end/i.test((e.code || "") + " " + e.message) ? bad("wrong_password", 401) : e; }
    await flush();
    if (!end || end.rows !== n) throw bad("bad_file");
    // Zähler (id) hinter die höchste vergebene Nummer stellen
    for (const r of (await c.query("select table_name as t, column_name as c from information_schema.columns where table_schema = 'public' and column_default like 'nextval%'")).rows)
      if (have.includes(r.t)) await c.query(`select setval(pg_get_serial_sequence($1, $2), greatest((select coalesce(max(${id(r.c)}), 0) from ${id(r.t)}), 1))`, ["public." + id(r.t), r.c]);
    await c.query("commit");
    return { rows: n, at: first.at, users: (await c.query("select count(*)::int as n from users")).rows[0].n };
  } catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); }
}
module.exports = { dump, restore };
