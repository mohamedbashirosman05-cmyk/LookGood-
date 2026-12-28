// LOOK GOOD – Bildprüfung auf Nacktheit (27.12.2026). Läuft kostenlos auf unserem Server, kein Bild geht an einen Dritten.
// Modell: NSFWJS „mobilenet_v2_mid“ (MIT, © Infinite Red), umgewandelt nach ONNX. Liest: Drawing, Hentai, Neutral, Porn, Sexy.
// Ehrlich: Das Modell irrt sich manchmal. Darum gibt es zusätzlich „Melden“ und das Kontrollsystem.
"use strict";
const path = require("path");
let ort = null, sharp = null;
try { ort = require("onnxruntime-web"); ort.env.wasm.numThreads = 1; ort.env.logLevel = "error"; } catch (e) { console.warn("Bildprüfung aus (onnxruntime-web fehlt):", e.message); }
try { sharp = require("sharp"); sharp.cache(false); sharp.concurrency(1); } catch (e) { console.warn("Bildprüfung aus (sharp fehlt):", e.message); }
const OFF = process.env.BILDPRUEFUNG === "0";
let sess = null;
function load() {
  if (!sess) sess = ort.InferenceSession.create(require("fs").readFileSync(path.join(__dirname, "modelle", "nsfw.onnx")), { executionProviders: ["wasm"] }).catch(e => { sess = null; throw e; });
  return sess;
}
let queue = Promise.resolve();
async function run(buf) {
  const px = await sharp(buf, { limitInputPixels: 40e6, failOn: "none" }).rotate().flatten({ background: "#ffffff" }).resize(224, 224, { fit: "fill", kernel: "linear" }).toColourspace("srgb").removeAlpha().raw().toBuffer();
  const f = new Float32Array(224 * 224 * 3); for (let i = 0; i < f.length; i++) f[i] = px[i] / 255;
  const s = await load(), o = await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", f, [1, 224, 224, 3]) });
  const [drawing, hentai, neutral, porn, sexy] = Array.from(o[s.outputNames[0]].data);
  return { drawing, hentai, neutral, porn, sexy };
}
// data:image/… → { bad, score } oder null (nicht prüfbar, z. B. Video ohne Vorschaubild)
async function check(dataUrl) {
  if (OFF || !ort || !sharp || typeof dataUrl !== "string" || !/^data:image\/(jpeg|png|webp);base64,/.test(dataUrl)) return null;
  const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  const job = queue.then(() => run(buf)); queue = job.catch(() => {});
  try { const r = await job, s = r.porn + r.hentai; return { bad: s >= 0.7, score: Math.round(s * 100) / 100, r }; }
  catch (e) { console.error("Bildprüfung:", e.message); return null; }
}
module.exports = { check, on: () => !OFF && !!ort && !!sharp };
