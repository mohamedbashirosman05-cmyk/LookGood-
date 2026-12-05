# Server v3 (5.12.2026 Nacht): neuer Grundlook (schwarzes Studio, Shorts), Drehen direkt ohne Grün, Grund-Drehvideos,
# Kleidungsstück per KI freistellen + Art erkennen (/api/tryon/item). Aufruf: python3 patch_v3_server.py server/tryon.js
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
rep('''const IMG_RE = /^data:(image\\/(png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/;''',
'''const IMG_RE = /^data:(image\\/(png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/;
// Charaktere im neuen Look (schwarzes Studio mit Lichtleisten): stehen in chars/look.json
let LOOK = {}; try { LOOK = JSON.parse(fs.readFileSync(path.join(__dirname, "chars", "look.json"), "utf8")); } catch (e) {}
const isNew = c => !!LOOK[c];
const ITEM_PER_USER_DAY = +process.env.ITEM_PER_USER_DAY || 40;
const itemN = new Map();
const CATSUB = { tops: ["T-Shirts", "Hoodies", "Pullover", "Longsleeves", "Tanktops", "Hemden"], bottoms: ["Jeans", "Jogginghosen", "Stoffhosen", "Shorts", "Röcke"],
  shoes: ["Sneaker", "Stiefel", "Sandalen"], outer: ["Jacken", "Mäntel", "Winterjacken", "Westen"], acc: ["Caps", "Mützen", "Schals", "Gürtel"], socks: ["Socken"],
  jewelry: ["Ketten", "Armbänder", "Ohrringe", "Ringe"], watch: ["Uhren"], glasses: ["Brillen", "Sonnenbrillen"], bags: ["Rucksäcke", "Umhängetaschen", "Handtaschen"], under: ["Unterwäsche"] };''')
rep('''      created_at timestamptz not null default now(), primary key(user_id, key));`);''',
'''      created_at timestamptz not null default now(), primary key(user_id, key));
    create table if not exists base_turns(char text primary key, data text not null, created_at timestamptz not null default now());`);''')
rep('''case "tops": return `the top (${s || "top"}) – it replaces the white T-shirt`;''', '''case "tops": return `the top (${s || "top"}) – it replaces whatever the person wears on the upper body`;''')
rep('''case "bottoms": return `the bottoms (${s || "trousers"}) – they replace the grey trousers`;''', '''case "bottoms": return `the bottoms (${s || "trousers"}) – they replace the shorts or trousers the person wears`;''')
rep('''case "shoes": return `the shoes (${s || "shoes"}) – they replace the white sneakers`;''', '''case "shoes": return `the shoes (${s || "shoes"}) – worn on the feet`;''')
rep('''Dress the person from the first image in exactly these items. Anything not listed stays as in the first image (white T-shirt, charcoal trousers, white sneakers).
Keep EVERYTHING else identical: the same person (face, hair, skin tone, body shape), the same pose, the same camera framing and size in the frame, the same lighting and the same plain studio background.''',
'''Dress the person from the first image in exactly these items. Anything not listed stays exactly as in the first image.
Keep EVERYTHING else identical: the same person (face, hair, skin tone, body shape), the same pose, the same camera framing and size in the frame, the same lighting and exactly the same studio background (do not change the background in any way).''')
rep('''async function video(greenDataUrl) {
  const m = IMG_RE.exec(greenDataUrl);
  const body = { model: VIDEO_MODEL, input: [{ type: "image", data: m[3], mime_type: m[1] }, { type: "text", text: TURN }],''',
'''const TURN_STUDIO = "A 6-second fashion turntable video made from this photo. The person stands on the spot and slowly turns the whole body around exactly once, 360 degrees, in one smooth continuous rotation at constant speed: front, one side, back, the other side, and ends facing the camera again exactly like the first frame. Arms relaxed at the sides, feet turning in small steps, calm neutral face. The clothes and hair move naturally with the turn (fabric folds, loose parts swing slightly). Keep the same person, the same clothes and shoes, the same lighting. The camera is completely static, locked off, same framing; the whole body from hair to feet stays visible. The background stays exactly the same black studio with the two vertical white light strips standing still at the same place the whole time; only the person moves. No text, no music, no talking.";
async function video(greenDataUrl, text) {
  const m = IMG_RE.exec(greenDataUrl);
  const body = { model: VIDEO_MODEL, input: [{ type: "image", data: m[3], mime_type: m[1] }, { type: "text", text: text || TURN }],''')
rep('''  if (!r.ok || d.error) { console.error("Video error:", r.status, JSON.stringify(d).slice(0, 400)); throw { code: r.status === 429 ? 429 : 502, error: r.status === 429 ? "ai_busy" : "ai_failed" }; }''',
'''  if (!r.ok || d.error) { console.error("Video error:", r.status, JSON.stringify(d).slice(0, 400));
    if (d.error && /prohibited/.test(String(d.error.code || "") + String(d.error.message || ""))) throw { code: 422, error: "blocked" };
    throw { code: r.status === 429 ? 429 : 502, error: r.status === 429 ? "ai_busy" : "ai_failed" }; }''')
# view(): Grund-Drehvideo und direkter Weg für den neuen Look
rep('''  const vk = viewKey(char, items), tk = items.length ? keyOf(char, items) : "";''',
'''  const vk = viewKey(char, items), tk = items.length ? keyOf(char, items) : "";
  const direct = isNew(char) && url === "/api/tryon/turn";
  // Grund-Drehvideo (ohne Outfit): für alle gleich – Datei chars/turn_<c>.mp4 oder einmal erzeugt und für alle gespeichert
  if (!items.length && url === "/api/tryon/turn") {
    const f = path.join(__dirname, "chars", "turn_" + char + ".mp4");
    if (fs.existsSync(f)) { if (!base["t_" + char]) base["t_" + char] = fs.readFileSync(f).toString("base64"); send(res, 200, { video: "data:video/mp4;base64," + base["t_" + char], key: vk, cached: true }); return true; }
    const g = (await q("select data from base_turns where char = $1", [char])).rows[0];
    if (g) { send(res, 200, { video: g.data, key: vk, cached: true }); return true; }
  }
  if (direct) {
    let src = "data:image/jpeg;base64," + charImg(char);
    if (items.length) {
      const hit = (await q("select data from tryons where user_id = $1 and key = $2", [me.uid, tk])).rows[0];
      if (!hit) { send(res, 409, { error: "try_first" }); return true; }
      src = hit.data;
    }
    const hitV = items.length && (await q("select data from turns where user_id = $1 and key = $2", [me.uid, vk])).rows[0];
    if (hitV) { send(res, 200, { video: hitV.data, key: vk, cached: true }); return true; }
    const n = (await q("select count(*)::int as n from turns where user_id = $1 and created_at > now() - interval '24 hours'", [me.uid])).rows[0].n;
    if (n >= TURN_PER_USER_DAY || turnN >= TURN_DAILY_MAX) { send(res, 429, { error: "limit" }); return true; }
    turnN++;
    const vid = await video(src, TURN_STUDIO);
    if (!items.length) await q("insert into base_turns(char, data) values($1,$2) on conflict(char) do nothing", [char, vid]);
    else {
      await q("insert into turns(user_id, key, data) values($1,$2,$3) on conflict(user_id, key) do update set data = excluded.data, created_at = now()", [me.uid, vk, vid]);
      await q("delete from turns where user_id = $1 and key not in (select key from turns where user_id = $1 order by created_at desc limit 8)", [me.uid]);
    }
    send(res, 200, { video: vid, key: vk, cached: false }); return true;
  }''')
rep('''  const vid = await video(green.data);
  await q("insert into turns(user_id, key, data) values($1,$2,$3) on conflict(user_id, key) do update set data = excluded.data, created_at = now()", [me.uid, vk, vid]);''',
'''  const vid = await video(green.data);
  if (!items.length) await q("insert into base_turns(char, data) values($1,$2) on conflict(char) do nothing", [char, vid]);
  await q("insert into turns(user_id, key, data) values($1,$2,$3) on conflict(user_id, key) do update set data = excluded.data, created_at = now()", [me.uid, vk, vid]);''')
# Kleidungsstück freistellen + erkennen
rep('''// POST /api/tryon {char, items:[{id, cat, sub, name, img}]}  → {img, key, cached}''',
'''// POST /api/tryon/item {img, cat} → sauberes Produktfoto (weißer Grund) + erkannte Kategorie/Art
async function item(q, b, me, send, res) {
  const img = String(b.img || "");
  const m = IMG_RE.exec(img);
  if (!m || img.length > 4e6) { send(res, 400, { error: "bad_image" }); return true; }
  const d = new Date().toISOString().slice(0, 10), u = itemN.get(me.uid) || { d, n: 0 };
  if (u.d !== d) { u.d = d; u.n = 0; }
  if (u.n >= ITEM_PER_USER_DAY) { send(res, 429, { error: "limit" }); return true; }
  u.n++; itemN.set(me.uid, u);
  const text = `This phone photo shows ONE piece of clothing, footwear or an accessory.
Step 1: write exactly one line of JSON and nothing else: {"cat": "<one of ${Object.keys(CATSUB).join(", ")}>", "sub": "<the best matching type, copied exactly from this list: ${JSON.stringify(CATSUB)}>", "ok": <true if the photo really shows a wearable item, otherwise false>}
Step 2: create a clean e-commerce product photo of exactly this item: only the item, centred, seen from the front, neatly laid flat (shoes, bags and caps standing, slightly turned), filling about 80% of a square frame, on a perfectly flat, pure white background (#FFFFFF). No shadow, no floor, no surface, no hands, no hanger, no mannequin, no body, no packaging, no other objects, no text.
Keep the item 100% identical to the photo: exact colours and shade, fabric and texture, print, logo, lettering, buttons, zips, seams, wash and proportions. Do not invent, beautify or change anything about the item.`;
  const body = { contents: [{ role: "user", parts: [{ inline_data: { mime_type: m[1], data: m[3] } }, { text }] }],
    generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: "1:1", imageSize: "1K" } } };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": KEY }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { console.error("Gemini item error:", r.status, JSON.stringify(j).slice(0, 300)); send(res, r.status === 429 ? 429 : 502, { error: r.status === 429 ? "ai_busy" : "ai_failed" }); return true; }
  const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
  let info = {};
  for (const p of parts) if (p.text) { const mm = p.text.match(/\\{[^{}]*\\}/); if (mm) { try { info = JSON.parse(mm[0]); } catch (e) {} break; } }
  const ip = parts.find(x => x.inlineData || x.inline_data), id = ip && (ip.inlineData || ip.inline_data);
  const cat = CATSUB[info.cat] ? info.cat : "", sub = cat && CATSUB[cat].includes(info.sub) ? info.sub : (cat ? CATSUB[cat][0] : "");
  send(res, 200, { img: id ? "data:" + (id.mimeType || id.mime_type || "image/png") + ";base64," + id.data : "", cat, sub, ok: info.ok !== false });
  return true;
}

// POST /api/tryon {char, items:[{id, cat, sub, name, img}]}  → {img, key, cached}''')
rep('''  if (M !== "POST" || !/^\\/api\\/tryon(\\/(green|turn))?$/.test(url)) return false;
  if (!KEY) { send(res, 503, { error: "no_ai" }); return true; }''',
'''  if (M !== "POST" || !/^\\/api\\/tryon(\\/(green|turn|item))?$/.test(url)) return false;
  if (!KEY) { send(res, 503, { error: "no_ai" }); return true; }
  if (url === "/api/tryon/item") return item(q, b, me, send, res);''')
rep('''module.exports = { init, route, enabled: () => !!KEY, model: MODEL };''', '''module.exports = { init, route, enabled: () => !!KEY, model: MODEL, look: () => LOOK };''')
open(p, 'w', encoding='utf-8').write(s); print('ok')
