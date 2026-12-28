// LOOK GOOD – Schutz (27.12.2026): Wortfilter, gesperrte Benutzernamen, Verstöße, Sperren.
// Eigene kurze Wortliste statt fertiger Listen aus dem Netz (die sperren auch „bitte“, „pinto“ oder „cerveja“).
//  - Namen, Benutzername, „Über mich“: Treffer → wird nicht angenommen
//  - Nachricht an Fremde (Anfrage): Treffer → wird nicht gesendet
//  - Nachricht an Freunde: wird gesendet, aber beim Empfänger verdeckt („Antippen zum Anzeigen“)
//  - sexuelle Aufforderung, wenn jemand unter 18 beteiligt ist: wird nie gesendet und im Kontrollsystem vorgemerkt
"use strict";

/* ---------- Text angleichen: Akzente weg, 1/3/4/0/@/$ → Buchstaben, Punkte zwischen Buchstaben weg ---------- */
const LEET = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s", "!": "i", "€": "e" };
function base(t) { return String(t || "").toLowerCase().replace(/ß/g, "ss").normalize("NFKD").replace(/[\u0300-\u036f\u200b-\u200f\u2060\ufeff\u0640\u064b-\u0652]/g, ""); }
function norm(t) {
  t = base(t);
  // Ziffern/Zeichen nur mitten in Wörtern ersetzen („f1ck“), nicht in Zahlen („100“)
  t = t.replace(/[a-z0134570@$!€]+/g, w => (/[a-z]/.test(w) ? w.replace(/!+$/, "").replace(/[0134570@$!€]/g, c => LEET[c] || c) : w));
  // „f i c k“, „f.i.c.k“ → „fick“
  t = t.replace(/(?<![a-z])(?:[a-z][\s._\-*]{1,2}){2,}[a-z](?![a-z])/g, m => m.replace(/[^a-z]/g, ""));
  return t;
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Wort → Muster, in dem jeder Buchstabe auch öfter stehen darf („fiiick“); doppelte müssen doppelt bleiben („nigger“ ≠ „Niger“)
function pat(w) {
  let out = "";
  for (let i = 0; i < w.length;) {
    const c = w[i]; let k = 1; while (w[i + k] === c) k++;
    out += c === " " ? "[\\s._\\-]*" : /[a-z]/.test(c) ? c + (k > 1 ? "{" + k + ",}" : "+") : esc(c.repeat(k)); i += k;
  }
  return out;
}
// ganzes Wort: jeder Buchstabe einmal oder ab dreimal („fiiick“, aber „rappe“ ≠ „rape“)
function wpat(w) { return w.replace(/([a-z])\1*/g, (m, c) => (m.length > 1 ? c + "{" + m.length + ",}" : c + "(?:" + c + c + "+)?")); }
// überall im Wort (nur eindeutige Wörter, die in keinem normalen Wort stecken)
const PART = `hurensohn hurenson huresohn hurensoehn hurensoehne hurentochter hurentochta hurenkind hurenfotz drecksfotz arschloch arschficker arschfick kinderfick mutterfick fickdich fick dich fickfehler fotze wichser wixxer schwuchtel missgeburt untermensch
 siegheil sieg heil heilhitler heil hitler hitler judensau vergas dich kanake schwanzlutsch pornhub kinderporn vergewaltig
 fuck motherfuck nigger faggot whore cocksuck blowjob asshole dickhead pedophil paedophil bitchass childporn child porn cumshot gangbang jailbait
 connard fils de pute filsdepute nique ta mere niquetamere bougnoule branleur
 hijo de puta hijodeputa hijoputa gilipolla malparido chupapolla
 filho da puta filhodaputa caralho buceta arrombado
 orospu siktir amina koy aminakoy gotveren yavsak pezevenk
 sharmouta sharmuta sharmoota kos omak kosomak kosommak kahba manyak bint el kalb
 madarchod maderchod behenchod bhenchod benchod bhosdik bhosadik chutiya
 blyat`.split(/\n| (?=(?:\S))/).join(" ");
const PARTS = [];
// Mehrwort-Einträge stehen unten einzeln, der Rest wird an Leerzeichen getrennt
const MULTI = ["fick dich", "sieg heil", "heil hitler", "vergas dich", "child porn", "fils de pute", "nique ta mere", "hijo de puta", "filho da puta", "amina koy", "kos omak", "bint el kalb"];
{ let t = " " + PART.replace(/\s+/g, " ") + " "; for (const m of MULTI) { t = t.split(" " + m + " ").join(" "); PARTS.push(m); } for (const w of t.trim().split(" ")) PARTS.push(w); }
// nur als ganzes Wort (kann sonst Teil eines normalen Wortes oder Namens sein)
const WORDS = `schlampe schlampen bimbo nigga niggas rapist rapists connasse encule enculee salope salopes batard maricon maricones pendejo cabron cabrones boceta fick ficken ficker gefickt hure huren nutte nutten spast spasti mongo neger zigeuner nazi nazis wichsen wichse titten pimmel muschi moese porno pornos penner bastard drecksau miststueck
 bitch bitches cunt cunts slut sluts pussy dick cock tits porn porno retard retarded rape kike paki chink tranny kys hoe wanker twat jizz cum
 pute putes putain negre pede pedale tapette niquer fdp ntm bite chatte
 puta putas puto mierda verga polla follar marica zorra cono
 puta foda foder viado bicha vadia porra cuzao cu
 amk aq pic ibne got yarrak kaltak sik sikerim
 cazzo troia puttana stronzo vaffanculo frocio kurwa chuj pizda jebac hoer kanker
 suka pidaras pidoras randi lund gaand wasmo qaxbo siil dhilo`.trim().split(/\s+/);
// Namen, die auch echte Vornamen/Nachnamen sind: im Namensfeld erlaubt
const NAME_OK = new Set(["dick", "nique", "suka", "randi", "bite", "cock", "hoe", "pic", "got", "cu", "sik", "lund", "marica", "zorra", "bicha", "bastard", "hoer", "cono", "siil", "chatte", "paki"]);
// in Nachrichten zu harmlos oder mehrdeutig
const MSG_OK = new Set(["dick", "got", "pic", "cu", "bite", "sik", "hoer", "cono", "lund", "randi", "aq", "zorra", "hoe", "cum", "chatte", "polla", "bicha", "putain", "mierda", "porra", "cock", "marica"]);
const NATIVE = ["كسمك", "كس امك", "كس اختك", "شرموطة", "شرموط", "قحبة", "ابن الكلب", "ابن القحبة", "منيوك", "متناك", "عرص", "نيك امك",
  "मादरचोद", "बहनचोद", "भेनचोद", "चूतिया", "भोसड़ी", "रंडी", "गांडू", "लौड़ा",
  "操你", "草泥马", "傻逼", "傻屄", "婊子", "妈逼", "肏", "强奸", "鸡巴", "狗日的", "死全家", "贱货",
  "сука", "блядь", "пидор", "пизд", "хуй", "ебать", "ебан"].map(base);
const rePart = new RegExp(PARTS.map(pat).join("|"));
const wordRe = ok => new RegExp("(?<![a-z])(?:" + WORDS.filter(w => !ok.has(w)).map(wpat).join("|") + ")(?![a-z])");
const reName = wordRe(NAME_OK), reMsg = wordRe(MSG_OK), reBio = wordRe(new Set(["dick", "got", "pic", "cu", "bite", "sik", "lund", "randi", "hoer", "cono", "aq"]));
const reUser = new RegExp("^(?:" + WORDS.filter(w => !NAME_OK.has(w)).map(wpat).join("|") + ")$");
function native(t) { const b = base(t); return NATIVE.some(w => b.includes(w)); }

/* ---------- Drohungen ---------- */
const THREAT = [
  /\b(ich|wir)\s+(\w+\s+){0,3}(bring\w*|mach\w*|stech\w*|schlag\w*|knall\w*|schlitz\w*)\s+(dich|euch)\s+(\w+\s+){0,2}(um(?!\s*(\d|halb|viertel|eins|zwei|drei|vier|funf|sechs|sieben|acht|neun|zehn|elf|zwolf))|kalt|ab|tot|kaputt|auf(?=\s*($|[^\s\w])))\b/, /\b(tote|umbringen|erschies\w*|erstech\w*|vergewaltig\w*)\s+(dich|euch)\b/, /\b(dich|euch)\s+(\w+\s+){0,2}(toten|umbringen|abstechen|erschiessen|kaltmachen|vergewaltigen)\b/,
  /\b(bring|hang|erschiess|tote)\s+dich\s+(doch\s+)?(selbst\s+)?(um|auf)?\s*$/, /\bbring dich (doch |selbst )?um\b(?!\s*(\d|halb|viertel|eins|zwei|drei|vier|funf|sechs|sieben|acht|neun|zehn|elf|zwolf|kurz|die|den|das|punkt))/, /\b(geh|verreck|krepier)\s*(doch\s+)?(sterben|du)?\b(?=.*\b(sterben|verreck|krepier))/, /\bdu bist (bald )?tot\b/,
  /\b(kill|murder|rape|stab|shoot|behead)\s+(you|u|ya|ur ?self|your ?self|your (mom|mum|family|sister|brother))\b/, /\b(go|please)\s+die\b/, /\bhope you die\b/, /\bkys\b/, /\byou(re| are) dead\b/,
  /\bje vais te (tuer|buter|crever|violer|egorger)\b/, /\b(suicide|tue|pends)[ -]toi\b/, /\bva mourir\b/, /\bte voy a (matar|violar|rajar)\b/, /\b(matate|muerete|suicidate)\b/, /\b(vou|vai) te (matar|estuprar)\b/, /\b(mata-?te|se mata)\b/,
  /\bseni (oldur|gebert)\w*/, /\bgeber\b/, /\b(jaan se maar|maar dun?ga)\b/];
const THREAT_N = ["سأقتلك", "بقتلك", "رح اقتلك", "هقتلك", "اقتل نفسك", "اغتصبك", "जान से मार", "मार डालूंगा", "मार दूंगा", "मर जा", "杀了你", "弄死你", "去死", "强奸你", "убью тебя", "сдохни"].map(base);
function threat(t) { const n = norm(t).replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim(), b = base(t); return THREAT.some(r => r.test(n)) || THREAT_N.some(w => b.includes(w)); }

/* ---------- sexuelle Aufforderung (nur wichtig, wenn jemand unter 18 beteiligt ist) ---------- */
const GROOM = [/\b(nacktfoto\w*|nacktbild\w*|nudes?|nacktvideo\w*|dickpic\w*|sextin?g|cybersex)\b/, /\b(foto|bild|bilder|video|pic|pics|photo|picture)s?\b.{0,40}\b(nackt|nackig|ohne (kleidung|bh|hose)|deine[rn]? (bruste|titten|korper)|naked|topless|undressed|your (boobs|tits|body)|nue?s?|desnud[oa]s?|sin ropa|nu[as]?)\b/, /\b(nackt|naked|topless|nue|desnuda|nua|ciplak)\b.{0,40}\b(foto|bild|bilder|video|pic|pics|photo|picture)s?\b/,
  /\b(zieh|zieht)\s+dich\s+(mal\s+|doch\s+)?aus\b/, /\btake (your|ur) (clothes|shirt|top|pants) off\b/, /\bundress for me\b/, /\bdeshabille[ -]toi\b/, /\bquitate la ropa\b/, /\btira a roupa\b/,
  /\b(sex|ficken|schlafen)\s+(mit\s+)?(mir|dir|uns)\b/, /\bmit (mir|dir) (sex|ficken)\b/, /\b(sex|sleep) with (me|you)\b/, /\bfaire l'?amour\b/, /\b(tener sexo|fazer sexo)\b/, /\bporno?s?\b/];
const GROOM_N = ["صور عارية", "صورك عارية", "اخلعي", "जंगी फोटो", "नंगी फोटो", "कपड़े उतार", "裸照", "发裸", "脱衣服", "约炮", "голые фото", "скинь нюдсы"].map(base);
function groom(t) { const n = norm(t), b = base(t); return GROOM.some(r => r.test(n)) || GROOM_N.some(w => b.includes(w)); }

/* ---------- Prüfungen ---------- */
const badName = t => { const n = norm(t), j = n.replace(/[^a-z]/g, ""); return rePart.test(n) || rePart.test(j) || reName.test(n) || native(t) || /^(admin|administrator|support|moderator|lookgood)$/.test(j); };
const badBio = t => rePart.test(norm(t)) || reBio.test(norm(t)) || native(t) || threat(t);
const rude = t => rePart.test(norm(t)) || reMsg.test(norm(t)) || native(t);
// Wörter, die in Benutzernamen für „offiziell“ stehen, und bekannte Marken: niemand soll sich dafür ausgeben
const OFFICIAL = /^(the|real|mein|my)?(look+good|admin|administrator|support|supporter|suporte|soporte|help|helpdesk|hilfe|service|kundenservice|team|official|offiziell|officiel|oficial|system|root|mod|moderator|moderation|security|sicherheit|staff|info|kontakt|contact|datenschutz|privacy|impressum|abuse|noreply|null|undefined|everyone|alle|mo|moai|askmo)(team|app|support|help|hilfe|admin|official|offiziell|service|de|at|ch|com|eu)?$/;
const BRANDS = new Set("instagram insta tiktok tiktokofficial snapchat whatsapp facebook meta messenger youtube google googleplay gmail apple appleid appstore icloud iphone android microsoft amazon paypal netflix spotify twitter telegram threads discord twitch pinterest linkedin openai chatgpt claude anthropic gemini nike adidas zara hm zalando shein gucci prada polizei police interpol sparkasse volksbank deutschebank visa mastercard dhl klarna".split(" "));
function badUsername(u) {
  const plain = base(u).replace(/[._]/g, ""), n = norm(u.replace(/[._]/g, "")), letters = n.replace(/[^a-z]/g, ""), noNum = plain.replace(/\d+/g, "");
  if (rePart.test(n) || rePart.test(letters) || rePart.test(noNum) || reUser.test(letters) || reUser.test(noNum)) return "rude";
  if (u.split(/[._\d]+/).some(p => p && reUser.test(norm(p)))) return "rude";
  // Kurze Wörter, die auch Vornamen oder Alltagswörter sind: nur ohne Zahl gesperrt („mo“ nein, „mo1998“ ja)
  const soft = /\d/.test(u) ? /^(mo|mod|alle|root|info|hm|meta|gemini|claude|zara|nike)$/ : null;
  for (const x of [plain, noNum, letters]) { if (soft && soft.test(x)) continue;
    if (/look+go+d/.test(x) || OFFICIAL.test(x) || BRANDS.has(x)) return "official";
    const m = /^(.*?)(official|offiziell|officiel|oficial|support|team|admin|help|hilfe|service)$/.exec(x); if (m && BRANDS.has(m[1])) return "official"; }
  return "";
}
/* Nachricht: { act: "ok" | "cover" | "block", why } – young = jemand von beiden ist unter 18, stranger = Nachrichtenanfrage */
function checkMsg(text, o) {
  if (!text) return { act: "ok" };
  if (o.young && groom(text)) return { act: "block", why: "groom" };
  const th = threat(text), ru = rude(text), gr = groom(text);
  if (o.stranger && (th || ru || gr)) return { act: "block", why: th ? "threat" : gr ? "sexual" : "rude" };
  if (th) return { act: "cover", why: "threat" };
  if (ru) return { act: "cover", why: "rude" };
  return { act: "ok" };
}
module.exports = { norm, badName, badBio, badUsername, checkMsg, threat, groom, rude };
