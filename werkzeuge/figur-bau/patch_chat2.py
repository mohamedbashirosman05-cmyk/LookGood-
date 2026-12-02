# Chat 2.0 in die App einbauen (2.12.2026).
# Aufruf: python3 patch_chat2.py <LookGood.html> <qr.min.js>
import sys, os, re, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
src, qrjs = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    assert n == cnt, (n, old[:140])
    s = s.replace(old, new)

# 1) neuer Chat-Code statt des alten Blocks (Kamera, Editor, Ansehen bleiben gleich)
a = s.index('/* ===== Freunde, Chat, Flash (echt über den Server, 30.11.2026) ===== */')
b = s.index('\napplyLang();\n})();\n</script>', a)
old = s[a:b]
k1 = old.index('/* ---------- Flash: Kamera ---------- */')
k2 = old.index('show(0);raf=requestAnimationFrame(loop)}') + len('show(0);raf=requestAnimationFrame(loop)}')
new = open(HERE + '/chat2_head.js', encoding='utf-8').read() + old[k1:k2] + '\n' + open(HERE + '/chat2_tail.js', encoding='utf-8').read()
qr = open(qrjs, encoding='utf-8').read().strip()
new = '/* QR-Code-Generator – Copyright (c) 2009 Kazuhiko Arase, MIT-Lizenz */\n' + qr + '\n' + new
open(HERE + '/freunde.js', 'w', encoding='utf-8').write(new)
s = s[:a] + new + s[b:]

# 2) Aussehen
css = open(HERE + '/chat2.css', encoding='utf-8').read()
i = s.rindex('</style>')
s = s[:i] + css + s[i:]

# 3) Home-Bildschirm-App (Symbol, Name, Manifest)
rep('<title>Look Good</title>', '''<title>Look Good</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="LOOK GOOD">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" content="#F4F1FA">''')

# 4) Anmeldung: Benutzername im Schritt „Wie sollen wir dich nennen?“
rep('''      <label>Spitzname<input id="oNick" type="text" autocomplete="nickname" maxlength="20"></label></div>''',
    '''      <label>Spitzname<input id="oNick" type="text" autocomplete="nickname" maxlength="20"></label>
      <label for="oUser">Benutzername</label><span class="unf"><span class="at">@</span><input id="oUser" type="text" autocapitalize="none" autocomplete="username" spellcheck="false" maxlength="20" aria-label="Benutzername"></span><p class="unst" id="oUserSt"></p></div>''')
rep('''  if(i===1){var n=$("oNick").value.trim();if(!n)return oerr("Gib deinen Spitznamen ein.");prof.nick=n;return true}''',
    '''  if(i===1){var n=$("oNick").value.trim();if(!n)return oerr("Gib deinen Spitznamen ein.");prof.nick=n;
    var u=unNorm($("oUser").value);if(!unOk(u))return oerr("Der Benutzername braucht 3–20 Zeichen: a–z, 0–9, Punkt oder Unterstrich.");
    if(SRV&&ls("lg_tok")&&u!==prof.user){var c=UNC[u];if(!c||c.available==null){$("oerr").textContent=tr("Wird geprüft …");unCheck(u,function(r){if(r.available)nextStep();else oerr(r.available===false?"Dieser Benutzername ist schon vergeben.":"Keine Verbindung zum Server. Versuch es gleich noch mal.")});return false}
      if(!c.available)return oerr("Dieser Benutzername ist schon vergeben.")}
    prof.user=u;return true}''')
rep('''$("onext").onclick=nextStep;''', '''$("onext").onclick=nextStep;
/* Benutzername: Vorschlag aus dem Spitznamen, solange man ihn nicht selbst ändert; Live-Prüfung */
var oUEd=false,oUW=unWire($("oUser"),$("oUserSt"));
$("oUser").addEventListener("input",function(e){if(e.isTrusted)oUEd=true});
$("oNick").addEventListener("input",function(){if(!oUEd){$("oUser").value=unNorm($("oNick").value).replace(/[._]/g,"");oUW()}});''')
rep('''$("oNick").value=prof.nick||"";''', '''$("oNick").value=prof.nick||"";$("oUser").value=prof.user||"";oUEd=!!prof.user;''')

# 5) Profil bearbeiten: Benutzername prüfen
rep('''    if(!v.nick)return"Gib deinen Spitznamen ein.";''', '''    if(!v.nick)return"Gib deinen Spitznamen ein.";
    if(v.user&&!unOk(unNorm(v.user)))return"Der Benutzername braucht 3–20 Zeichen: a–z, 0–9, Punkt oder Unterstrich.";
    if(v.user&&UNC[unNorm(v.user)]&&UNC[unNorm(v.user)].available===false&&unNorm(v.user)!==prof.user)return"Dieser Benutzername ist schon vergeben.";''')
rep('''prof.user=v.user.replace(/^@/,"").replace(/[^\\w.]/g,"");''', '''prof.user=unNorm(v.user);''')

# 6) Einstellung „Freunde und Nachrichten“ schaltet die Push-Benachrichtigungen
rep('''if(r.sw==="loc")say(prof.loc?"Die KI darf deinen Standort nutzen.":"Die KI sieht deinen Standort nicht mehr.")};''',
    '''if(r.sw==="loc")say(prof.loc?"Die KI darf deinen Standort nutzen.":"Die KI sieht deinen Standort nicht mehr.");if(r.sw==="nF")soPushToggle(prof.nF)};''')

# 8) Start: erst eigene, noch nicht hochgeladene Änderungen senden, dann Neueres vom Server holen
#    (sonst könnten frisch hinzugefügte Kleidungsstücke beim Neuladen verloren gehen)
rep('''    api("/api/me").then(function(p){if(p.status===401)return lost();if(p.status!==200)return;''',
    '''    pushing=false;push().then(function(){return api("/api/me")}).then(function(p){if(p.status===401)return lost();if(p.status!==200)return;''')

# 7) Übersetzungen
sys.path.insert(0, HERE)
from trans_chat2 import T
i = s.index('var D={'); j = s.index('\n};', i) + 3
tmp = '/tmp/claude-0/_d2.js' if os.path.isdir('/tmp/claude-0') else '/tmp/_d2.js'
open(tmp, 'w', encoding='utf-8').write(s[i:j] + '\nconsole.log(JSON.stringify(Object.keys(D)));')
have = set(json.loads(subprocess.check_output(['node', tmp])))
add = []
for k, v in T.items():
    assert len(v.split('|')) == 7, k
    if k not in have: add.append('"%s":"%s",' % (k.replace('"', '\\"'), v.replace('"', '\\"')))
rep('var D={\n', 'var D={\n' + '\n'.join(add) + '\n')
open(src, 'w', encoding='utf-8').write(s)
print('ok, translations added:', len(add))
