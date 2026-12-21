# Prüfung 21.12.2026, Runde 2: weitere klare Fehler aus dem Prüf-Roboter.
# Aufruf: python3 patch_audit2.py LookGood.html   (Eingabe = App nach patch_audit1.py)
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:80], c)
    s = s.replace(a, b)

# 1) Code konnte nicht gesendet werden (zu viele Versuche, falsche Nummer, kein Netz):
#    vorher stand trotzdem „Wir haben dir einen Code geschickt“ mit laufender Uhr.
#    Jetzt: klare Meldung auf dem Code-Bildschirm + Knopf „Neuen Code senden“.
rep('''function srvCode(body,sms,cb){api("/api/auth/code","POST",body).then(function(j){if(j.status===429)return slow();if(j.status!==200)return offline();''',
    '''function srvCode(body,sms,cb,fail){var no=function(m,f){if(fail)fail(m);else f()};
  api("/api/auth/code","POST",body).then(function(j){if(j.status===429)return no("Zu viele Versuche. Warte kurz und versuch es noch mal.",slow);
  if(j.error==="send_failed"||j.status===400){var m=sms?"Der Code konnte nicht gesendet werden. Prüf die Nummer und versuch es noch mal.":"Der Code konnte nicht gesendet werden. Prüf die E-Mail-Adresse und versuch es noch mal.";return no(m,function(){say(m)})}
  if(j.status!==200)return no("Keine Verbindung zum Server. Versuch es gleich noch mal.",offline);''')
rep('''if(j.dev){if(cb)cb(j.dev);setTimeout(function(){codeNote(j.dev,sms)},400)}}).catch(offline)}''',
    '''if(j.dev){if(cb)cb(j.dev);setTimeout(function(){codeNote(j.dev,sms)},400)}}).catch(function(){no("Keine Verbindung zum Server. Versuch es gleich noch mal.",offline)})}
function cFail(ctx,m){if(cCtx!==ctx)return;clearInterval(cTimer);try{otpStop()}catch(e){}
  $("cSub").textContent=tr("Der Code an # konnte nicht gesendet werden.").replace("#","\\u2066"+ctx.to+"\\u2069");
  $("cerr").textContent=tr(m);cLeft=0;cExp=1;paintRe();var v=$("cvalid");if(v){v.textContent="";v.classList.remove("old")}}''')
rep('''if(SRV)srvCode(ctx.a,ctx.sms,function(c){code=c});''',
    '''if(SRV)srvCode(ctx.a,ctx.sms,function(c){code=c},function(m){cFail(ctx,m)});''')

# 2) „Sonnenbrillen“ fehlte in der Übersetzung (stand auf Englisch deutsch da) – Eintrag kommt über die JSON-Datei.

# 3) Leere Kategorie: Text sagte noch „erkennt die Farbe“ – seit Garderobe v3 gibt es keine Farbangabe mehr.
rep('''"Mach ein Foto von deinem ersten Teil. Die App schneidet es aus und erkennt die Farbe."));panel''',
    '''"Mach ein Foto von deinem ersten Teil. Die App stellt es frei und sortiert es ein."));panel''')

# 4) Kleiderschrank-Raster: Nummern „#1 #2 #1“ standen doppelt unter den Teilen (Zählung pro Art,
#    in „Alle“ sinnlos). Große Apps zeigen nur das Foto; ein eigener Name bleibt sichtbar.
rep('''if(it.name||it.no)b.appendChild(el("small","",it.name||"#"+it.no));''',
    '''if(it.name)b.appendChild(el("small","",it.name));''')

# 5) Hinweis-Karte im Chat (z. B. „Benachrichtigungen aufs iPhone“): Text war auf „Add LOOK GO…“ abgeschnitten.
#    Jetzt bricht der Text um, der Knopf steht darunter, das × oben rechts.
# 6) Kleine Tippflächen größer machen, ohne das Aussehen zu ändern (unsichtbarer Rand um den Knopf):
#    × an den Outfit-Teilen (24 px), „Alles löschen“/„Bearbeiten“, „Falsche Nummer?“, kleine Links.
rep('''</style>''', '''.ncard{flex-wrap:wrap;align-items:flex-start;row-gap:10px}
.ncard .nic{margin-top:1px}
.ncard .sti{flex:1 1 calc(100% - 60px);padding-inline-end:26px}
.ncard .sti b,.ncard .sti small{white-space:normal;overflow:visible}
.ncard .fbtn{margin-inline-start:50px}
.ncard .nx{position:absolute;top:6px;inset-inline-end:6px}
.nx{position:relative}.nx::after{content:"";position:absolute;inset:-7px;border-radius:50%}
.wx::after{content:"";position:absolute;inset:-9px;border-radius:50%}
.wsm{position:relative}.wsm::after{content:"";position:absolute;inset:-7px -3px}
.link.mini{padding:8px 0;margin-block:-6px}
#cWrong{padding:8px 0;margin:-14px 0 6px}
</style>''', n=1)

open(p, 'w', encoding='utf-8').write(s)
print('audit2 ok')

# 7) Nach Anmelden/Registrieren/Abmelden lädt die App neu – vorher lief dabei jedes Mal die
#    Start-Animation (Logo + „Überspringen“) noch einmal. Große Apps gehen direkt weiter.
s = open(p, encoding='utf-8').read()
c = s.count('location.reload()')
assert c == 7, c
s = s.replace('location.reload()', 'reloadQ()')
rep('''setTimeout(finish,matchMedia("(prefers-reduced-motion: reduce)").matches?900:2900);''',
    '''window.reloadQ=function(){try{sessionStorage.setItem("lg_quick","1")}catch(e){}location.reload()};
var QUICK=false;try{QUICK=sessionStorage.getItem("lg_quick")==="1";sessionStorage.removeItem("lg_quick")}catch(e){}
if(QUICK)splash.classList.add("quick");
setTimeout(finish,QUICK?40:matchMedia("(prefers-reduced-motion: reduce)").matches?900:2900);''')
rep('''</style>''', '''#splash.quick,#splash.quick *{animation:none!important;transition:none!important}
#splash.quick{opacity:0}
</style>''')
open(p, 'w', encoding='utf-8').write(s)
print('audit2b ok')
