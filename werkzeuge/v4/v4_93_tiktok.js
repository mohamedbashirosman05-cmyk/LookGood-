/* ===== 27.12.2026: Alters- und Kontaktregeln eins zu eins wie TikTok (Entscheidung des Inhabers) =====
   Folgen/Befreunden geht in jedem Alter, die andere Person nimmt an. Nur das Schreiben hängt am Alter:
   13–15 keine Nachrichten · 16–17 automatisch an, nur für Freunde (abschaltbar) · ab 18 „Alle“, „Freunde“ oder „Niemand“.
   Der Server entscheidet (server/social.js dmMode/chatOk, server/server.js ageGate); hier steht nur die Anzeige. */

/* ---------- Registrieren: zuerst das Geburtsdatum (neutral, ohne Hinweis auf ein Mindestalter) ---------- */
var AGE={b:"",next:null};
function ageLocked(){return(ls("lg_ag")||0)>Date.now()}
(function(){var d=el("div","astep hidden");d.id="ag";$("login").appendChild(d);var am=$("am");am.parentNode.insertBefore(d,am)})();
showA=(function(o){return function(id){var g=$("ag");if(id==="ag"){astep="ag";["am","ae","ac","ap"].forEach(function(x){$(x).classList.add("hidden")});g.classList.remove("hidden");$("login").scrollTop=0;return}g.classList.add("hidden");return o.apply(this,arguments)}})(showA);
function ageThen(cb){if(AGE.b&&!ageLocked())return cb();AGE.next=cb;welcome.classList.add("hidden");login.classList.remove("hidden");mode="signup";agePage()}
function ageLoginLink(P){var p=el("p","fine agl");p.appendChild(el("span","","Schon ein Konto?"));p.appendChild(document.createTextNode(" "));var b=el("button","link","Anmelden");b.type="button";b.onclick=function(){showAuth("login")};p.appendChild(b);P.appendChild(p)}
function agePage(){var P=$("ag");P.textContent="";showA("ag");
  if(ageLocked()){P.appendChild(el("h2","","Du kannst LOOK GOOD gerade nicht nutzen"));P.appendChild(el("p","sub","Danke, dass du vorbeigeschaut hast."));
    var z=el("button","btn primary","Zurück");z.type="button";z.onclick=ageBack;P.appendChild(z);ageLoginLink(P);return}
  P.appendChild(el("h2","","Wann hast du Geburtstag?"));P.appendChild(el("p","sub","Andere sehen dein Geburtsdatum nicht. Du kannst es später nicht selbst ändern."));
  var f=el("div","datef agf");var t=el("span","");f.appendChild(t);f.insertAdjacentHTML("beforeend",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');
  var i=el("input");i.type="date";i.id="agB";i.min="1920-01-01";i.max=new Date().toISOString().slice(0,10);i.value=AGE.b||"";i.setAttribute("aria-label",tr("Geburtsdatum"));f.appendChild(i);P.appendChild(f);
  var e=el("p","err");e.setAttribute("role","alert");P.appendChild(e);
  var go=el("button","btn primary","Weiter");go.type="button";go.id="agGo";P.appendChild(go);ageLoginLink(P);
  function paint(){t.textContent=birthTxt(i.value)||tr("Datum wählen");t.classList.toggle("ph",!i.value);go.disabled=!i.value;e.textContent=""}
  ["input","change"].forEach(function(n){i.addEventListener(n,paint)});i.addEventListener("click",function(){if(matchMedia("(pointer:fine)").matches&&i.showPicker)try{i.showPicker()}catch(x){}});paint();
  go.onclick=function(){var v=i.value,a=age(v);if(!v||isNaN(a)||a<0||a>110){e.textContent=tr("Bitte prüfe dein Geburtsdatum.");return}
    function no(){AGE.b="";ls("lg_ag",Date.now()+864e5);agePage()}
    function yes(){AGE.b=v;var n=AGE.next;AGE.next=null;if(n)n();else showAuth("signup")}
    if(!SRV)return a<13?no():yes();
    go.disabled=true;api("/api/auth/age","POST",{birth:v}).then(function(j){go.disabled=false;if(j.status===200)return yes();if(j.error==="not_eligible")return no();if(j.status===429)return slow();e.textContent=tr("Bitte prüfe dein Geburtsdatum.")}).catch(function(){go.disabled=false;offline()})}}
function ageBack(){AGE.next=null;login.classList.add("hidden");welcome.classList.remove("hidden")}
function birthTxt(v){return v?new Date(v+"T12:00:00").toLocaleDateString(LC[li()],{day:"numeric",month:"long",year:"numeric"}):""}
showAuth=(function(o){return function(m){if(m==="signup"&&(!AGE.b||ageLocked()))return ageThen(function(){showAuth("signup")});$("ag").classList.add("hidden");return o.apply(this,arguments)}})(showAuth);
$("aback").onclick=(function(o){return function(e){if(astep==="ag")return ageBack();if(astep==="am"&&mode==="signup"){AGE.next=null;return agePage()}return o.call(this,e)}})($("aback").onclick);
V4LANG.push(function(){if(!login.classList.contains("hidden")&&astep==="ag")agePage()});
/* das Datum geht bei jeder Registrierung mit; der Server prüft es noch einmal */
api=(function(o){return function(p,m,b){if(AGE.b&&b&&((p==="/api/auth"&&b.mode==="signup")||(p==="/api/passkey/finish"&&b.kind==="signup")))b=Object.assign({},b,{birth:AGE.b});return o.call(this,p,m,b)}})(api);
srvIn=(function(o){return function(p,label,apply){var s=mode==="signup"&&AGE.b;return o.call(this,p,label,s?function(){if(!prof.birth)prof.birth=AGE.b;if(apply)apply()}:apply)}})(srvIn);
/* danach fragt das Kennenlernen nur noch nach dem Geschlecht */
startOnb=(function(o){return function(){if(AGE.b&&!prof.birth)prof.birth=AGE.b;var k=!!prof.birth;if(k)$("oBirth").value=prof.birth;var S=document.querySelector('#onb .step[data-s="2"]');S.classList.toggle("nobirth",k);S.querySelector("h2").textContent=tr(k?"Geschlecht":"Wann hast du Geburtstag?");return o.apply(this,arguments)}})(startOnb);
V4LANG.push(function(){var S=document.querySelector('#onb .step[data-s="2"]');if(S.classList.contains("nobirth"))S.querySelector("h2").textContent=tr("Geschlecht")});

/* ---------- Wer darf dir schreiben ---------- */
if(prof.sug===undefined&&prof.birth&&myAge()<18)prof.sug=false;
var DMN={all:"Alle",friends:"Freunde",none:"Niemand"};
function dmMe(){var a=myAge();if(a<16)return"young";if(a<18)return prof.dm==="none"?"none":"friends";return prof.dm==="friends"||prof.dm==="none"?prof.dm:"all"}
function dmSub(){var m=dmMe();return tr(m==="young"?"Ab 16 Jahren":DMN[m])}
function dmYoung(){osheet(function(P){P.appendChild(el("h3","","Nachrichten gibt es ab 16 Jahren"));P.appendChild(el("p","fine","Freunde hinzufügen und Storys ansehen kannst du jetzt schon."))},"Fertig")}
function dmPick(){var m=dmMe();if(m==="young")return dmYoung();var adult=myAge()>=18;
  menu("Wer darf dir schreiben",adult?"Nachrichten von Fremden landen immer erst bei den Anfragen.":"Unter 18 können dir nur Freunde schreiben.",(adult?["all","friends","none"]:["friends","none"]).map(function(k){return{t:(m===k?"✓ ":"")+tr(DMN[k]),fn:function(){dmSet(k)}}}))}
function dmSet(k){prof.dm=k;saveProf();subRefresh();if(!SRV||!soOn())return;soApi("/api/me/profile","PUT",soProfData()).then(function(j){if(j.status!==200)return say("Keine Verbindung zum Server. Versuch es gleich noch mal.");SOF.sig="";soInbox(function(){if(cur==="friends"&&!document.querySelector("#app>.sover"))soPaint()});if(k!=="none")say(k==="all"?"Alle können dir schreiben":"Deine Freunde können dir schreiben")})}
soProfData=(function(o){return function(x){var tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}var d={sug:prof.sug!==false,tz:tz};if(prof.dm)d.dm=prof.dm;return o(Object.assign(d,x||{}))}})(soProfData);
/* der Server kennt das festgelegte Geburtsdatum: das Gerät richtet sich danach */
function dmSync(me){if(!me)return;SOF.me=me;if(me.birth&&prof.birth!==me.birth){prof.birth=me.birth;saveProf()}}
function canMsg(u){var f=u&&SOF.friends.filter(function(x){return x.id===u.id})[0];return!((f||u||{}).canMsg===false)}
function dmErr(e,u){return e==="me_young"?tr("Nachrichten gibt es ab 16 Jahren"):e==="me_off"?tr("Du hast Nachrichten ausgeschaltet."):e==="other_off"?tr("# kann gerade keine Nachrichten empfangen.").replace("#",soNm(u)):""}
/* Freund ohne Chat: Tippen öffnet das Profil statt eines Chats, in dem man nicht schreiben kann */
soChat=(function(o){return function(u){if(!canMsg(u))return soProfile(u.id,u);return o.apply(this,arguments)}})(soChat);
soStatus=(function(o){return function(f){if(f.canMsg===false)return{t:f.user?"@"+f.user:"",cls:"nodm"};return o(f)}})(soStatus);
soRowMenu=(function(o){return function(f){if(f.canMsg!==false)return o(f);soSheet(f,[[{i:"user",t:"Profil ansehen",fn:function(){soProfile(f.id,f)}}],[{i:"block",t:"Blockieren",fn:function(){soBlock(f)},warn:1},{i:"flag",t:"Melden",fn:function(){soReport(f)},warn:1}]])}})(soRowMenu);
soPickFriends=(function(o){return function(){var a=SOF.friends;SOF.friends=a.filter(canMsg);try{return o.apply(this,arguments)}finally{SOF.friends=a}}})(soPickFriends);
/* ruhiger Hinweis über der Liste: unter 16 „ab 16“, sonst „ausgeschaltet“ mit Einschalten */
soPaint=(function(o){return function(){o.apply(this,arguments);var r=$("srow2");if(!r||!soOn()||!SRV)return;var m=dmMe();if(m!=="young"&&m!=="none")return;if(ls("lg_dmhide")===m)return;
  var n=m==="young"?soNote("msg","Nachrichten gibt es ab 16 Jahren","Freunde hinzufügen und Storys ansehen kannst du jetzt schon.","Verstanden",hide)
    :soNote("msg","Nachrichten sind aus","Du hast Nachrichten ausgeschaltet.","Einschalten",function(){myAge()<18?dmSet("friends"):dmPick()},hide);
  function hide(){ls("lg_dmhide",m);n.remove()}n.classList.add("dmnote");r.parentNode.insertBefore(n,r)}})(soPaint);
/* Melden: Verdacht auf unter 13 (wie bei TikTok) */
REASONS.splice(REASONS.length-1,0,"Könnte jünger als 13 sein");
