// LOOK GOOD – Anprobe: Kleidung aus der eigenen Garderobe auf den Foto-Charakter (Google Gemini Bild-KI).
// Benötigt die Umgebungsvariable GEMINI_API_KEY (nie in den Code schreiben).
// Optional: GEMINI_IMAGE_MODEL (Standard gemini-3.1-flash-image), TRYON_PER_USER_DAY (Standard 25), TRYON_DAILY_MAX (Standard 300).
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const KEY = process.env.GEMINI_API_KEY || "";
const MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image";
const PER_USER_DAY = +process.env.TRYON_PER_USER_DAY || 25;
const ALL_DAY = +process.env.TRYON_DAILY_MAX || 300;
const CHARS = ["m1", "m2", "m3", "m4", "m5", "m6", "w1", "w2", "w3", "w4", "w5", "w6"];
const IMG_RE = /^data:(image\/(png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/;
const base = {};
let today = "", todayN = 0;

function charImg(c) { if (!base[c]) base[c] = fs.readFileSync(path.join(__dirname, "chars", c + ".jpg")).toString("base64"); return base[c]; }

async function init(q) {
  await q(`create table if not exists tryons(
    user_id text not null references users(id) on delete cascade, key text not null, data text not null,
    created_at timestamptz not null default now(), primary key(user_id, key));`);
}

// Kategorie und Art (deutsch in der App) → Beschreibung für die Bild-KI
const SUB = { "T-Shirts": "T-shirt", "Hoodies": "hoodie", "Pullover": "sweater", "Longsleeves": "long-sleeve top", "Tanktops": "tank top", "Hemden": "shirt",
  "Jeans": "jeans", "Jogginghosen": "joggers", "Stoffhosen": "trousers", "Shorts": "shorts", "Röcke": "skirt",
  "Sneaker": "sneakers", "Stiefel": "boots", "Sandalen": "sandals", "Jacken": "jacket", "Mäntel": "coat", "Winterjacken": "winter jacket", "Westen": "vest",
  "Caps": "cap", "Mützen": "beanie", "Schals": "scarf", "Gürtel": "belt", "Socken": "socks", "Ketten": "necklace", "Armbänder": "bracelet", "Ohrringe": "earrings", "Ringe": "ring",
  "Uhren": "watch", "Brillen": "glasses", "Sonnenbrillen": "sunglasses", "Rucksäcke": "backpack", "Umhängetaschen": "crossbody bag", "Handtaschen": "handbag" };
function role(it) {
  const s = SUB[it.sub] || "";
  switch (it.cat) {
    case "tops": return `the top (${s || "top"}) – it replaces the white T-shirt`;
    case "outer": return `outerwear (${s || "jacket"}) – worn over the top, open or closed as it looks best`;
    case "bottoms": return `the bottoms (${s || "trousers"}) – they replace the grey trousers`;
    case "shoes": return `the shoes (${s || "shoes"}) – they replace the white sneakers`;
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
Dress the person from the first image in exactly these items. Anything not listed stays as in the first image (white T-shirt, charcoal trousers, white sneakers).
Keep EVERYTHING else identical: the same person (face, hair, skin tone, body shape), the same pose, the same camera framing and size in the frame, the same lighting and the same plain studio background.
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
  if (!r.ok) { console.error("Gemini error:", r.status, JSON.stringify(d).slice(0, 400)); throw { code: r.status === 429 ? 429 : 502, error: r.status === 429 ? "ai_busy" : "ai_failed" }; }
  const img = ((d.candidates || [])[0] || {}).content;
  const p = img && (img.parts || []).find(x => x.inlineData || x.inline_data);
  if (!p) { console.error("Gemini: no image", JSON.stringify(d).slice(0, 300)); throw { code: 422, error: "no_image" }; }
  const id = p.inlineData || p.inline_data;
  return "data:" + (id.mimeType || id.mime_type || "image/png") + ";base64," + id.data;
}

// POST /api/tryon {char, items:[{id, cat, sub, name, img}]}  → {img, key, cached}
async function route(q, req, res, url, M, b, me, send) {
  if (url !== "/api/tryon" || M !== "POST") return false;
  if (!KEY) { send(res, 503, { error: "no_ai" }); return true; }
  const char = String(b.char || "");
  if (!CHARS.includes(char)) { send(res, 400, { error: "bad_char" }); return true; }
  const items = (Array.isArray(b.items) ? b.items : []).filter(it => it && it.cat !== "under").slice(0, 8);
  if (!items.length) { send(res, 400, { error: "no_items" }); return true; }
  for (const it of items) if (typeof it.img !== "string" || it.img.length > 3e6 || !IMG_RE.test(it.img)) { send(res, 400, { error: "bad_image" }); return true; }
  const key = crypto.createHash("sha256").update(char + "|" + items.map(it => String(it.id) + ":" + crypto.createHash("sha1").update(it.img).digest("hex").slice(0, 12)).sort().join(",")).digest("hex").slice(0, 32);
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

module.exports = { init, route, enabled: () => !!KEY, model: MODEL };
