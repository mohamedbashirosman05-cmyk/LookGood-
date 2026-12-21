# Prüfung 21.12.2026, Runde 3: was alle großen Apps in den Einstellungen haben und LOOK GOOD fehlte.
#  - Hilfe (Mo kennt die App), Problem melden, Meine Daten herunterladen (DSGVO Art. 15/20), Versionsnummer.
# Aufruf: python3 patch_audit3.py LookGood.html   (Eingabe = App nach patch_audit2.py)
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:80], c)
    s = s.replace(a, b)

# Symbole
rep('''vol:'<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'};''',
    '''vol:'<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01"/>',
bug:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 7v4M12 14h.01"/>',
dl:'<path d="M12 3v12M7 10l5 5 5-5M4 19h16"/>'};''')

# Neue Gruppe in den Einstellungen
rep('''{i:"globe",t:"Sprache",s:function(){return prof.lang},go:function(){choose("Sprache","lang",LN,function(){prof.langSet=true;saveProf();applyLang()})}}]]];''',
    '''{i:"globe",t:"Sprache",s:function(){return prof.lang},go:function(){choose("Sprache","lang",LN,function(){prof.langSet=true;saveProf();applyLang()})}}]],
 ["Hilfe und Info",[{i:"help",t:"Hilfe",s:"Frag Mo – Mo kennt die App",go:function(){$("profile").classList.add("hidden");$("t-chat").click()}},
  {i:"bug",t:"Problem melden",s:"Etwas klappt nicht? Schreib es uns",go:function(){bugSheet()}},
  {i:"dl",t:"Meine Daten herunterladen",s:"Eine Kopie von allem, was gespeichert ist",go:function(){dataExport()}}]]];
var APPV="1.0";
function bugSheet(){if(!SRV)return say("Dafür braucht die App den Server. Öffne LOOK GOOD über deinen Link.");
  osheet(function(P){P.appendChild(el("h3","","Problem melden"));P.appendChild(el("p","fine","Beschreib kurz, was passiert ist und wo. Wir lesen jede Nachricht."));
    var ta=document.createElement("textarea");ta.className="fbta";ta.maxLength=2000;ta.rows=5;ta.placeholder=tr("Was ist passiert?");ta.setAttribute("aria-label",tr("Was ist passiert?"));P.appendChild(ta);
    var er=el("p","err");er.setAttribute("role","alert");P.appendChild(er);
    var b=el("button","btn primary","Senden");b.type="button";b.onclick=function(){var t=ta.value.trim();if(t.length<5){er.textContent=tr("Schreib bitte ein paar Worte mehr.");return}
      b.disabled=true;er.textContent="";api("/api/feedback","POST",{text:t,info:{v:APPV,lang:prof.lang,ua:navigator.userAgent.slice(0,200),w:innerWidth,h:innerHeight,theme:document.documentElement.getAttribute("data-theme")||""}}).then(function(j){b.disabled=false;
        if(j.status===200){closeO();say("Danke! Deine Nachricht ist angekommen.")}else er.textContent=tr(j.status===429?"Zu viele Versuche. Warte kurz und versuch es noch mal.":"Keine Verbindung zum Server. Versuch es gleich noch mal.")})
      .catch(function(){b.disabled=false;er.textContent=tr("Keine Verbindung zum Server. Versuch es gleich noch mal.")})};P.appendChild(b);setTimeout(function(){ta.focus()},250)})}
function dataExport(){if(!SRV)return say("Dafür braucht die App den Server. Öffne LOOK GOOD über deinen Link.");
  osheet(function(P){P.appendChild(el("h3","","Meine Daten herunterladen"));P.appendChild(el("p","fine","Du bekommst eine Datei mit deinem Profil, deiner Kleidung, deinen Freunden, deinen Nachrichten und deinen Gesprächen mit Mo."));
    var b=el("button","btn primary","Datei erstellen");b.type="button";b.onclick=function(){b.disabled=true;b.textContent=tr("Wird erstellt …");
      fetch("/api/me/export",{headers:{Authorization:"Bearer "+ls("lg_tok")}}).then(function(r){if(r.status===429)throw"slow";if(!r.ok)throw"err";return r.blob()}).then(function(bl){
        var a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download="lookgood-daten-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();
        setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},5000);closeO();say("Deine Daten sind heruntergeladen.")})
      .catch(function(e){b.disabled=false;b.textContent=tr("Datei erstellen");say(e==="slow"?"Zu viele Versuche. Warte kurz und versuch es noch mal.":"Keine Verbindung zum Server. Versuch es gleich noch mal.")})};P.appendChild(b)})}''')

# Versionsnummer unten im Profil (wie Instagram/WhatsApp)
rep('''<button class="link" id="pdel" type="button" style="align-self:center;color:var(--muted)">Konto löschen</button>''',
    '''<button class="link" id="pdel" type="button" style="align-self:center;color:var(--muted)">Konto löschen</button>
      <p class="pver" id="pver"></p>''')
rep('''  chatHead();renderSets()}''', '''  chatHead();renderSets();$("pver").textContent="LOOK GOOD · "+tr("Version")+" "+APPV}''')
rep('''</style>''', '''.pver{align-self:center;margin:2px 0 8px;font-size:.74rem;color:var(--muted);opacity:.8}
.fbta{width:100%;min-height:120px;resize:vertical;padding:12px 14px;border-radius:16px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:1rem;line-height:1.4}
.fbta:focus{outline:2px solid var(--accent);outline-offset:1px}
</style>''')

open(p, 'w', encoding='utf-8').write(s)
print('audit3 ok')

# Blockierte Personen in den Einstellungen (Instagram/WhatsApp: Datenschutz → Blockiert) – vorher nur versteckt auf „Freunde hinzufügen“
s = open(p, encoding='utf-8').read()
rep('''["Datenschutz",[{i:"pin",t:"Standort für die KI",s:"Die KI darf deine Stadt für Vorschläge nutzen",sw:"loc"}]],''',
    '''["Datenschutz",[{i:"pin",t:"Standort für die KI",s:"Die KI darf deine Stadt für Vorschläge nutzen",sw:"loc"},{i:"ban",t:"Blockierte Personen",s:"Wen du blockiert hast",go:function(){blockedSheet()}}]],''')
rep('''var APPV="1.0";''', '''var APPV="1.0";
function blockedSheet(){if(!SRV)return say("Dafür braucht die App den Server. Öffne LOOK GOOD über deinen Link.");
  osheet(function(P){P.appendChild(el("h3","","Blockierte Personen"));P.appendChild(el("p","fine","Blockierte Personen können dich nicht finden und dir nicht schreiben. Sie erfahren nicht, dass du sie blockiert hast."));
    var box=el("div","blkl");box.appendChild(el("p","fine","Lädt …"));P.appendChild(box);
    soApi("/api/friends").then(function(L){box.textContent="";if(L.status!==200){box.appendChild(el("p","fine","Keine Verbindung zum Server. Versuch es gleich noch mal."));return}
      if(!L.blocked.length){box.appendChild(el("p","blk0","Du hast niemanden blockiert."));return}
      L.blocked.forEach(function(u){u.rel="blocked";box.appendChild(soUserRow(u,function(){blockedSheet()}))})})},"Fertig")}''')
rep('''dl:'<path d="M12 3v12M7 10l5 5 5-5M4 19h16"/>'};''', '''dl:'<path d="M12 3v12M7 10l5 5 5-5M4 19h16"/>',
ban:'<circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6"/>'};''')
rep('''</style>''', '''.blkl{display:flex;flex-direction:column;gap:4px;max-height:50vh;overflow:auto}
.blk0{text-align:center;color:var(--muted);font-size:.9rem;padding:14px 0}
</style>''')
open(p, 'w', encoding='utf-8').write(s)
print('audit3b ok')

# „Erscheinungsbild“ war auf dem iPhone abgeschnitten („Erscheinungsbi…“) → iOS-Wort „Darstellung“,
#  und die Hell/Dunkel-Knöpfe etwas schmaler (Französisch/Spanisch auf kleinen iPhones auch abgeschnitten)
s = open(p, encoding='utf-8').read()
rep('''{i:"moon",t:"Erscheinungsbild",''', '''{i:"moon",t:"Darstellung",''')
rep('''"Erscheinungsbild":"Appearance|Apparence|Apariencia|Aparência|المظهر|दिखावट|外观",''',
    '''"Erscheinungsbild":"Appearance|Apparence|Apariencia|Aparência|المظهر|दिखावट|外观",
"Darstellung":"Appearance|Apparence|Apariencia|Aparência|المظهر|दिखावट|外观",''')
rep('''</style>''', '''.set .seg button{padding:7px 11px}
</style>''')
open(p, 'w', encoding='utf-8').write(s)
print('audit3c ok')

# Ungültiger Wert bei „Darstellung“ (z. B. aus alten Versionen) → keiner der Knöpfe war markiert. Jetzt: zurück auf „wie das Handy“.
s = open(p, encoding='utf-8').read()
rep('''if(prof.theme)document.documentElement.setAttribute("data-theme",prof.theme);''',
    '''if(prof.theme&&prof.theme!=="light"&&prof.theme!=="dark")prof.theme="";
if(prof.theme)document.documentElement.setAttribute("data-theme",prof.theme);''')
# „Registrieren“/„Anmelden“-Link unter den Knöpfen: auf Arabisch nur 28 px breit → größere Tippfläche
rep('''</style>''', '''#swMode{padding:8px 6px;margin:-8px -6px}
</style>''')
open(p, 'w', encoding='utf-8').write(s)
print('audit3d ok')

# iPad/breite Bildschirme: Chat, „Freunde hinzufügen“ und Story gingen über die ganze Breite (Blasen ganz links/rechts),
# alles andere steht mittig. Jetzt: gleiche mittige Spalte wie die übrigen Seiten.
s = open(p, encoding='utf-8').read()
rep('''</style>''', '''@media (min-width:700px){#schat,#sfr,#sprof{padding-inline:max(0px,calc((100% - 720px)/2))}
#fview{max-width:min(600px,calc(100vh*.62));margin-inline:auto;box-shadow:0 0 0 100vmax #07060a}}
</style>''')
# Wetter-Hinweis „Diese Vorschau darf keine Wetterdaten abrufen …“ nur noch in der claude.ai-Vorschau, nicht für echte Nutzer
rep('''$("wnote").textContent=err?tr(''', '''$("wnote").textContent=err&&window.claude?tr(''')
open(p, 'w', encoding='utf-8').write(s)
print('audit3e ok')
s = open(p, encoding='utf-8').read()
rep('''var w=window.innerWidth,left=e.clientX<w*.3;if(document.documentElement.dir==="rtl")left=e.clientX>w*.7;show(left?i-1:i+1)});''',
    '''var sr=stage.getBoundingClientRect(),w=sr.width||window.innerWidth,x=e.clientX-sr.left,left=x<w*.3;if(document.documentElement.dir==="rtl")left=x>w*.7;show(left?i-1:i+1)});''')
open(p, 'w', encoding='utf-8').write(s)
print('audit3f ok')
