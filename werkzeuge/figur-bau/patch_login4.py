# Login 4 (16 Dez 2026, Besitzer: Twitch-Bilder + Text):
#  A) ein Handle statt Spitzname + Benutzername, Logo ohne Augen
#  B) Anmelde-/Registrier-Seite: Telefonnummer oben, "oder", Google + Apple mit Logo, keine E-Mail mehr
#  C) echtes Google (Google Identity Services) wenn GOOGLE_CLIENT_ID gesetzt; Apple-Knopf öffnet den echten Face-ID-Dialog (Passkey)
# Aufruf: python3 patch_login4.py <LookGood.html> <login4.js> <login4.css>
import sys
p = sys.argv[1]
s = open(p, encoding="utf-8").read()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:90], c)
    s = s.replace(a, b)


# ---------- A) Logo: keine Augen in den OO ----------
rep('.logo .o::before{content:"";position:absolute;left:50%;top:52%;width:.08em;height:.08em;border-radius:50%;background:var(--ink);box-shadow:.17em 0 0 var(--ink);transform:translate(-.125em,-.04em)}', '')

# ---------- A) ein Handle: nur noch @Benutzername ----------
rep('<div class="step hidden" data-s="1"><h2>Wie sollen wir dich nennen?</h2><p class="sub">So spricht dich dein Stylist an.</p>\n      <label>Spitzname<input id="oNick" type="text" autocomplete="nickname" maxlength="20"></label>\n      <label for="oUser">Benutzername</label>',
    '<div class="step hidden" data-s="1"><h2>Dein Benutzername</h2><p class="sub">Damit finden dich deine Freunde und können dich hinzufügen.</p>\n      <label for="oUser">Benutzername</label>')
rep('$("oNick").value=prof.nick||"";', '')
rep('if(i===1){var n=$("oNick").value.trim();if(!n)return oerr("Gib deinen Spitznamen ein.");prof.nick=n;', 'if(i===1){prof.nick="";')
rep('    {id:"nick",label:"Spitzname",val:prof.nick,ac:"nickname"},\n', '')
rep('    if(!v.nick)return"Gib deinen Spitznamen ein.";\n', '')
rep('prof.nick=v.nick.slice(0,20);prof.name=v.name;', 'prof.nick="";prof.name=v.name;')
rep('var nm=prof.nick||prof.name,ini=', 'var nm=prof.name||prof.nick,ini=')
rep('$("pname").textContent=prof.nick||prof.name||tr("Dein Name");', '$("pname").textContent=((prof.name||"")+" "+(prof.last||"")).trim()||tr("Dein Name");')
rep('(prof.nick?" (likes to be called "+prof.nick+")":"")', '""')
rep('function soNm(u){return u.nick||u.first||(u.user?"@"+u.user:"?")}', 'function soNm(u){return u.first||u.nick||(u.user?"@"+u.user:"?")}')
rep('var b=unNorm(prof.nick||prof.name||"")', 'var b=unNorm(prof.name||"")')
rep('nick:prof.nick||"",photo:prof.photo||""', 'nick:"",photo:prof.photo||""')
rep('var l1=el("label","fl");l1.appendChild(el("small","","Spitzname"));var ni=el("input");ni.type="text";ni.maxLength=20;ni.value=prof.nick||"";l1.appendChild(ni);panel.appendChild(l1);\n', '')
rep('var nk=ni.value.trim(),u=unNorm(f.input.value),bio=bi.value.trim();if(!nk){er.textContent=tr("Gib deinen Spitznamen ein.");return}', 'var nk="",u=unNorm(f.input.value),bio=bi.value.trim();')
rep('if(u.nick&&u.first&&u.nick!==u.first){var nk=el("p","pnick");nk.textContent=tr("Spitzname")+": "+u.nick;box.appendChild(nk)}', '')

rep('if(!v){show("So finden dich deine Freunde.");', 'if(!v){show("3–20 Zeichen: a–z, 0–9, Punkt oder Unterstrich.");')

# ---------- B/C) Anmelde-Seite neu + echtes Google + Apple/Face ID ----------
import os
D = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(D, f), encoding="utf-8").read()
GLOGO = '<svg class="gl" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>'
ALOGO = '<svg class="al" viewBox="0 0 384 512" aria-hidden="true"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>'
fill = lambda t: t.replace("@GLOGO@", GLOGO).replace("@ALOGO@", ALOGO)

a = s.index('<div class="astep" id="am">'); b = s.index('<div class="astep hidden" id="ae">')
s = s[:a] + fill(rd("login4_am.html")) + s[b:]
rep('$("bFace").onclick=pkAuth;$("bOldA").onclick=pkOldApple;', '$("bOldA").onclick=pkOldApple;')
rep('function provider(p){if(p==="Google")gPick();else appleSheet()}', fill(rd("login4.js")))
rep('''function submitPhone(){
  var d=$("tel").value.replace(/\\D/g,"").replace(/^0+/,""),cc=$("cc").value;
  if(d.length<6||d.length>14){$("err").textContent=tr("Gib eine gültige Telefonnummer ein.");return false}''',
    '''function submitPhone(){
  var d=telDigits(),cc=$("cc").value;
  if(!telOk()){$("err").textContent=tr("Gib eine gültige Telefonnummer ein.");return false}''')
rep('$("pgo").onclick=submitPhone;', '$("pgo").onclick=submitPhone;["input","change"].forEach(function(t){$("tel").addEventListener(t,telPaint);$("cc").addEventListener(t,telPaint)});')
rep('''  $("hTitle").textContent=ts(s,"Konto erstellen","Willkommen zurück");
  $("hSub").textContent=ts(s,"Wähle, wie du dich registrieren möchtest.","Melde dich mit deinem Konto an.");
  $("tApple").textContent=ts(s,"Mit Apple registrieren","Mit Apple anmelden");''',
    '''  $("hTitle").textContent=ts(s,"Konto erstellen","Anmelden");
  $("hSub").textContent=ts(s,"Wie möchtest du dich registrieren?","Schön, dass du wieder da bist.");''')
rep('$("pgo").textContent=tr("Code per SMS senden");$("cc").value=prof.cc||$("cc").value;showA("am");pkShow()}',
    '$("pgo").textContent=tr("Weiter");$("cc").value=prof.cc||$("cc").value;telPaint();showA("am");pkShow()}')
a = s.index('function pkShow(){'); b = s.index('function pkOldApple(){')
s = s[:a] + '''function pkShow(){var s=mode==="signup",ap=isApple(),ok=pkCan(),N=tr(pkName()),B=$("bApple");
  $("iApple").innerHTML=ap?ALOGO:FID;
  $("tApple").textContent=ap?ts(s,"Mit Apple registrieren","Mit Apple anmelden"):tr(s?"Mit # registrieren":"Mit # anmelden").replace("#",N);
  B.classList.toggle("hidden",!ap&&!ok);
  var old=$("bOldA"),legacy=!s&&(SRV?!!ls("lg_dev")&&!SRV.strict:!!owner(AID));old.classList.toggle("hidden",!legacy);
  $("tMail").classList.toggle("hidden",s);
  if(ok)pkPrep(s?"signup":"login");gInit()}
''' + s[b:]
rep('return say(kind==="login"?tr("Abgebrochen. Ist auf diesem Gerät noch kein # für LOOK GOOD eingerichtet, melde dich mit E-Mail oder Telefonnummer an.").replace("#",N):tr("Abgebrochen."));',
    'return say(kind==="login"?tr("Abgebrochen oder kein Konto gefunden. Noch kein Konto? Tippe unten auf „Registrieren“."):tr("Abgebrochen."));')
rep('if(j.error==="unknown_passkey")return say(tr("Dieses # gehört zu keinem LOOK GOOD-Konto mehr. Melde dich mit E-Mail oder Telefonnummer an.").replace("#",N));',
    'if(j.error==="unknown_passkey")return say(tr("Dieses # gehört zu keinem LOOK GOOD-Konto mehr. Melde dich mit Telefonnummer oder Google an.").replace("#",N));')
rep('P.appendChild(el("p","fine","Damit wurde schon ein Konto erstellt. Pro Apple-ID, E-Mail-Adresse und Telefonnummer gibt es nur ein Konto."))',
    'P.appendChild(el("p","fine","Damit wurde schon ein Konto erstellt. Pro Telefonnummer, Google- und Apple-Konto gibt es nur ein Konto."))')
rep('''lg.innerHTML='<span class="g" style="font-size:2.2rem">G</span>';''', '''lg.innerHTML=GLOGO;lg.firstChild.style.cssText="width:34px;height:34px";''')
i = s.index('</style>'); s = s[:i] + rd("login4.css") + s[i:]

open(p, "w", encoding="utf-8").write(s)
print("ok")
