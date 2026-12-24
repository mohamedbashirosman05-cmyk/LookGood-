// LOOK GOOD – Anprobe: Kleidung aus der eigenen Garderobe auf den Foto-Charakter (Google Gemini Bild-KI).
// Benötigt die Umgebungsvariable GEMINI_API_KEY (nie in den Code schreiben).
// Optional: GEMINI_IMAGE_MODEL (Standard gemini-3.1-flash-image), TRYON_PER_USER_DAY (Standard 25), TRYON_DAILY_MAX (Standard 300),
//           ITEM_PER_USER_DAY (Standard 40), ITEM_DAILY_MAX (Standard 300 – Produktfotos aller Nutzer zusammen pro Tag).
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const KEY = process.env.GEMINI_API_KEY || "";
const MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image";
const PER_USER_DAY = +process.env.TRYON_PER_USER_DAY || 25;
const VIDEO_MODEL = process.env.GEMINI_VIDEO_MODEL || "gemini-omni-1.1-flash";
const TURN_PER_USER_DAY = +process.env.TURN_PER_USER_DAY || 3;   // 360°-Videos kosten ca. 0,60 € pro Stück
const TURN_DAILY_MAX = +process.env.TURN_DAILY_MAX || 30;
const ALL_DAY = +process.env.TRYON_DAILY_MAX || 300;
const CHARS = ["m1", "m2", "m3", "m4", "m5", "m6", "w1", "w2", "w3", "w4", "w5", "w6"];
const IMG_RE = /^data:(image\/(png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/;
// Charaktere im neuen Look (schwarzes Studio mit Lichtleisten): stehen in chars/look.json
let LOOK = {}; try { LOOK = JSON.parse(fs.readFileSync(path.join(__dirname, "chars", "look.json"), "utf8")); } catch (e) {}
const isNew = c => !!LOOK[c];
const ITEM_PER_USER_DAY = +process.env.ITEM_PER_USER_DAY || 40;
const ITEM_DAILY_MAX = +process.env.ITEM_DAILY_MAX || 300;   // alle Nutzer zusammen pro Tag (Kostenbremse, ca. 6–7 ct pro Foto)
const itemN = new Map();
let itemDay = "", itemAll = 0;
const CATSUB = { tops: ["T-Shirts", "Hoodies", "Pullover", "Longsleeves", "Tanktops", "Hemden"], bottoms: ["Jeans", "Jogginghosen", "Stoffhosen", "Shorts", "Röcke"],
  dresses: ["Kleider", "Jumpsuits"],
  shoes: ["Sneaker", "Stiefel", "Sandalen"], outer: ["Jacken", "Mäntel", "Winterjacken", "Westen"], acc: ["Caps", "Mützen", "Schals", "Gürtel"], socks: ["Socken"],
  jewelry: ["Ketten", "Armbänder", "Ohrringe", "Ringe"], watch: ["Uhren"], glasses: ["Brillen", "Sonnenbrillen"], bags: ["Rucksäcke", "Umhängetaschen", "Handtaschen"], under: ["Unterwäsche"] };
const base = {};
let today = "", todayN = 0, turnN = 0;

function charImg(c) { if (!base[c]) base[c] = fs.readFileSync(path.join(__dirname, "chars", c + ".jpg")).toString("base64"); return base[c]; }

async function init(q) {
  await q(`create table if not exists tryons(
    user_id text not null references users(id) on delete cascade, key text not null, data text not null,
    created_at timestamptz not null default now(), primary key(user_id, key));
    create table if not exists turns(
      user_id text not null references users(id) on delete cascade, key text not null, data text not null,
      created_at timestamptz not null default now(), primary key(user_id, key));
    create table if not exists base_turns(char text primary key, data text not null, created_at timestamptz not null default now());`);
}

// Kategorie und Art (deutsch in der App) → Beschreibung für die Bild-KI
const SUB = { "T-Shirts": "T-shirt", "Hoodies": "hoodie", "Pullover": "sweater", "Longsleeves": "long-sleeve top", "Tanktops": "tank top", "Hemden": "shirt",
  "Jeans": "jeans", "Jogginghosen": "joggers", "Stoffhosen": "trousers", "Shorts": "shorts", "Röcke": "skirt", "Kleider": "dress", "Jumpsuits": "jumpsuit",
  "Sneaker": "sneakers", "Stiefel": "boots", "Sandalen": "sandals", "Jacken": "jacket", "Mäntel": "coat", "Winterjacken": "winter jacket", "Westen": "vest",
  "Caps": "cap", "Mützen": "beanie", "Schals": "scarf", "Gürtel": "belt", "Socken": "socks", "Ketten": "necklace", "Armbänder": "bracelet", "Ohrringe": "earrings", "Ringe": "ring",
  "Uhren": "watch", "Brillen": "glasses", "Sonnenbrillen": "sunglasses", "Rucksäcke": "backpack", "Umhängetaschen": "crossbody bag", "Handtaschen": "handbag" };
// eigene Kleidungsarten (Suche „Art hinzufügen“): englischer Name kommt als it.kind
const kindOf = it => String(it.kind || "").replace(/[^A-Za-z0-9 '(),.-]/g, "").slice(0, 60);
function role(it) {
  const s = SUB[it.sub] || kindOf(it);
  switch (it.cat) {
    case "tops": return `the top (${s || "top"}) – it replaces whatever the person wears on the upper body`;
    case "dresses": return `a one-piece garment (${s || "dress"}) – it replaces both the top and the trousers the person wears`;
    case "outer": return `outerwear (${s || "jacket"}) – worn over the top, open or closed as it looks best`;
    case "bottoms": return `the bottoms (${s || "trousers"}) – they replace the shorts or trousers the person wears`;
    case "shoes": return `the shoes (${s || "shoes"}) – worn on the feet`;
    case "acc": return it.sub === "Caps" || it.sub === "Mützen" ? `headwear (${s}) – worn on the head` : it.sub === "Schals" ? "a scarf – worn around the neck" : it.sub === "Gürtel" ? "a belt – worn in the trousers" : `an accessory (${s || "accessory"})`;
    case "glasses": return `${s || "glasses"} – worn on the face`;
    case "watch": return "a watch – worn on the left wrist";
    case "jewelry": return `jewellery (${s || "jewellery"}) – worn where it belongs`;
    case "bags": return `a bag (${s || "bag"}) – carried naturally (on the shoulder or in one hand) without changing the pose much`;
    case "socks": return "socks – only visible if the shoes and trousers show them";
    default: return "a clothing item";
  }
}
function prompt(items) {
  const lines = items.map((it, i) => `- image ${i + 2}: ${role(it)}${it.name ? ` (the user calls it "${String(it.name).slice(0, 40)}")` : ""}.`);
  return `Virtual try-on. The FIRST image is the model photo. The other images are photos of clothes and accessories from the user's own wardrobe, taken with a phone (the background may have been removed):
${lines.join("\n")}
Dress the person from the first image in exactly these items. Anything not listed stays exactly as in the first image.
Keep EVERYTHING else identical: the same person (face, hair, skin tone, body shape), the same pose, the same camera framing and size in the frame, the same lighting and exactly the same studio background (do not change the background in any way).
Reproduce every item 1:1 as in its photo: exact colour, fabric and texture, cut and length, print or logo placement, and all details (zips, buttons, pockets, seams, wash, sole). Natural, realistic fit on this body with believable folds.
Photorealistic high-end fashion catalogue photo. Do not add any text, logo or watermark.`;
}

async function generate(char, items) {
  const parts = [{ inline_data: { mime_type: "image/jpeg", data: charImg(char) } }];
  for (const it of items) { const m = IMG_RE.exec(it.img); parts.push({ inline_data: { mime_type: m[1], data: m[3] } }); }
  parts.push({ text: prompt(items) });
  const body = { contents: [{ role: "user", parts }], generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "2:3", imageSize: "1K" } } };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": KEY }, body: JSON.stringify(body)
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { console.error("Gemini error:", r.status, JSON.stringify(d).slice(0, 400)); throw { code: r.status === 429 ? 429 : 502, error: r.status === 402 ? "no_credit" : r.status === 429 ? "ai_busy" : "ai_failed" }; }
  const img = ((d.candidates || [])[0] || {}).content;
  const p = img && (img.parts || []).find(x => x.inlineData || x.inline_data);
  if (!p) { console.error("Gemini: no image", JSON.stringify(d).slice(0, 300)); throw { code: 422, error: "no_image" }; }
  const id = p.inlineData || p.inline_data;
  return "data:" + (id.mimeType || id.mime_type || "image/png") + ";base64," + id.data;
}

async function imageEdit(parts) {
  const body = { contents: [{ role: "user", parts }], generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "2:3", imageSize: "1K" } } };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": KEY }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { console.error("Gemini error:", r.status, JSON.stringify(d).slice(0, 400)); throw { code: r.status === 429 ? 429 : 502, error: r.status === 402 ? "no_credit" : r.status === 429 ? "ai_busy" : "ai_failed" }; }
  const c = ((d.candidates || [])[0] || {}).content, p = c && (c.parts || []).find(x => x.inlineData || x.inline_data);
  if (!p) throw { code: 422, error: "no_image" };
  const id = p.inlineData || p.inline_data;
  return "data:" + (id.mimeType || id.mime_type || "image/png") + ";base64," + id.data;
}
const GREEN = "Edit this photo: replace ONLY the background with a perfectly flat, uniform chroma-key green (#00B140) everywhere behind and around the person, including the floor. No floor shadow, no gradient, no vignette, no reflections on the green. Keep the person, face, hair, clothes, shoes, pose, framing and size in the frame exactly identical. Keep the soft even studio lighting on the person. No text, no logo.";
const TURN = "A 6-second fashion turntable video made from this photo. The person stands on the spot and slowly turns the whole body around exactly once, 360 degrees, in one smooth continuous rotation at constant speed: front, one side, back, the other side, and ends facing the camera again exactly like the first frame. Arms relaxed at the sides, feet turning in small steps, calm neutral face. The clothes move naturally with the turn (fabric folds, hair, hood, straps and loose parts swing slightly). Keep the same person, the same clothes and shoes, the same lighting. The camera is completely static, locked off, same framing; the whole body from hair to shoes stays visible. The background stays a perfectly flat uniform chroma-key green the entire time, no shadow, no floor line, nothing else in the scene. No text, no music, no talking.";
const TURN_STUDIO = "A 6-second fashion turntable video made from this photo. The person stands on the spot and slowly turns the whole body around exactly once, 360 degrees, in one smooth continuous rotation at constant speed: front, one side, back, the other side, and ends facing the camera again exactly like the first frame. Arms relaxed at the sides, feet turning in small steps, calm neutral face. The clothes and hair move naturally with the turn (fabric folds, loose parts swing slightly). Keep the same person, the same clothes and shoes, the same lighting. The camera is completely static, locked off, same framing; the whole body from hair to feet stays visible. The background stays exactly the same black studio with the two vertical white light strips standing still at the same place the whole time; only the person moves. No text, no music, no talking.";
async function video(greenDataUrl, text) {
  const m = IMG_RE.exec(greenDataUrl);
  const body = { model: VIDEO_MODEL, input: [{ type: "image", data: m[3], mime_type: m[1] }, { type: "text", text: text || TURN }],
    response_modalities: ["video"], generation_config: { video_config: { task: "image_to_video" } } };
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": KEY }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error) { console.error("Video error:", r.status, JSON.stringify(d).slice(0, 400));
    if (d.error && /prohibited/.test(String(d.error.code || "") + String(d.error.message || ""))) throw { code: 422, error: "blocked" };
    throw { code: r.status === 429 ? 429 : 502, error: r.status === 402 ? "no_credit" : r.status === 429 ? "ai_busy" : "ai_failed" }; }
  const v = (d.steps || []).flatMap(s => s.content || []).find(c => c.type === "video" && c.data);
  if (!v) { console.error("Video: none", JSON.stringify(d).slice(0, 300)); throw { code: 422, error: "no_video" }; }
  return "data:" + (v.mime_type || "video/mp4") + ";base64," + v.data;
}
// Schlüssel einer Ansicht: Charakter + Teile (oder nur Charakter)
function viewKey(char, items) {
  return crypto.createHash("sha256").update(char + "|" + (items.length ? items.map(it => String(it.id) + ":" + crypto.createHash("sha1").update(it.img).digest("hex").slice(0, 12)).sort().join(",") : "base")).digest("hex").slice(0, 32);
}
async function quota(q, me, n) {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== today) { today = d; todayN = 0; turnN = 0; }
  const used = (await q("select count(*)::int as n from tryons where user_id = $1 and created_at > now() - interval '24 hours'", [me.uid])).rows[0].n;
  return used < PER_USER_DAY && todayN + n <= ALL_DAY;
}
// Grüne Version (für eigene Hintergründe) und 360°-Video
async function view(q, req, res, url, M, b, me, send) {
  const char = String(b.char || "");
  if (!CHARS.includes(char)) { send(res, 400, { error: "bad_char" }); return true; }
  const items = (Array.isArray(b.items) ? b.items : []).filter(it => it && it.cat !== "under").slice(0, 8);
  for (const it of items) if (typeof it.img !== "string" || it.img.length > 3e6 || !IMG_RE.test(it.img)) { send(res, 400, { error: "bad_image" }); return true; }
  const vk = viewKey(char, items), tk = items.length ? keyOf(char, items) : "";
  const direct = isNew(char) && url === "/api/tryon/turn";
  // Google dreht keine Person mit freiem Oberkörper: Männer im neuen Look nur mit Oberteil/Jacke (spart sinnlose Anfragen)
  if (direct && char[0] === "m" && !items.some(it => it.cat === "tops" || it.cat === "outer")) { send(res, 422, { error: "blocked" }); return true; }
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
  }
  // Ausgangsbild: angezogenes Foto (muss es schon geben) oder der Charakter selbst
  let src = "data:image/jpeg;base64," + charImg(char);
  if (items.length) {
    const hit = (await q("select data from tryons where user_id = $1 and key = $2", [me.uid, tk])).rows[0];
    if (!hit) { send(res, 409, { error: "try_first" }); return true; }
    src = hit.data;
  }
  let green = (await q("select data from tryons where user_id = $1 and key = $2", [me.uid, "g:" + vk])).rows[0];
  if (!green) {
    if (!(await quota(q, me, 1))) { send(res, 429, { error: "limit" }); return true; }
    todayN++;
    const m = IMG_RE.exec(src);
    const g = await imageEdit([{ inline_data: { mime_type: m[1], data: m[3] } }, { text: GREEN }]);
    await q("insert into tryons(user_id, key, data) values($1,$2,$3) on conflict(user_id, key) do update set data = excluded.data", [me.uid, "g:" + vk, g]);
    green = { data: g };
  }
  if (url === "/api/tryon/green") { send(res, 200, { img: green.data, key: vk }); return true; }
  const hitV = (await q("select data from turns where user_id = $1 and key = $2", [me.uid, vk])).rows[0];
  if (hitV) { send(res, 200, { video: hitV.data, key: vk, cached: true }); return true; }
  const n = (await q("select count(*)::int as n from turns where user_id = $1 and created_at > now() - interval '24 hours'", [me.uid])).rows[0].n;
  if (n >= TURN_PER_USER_DAY || turnN >= TURN_DAILY_MAX) { send(res, 429, { error: "limit" }); return true; }
  turnN++;
  const vid = await video(green.data);
  if (!items.length) await q("insert into base_turns(char, data) values($1,$2) on conflict(char) do nothing", [char, vid]);
  await q("insert into turns(user_id, key, data) values($1,$2,$3) on conflict(user_id, key) do update set data = excluded.data, created_at = now()", [me.uid, vk, vid]);
  await q("delete from turns where user_id = $1 and key not in (select key from turns where user_id = $1 order by created_at desc limit 8)", [me.uid]);
  send(res, 200, { video: vid, key: vk, cached: false });
  return true;
}
function keyOf(char, items) {
  return crypto.createHash("sha256").update(char + "|" + items.map(it => String(it.id) + ":" + crypto.createHash("sha1").update(it.img).digest("hex").slice(0, 12)).sort().join(",")).digest("hex").slice(0, 32);
}

// POST /api/tryon/item {img, cat} → sauberes Produktfoto (weißer Grund) + erkannte Kategorie/Art
async function item(q, b, me, send, res) {
  const img = String(b.img || "");
  const m = IMG_RE.exec(img);
  if (!m || img.length > 4e6) { send(res, 400, { error: "bad_image" }); return true; }
  const d = new Date().toISOString().slice(0, 10), u = itemN.get(me.uid) || { d, n: 0 };
  if (u.d !== d) { u.d = d; u.n = 0; }
  if (d !== itemDay) { itemDay = d; itemAll = 0; }
  if (u.n >= ITEM_PER_USER_DAY || itemAll >= ITEM_DAILY_MAX) { send(res, 429, { error: "limit" }); return true; }
  u.n++; itemAll++; itemN.set(me.uid, u);
  const text = `This phone photo shows ONE piece of clothing, footwear or an accessory.
Step 1: write exactly one line of JSON and nothing else: {"cat": "<one of ${Object.keys(CATSUB).join(", ")}>", "sub": "<the best matching type, copied exactly from this list: ${JSON.stringify(CATSUB)}>", "ok": <true if the photo really shows a wearable item, otherwise false>}
Step 2: create a clean e-commerce product photo of exactly this item: only the item, centred, seen from the front, neatly laid flat (shoes, bags and caps standing, slightly turned), filling about 80% of a square frame, on a perfectly flat, pure white background (#FFFFFF). No shadow, no floor, no surface, no hands, no hanger, no mannequin, no body, no packaging, no other objects, no text.
Keep the item 100% identical to the photo: exact colours and shade, fabric and texture, print, logo, lettering, buttons, zips, seams, wash and proportions. Do not invent, beautify or change anything about the item.`;
  const body = { contents: [{ role: "user", parts: [{ inline_data: { mime_type: m[1], data: m[3] } }, { text }] }],
    generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: "1:1", imageSize: "1K" } } };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": KEY }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { console.error("Gemini item error:", r.status, JSON.stringify(j).slice(0, 300)); send(res, r.status === 429 ? 429 : 502, { error: r.status === 402 ? "no_credit" : r.status === 429 ? "ai_busy" : "ai_failed" }); return true; }
  const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
  let info = {};
  for (const p of parts) if (p.text) { const mm = p.text.match(/\{[^{}]*\}/); if (mm) { try { info = JSON.parse(mm[0]); } catch (e) {} break; } }
  const ip = parts.find(x => x.inlineData || x.inline_data), id = ip && (ip.inlineData || ip.inline_data);
  const cat = CATSUB[info.cat] ? info.cat : "", sub = cat && CATSUB[cat].includes(info.sub) ? info.sub : (cat ? CATSUB[cat][0] : "");
  send(res, 200, { img: id ? "data:" + (id.mimeType || id.mime_type || "image/png") + ";base64," + id.data : "", cat, sub, ok: info.ok !== false });
  return true;
}

// POST /api/tryon {char, items:[{id, cat, sub, name, img}]}  → {img, key, cached}
async function route(q, req, res, url, M, b, me, send) {
  if (M !== "POST" || !/^\/api\/tryon(\/(green|turn|item))?$/.test(url)) return false;
  if (!KEY) { send(res, 503, { error: "no_ai" }); return true; }
  if (url === "/api/tryon/item") return item(q, b, me, send, res);
  if (url !== "/api/tryon") return view(q, req, res, url, M, b, me, send);
  const char = String(b.char || "");
  if (!CHARS.includes(char)) { send(res, 400, { error: "bad_char" }); return true; }
  const items = (Array.isArray(b.items) ? b.items : []).filter(it => it && it.cat !== "under").slice(0, 8);
  if (!items.length) { send(res, 400, { error: "no_items" }); return true; }
  for (const it of items) if (typeof it.img !== "string" || it.img.length > 3e6 || !IMG_RE.test(it.img)) { send(res, 400, { error: "bad_image" }); return true; }
  const key = keyOf(char, items);
  const hit = (await q("select data from tryons where user_id = $1 and key = $2", [me.uid, key])).rows[0];
  if (hit) { send(res, 200, { img: hit.data, key, cached: true }); return true; }
  const d = new Date().toISOString().slice(0, 10);
  if (d !== today) { today = d; todayN = 0; }
  const n = (await q("select count(*)::int as n from tryons where user_id = $1 and created_at > now() - interval '24 hours'", [me.uid])).rows[0].n;
  if (n >= PER_USER_DAY || todayN >= ALL_DAY) { send(res, 429, { error: "limit" }); return true; }
  todayN++;
  const img = await generate(char, items);
  await q("insert into tryons(user_id, key, data) values($1,$2,$3) on conflict(user_id, key) do update set data = excluded.data, created_at = now()", [me.uid, key, img]);
  // höchstens 40 Anproben pro Person aufheben
  await q(`delete from tryons where user_id = $1 and key not in (select key from tryons where user_id = $1 order by created_at desc limit 40)`, [me.uid]);
  send(res, 200, { img, key, cached: false });
  return true;
}

module.exports = { init, route, enabled: () => !!KEY, model: MODEL, look: () => LOOK };
