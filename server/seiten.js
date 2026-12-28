// LOOK GOOD – öffentliche Webseiten ohne App (27.12.2026). Google Play und Apple verlangen diese Adressen:
//  Datenschutz, Nutzungsbedingungen, Impressum, Kinderschutz, Hilfe/Kontakt und „Konto löschen ohne App“.
//  Die Texte kommen aus derselben Quelle wie in der App (recht.js, erzeugt aus werkzeuge/v4/v4_51_legal.js).
"use strict";
const { LEGAL } = require("./recht");
const P = {
  "/datenschutz": ["privacy", "de"], "/privacy": ["privacy", "en"], "/nutzungsbedingungen": ["terms", "de"], "/terms": ["terms", "en"],
  "/impressum": ["imprint", "de"], "/imprint": ["imprint", "en"], "/kinderschutz": ["child", "de"], "/child-safety": ["child", "en"],
  "/konto-loeschen": ["del", "de"], "/delete-account": ["del", "en"], "/hilfe": ["help", "de"], "/support": ["help", "en"]
};
const T = { privacy: ["Datenschutzerklärung", "Privacy policy"], terms: ["Nutzungsbedingungen", "Terms of use"], imprint: ["Impressum", "Imprint"], child: ["Kinderschutz", "Child safety standards"], del: ["Konto löschen", "Delete your account"], help: ["Hilfe und Kontakt", "Help and contact"] };
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const HELP = {
  de: [["Wie erreiche ich euch?", "{IMP}"], ["Problem in der App", "Tippe im Profil auf das Zahnrad, dann auf „Hilfe“. Dort findest du Antworten auf die häufigsten Fragen und „Problem melden“."],
    ["Ich komme nicht mehr in mein Konto", "Tippe auf der Anmeldeseite auf „Kein Zugriff mehr auf dein Konto?“ und beschreibe kurz, was passiert ist. Wir prüfen, ob das Konto dir gehört, und melden uns bei dir."],
    ["Etwas oder jemanden melden", "In der App bei jedem Profil, jeder Nachricht und jeder Story: „Melden“. Wir sehen uns jede Meldung an."], ["Konto löschen", "In der App: Einstellungen → Konto → Konto löschen. Ohne App: /konto-loeschen"]],
  en: [["How can I reach you?", "{IMP}"], ["Problem in the app", "Tap the gear in your profile, then “Help”. You will find answers to the most common questions and “Report a problem”."],
    ["I can't get into my account", "On the sign-in screen, tap “Can't access your account?” and briefly describe what happened. We check whether the account belongs to you and get back to you."],
    ["Reporting something or someone", "In the app, on every profile, message and story: “Report”. We look at every report."], ["Deleting your account", "In the app: Settings → Account → Delete account. Without the app: /delete-account"]]
};
function imp(ENV, de) {
  const v = k => String(ENV[k] || "").trim().slice(0, 400), n = v("IMPRESSUM_NAME");
  if (!n) return `<p class="m">${de ? "Die Angaben zum Anbieter werden gerade ergänzt." : "The provider details are being added."}</p>`;
  const l = [n].concat(v("IMPRESSUM_ADDRESS").split(/\s*[,;\n]\s*/).filter(Boolean)).map(esc), m = v("IMPRESSUM_EMAIL"), t = v("IMPRESSUM_PHONE");
  if (m) l.push((de ? "E-Mail: " : "E-mail: ") + `<a href="mailto:${esc(m)}">${esc(m)}</a>`); if (t) l.push((de ? "Telefon: " : "Phone: ") + esc(t));
  return "<p>" + l.join("<br>") + "</p>";
}
function body(k, lang, ENV) {
  const de = lang === "de", list = k === "help" ? HELP[lang] : LEGAL[k][lang]; let h = "";
  for (const s of list) {
    if (s[0]) h += `<h2>${esc(s[0])}</h2>`; let ul = false;
    for (const t of s.slice(1)) {
      if (t.startsWith("• ")) { if (!ul) h += "<ul>"; ul = true; h += `<li>${esc(t.slice(2))}</li>`; continue; }
      if (ul) { h += "</ul>"; ul = false; }
      h += t === "{IMP}" ? imp(ENV, de) : `<p>${esc(t).replace(/ (\/(?:konto-loeschen|delete-account))$/, ' <a href="$1">$1</a>')}</p>`;
    }
    if (ul) h += "</ul>";
  }
  return h;
}
function del(de) {
  const t = de ? { a: "So löschst du dein Konto", b: "In der App: Profil → Zahnrad → Konto → Konto löschen.", c: "Ohne App: Gib hier die Telefonnummer deines Kontos ein. Du bekommst einen Code. Danach wird das Konto gelöscht.", ph: "Telefonnummer mit Vorwahl, z. B. +49 151 23456789", w: "Code senden", cd: "Code aus der SMS", d: "Konto endgültig löschen",
      e: "Was gelöscht wird", f: "Sofort und endgültig: dein Profil, deine Garderobe mit allen Fotos, deine Freundesliste, alle Chats, Storys, Gespräche mit Mo, Einstellungen und Anmeldungen.", g: "Was bleibt", h: "Nur Meldungen gegen dich samt Beweis (bis 180 Tage nach der Entscheidung) und bei einer laufenden Sperre ein Prüfwert deiner Nummer, aus dem man sie nicht ablesen kann. In verschlüsselten Sicherungskopien können deine Daten noch höchstens 30 Tage enthalten sein.",
      i: "Du meldest dich mit E-Mail, Google oder Face ID an oder hast keinen Zugriff mehr?", j: "Schreib uns mit deinem @Benutzernamen, dann löschen wir das Konto nach einer kurzen Prüfung:", ok: "Dein Konto und alle Daten wurden gelöscht.", no: "Zu dieser Nummer gibt es kein Konto.", bad: "Der Code stimmt nicht oder ist abgelaufen.", err: "Das hat nicht geklappt. Bitte später noch einmal.", num: "Bitte die Nummer mit Ländervorwahl eingeben, z. B. +49.", many: "Zu viele Versuche. Bitte später noch einmal.", sent: "Der Code ist unterwegs. Er gilt 2 Minuten." }
    : { a: "How to delete your account", b: "In the app: Profile → gear → Account → Delete account.", c: "Without the app: enter the phone number of your account here. You will receive a code. After that the account is deleted.", ph: "Phone number with country code, e.g. +49 151 23456789", w: "Send code", cd: "Code from the text message", d: "Delete account permanently",
      e: "What is deleted", f: "Immediately and permanently: your profile, your wardrobe with all photos, your friends list, all chats, stories, conversations with Mo, settings and sign-ins.", g: "What remains", h: "Only reports against you with evidence (until 180 days after the decision) and, during an active suspension, a check value of your number from which it cannot be read. Encrypted backups can still contain your data for 30 days at most.",
      i: "Do you sign in with e-mail, Google or Face ID, or have you lost access?", j: "Write to us with your @username and we will delete the account after a short check:", ok: "Your account and all data have been deleted.", no: "There is no account for this number.", bad: "The code is wrong or has expired.", err: "That did not work. Please try again later.", num: "Please enter the number with the country code, e.g. +49.", many: "Too many attempts. Please try again later.", sent: "The code is on its way. It is valid for 2 minutes." };
  return { t, html: `<h2>${t.a}</h2><p>${t.b}</p><p>${t.c}</p><form id="f"><label for="n">${t.ph}</label><input id="n" type="tel" autocomplete="tel" placeholder="+49"><button id="s">${t.w}</button><div id="x" hidden><label for="c">${t.cd}</label><input id="c" inputmode="numeric" autocomplete="one-time-code" maxlength="6"><button id="d" type="button" class="r">${t.d}</button></div><p id="m" role="status"></p></form>
<h2>${t.e}</h2><p>${t.f}</p><h2>${t.g}</h2><p>${t.h}</p><h2>${t.i}</h2><p>${t.j}</p>`,
    js: `(function(){var T=${JSON.stringify(t).replace(/</g, "\\u003c")},$=function(i){return document.getElementById(i)},num="";function say(x){$("m").textContent=x}function post(u,b,t,m){return fetch(u,{method:m||"POST",credentials:"omit",headers:Object.assign({"Content-Type":"application/json"},t?{Authorization:"Bearer "+t}:{}),body:b?JSON.stringify(b):undefined}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){j.status=r.status;return j})})}
$("f").onsubmit=function(e){e.preventDefault();if(!$("x").hidden)return;num=$("n").value.replace(/[^\\d+]/g,"").replace(/^00/,"+");if(!/^\\+[1-9]\\d{6,14}$/.test(num))return say(T.num);say("");post("/api/auth/check",{method:"phone",phone:num}).then(function(j){if(j.status===429)return say(T.many);if(j.status!==200)return say(T.err);if(!j.exists)return say(T.no);return post("/api/auth/code",{method:"phone",phone:num}).then(function(c){if(c.status===429)return say(T.many);if(c.status!==200)return say(T.err);$("x").hidden=false;$("s").hidden=true;say(T.sent+(c.dev?" (Test: "+c.dev+")":""));$("c").focus()})}).catch(function(){say(T.err)})};
$("d").onclick=function(){post("/api/auth",{mode:"login",method:"phone",phone:num,code:$("c").value.trim()}).then(function(j){if(j.status!==200||!j.token)return say(j.status===429?T.many:T.bad);return post("/api/me",null,j.token,"DELETE").then(function(r){if(r.status!==200)return say(T.err);$("x").hidden=true;$("n").disabled=true;say(T.ok)})}).catch(function(){say(T.err)})}})();` };
}
function show(res, url, ENV) {
  const [k, lang] = P[url], de = lang === "de", other = Object.keys(P).find(u => P[u][0] === k && P[u][1] !== lang), D = k === "del" ? del(de) : null;
  const nav = Object.keys(P).filter(u => P[u][1] === lang).map(u => (u === url ? `<b>${T[P[u][0]][de ? 0 : 1]}</b>` : `<a href="${u}">${T[P[u][0]][de ? 0 : 1]}</a>`)).join("");
  const html = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${T[k][de ? 0 : 1]} – LOOK GOOD</title><link rel="icon" href="/icon-192.png"><link rel="alternate" hreflang="${de ? "en" : "de"}" href="${other}">
<style>:root{color-scheme:light dark;--b:#fff;--t:#1b1720;--m:#6b6572;--l:#e6e2ea;--r:#b3203a}@media(prefers-color-scheme:dark){:root{--b:#131116;--t:#f3f0f6;--m:#a49dad;--l:#2e2a34;--r:#ff8091}}*{box-sizing:border-box}body{margin:0;background:var(--b);color:var(--t);font:17px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}main{max-width:680px;margin:0 auto;padding:28px 20px 60px}header{display:flex;justify-content:space-between;align-items:center;gap:12px;font-weight:700}h1{font-size:32px;line-height:1.15;margin:26px 0 8px;letter-spacing:-.02em;text-wrap:balance}h2{font-size:20px;margin:28px 0 6px}p,ul{margin:0 0 12px}ul{padding-left:20px}li{margin:4px 0}a{color:inherit;text-underline-offset:3px}.m{color:var(--m)}nav{display:flex;flex-wrap:wrap;gap:6px 18px;border-top:1px solid var(--l);margin-top:44px;padding-top:18px;font-size:15px}label{display:block;margin:14px 0 6px;font-size:15px;color:var(--m)}input{width:100%;height:50px;border:1px solid var(--l);border-radius:12px;background:none;color:inherit;font:inherit;padding:0 14px}button{margin-top:12px;min-height:50px;padding:0 22px;border:0;border-radius:12px;background:var(--t);color:var(--b);font:inherit;font-weight:600;cursor:pointer}button.r{background:var(--r);color:var(--b)}[hidden]{display:none}#m{min-height:1.6em;margin-top:14px;font-weight:600}:focus-visible{outline:2px solid var(--t);outline-offset:2px}</style></head>
<body><main><header><a href="/" style="text-decoration:none">LOOK GOOD</a><a href="${other}">${de ? "English" : "Deutsch"}</a></header><h1>${T[k][de ? 0 : 1]}</h1>${D ? D.html + imp(ENV, de) : body(k, lang, ENV)}<nav>${nav}</nav></main>${D ? "<script>" + D.js + "</script>" : ""}</body></html>`;
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" }); res.end(html);
}
module.exports = { has: u => Object.prototype.hasOwnProperty.call(P, u), show };
