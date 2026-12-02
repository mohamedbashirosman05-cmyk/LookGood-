/* ---------- Benachrichtigungen (Web Push) ---------- */
var PUSH={reg:null};
function soIOS(){return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)}
function soStandalone(){return navigator.standalone===true||matchMedia("(display-mode: standalone)").matches}
function soPushOk(){return "serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window}
function soSW(){if(!SRV||!("serviceWorker" in navigator))return Promise.resolve(null);if(PUSH.reg)return Promise.resolve(PUSH.reg);
  return navigator.serviceWorker.register("sw.js").then(function(r){PUSH.reg=r;return navigator.serviceWorker.ready.then(function(){return r})}).catch(function(){return null})}
function b64u(s){var p="=".repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/")),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function soPushOn(ask){if(!soOn()||!soPushOk()||prof.nF===false)return Promise.resolve(false);
  return soSW().then(function(reg){if(!reg)return false;
    var go=function(){return soApi("/api/push/key").then(function(k){if(!k.key)return false;
      return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(k.key)})})
        .then(function(s){return soApi("/api/push/sub","POST",{sub:s.toJSON()}).then(function(j){return j.status===200})})})};
    if(Notification.permission==="granted")return go();
    if(!ask||Notification.permission==="denied")return false;
    return Notification.requestPermission().then(function(p){return p==="granted"?go():false})}).catch(function(){return false})}
function soPushOff(){return soSW().then(function(reg){if(!reg)return;return reg.pushManager.getSubscription().then(function(s){if(!s)return;var ep=s.endpoint;return s.unsubscribe().then(function(){return soApi("/api/push/sub","DELETE",{endpoint:ep})})})}).catch(function(){})}
function soPushToggle(on){if(!SRV)return;if(on)soPushOn(true).then(function(ok){if(!ok&&soIOS()&&!soStandalone())soHomeHelp();else if(!ok&&soPushOk()&&Notification.permission==="denied")say("Benachrichtigungen sind in den Einstellungen deines Handys ausgeschaltet.")});else soPushOff()}
function soPushCard(v){if(!soOn()||prof.nF===false||ls("lg_pushhide"))return;var hide=function(){ls("lg_pushhide",1);soPaint()};
  if(soIOS()&&!soStandalone()){v.appendChild(soNote("bell","Benachrichtigungen aufs iPhone","Leg LOOK GOOD auf deinen Home-Bildschirm. Dann kommen Nachrichten wie bei jeder App.","So geht’s",soHomeHelp,hide));return}
  if(soPushOk()&&Notification.permission==="default")v.appendChild(soNote("bell","Verpasse keine Nachricht","Erlaube Benachrichtigungen für neue Nachrichten und Anfragen.","Einschalten",function(){soPushOn(true).then(function(ok){say(ok?"Benachrichtigungen sind an.":"Benachrichtigungen wurden nicht erlaubt.");soPaint()})},hide))}
function soHomeHelp(){panel.className="panel";sheet.classList.remove("wsh");panel.textContent="";panel.appendChild(el("h3","","Zum Home-Bildschirm hinzufügen"));
  var ol=el("ol","hsteps");[["share","Tippe in Safari unten auf „Teilen“."],["plus","Wähle „Zum Home-Bildschirm“ und tippe auf „Hinzufügen“."],["bell","Öffne LOOK GOOD vom Home-Bildschirm und schalte die Benachrichtigungen ein."]].forEach(function(s){var li=el("li");var ic=el("span","nic");ic.innerHTML=soSvg(SOI[s[0]]);li.appendChild(ic);li.appendChild(el("span","",s[1]));ol.appendChild(li)});
  panel.appendChild(ol);panel.appendChild(el("p","fine","Das ist eine Vorgabe von Apple: Ohne Home-Bildschirm dürfen Webseiten keine Benachrichtigungen schicken."));
  var c=el("button","btn ink","Verstanden");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")}
if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",function(e){var d=e.data||{};if(d.lgPush)soInbox();if(d.lgOpen)soDeep(d.lgOpen)});
/* ---------- Links: ?add=benutzername (Einladung), ?chat=id, ?activity=1 (aus Benachrichtigungen) ---------- */
(function(){try{var p=new URLSearchParams(location.search),a=p.get("add");if(a)ls("lg_pendadd",unNorm(a));if(p.get("chat"))ls("lg_pendchat",p.get("chat"));if(p.get("activity"))ls("lg_pendact",1);
  if(a||p.get("chat")||p.get("activity"))history.replaceState(null,"",location.pathname)}catch(e){}})();
function soDeep(url){try{var p=new URL(url,location.href).searchParams;if(p.get("add"))ls("lg_pendadd",unNorm(p.get("add")));if(p.get("chat"))ls("lg_pendchat",p.get("chat"));if(p.get("activity"))ls("lg_pendact",1)}catch(e){}soPending()}
function soPending(){if(!soOn()||!prof.done)return;var a=ls("lg_pendadd"),c=ls("lg_pendchat"),t=ls("lg_pendact");
  if(!a&&!c&&!t)return;try{localStorage.removeItem("lg_pendadd");localStorage.removeItem("lg_pendchat");localStorage.removeItem("lg_pendact")}catch(e){}
  $("profile").classList.add("hidden");showTab("friends");soCloseAll();
  if(a&&a!==prof.user)return soProfile(a,null,true);
  if(c){var f=SOF.friends.filter(function(x){return x.id===c})[0];if(f)return soChat(f);return soApi("/api/users/"+c+"/profile").then(function(j){if(j.status===200&&j.user.rel==="friend")soChat(j.user)})}
  if(t)soActivity()}
/* ---------- Einbau in die App ---------- */
function socTab(k){if(k==="friends"){soInbox(soPaint);soPaint()}}
function socLang(){if(cur==="friends"&&!document.querySelector("#app>.sover"))soPaint()}
$("t-flash").onclick=function(){soCam(null,false)};
var soN=0;
setInterval(function(){if(document.hidden||!soOn())return;soN++;if(soN%3===0){soInbox();soPending()}if(soN%4===0)soProfSync()},1500);
document.addEventListener("visibilitychange",function(){if(!document.hidden&&soOn())soInbox()});
setTimeout(function(){soProfSync();soInbox(soPending);soPushOn(false)},2500);
