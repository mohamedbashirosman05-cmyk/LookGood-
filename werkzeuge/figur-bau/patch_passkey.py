# -*- coding: utf-8 -*-
"""Face ID echt (Passkeys/WebAuthn) statt des nachgemachten Apple-Fensters + Codes gelten 2 Minuten (6.12.2026).
Aufruf: python3 patch_passkey.py LookGood.html"""
import sys, os
p = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
s = open(p, encoding="utf-8").read()
def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt: raise SystemExit("Stelle %d-mal gefunden (erwartet %d): %r" % (n, cnt, old[:100]))
    s = s.replace(old, new)
FID24 = '<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M8.5 9v2M15.5 9v2M12.5 9v4.5h-1M8.8 16c1.8 1.6 4.6 1.6 6.4 0"/>'
# Anmelde-Seite: echter Face-ID-Knopf, altes Apple-Fenster versteckt
rep('      <button class="btn apple" type="button" data-go="Apple">',
    '      <button class="btn face hidden" type="button" id="bFace"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 20v-8a6 6 0 0 1 6-6h8M44 6h8a6 6 0 0 1 6 6v8M58 44v8a6 6 0 0 1-6 6h-8M20 58h-8a6 6 0 0 1-6-6v-8M22 23v6M42 23v6M33 23v13h-3M23 43c5 5 13 5 18 0"/></svg><span id="tFace">Mit Face ID anmelden</span></button>\n'
    '      <button class="btn apple hidden" type="button" data-go="Apple">')
rep('      <p class="fine" style="text-align:center"><span id="swText"></span> <button class="link" id="swMode" type="button"></button></p>',
    '      <p class="fine" style="text-align:center"><span id="swText"></span> <button class="link" id="swMode" type="button"></button></p>\n'
    '      <button class="link hidden" id="bOldA" type="button">Früher mit Apple angemeldet? Hier weiter</button>')
rep('      <div class="otp" id="otp"></div>', '      <div class="otp" id="otp"></div>\n      <p class="cvalid" id="cvalid" aria-live="polite"></p>')
rep('var SKIP={oBirthT:1,', 'var SKIP={tFace:1,cvalid:1,oBirthT:1,')
rep('$("cc").value=prof.cc||$("cc").value;showA("am")}', '$("cc").value=prof.cc||$("cc").value;showA("am");pkShow()}')
# Codes: 2 Minuten mit Anzeige, danach "Neuen Code senden"
rep('cLeft=30;paintRe();clearInterval(cTimer);cTimer=setInterval(function(){cLeft--;paintRe();if(cLeft<=0)clearInterval(cTimer)},1000)}',
    'cLeft=30;cExp=Date.now()+CODE_MS;paintRe();clearInterval(cTimer);cTimer=setInterval(function(){cLeft--;paintRe();if(cLeft<=0&&cOld())clearInterval(cTimer)},1000)}')
a = s.index('function paintRe(){'); b = s.index('\n', s.index('b.textContent=cLeft>0?', a)) + 1
s = s[:a] + '''function paintRe(){var b=$("cRe"),old=cOld(),left=Math.max(0,Math.ceil((cExp-Date.now())/1000)),v=$("cvalid");b.disabled=cLeft>0&&!old;b.style.opacity=b.disabled?.55:1;
  b.textContent=old?tr("Neuen Code senden"):cLeft>0?tr("Code erneut senden in #").replace("#","0:"+String(cLeft).padStart(2,"0")):tr("Code erneut senden");
  if(v){v.textContent=old?tr("Der Code ist abgelaufen."):tr("Der Code gilt noch #.").replace("#",Math.floor(left/60)+":"+String(left%60).padStart(2,"0"));v.classList.toggle("old",old)}
  var g=$("cgo");if(g&&!g.disabled)g.textContent=tr(old?"Neuen Code senden":"Bestätigen")}
''' + s[b:]
rep('$("cRe").onclick=function(){if(cLeft>0||!cCtx)return;', '$("cRe").onclick=function(){if((cLeft>0&&!cOld())||!cCtx)return;')
rep('''  if(v.length<6){$("cerr").textContent=tr("Der Code hat 6 Ziffern.");return}''',
    '''  if(cOld()){$("cerr").textContent=tr("Der Code ist abgelaufen. Lass dir einen neuen schicken.");return}
  if(v.length<6){$("cerr").textContent=tr("Der Code hat 6 Ziffern.");return}''')
rep('$("cgo").onclick=verify;', '$("cgo").onclick=function(){if(cOld()){if(cCtx){sendCode(cCtx);say("Neuer Code ist unterwegs.")}return}verify()};')
rep('''  if(j.dev){if(cb)cb(j.dev);setTimeout(function(){codeNote(j.dev,sms)},400)}}).catch(offline)}''',
    '''  if(j.ttl){CODE_MS=j.ttl*1000;cExp=Date.now()+CODE_MS}if(j.dev){if(cb)cb(j.dev);setTimeout(function(){codeNote(j.dev,sms)},400)}}).catch(offline)}''')
rep('''    if(j.error==="bad_code")return codeBad();
    if(j.error==="wrong_password")''', '''    if(j.error==="bad_code")return codeBad();
    if(j.error==="code_expired")return codeOld();
    if(j.error==="wrong_password")''')
rep('''    if(j.error==="bad_code")return codeBad();if(j.status===429)return slow();offline()}).catch(offline);''',
    '''    if(j.error==="bad_code")return codeBad();if(j.error==="code_expired")return codeOld();if(j.status===429)return slow();offline()}).catch(offline);''')
rep('''j.error==="bad_code"?"Der Code ist falsch. Versuch es noch mal.":''', '''j.error==="code_expired"?"Der Code ist abgelaufen. Lass dir einen neuen schicken.":j.error==="bad_code"?"Der Code ist falsch. Versuch es noch mal.":''', 2)
# Einstellungen: Face ID und Passkeys
rep('''go:loginSheet},{i:"eye",''', '''go:loginSheet},{i:"face",t:"Face ID und Passkeys",s:"Anmelden ohne Passwort und ohne Code",go:function(){pkSheet()}},{i:"eye",''')
rep('''globe:'<circle cx="12" cy="12" r="9"/>''', '''face:\'''' + FID24 + '''\',
globe:'<circle cx="12" cy="12" r="9"/>''')
# nach dem Start einmal anbieten
rep('''var S=ls("lg_sync")||{};if(p.ver>(S.ver||0)){p.token=ls("lg_tok");srvIn(p,prof.login)}})}).catch(function(){})}''',
    '''var S=ls("lg_sync")||{};if(p.ver>(S.ver||0)){p.token=ls("lg_tok");srvIn(p,prof.login)}else pkOffer()})}).catch(function(){})}''')
js = open(os.path.join(here, "passkey_client.js"), encoding="utf-8").read()
mk = 'function codeNote(c,sms){'
i = s.index(mk); s = s[:i] + js + s[i:]
rep('document.querySelectorAll("[data-go]").forEach(function(b){b.onclick=function(){provider(b.dataset.go)}});',
    'document.querySelectorAll("[data-go]").forEach(function(b){b.onclick=function(){provider(b.dataset.go)}});\n$("bFace").onclick=pkAuth;$("bOldA").onclick=pkOldApple;')
css = open(os.path.join(here, "passkey.css"), encoding="utf-8").read()
i = s.index('</style>'); s = s[:i] + css + s[i:]
open(p, "w", encoding="utf-8").write(s); print("ok")
