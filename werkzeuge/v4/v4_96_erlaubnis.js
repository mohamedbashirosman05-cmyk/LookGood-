/* ===== Erlaubnisse wie bei großen Apps (28.12.2026): Kamera, Mikrofon, Fotos, Mitteilungen =====
   - Beim ersten Mal ein kurzes, ruhiges Blatt, warum. Fragt danach das Handy selbst („Erlauben / Nicht erlauben“),
     hat unser Blatt nur „Weiter“ (Vorgabe von Apple: keine nachgemachten Erlauben-Knöpfe vor der echten Frage).
   - Wo das Handy nicht fragt (Foto auswählen, Foto über die Handy-Kamera), fragt LOOK GOOD selbst.
   - Einmal erlaubt = in Einstellungen → Berechtigungen automatisch an; dort jederzeit ausschaltbar.
   Gespeichert je Gerät: lg_perm = {cam,mic,photo: "on"|"off"}; fehlt der Eintrag, wurde noch nie gefragt. */
function pmGet(k){var p=ls("lg_perm");return(p&&p[k])||""}
function pmSet(k,v){var p=ls("lg_perm")||{};if(p[k]===v)return;p[k]=v;ls("lg_perm",p);if(typeof subRefresh==="function"&&SUBS.length)subRefresh()}
/* früher schon erlaubt (Kamera-Erklärung gab es vorher): nicht noch mal fragen */
if(ls("lg_camx")&&!ls("lg_perm"))pmSet("cam","on");
function pmSys(k){try{if(navigator.permissions&&navigator.permissions.query)return navigator.permissions.query({name:k==="cam"?"camera":"microphone"}).then(function(r){return r.state}).catch(function(){return"prompt"})}catch(e){}return Promise.resolve("prompt")}
var PMI={cam:function(){return soSvg(P6I.cam)},mic:function(){return VSVG.mic},photo:function(){return soSvg(SOI.img)},bell:function(){return soSvg(SOI.bell)}};
/* o: {t:Titel, x:Text, rows:[[Symbol,Titel,Text]], own:true = LOOK GOOD fragt selbst} */
function pmSheet(o,yes,no){var ans=false;osheet(function(P){P.classList.add("pmsh");
  var ic=el("div","pmic");o.ic.forEach(function(k){var s=el("span");s.innerHTML=PMI[k]();ic.appendChild(s)});P.appendChild(ic);
  P.appendChild(el("h3","",o.t));P.appendChild(el("p","fine",o.x));
  P.appendChild(el("p","fine pmhint","Ändern kannst du das jederzeit unter Einstellungen, Berechtigungen."));
  var b=el("button","btn primary",o.own?"Erlauben":"Weiter");b.type="button";b.onclick=function(){ans=true;OCLOSE=null;closeO();yes()};P.appendChild(b);if(!o.own)P.appendChild(el("i","pmone"))},"Nicht erlauben");
  if(o.own){var c=$("opanel").querySelector("button.link:last-child");if(c)c.onclick=function(){closeO();if(!ans&&no)no()}}}
var PMT={
  cam:{ic:["cam"],own:true,t:"LOOK GOOD möchte deine Kamera nutzen",x:"Damit fotografierst du Kleidung, Outfits und dein Profilbild. Wir bekommen nur die Fotos, die du aufnimmst und verwendest."},
  photo:{ic:["photo"],own:true,t:"LOOK GOOD möchte deine Fotos nutzen",x:"Wir sehen nur die Fotos und Videos, die du selbst auswählst. Der Rest deiner Galerie bleibt privat."},
  live:{ic:["cam","mic"],t:"Kamera und Mikrofon",x:"Damit nimmst du Fotos und Videos mit Ton für deine Story auf. Dein Gerät fragt dich gleich nach der Erlaubnis."},
  livecam:{ic:["cam"],t:"Kamera",x:"Damit nimmst du Fotos und Videos für deine Story auf. Dein Gerät fragt dich gleich nach der Erlaubnis."},
  mic:{ic:["mic"],t:"Mikrofon",x:"Damit nimmst du Sprachnachrichten auf. Aufgenommen wird nur, solange du die Aufnahme siehst. Dein Gerät fragt dich gleich nach der Erlaubnis."}};
/* ---------- Foto auswählen / Foto aufnehmen: gilt für jede Stelle der App (Story, Chat, Mo, Garderobe, Profilbild) ---------- */
(function(){var o=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){
  if(this.type!=="file"||!/image|video/.test(this.accept||""))return o.call(this);
  var i=this,k=i.hasAttribute("capture")?"cam":"photo";if(pmGet(k)==="on")return o.call(i);
  pmSheet(PMT[k],function(){pmSet(k,"on");o.call(i)},function(){pmSet(k,"off")})}})();
/* ---------- Story-Kamera: Bild und Ton in einer Frage, damit das Handy nicht mitten in der Aufnahme fragt ---------- */
var CAMAU=false;
function camGum(v){var md=navigator.mediaDevices,au=!CAMAU&&pmGet("mic")!=="off";
  return md.getUserMedia({video:v,audio:au}).then(function(s){pmSet("cam","on");if(au){CAMAU=true;pmSet("mic","on");s.getAudioTracks().forEach(function(t){t.stop();s.removeTrack(t)})}return s},
    function(e){if(!au)throw e;return md.getUserMedia({video:v,audio:false}).then(function(s){CAMAU=true;pmSet("cam","on");return s})})}
function micGum(){return pmGet("mic")==="off"?Promise.reject(new Error("off")):navigator.mediaDevices.getUserMedia({audio:true})}
camExplain=function(go){pmSheet(pmGet("mic")===""?PMT.live:PMT.livecam,function(){go()})};
soCam=(function(o){return function(toU,story){if(!soOn()||pmGet("cam")==="on")return o(toU,story);
  pmSys("cam").then(function(st){if(st==="denied")return camDenied();if(st==="granted"&&pmGet("cam")!=="off")return o(toU,story);camExplain(function(){o(toU,story)})})}})(soCam);
/* ---------- Sprachnachricht ---------- */
soRecStart=(function(o){return function(){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return o();
  if(pmGet("mic")==="on")return o();
  pmSys("mic").then(function(st){if(st==="denied")return micDenied();if(st==="granted"&&pmGet("mic")!=="off"){pmSet("mic","on");return o()}pmSheet(PMT.mic,function(){pmSet("mic","");o()})})}})(soRecStart);
function micOk(){pmSet("mic","on");CAMAU=true}
function micFail(e){soRecEnd();var n=e&&e.name;if(n===/*notr*/"NotFoundError"/*/notr*/)return say("Kein Mikrofon gefunden.");if(n===/*notr*/"NotReadableError"/*/notr*/)return say("Das Mikrofon wird gerade von einer anderen App benutzt.");micDenied()}
/* ---------- Gesperrt: zeigen, wie man es auf dem Gerät einschaltet ---------- */
function pmSteps(k){var ios=soIOS(),and=/Android/i.test(navigator.userAgent),m=k==="mic";
  return ios?["Öffne die Einstellungen deines iPhones.",m?"Tippe auf Apps → Safari → Mikrofon (bei älteren iPhones: Safari → Mikrofon).":"Tippe auf Apps → Safari → Kamera (bei älteren iPhones: Safari → Kamera).","Wähle „Fragen“ oder „Erlauben“.",m?"Öffne LOOK GOOD neu und tippe noch mal auf das Mikrofon.":"Öffne LOOK GOOD neu und tippe noch mal auf die Kamera."]
    :and?["Tippe oben neben der Adresse auf das Schloss-Symbol (in der Home-Bildschirm-App: lange auf das Symbol drücken → App-Info).",m?"Öffne „Berechtigungen“ → „Mikrofon“.":"Öffne „Berechtigungen“ → „Kamera“.","Wähle „Zulassen“.","Lade LOOK GOOD neu."]
    :[m?"Klicke in der Adressleiste auf das Mikrofon- oder Schloss-Symbol.":"Klicke in der Adressleiste auf das Kamera- oder Schloss-Symbol.",m?"Erlaube das Mikrofon für diese Seite.":"Erlaube die Kamera für diese Seite.","Lade die Seite neu."]}
function micDenied(){osheet(function(P){var ic=el("div","pmic"),s=el("span");s.innerHTML=PMI.mic();ic.appendChild(s);P.appendChild(ic);P.appendChild(el("h3","secH","Mikrofon ist nicht erlaubt"));
  P.appendChild(el("p","fine secT","LOOK GOOD darf dein Mikrofon gerade nicht nutzen. So schaltest du es ein:"));var ol=el("ol","camsteps");pmSteps("mic").forEach(function(s){ol.appendChild(el("li","",s))});P.appendChild(ol)},"Schließen")}
/* ---------- Einstellungen → Berechtigungen ---------- */
var PMSYS={};
function pgPerm(){subPage("Berechtigungen",function(B){B.appendChild(el("p","fine subin","Hier siehst du, was LOOK GOOD auf diesem Gerät darf. Du kannst alles jederzeit ausschalten."));
  var L=el("div","list");
  function row(svg,t,s,on,tap){var r=setRow({svg:svg,t:t,s:s}),g=el("button","sw");g.type="button";g.setAttribute("role","switch");g.setAttribute("aria-label",tr(t));g.setAttribute("aria-checked",String(!!on));g.onclick=tap;r.appendChild(g);L.appendChild(r)}
  function sub(k,txt){var st=pmGet(k);return PMSYS[k]==="denied"?"Auf deinem Gerät gesperrt. Tippe, um zu sehen, wie es geht.":st===""?"Wird beim ersten Mal gefragt":txt}
  function isOn(k){return pmGet(k)==="on"&&PMSYS[k]!=="denied"}
  function live(k,den){return function(){if(isOn(k)){pmSet(k,"off");if(k==="mic")CAMAU=false;return}
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){pmSet(k,"on");return}
    navigator.mediaDevices.getUserMedia(k==="mic"?{audio:true}:{video:true}).then(function(s){s.getTracks().forEach(function(t){t.stop()});PMSYS[k]="granted";pmSet(k,"on");subRefresh()}).catch(function(e){if(e&&e.name===/*notr*/"NotAllowedError"/*/notr*/)den();else say(k==="mic"?"Kein Mikrofon gefunden.":"Keine Kamera gefunden.")})}}
  row(PMI.cam(),"Kamera",sub("cam","Für Storys, Outfits und dein Profilbild"),isOn("cam"),live("cam",camDenied));
  row(PMI.mic(),"Mikrofon",sub("mic","Für Sprachnachrichten und Videos mit Ton"),isOn("mic"),live("mic",micDenied));
  row(PMI.photo(),"Fotos",sub("photo","Nur die Bilder, die du selbst auswählst"),isOn("photo"),function(){pmSet("photo",isOn("photo")?"off":"on")});
  if(soOn()){var pn=typeof Notification!=="undefined"&&soPushOk()?Notification.permission:"",po=prof.nF!==false&&pn==="granted";
    row(PMI.bell(),"Mitteilungen",pn==="denied"?"In den Einstellungen deines Handys ausgeschaltet":"Neue Nachrichten und Freundschaftsanfragen",po,function(){
      if(po){prof.nF=false;saveProf();soPushToggle(false);subRefresh();return}prof.nF=true;saveProf();
      if(soIOS()&&!soStandalone())return soHomeHelp();if(pn==="denied")return say("Benachrichtigungen sind in den Einstellungen deines Handys ausgeschaltet.");
      soPushOn(true).then(function(){subRefresh()})})}
  B.appendChild(L);B.appendChild(el("p","fine subin","Deinen Standort fragen wir nie ab. Deine Stadt für das Wetter gibst du selbst ein."));
  if(!pgPerm.q){pgPerm.q=1;Promise.all([pmSys("cam"),pmSys("mic")]).then(function(r){var ch=PMSYS.cam!==r[0]||PMSYS.mic!==r[1];PMSYS.cam=r[0];PMSYS.mic=r[1];if(ch)subRefresh();setTimeout(function(){pgPerm.q=0},400)})}})}
