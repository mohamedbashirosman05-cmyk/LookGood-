# Prüfung 21.12.2026, Runde 1: klare Fehler, die der Prüf-Roboter und der Blick auf jeden Bildschirm gefunden haben.
# Aufruf: python3 patch_audit1.py LookGood.html   (Eingabe = App nach Login 5)
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:80], c)
    s = s.replace(a, b)

# 1) Abmelden fragt vorher (wie TikTok/Instagram) – vorher reichte ein einziger Tipp
rep('''$("pout").onclick=function(){if(SRV){''',
    '''$("pout").onclick=function(){lgSure("Abmelden?","Deine Daten bleiben gespeichert. Du kannst dich jederzeit wieder anmelden.","Abmelden",doLogout)};
function doLogout(){if(SRV){''')
rep('''welcome.classList.remove("hidden");$("tel").value=""};
$("pdel").onclick''', '''welcome.classList.remove("hidden");$("tel").value=""}
$("pdel").onclick''')

# 2) Konto löschen: roter Knopf, und mit Server stimmt der Text (alles wird gelöscht, nicht nur auf dem Gerät)
rep('''$("pdel").onclick=function(){menu("Konto löschen?","Dein Profil und deine Einstellungen werden von diesem Gerät gelöscht. Das kann nicht rückgängig gemacht werden.",[{t:"Endgültig löschen",fn:function(){''',
    '''$("pdel").onclick=function(){lgSure("Konto löschen?",SRV?"Dein Konto wird endgültig gelöscht – mit Profil, Kleidung, Chats und Freunden. Das kann nicht rückgängig gemacht werden.":"Dein Profil und deine Einstellungen werden von diesem Gerät gelöscht. Das kann nicht rückgängig gemacht werden.","Endgültig löschen",function(){''')
rep('''(tClear(),u?dropAcc(u):Promise.resolve()).then(wipe).then(function(){try{localStorage.removeItem("lg_prof")}catch(e){}setTimeout(function(){location.reload()},150)})}}])};''',
    '''(tClear(),u?dropAcc(u):Promise.resolve()).then(wipe).then(function(){try{localStorage.removeItem("lg_prof")}catch(e){}setTimeout(function(){location.reload()},150)})})};''')

# 3) Profil-Kopf: die Zeile "Angemeldet mit …" sah aus wie ein leeres Eingabefeld → weg (steht unter Login-Daten)
rep('''.puser,.pinfo{color:var(--muted)}''', '''.puser,.pinfo{color:var(--muted)}
#profile #pinfo{display:none}''')

# 4) Login-Daten: Passwort nur, wenn es eine E-Mail gibt (ohne E-Mail kann man sich nicht mit Passwort anmelden);
#    „Passwort vergessen?“ nur, wenn es ein Passwort gibt
rep('''    {t:prof.email?"E-Mail ändern":"E-Mail hinzufügen",fn:emailSheet},{t:prof.pw?"Passwort ändern":"Passwort festlegen",fn:pwSheet},{t:"Passwort vergessen?",fn:forgotSheet}])}''',
    '''    {t:prof.email?"E-Mail ändern":"E-Mail hinzufügen",fn:emailSheet}].concat(prof.email?[{t:prof.pw?"Passwort ändern":"Passwort festlegen",fn:pwSheet}]:[],prof.email&&prof.pw?[{t:"Passwort vergessen?",fn:forgotSheet}]:[]))}''')
rep('''+(prof.phone?" ("+(prof.cc||"+49")+" "+prof.phone+"). ":". ")''', '''+(prof.phone?" ("+telFmt(prof.cc||"+49",prof.phone)+"). ":". ")''')

# 5) Garderobe: Filter „Alle“ heißt auf Englisch „All“ (nicht „Everyone“)
rep('''"Alle":"Everyone|Tout le monde|Todos|Todos|الجميع|सभी|所有人",''', '''"Alle":"All|Tous|Todos|Todos|الكل|सभी|全部",''')

# 6) Garderobe: Knopf-Beschriftung nie mitten im Wort trennen („Accessorie-s“) – lange Wörter werden etwas kleiner
rep('''.wcb span{overflow-wrap:anywhere;hyphens:auto;max-width:100%}''', '''.wcb span{display:block;overflow-wrap:normal;word-break:normal;hyphens:manual;max-width:100%}''')
rep('''    b.innerHTML=wico(k);b.appendChild(el("span","",c?c.n:"Mehr"));b.onclick=function(){if(k==="more")wdMore();else catSheet(k)};x[0].appendChild(b)})});''',
    '''    b.innerHTML=wico(k);b.appendChild(el("span","",c?c.n:"Mehr"));b.onclick=function(){if(k==="more")wdMore();else catSheet(k)};x[0].appendChild(b)})});
  setTimeout(wcbFit,0);setTimeout(wcbFit,400);''')
rep('''function wdBuild(){wv.textContent="";''', '''function wcbFit(){document.querySelectorAll(".wcb span").forEach(function(s){if(!s.offsetWidth)return;s.style.fontSize="";var f=parseFloat(getComputedStyle(s).fontSize),n=0;
  while(s.scrollWidth>s.clientWidth+.5&&f>7.5&&n<14){f-=.5;s.style.fontSize=f+"px";n++}})}
addEventListener("resize",function(){clearTimeout(wcbFit.t);wcbFit.t=setTimeout(wcbFit,150)});
function wdBuild(){wv.textContent="";''')
rep('''function applyLang(){''', '''function applyLang(){setTimeout(function(){try{wcbFit()}catch(e){}},50);''')

# 7) Wetter nicht erreichbar: verständliche Meldung statt „Live-Wetter nur in der Datei-Version“
rep('''tr(err?"Live-Wetter nur in der Datei-Version":"Lädt …")''', '''tr(err?"Wetter gerade nicht erreichbar":"Lädt …")''')

# 8) Chat-Menü (drei Punkte oben im Chat): gleiches ruhiges Menü mit Kopf und Symbolen wie beim langen Drücken in der Liste
rep('''function soChatMenu(u){menu(soNm(u),"",[{t:"Profil ansehen",fn:function(){soProfile(u.id,u)}},{t:CH.muted?"Stummschaltung aufheben":"Stummschalten",fn:function(){soMute(u,!CH.muted,function(){CH.muted=!CH.muted;soChatSub()})}},
  {t:"Chat leeren",fn:function(){soClear(u)}},{t:"Blockieren",fn:function(){soBlock(u)}},{t:"Melden",fn:function(){soReport(u)}}])}''',
    '''function soChatMenu(u){soSheet(u,[[{i:"user",t:"Profil ansehen",fn:function(){soProfile(u.id,u)}},
    {i:CH.muted?"bell":"bellOff",t:CH.muted?"Stummschaltung aufheben":"Stummschalten",fn:function(){soMute(u,!CH.muted,function(){CH.muted=!CH.muted;soChatSub()})}}],
  [{i:"trash",t:"Chat leeren",fn:function(){soClear(u)}}],
  [{i:"block",t:"Blockieren",fn:function(){soBlock(u)},warn:1},{i:"flag",t:"Melden",fn:function(){soReport(u)},warn:1}]])}''')

# 9) Einstellungen: Sende-Ton bekommt ein Lautsprecher-Symbol statt der Glocke
rep('''{i:"bell",t:"Sende-Ton",''', '''{i:"vol",t:"Sende-Ton",''')
rep('''flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'};''',
    '''flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
vol:'<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'};''')

open(p, 'w', encoding='utf-8').write(s)
print('audit1 ok')
