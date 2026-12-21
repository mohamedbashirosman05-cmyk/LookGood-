# Login 5 (21.12.2026): Apple-Knopf mit Logo überall (echtes "Mit Apple anmelden", sobald APPLE_CLIENT_ID da ist,
# sonst ehrlicher Hinweis), kein Face ID mehr auf der Login-Seite, angemeldet bleiben wie TikTok (Merk-Cookie),
# Telefonnummer wie WhatsApp ("Diese Nummer wird schon genutzt", "Nummer ändern", Code automatisch einfügen).
# Aufruf: python3 patch_login5.py LookGood.html   (Eingabe = App nach Login 4, wird überschrieben)
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:80], c)
    s = s.replace(a, b)

# ---------- HTML ----------
rep('''      <button class="link mini hidden" id="bOldA" type="button">Früher mit Apple angemeldet? Hier weiter</button>''',
    '''      <button class="link mini hidden" id="bOldA" type="button">Früher mit Apple angemeldet? Hier weiter</button>
      <button class="link mini hidden" id="bPk" type="button"></button>''')
rep('''      <p class="sub" id="cSub"></p>
      <div class="otp" id="otp"></div>''',
    '''      <p class="sub" id="cSub"></p>
      <button class="link mini" id="cWrong" type="button"></button>
      <div class="otp" id="otp"></div>''')
rep('''    <button class="btn primary" id="wSign" type="button">Konto erstellen</button>
    <button class="btn" id="wLogin" type="button">Anmelden</button>''',
    '''    <div class="iab hidden" id="iab" role="note"><p id="iabT"></p><button class="link" id="iabC" type="button">Link kopieren</button></div>
    <button class="btn primary" id="wSign" type="button">Konto erstellen</button>
    <button class="btn" id="wLogin" type="button">Anmelden</button>''')

# ---------- CSS ----------
rep('''.wtop{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center}''',
    '''.wtop{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center}
.iab{border:1px solid var(--line);background:var(--card);border-radius:14px;padding:12px 14px;margin:0 0 14px;font-size:13.5px;line-height:1.45;color:var(--muted)}
.iab p{margin:0 0 6px}.iab .link{font-size:13.5px;padding:0}
#cWrong{align-self:flex-start;margin:-6px 0 14px;padding:0}''')

# ---------- Start: warten, falls die App gerade still wieder anmeldet ----------
rep('''function finish(){if(done)return;done=true;''',
    '''var RST=0;
function finish(){if(done)return;if(RST&&Date.now()-RST<4000){setTimeout(finish,150);return}done=true;''')

# ---------- Apple: Logo überall; echtes Fenster mit APPLE_CLIENT_ID, sonst ehrlicher Hinweis ----------
rep('''function aTap(){if(!SRV)return say("Die Anmeldung mit Apple braucht den LOOK GOOD-Server. Öffne die App über deinen Render-Link.");
  if(!pkCan())return say(tr("# geht in diesem Browser nicht. Öffne LOOK GOOD in Safari oder Chrome.").replace("#",tr(pkName())));
  pkAuth()}''',
    '''/* Apple (21.12.2026): echtes „Mit Apple anmelden“ (Apple-Fenster mit Apple-ID), sobald APPLE_CLIENT_ID auf dem Server steht.
   Das gibt es nur mit dem Apple-Entwicklerkonto (99 $/Jahr). Bis dahin sagt der Knopf ehrlich, dass Apple noch eingerichtet wird. */
var AP={ld:0,ok:0};
function aInit(){if(!SRV||!SRV.apple||AP.ok||AP.ld)return;AP.ld=1;var sc=document.createElement("script");
  sc.src="https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";sc.async=true;
  sc.onload=function(){try{AppleID.auth.init({clientId:SRV.apple,scope:"name email",redirectURI:SRV.appleRedirect||location.origin+"/",usePopup:true});AP.ok=1}catch(e){AP.ld=0}};
  sc.onerror=function(){AP.ld=0};document.head.appendChild(sc)}
function aTap(){if(!SRV||!SRV.apple)return aSoon();if(!AP.ok){aInit();return say("Apple wird geladen … Tippe gleich noch mal.")}
  var md=mode;try{AppleID.auth.signIn().then(function(r){var a=r&&r.authorization;if(!a||!a.id_token)return aErr();aAuth(a.id_token,(r&&r.user)||{},md)},function(e){if(e&&/closed|cancel/i.test(String(e.error||"")))return;aErr()})}catch(e){aErr()}}
function aErr(){say("Die Anmeldung mit Apple hat nicht geklappt. Versuch es noch mal.")}
function aAuth(tok,u,md){say("Einen Moment …");var nm=u.name||{};
  api("/api/auth","POST",{method:"apple",idToken:tok,mode:md}).then(function(j){
    if(j.status===200){say("Konto wird geladen …");return srvIn(j,"Apple",function(){if(!prof.email&&u.email)prof.email=String(u.email);if(!prof.done){if(nm.firstName&&!prof.name)prof.name=String(nm.firstName).slice(0,30);if(nm.lastName&&!prof.last)prof.last=String(nm.lastName).slice(0,40)}})}
    if(j.error==="exists")return osheet(function(P){P.appendChild(el("h3","","Du hast schon ein Konto"));P.appendChild(el("p","fine","Mit dieser Apple-ID gibt es schon ein LOOK GOOD-Konto."));
      var b=el("button","btn primary","Anmelden");b.type="button";b.onclick=function(){closeO();showAuth("login");aAuth(tok,u,"login")};P.appendChild(b)});
    if(j.error==="no_account")return osheet(function(P){P.appendChild(el("h3","","Kein Konto gefunden"));P.appendChild(el("p","fine","Mit dieser Apple-ID gibt es noch kein LOOK GOOD-Konto."));
      var b=el("button","btn primary","Konto erstellen");b.type="button";b.onclick=function(){closeO();showAuth("signup");aAuth(tok,u,"signup")};P.appendChild(b)});
    if(j.status===429)return slow();
    if(j.error==="bad_token")return aErr();
    offline()}).catch(offline)}
function aSoon(){osheet(function(P){sysHead(P,"Apple",ts(mode==="signup","Mit Apple registrieren","Mit Apple anmelden"),"Die Anmeldung mit Apple wird gerade eingerichtet. Bis dahin melde dich bitte mit deiner Telefonnummer an.")})}''')
rep('''lg.innerHTML=document.querySelector(".btn.apple svg").outerHTML;''', '''lg.innerHTML=ALOGO;''')

# ---------- Login-Seite: Apple-Logo statt Face ID; Face-ID-Link nur auf Geräten, die es schon genutzt haben ----------
rep('''function pkShow(){var s=mode==="signup",ap=isApple(),ok=pkCan(),N=tr(pkName()),B=$("bApple");
  $("iApple").innerHTML=ap?ALOGO:FID;
  $("tApple").textContent=ap?ts(s,"Mit Apple registrieren","Mit Apple anmelden"):tr(s?"Mit # registrieren":"Mit # anmelden").replace("#",N);
  B.classList.toggle("hidden",!ap&&!ok);''',
    '''function pkShow(){var s=mode==="signup",ok=pkCan();
  $("iApple").innerHTML=ALOGO;$("tApple").textContent=ts(s,"Mit Apple registrieren","Mit Apple anmelden");$("bApple").classList.remove("hidden");
  var pk=$("bPk"),pku=!s&&ok&&!!ls("lg_pkused");pk.classList.toggle("hidden",!pku);if(pku){pk.textContent=tr("Mit # angemeldet? Hier weiter").replace("#",tr(pkName()));pkPrep("login")}''')
rep('''  if(ok)pkPrep(s?"signup":"login");gInit()}''', '''  aInit();gInit()}''')
rep('''$("bOldA").onclick=pkOldApple;''', '''$("bOldA").onclick=pkOldApple;
$("bPk").onclick=function(){mode="login";pkAuth()};''')
rep('''if(j.status===200){ls("lg_pkask",Date.now());say("Konto wird geladen …");return srvIn(j,pkName())}''',
    '''if(j.status===200){ls("lg_pkask",Date.now());ls("lg_pkused",1);say("Konto wird geladen …");return srvIn(j,pkName())}''')
rep('''if(j.status===200){say(tr("# ist eingerichtet. Ab jetzt kannst du dich damit anmelden.").replace("#",tr(pkName())));''',
    '''if(j.status===200){ls("lg_pkused",1);say(tr("# ist eingerichtet. Ab jetzt kannst du dich damit anmelden.").replace("#",tr(pkName())));''')

# ---------- angemeldet bleiben ----------
rep('''function lost(){SYNC_OFF=true;try{localStorage.removeItem("lg_tok")}catch(e){}prof.session=false;saveProf();location.reload()}''',
    '''/* Angemeldet bleiben (21.12.2026): fehlt das Zugangs-Token oder ist es abgelaufen, holt die App mit dem Merk-Cookie des Servers
   still eine neue Sitzung – wie bei TikTok. Abgemeldet wird nur, wer selbst auf „Abmelden“ tippt (oder das Passwort woanders ändert). */
function restore(){return fetch("/api/auth/restore",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:"{}"})
  .then(function(r){return r.json().catch(function(){return{}}).then(function(j){j.status=r.status;return j})}).catch(function(){return{status:0}})}
function keepData(){try{if(navigator.storage&&navigator.storage.persist&&!/Firefox|FxiOS/.test(navigator.userAgent))navigator.storage.persisted().then(function(y){if(!y)navigator.storage.persist()}).catch(function(){})}catch(e){}}
var losing=false;
function lost(){if(losing)return;losing=true;restore().then(function(j){
    if(j.status===200&&j.token){if(j.uid!==prof.uid)return srvIn(j,j.login);ls("lg_tok",j.token);losing=false;return}
    if(j.status===0){losing=false;return}
    SYNC_OFF=true;try{localStorage.removeItem("lg_tok")}catch(e){}prof.session=false;saveProf();location.reload()})}''')
rep('''    if(prof.session&&!ls("lg_tok")){prof.session=false;saveProf();return location.reload()}
    if(!ls("lg_tok"))return;
    pushing=false;push().then(function(){return api("/api/me")}).then(function(p){if(p.status===401)return lost();if(p.status!==200)return;
      var S=ls("lg_sync")||{};if(p.ver>(S.ver||0)){p.token=ls("lg_tok");srvIn(p,prof.login)}else pkOffer()})}).catch(function(){})}''',
    '''    if(!ls("lg_tok")){RST=Date.now();return restore().then(function(j){
      if(j.status===200&&j.token){say("Konto wird geladen …");return srvIn(j,j.login)}RST=0;
      if(prof.session&&j.status!==0){prof.session=false;saveProf();location.reload()}})}
    pushing=false;push().then(function(){return api("/api/me")}).then(function(p){if(p.status===401)return lost();if(p.status!==200)return;
      api("/api/auth/remember","POST").catch(function(){});keepData();
      var S=ls("lg_sync")||{};if(p.ver>(S.ver||0)){p.token=ls("lg_tok");srvIn(p,prof.login)}})}).catch(function(){RST=0})}''')

# ---------- Telefonnummer wie WhatsApp ----------
rep('''  chk(a,function(c){
  if(mode==="login"&&!c.exists)return noAcc(submitPhone);
  if(mode==="signup"&&c.exists)return hasAcc(submitPhone);''',
    '''  chk(a,function(c){
  if(mode==="login"&&!c.exists)return telNone(cc+" "+d);
  if(mode==="signup"&&c.exists)return telUsed(cc+" "+d);''')
rep('''$("pgo").onclick=submitPhone;''',
    '''/* Nummer schon benutzt / unbekannt: klar sagen und direkt den richtigen Weg anbieten */
function telUsed(n){osheet(function(P){P.appendChild(el("h3","","Diese Nummer wird schon genutzt"));
  P.appendChild(el("p","fine",tr("Mit # gibt es schon ein LOOK GOOD-Konto. Melde dich an – du bekommst einen Code per SMS.").replace("#","\\u2066"+n+"\\u2069")));
  var b=el("button","btn primary","Anmelden");b.type="button";b.onclick=function(){closeO();showAuth("login");submitPhone()};P.appendChild(b)})}
function telNone(n){osheet(function(P){P.appendChild(el("h3","","Kein Konto gefunden"));
  P.appendChild(el("p","fine",tr("Mit # gibt es noch kein LOOK GOOD-Konto. Möchtest du eins erstellen?").replace("#","\\u2066"+n+"\\u2069")));
  var b=el("button","btn primary","Konto erstellen");b.type="button";b.onclick=function(){closeO();showAuth("signup");submitPhone()};P.appendChild(b)})}
/* Nummer mit Ländervorwahl eingefügt (+49 151 …, 0049 151 …)? Dann das Land automatisch wählen */
$("tel").addEventListener("input",function(){var v=$("tel").value.replace(/[^\\d+]/g,"").replace(/^00/,"+");if(v.charAt(0)!=="+")return;
  var best="";CC.forEach(function(c){if(v.indexOf(c[1])===0&&c[1].length>best.length)best=c[1]});if(!best)return;
  $("cc").value=best;$("tel").value=v.slice(best.length);telPaint()});
$("pgo").onclick=submitPhone;''')
rep('''  $("cSub").textContent=tr("Wir haben dir einen 6-stelligen Code an # geschickt.").replace("#","\\u2066"+ctx.to+"\\u2069");''',
    '''  $("cSub").textContent=tr("Wir haben dir einen 6-stelligen Code an # geschickt.").replace("#","\\u2066"+ctx.to+"\\u2069");
  $("cWrong").textContent=tr(ctx.sms?"Falsche Nummer?":"Falsche E-Mail?");otpAuto(ctx.sms);''')
rep('''$("cRe").onclick=function(){''',
    '''/* Android (Chrome): den Code aus der SMS automatisch einfügen. iPhone macht das über die Tastatur („Aus Nachrichten“). */
var OTPA=null;
function otpStop(){if(OTPA){try{OTPA.abort()}catch(e){}OTPA=null}}
function otpAuto(sms){otpStop();if(!sms||!("OTPCredential" in window)||!navigator.credentials)return;OTPA=new AbortController();
  navigator.credentials.get({otp:{transport:["sms"]},signal:OTPA.signal}).then(function(o){if(o&&o.code&&astep==="ac")fillCode(o.code)}).catch(function(){})}
$("cWrong").onclick=function(){clearInterval(cTimer);otpStop();hideSms();var sms=!cCtx||cCtx.sms;showA(sms?"am":"ae");setTimeout(function(){var i=$(sms?"tel":"email");i.focus();try{i.select()}catch(e){}},60)};
$("cRe").onclick=function(){''')
rep('''$("aback").onclick=function(){if(astep==="am"){''', '''$("aback").onclick=function(){otpStop();if(astep==="am"){''')

# ---------- Hinweis im Browser anderer Apps (Instagram, TikTok …): dort vergisst das Handy die Anmeldung ----------
rep('''$("wSign").onclick=function(){showAuth("signup")};''',
    '''function inApp(){var u=navigator.userAgent;return /Instagram/.test(u)?"Instagram":/FBAN|FBAV|FB_IAB/.test(u)?"Facebook":/musical_ly|BytedanceWebview|TikTok/i.test(u)?"TikTok":/Snapchat/.test(u)?"Snapchat":/LinkedInApp/.test(u)?"LinkedIn":/Pinterest/.test(u)?"Pinterest":""}
(function(){var a=inApp();if(!a)return;var ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
  $("iabT").textContent=tr("Du öffnest LOOK GOOD gerade in #. Öffne es lieber in Safari – dann bleibst du angemeldet.").replace("#",a).replace("Safari",ios?"Safari":"Chrome");
  $("iab").classList.remove("hidden");$("iabC").onclick=function(){soCopy(location.origin+"/","Link kopiert")}})();
$("wSign").onclick=function(){showAuth("signup")};''')

open(p, 'w', encoding='utf-8').write(s)
print('login5 ok')

# ---------- Feinschliff: Info-Fenster mit „Verstanden“ statt „Abbrechen“, Nummer lesbar (+49 158 5768 1488) ----------
s = open(p, encoding='utf-8').read()
rep('''function osheet(build){var P=$("opanel");P.textContent="";build(P);
  var c=el("button","link","Abbrechen");''', '''function osheet(build,closeTxt){var P=$("opanel");P.textContent="";build(P);
  var c=el("button","link",closeTxt||"Abbrechen");''')
rep('''"Die Anmeldung mit Google wird gerade eingerichtet. Bis dahin melde dich bitte mit deiner Telefonnummer an.")})}''',
    '''"Die Anmeldung mit Google wird gerade eingerichtet. Bis dahin melde dich bitte mit deiner Telefonnummer an.")},"Verstanden")}''')
rep('''"Die Anmeldung mit Apple wird gerade eingerichtet. Bis dahin melde dich bitte mit deiner Telefonnummer an.")})}''',
    '''"Die Anmeldung mit Apple wird gerade eingerichtet. Bis dahin melde dich bitte mit deiner Telefonnummer an.")},"Verstanden")}''')
rep('''function submitPhone(){''', '''function telFmt(cc,d){if(cc==="+1"&&d.length===10)return cc+" "+d.slice(0,3)+" "+d.slice(3,6)+" "+d.slice(6);
  var r=d.slice(3).replace(/(\\d{4})(?=\\d)/g,"$1 ");return cc+" "+d.slice(0,3)+(r?" "+r:"")}
function submitPhone(){''')
rep('''  if(mode==="login"&&!c.exists)return telNone(cc+" "+d);
  if(mode==="signup"&&c.exists)return telUsed(cc+" "+d);''', '''  if(mode==="login"&&!c.exists)return telNone(telFmt(cc,d));
  if(mode==="signup"&&c.exists)return telUsed(telFmt(cc,d));''')
rep('''sendCode({sms:true,to:cc+" "+d,a:aBody(a)''', '''sendCode({sms:true,to:telFmt(cc,d),a:aBody(a)''')
open(p, 'w', encoding='utf-8').write(s)
print('login5 feinschliff ok')
