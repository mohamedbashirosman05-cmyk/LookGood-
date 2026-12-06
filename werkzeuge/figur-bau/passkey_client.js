/* ---------- Face ID / Touch ID / Fingerabdruck: echt über Passkeys (WebAuthn), 6.12.2026 ----------
   Das Gerät prüft Gesicht oder Finger selbst und unterschreibt eine Zufallszahl vom Server. LOOK GOOD sieht das Gesicht nie.
   Wichtig fürs iPhone: navigator.credentials.* muss direkt im Tipp laufen – darum holen wir die Zufallszahl vorher. */
var PK={opt:{},at:{},busy:false};
function pkCan(){return !!(SRV&&window.PublicKeyCredential&&navigator.credentials&&window.isSecureContext)}
function pkName(){var u=navigator.userAgent;if(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return"Face ID";if(/Macintosh/.test(u))return"Touch ID";if(/Android/.test(u))return"Fingerabdruck";if(/Windows/.test(u))return"Windows Hello";return"Passkey"}
function pkDev(){var u=navigator.userAgent,ipad=/iPad/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1),d=/iPhone/.test(u)?"iPhone":ipad?"iPad":/Android/.test(u)?"Android":/Macintosh/.test(u)?"Mac":/Windows/.test(u)?"Windows":"",
  b=/Edg/.test(u)?"Edge":/CriOS|Chrome/.test(u)?"Chrome":/Firefox|FxiOS/.test(u)?"Firefox":/Safari/.test(u)?"Safari":"";return [d,b].filter(Boolean).join(" · ")}
function b2u(b){var s="",a=new Uint8Array(b);for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function u2b(s){s=String(s).replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";var r=atob(s),a=new Uint8Array(r.length);for(var i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a.buffer}
function pkPrep(kind){if(!pkCan())return Promise.resolve(null);return api("/api/passkey/options","POST",{kind:kind}).then(function(j){if(j.status!==200)return null;PK.opt[kind]=j.publicKey;PK.at[kind]=Date.now();return j.publicKey}).catch(function(){return null})}
function pkFresh(kind){return !!PK.opt[kind]&&Date.now()-PK.at[kind]<100e3}
function pkPub(o){var p=JSON.parse(JSON.stringify(o));p.challenge=u2b(p.challenge);if(p.user)p.user.id=u2b(p.user.id);
  (p.excludeCredentials||[]).forEach(function(c){c.id=u2b(c.id)});(p.allowCredentials||[]).forEach(function(c){c.id=u2b(c.id)});return p}
function pkRun(kind){var go=function(o){PK.opt[kind]=null;var p=pkPub(o);return kind==="login"?navigator.credentials.get({publicKey:p}):navigator.credentials.create({publicKey:p})};
  var pr=pkFresh(kind)?go(PK.opt[kind]):pkPrep(kind).then(function(o){if(!o)throw{srv:1};return go(o)});
  return pr.then(function(c){if(!c)throw{name:"NotAllowedError"};var r=c.response,b={kind:kind,id:c.id,clientDataJSON:b2u(r.clientDataJSON),name:pkDev()};
    if(kind==="login"){b.authenticatorData=b2u(r.authenticatorData);b.signature=b2u(r.signature);if(r.userHandle)b.userHandle=b2u(r.userHandle)}else b.attestationObject=b2u(r.attestationObject);
    return api("/api/passkey/finish","POST",b)})}
function pkErr(e,kind){setTimeout(function(){pkPrep(kind)},300);if(e&&e.srv)return offline();var n=e&&e.name,N=tr(pkName());
  if(n==="NotAllowedError"||n==="AbortError")return say(kind==="login"?tr("Abgebrochen. Ist auf diesem Gerät noch kein # für LOOK GOOD eingerichtet, melde dich mit E-Mail oder Telefonnummer an.").replace("#",N):tr("Abgebrochen."));
  if(n==="InvalidStateError")return say(tr("# ist auf diesem Gerät schon eingerichtet.").replace("#",N));
  say(tr("# geht in diesem Browser nicht. Öffne LOOK GOOD in Safari oder Chrome.").replace("#",N))}
/* Anmelden / Registrieren mit Face ID */
function pkAuth(){if(PK.busy)return;var kind=mode==="signup"?"signup":"login";PK.busy=true;
  pkRun(kind).then(function(j){PK.busy=false;if(j.status===200){ls("lg_pkask",Date.now());say("Konto wird geladen …");return srvIn(j,pkName())}
    pkPrep(kind);var N=tr(pkName());
    if(j.error==="unknown_passkey")return say(tr("Dieses # gehört zu keinem LOOK GOOD-Konto mehr. Melde dich mit E-Mail oder Telefonnummer an.").replace("#",N));
    if(j.error==="expired")return say("Das hat zu lange gedauert. Tippe noch mal.");
    if(j.error==="not_verified")return say(tr("# wurde nicht bestätigt. Versuch es noch mal.").replace("#",N));
    if(j.status===429)return slow();say("Das hat nicht geklappt. Versuch es noch mal.")})
  .catch(function(e){PK.busy=false;pkErr(e,kind)})}
/* Anmelde-Seite: echter Face-ID-Knopf statt des alten Apple-Fensters */
function pkShow(){var b=$("bFace"),old=$("bOldA"),s=mode==="signup",ok=pkCan(),N=tr(pkName());
  if(b){b.classList.toggle("hidden",!ok);$("tFace").textContent=tr(s?"Mit # registrieren":"Mit # anmelden").replace("#",N)}
  if(old){var legacy=!s&&(SRV?!!ls("lg_dev")&&!SRV.strict:!!owner(AID));old.classList.toggle("hidden",!legacy)}
  if(ok)pkPrep(s?"signup":"login")}
function pkOldApple(){var A=SRV?{t:"apple",id:devId()}:AID;chk(A,function(c){if(!c.exists)return noAcc(null);auth(A,"Apple")})}
/* Nach dem Anmelden einmal anbieten: nächstes Mal mit Face ID */
function pkOffer(force){if(!pkCan()||!prof.done||!prof.session)return;if(!force&&ls("lg_pkask"))return;
  var test=PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable():Promise.resolve(false);
  test.then(function(av){if(!av)return;return api("/api/passkeys").then(function(j){if(j.status!==200||(j.passkeys||[]).length)return;
    var tries=0;setTimeout(function wait(){if(!sheet.classList.contains("hidden")||document.querySelector("#app>.sover")||$("app").classList.contains("hidden")){if(++tries<20)setTimeout(wait,1500);return}
      ls("lg_pkask",Date.now());pkPrep("add");var N=tr(pkName());
      panel.className="panel pkoffer";sheet.classList.remove("wsh");panel.textContent="";var ic=el("div","pkic");ic.innerHTML=FID;panel.appendChild(ic);
      panel.appendChild(el("h3","",tr("Nächstes Mal mit # anmelden?").replace("#",N)));
      panel.appendChild(el("p","fine","Ohne Passwort und ohne Code. Die Prüfung passiert nur auf deinem Gerät – LOOK GOOD sieht dein Gesicht oder deinen Fingerabdruck nie."));
      var b=el("button","btn primary",tr("# einrichten").replace("#",N));b.type="button";b.onclick=function(){pkAdd(function(){closeSheet()})};panel.appendChild(b);
      var c=el("button","link","Später");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")},1800)})}).catch(function(){})}
function pkAdd(done){if(PK.busy)return;PK.busy=true;
  pkRun("add").then(function(j){PK.busy=false;if(j.status===200){say(tr("# ist eingerichtet. Ab jetzt kannst du dich damit anmelden.").replace("#",tr(pkName())));if(done)done();return}
    pkPrep("add");if(j.error==="exists")return say(tr("# ist auf diesem Gerät schon eingerichtet.").replace("#",tr(pkName())));if(j.error==="expired")return say("Das hat zu lange gedauert. Tippe noch mal.");say("Das hat nicht geklappt. Versuch es noch mal.")})
  .catch(function(e){PK.busy=false;pkErr(e,"add")})}
/* Einstellungen: Face ID und Passkeys */
function pkSheet(){if(!pkCan())return info("Face ID und Passkeys",SRV?tr("# geht in diesem Browser nicht. Öffne LOOK GOOD in Safari oder Chrome.").replace("#",tr(pkName())):"Dafür braucht die App den Server. Öffne LOOK GOOD über deinen Link.");
  pkPrep("add");panel.className="panel msheet";sheet.classList.remove("wsh");panel.textContent="";panel.appendChild(el("h3","","Face ID und Passkeys"));
  panel.appendChild(el("p","fine","Melde dich mit Gesicht oder Fingerabdruck an – ohne Passwort und ohne Code. Die Prüfung passiert nur auf deinem Gerät."));
  var L=el("div","mlist2 pklist");panel.appendChild(L);L.appendChild(el("p","fine","Wird geladen …"));
  var b=el("button","btn primary",tr("# auf diesem Gerät einrichten").replace("#",tr(pkName())));b.type="button";b.onclick=function(){pkAdd(function(){pkSheet()})};panel.appendChild(b);
  var c=el("button","link","Schließen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden");
  api("/api/passkeys").then(function(j){L.textContent="";var P=(j&&j.passkeys)||[];
    if(!P.length){L.classList.add("empty");L.appendChild(el("p","fine","Noch nichts eingerichtet."));return}
    P.forEach(function(p){var r=el("div","mact pkrow");r.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true" class="pkfi">'+FID.replace(/^<svg[^>]*>/,"");var t=el("span","sti");var bb=el("b");bb.textContent=p.name||tr("Passkey");t.appendChild(bb);
      var sm=el("small");sm.textContent=tr("Eingerichtet am #").replace("#",new Date(p.at).toLocaleDateString(SOL[li()]||undefined,{day:"numeric",month:"long",year:"numeric"}));t.appendChild(sm);r.appendChild(t);
      var x=el("button","pkdel");x.type="button";x.setAttribute("aria-label",tr("Entfernen"));x.innerHTML=soSvg(SOI.trash);x.onclick=function(){lgSure("Passkey entfernen?",tr("Danach kannst du dich damit nicht mehr anmelden. Lösche ihn auch in den Passwort-Einstellungen deines Geräts."),"Entfernen",function(){
        api("/api/passkeys/"+encodeURIComponent(p.id),"DELETE").then(function(k){if(k.status===200){say("Entfernt");return pkSheet()}say(k.error==="last_login"?"Das ist deine einzige Anmeldung. Füge zuerst eine E-Mail hinzu.":"Keine Verbindung zum Server. Versuch es gleich noch mal.")})})};
      r.appendChild(x);L.appendChild(r)})})}
/* Codes gelten 2 Minuten */
var CODE_MS=120e3,cExp=0;
function cOld(){return cExp&&Date.now()>cExp}
function codeOld(){codeReset();showA("ac");cExp=1;paintRe();$("cerr").textContent=tr("Der Code ist abgelaufen. Lass dir einen neuen schicken.");boxes().forEach(function(b){b.value=""})}
