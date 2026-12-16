function provider(p){if(p==="Google")gTap();else aTap()}
/* ---------- Login 4 (16.12.2026): echtes Google, Apple-Knopf = echter Face-ID-Dialog, Telefonnummer prüfen ---------- */
var GLOGO='@GLOGO@',ALOGO='@ALOGO@';
function isApple(){return /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)}
/* Google: echtes Google-Fenster („Konto auswählen“) über Google Identity Services, sobald GOOGLE_CLIENT_ID auf dem Server steht.
   Der Server prüft das Google-Token selbst bei Google (Absender = unsere Client-ID, E-Mail bestätigt). */
var GG={tc:null,ld:0};
function gInit(){if(!SRV||!SRV.google||GG.tc||GG.ld)return;GG.ld=1;var sc=document.createElement("script");sc.src="https://accounts.google.com/gsi/client";sc.async=true;
  sc.onload=function(){try{GG.tc=google.accounts.oauth2.initTokenClient({client_id:SRV.google,scope:"openid email profile",prompt:"select_account",callback:gTok,error_callback:gErr})}catch(e){GG.ld=0}};
  sc.onerror=function(){GG.ld=0};document.head.appendChild(sc)}
function gTap(){if(!SRV||!SRV.google)return gSoon();if(!GG.tc){gInit();return say("Google wird geladen … Tippe gleich noch mal.")}
  try{GG.tc.requestAccessToken({prompt:"select_account"})}catch(e){gErr()}}
function gErr(e){if(e&&e.type==="popup_closed")return;if(e&&e.type==="popup_failed_to_open")return say("Das Google-Fenster wurde blockiert. Erlaube Pop-ups für LOOK GOOD und tippe noch mal.");say("Die Anmeldung mit Google hat nicht geklappt. Versuch es noch mal.")}
function gTok(r){if(!r||r.error||!r.access_token){if(r&&r.error==="access_denied")return;return gErr(r)}var tok=r.access_token;
  fetch("https://www.googleapis.com/oauth2/v3/userinfo",{headers:{Authorization:"Bearer "+tok}}).then(function(x){return x.json()}).catch(function(){return{}}).then(function(u){gAuth(tok,u||{},mode)})}
function gAuth(tok,u,md){say("Einen Moment …");
  api("/api/auth","POST",{method:"google",accessToken:tok,mode:md}).then(function(j){
    if(j.status===200){say("Konto wird geladen …");return srvIn(j,"Google",function(){if(!prof.email&&u.email)prof.email=String(u.email);if(!prof.done){if(u.given_name&&!prof.name)prof.name=String(u.given_name).slice(0,30);if(u.family_name&&!prof.last)prof.last=String(u.family_name).slice(0,40)}})}
    if(j.error==="exists")return osheet(function(P){P.appendChild(el("h3","","Du hast schon ein Konto"));P.appendChild(el("p","fine",tr("Mit diesem Google-Konto gibt es schon ein LOOK GOOD-Konto.")+(u.email?" ("+u.email+")":"")));
      var b=el("button","btn primary","Anmelden");b.type="button";b.onclick=function(){closeO();showAuth("login");gAuth(tok,u,"login")};P.appendChild(b)});
    if(j.error==="no_account")return osheet(function(P){P.appendChild(el("h3","","Kein Konto gefunden"));P.appendChild(el("p","fine",tr("Mit diesem Google-Konto gibt es noch kein LOOK GOOD-Konto.")+(u.email?" ("+u.email+")":"")));
      var b=el("button","btn primary","Konto erstellen");b.type="button";b.onclick=function(){closeO();showAuth("signup");gAuth(tok,u,"signup")};P.appendChild(b)});
    if(j.status===429)return slow();
    if(j.error==="bad_token")return say("Die Anmeldung mit Google hat nicht geklappt. Versuch es noch mal.");
    offline()}).catch(offline)}
function gSoon(){osheet(function(P){sysHead(P,"Google",ts(mode==="signup","Mit Google registrieren","Mit Google anmelden"),"Die Anmeldung mit Google wird gerade eingerichtet. Bis dahin melde dich bitte mit deiner Telefonnummer an.")})}
/* Apple: auf iPhone, iPad und Mac öffnet der Knopf den echten Face-ID-Dialog des Geräts (Passkey im iCloud-Schlüsselbund).
   Ohne Face ID oder Gerätecode geht es nicht weiter. Den Namen der Apple-ID gibt es erst mit dem Apple-Entwicklerkonto. */
function aTap(){if(!SRV)return say("Die Anmeldung mit Apple braucht den LOOK GOOD-Server. Öffne die App über deinen Render-Link.");
  if(!pkCan())return say(tr("# geht in diesem Browser nicht. Öffne LOOK GOOD in Safari oder Chrome.").replace("#",tr(pkName())));
  pkAuth()}
/* Telefonnummer: „Weiter“ erst, wenn die Nummer stimmt (Länge je Land; Deutschland: Handynummer 015…, 016…, 017…) */
var TL={"+49":[10,11,/^1[567]/],"+43":[10,13],"+41":[9,9],"+31":[9,9],"+32":[9,9],"+352":[9,9],"+33":[9,9],"+34":[9,9],"+39":[9,10],"+351":[9,9],"+44":[10,10],"+353":[9,9],"+1":[10,10],"+90":[10,10],"+48":[9,9],"+46":[9,9],"+45":[8,8],"+47":[8,8],"+358":[7,10],"+30":[10,10],"+971":[9,9],"+966":[9,9],"+974":[8,8],"+20":[10,10],"+212":[9,9],"+216":[8,8],"+213":[9,9],"+252":[7,9],"+251":[9,9],"+254":[9,9],"+234":[10,10],"+233":[9,9],"+91":[10,10],"+92":[10,10],"+86":[11,11],"+55":[10,11]};
function telDigits(){return $("tel").value.replace(/\D/g,"").replace(/^0+/,"")}
function telOk(){var d=telDigits(),r=TL[$("cc").value]||[6,14];return d.length>=r[0]&&d.length<=r[1]&&(!r[2]||r[2].test(d))}
function telPaint(){var ok=telOk();$("pgo").disabled=!ok;if(ok)$("err").textContent=""}