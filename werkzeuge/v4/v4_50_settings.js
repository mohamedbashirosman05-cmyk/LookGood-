/* ===== Paket 5: Profil + Einstellungen getrennt (Zahnrad), Einstellungen wie bei WhatsApp (Liste → Unterseiten),
   Anmeldemethoden wie bei TikTok, Geräte + „Überall abmelden“, Hinweis bei neuer Anmeldung, Konto-Wiederherstellung,
   Rechtliches (Datenschutz, Nutzungsbedingungen, Impressum, Lizenzen), Offline-Leiste ===== */
Object.assign(PI,{
  lock:'<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2.2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  laptop:'<rect x="4" y="5" width="16" height="11" rx="1.6"/><path d="M2 19h20"/>',
  devs:'<rect x="2.5" y="6" width="12" height="9.5" rx="1.5"/><path d="M1.5 18.5h14"/><rect x="17" y="8" width="5.5" height="11" rx="1.4"/>',
  shield:'<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'});
var CHEV='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
function svgOf(sel){var s=document.querySelector(sel);return s?s.outerHTML:""}
function needSrv(){say("Dafür braucht die App den Server. Öffne LOOK GOOD über deinen Link.")}
/* ---------- eine Zeile in einer Liste ---------- */
function setRow(r){var row=el(r.go?"button":"div","set"+(r.cls?" "+r.cls:""));if(r.go){row.type="button";row.onclick=r.go}
  var ic=el("span","ic");ic.innerHTML=r.svg||'<svg viewBox="0 0 24 24">'+PI[r.i]+'</svg>';row.appendChild(ic);
  var tx=el("span","tx");tx.appendChild(el("b","",r.t));var s=typeof r.s==="function"?r.s():tr(r.s||"");if(s){var sm=document.createElement("small");sm.textContent=s;tx.appendChild(sm)}row.appendChild(tx);
  if(r.pill){row.appendChild(el("span","spill",r.pill))}
  if(r.sw){var tg=el("button","sw");tg.type="button";tg.setAttribute("role","switch");tg.setAttribute("aria-label",tr(r.t));tg.setAttribute("aria-checked",String(prof[r.sw]!==false));
    tg.onclick=function(){prof[r.sw]=prof[r.sw]===false;saveProf();paintProf();if(r.sw==="loc")say(prof.loc?"Mo kennt jetzt das Wetter.":"Mo kennt das Wetter nicht mehr.");if(r.sw==="nF")soPushToggle(prof.nF);if(r.on)r.on(prof[r.sw])};row.appendChild(tg)}
  else if(r.go&&r.nav)row.insertAdjacentHTML("beforeend",CHEV);
  return row}
function setList(B,rows,head){if(head)B.appendChild(el("h3","sh",head));var L=el("div","list");rows.forEach(function(r){if(r)L.appendChild(setRow(r))});B.appendChild(L);return L}
/* ---------- Unterseiten, die von rechts hereinkommen ---------- */
var SUBS=[];
function subPage(title,build){var host=app.classList.contains("hidden")?document.body:app,s=el("div","subpg");s.setAttribute("role","dialog");s.setAttribute("aria-label",tr(title));
  var w=el("div","pwrap"),top=el("div","ptop"),bk=el("button","back");bk.type="button";bk.setAttribute("aria-label",tr("Zurück"));bk.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';
  bk.onclick=function(){subClose(s)};top.appendChild(bk);top.appendChild(el("h2","stt",title));w.appendChild(top);var body=el("div","subb");w.appendChild(body);s.appendChild(w);host.appendChild(s);
  s._build=function(){var y=s.scrollTop;body.textContent="";build(body);s.scrollTop=y};s._build();SUBS.push(s);requestAnimationFrame(function(){s.classList.add("in")});return s}
function subClose(s){var i=SUBS.indexOf(s);if(i>=0)SUBS.splice(i,1);s.classList.remove("in");s.classList.add("out");setTimeout(function(){s.remove()},230)}
function subRefresh(){SUBS.forEach(function(s){s._build()})}
function subAllClose(){SUBS.slice().forEach(subClose)}
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&SUBS.length&&$("sheet").classList.contains("hidden")&&$("osheet").classList.contains("hidden"))subClose(SUBS[SUBS.length-1])});
/* ---------- Profil: deine Seite; Zahnrad oben rechts = Einstellungen ---------- */
(function(){var top=document.querySelector("#profile .ptop");var g=el("button","back pgear");g.type="button";g.id="pgear";g.setAttribute("aria-label",tr("Einstellungen"));
  g.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  g.onclick=function(){pgSettings()};top.appendChild(g);
  var row=el("div","pbtns");var e=$("pedit");e.removeAttribute("style");row.appendChild(e);var sh=el("button","btn","Profil teilen");sh.type="button";sh.id="pshare";
  sh.onclick=function(){if(!SRV)return needSrv();soShareMe()};row.appendChild(sh);document.querySelector("#profile .pid").appendChild(row);
  var bio=el("p","pbio");bio.id="pbio";document.querySelector("#profile .pid").insertBefore(bio,row)})();
var _paintProf=paintProf;paintProf=function(){_paintProf();var b=$("pbio");if(b){b.textContent=prof.bio||"";b.classList.toggle("hidden",!prof.bio)}};
V4LANG.push(function(){$("pgear").setAttribute("aria-label",tr("Einstellungen"));$("pshare").textContent=tr("Profil teilen");$("bRec").textContent=tr("Kein Zugriff mehr auf dein Konto?")});
/* ---------- Einstellungen: Hauptliste ---------- */
function myTel(){var v=String(prof.phone||"");return v.charAt(0)==="+"?telShow(v):ltr(telFmt(prof.cc||"+49",v))}
function methodSub(){var L=prof.login||"";if(prof.phone&&(L==="Telefonnummer"||!L))return tr("Telefon")+" · "+myTel();
  if(L==="Google"&&prof.email)return"Google · "+ltr(prof.email);if(L==="Face ID"||L==="Apple")return tr(L);if(prof.email)return tr("E-Mail")+" · "+ltr(prof.email);
  if(prof.phone)return tr("Telefon")+" · "+myTel();return L?tr(L):""}
function pgSettings(){subPage("Einstellungen",function(B){
  setList(B,[{i:"key",t:"Konto",s:"Anmeldemethoden, Geräte, deine Daten",go:pgKonto,nav:1},
    {i:"lock",t:"Datenschutz und Sicherheit",s:"Profil, Nachrichten, blockierte Personen",go:pgPriv,nav:1},
    {i:"chat",t:"Chats",s:"Lesebestätigungen, Sende-Ton, Verlauf mit Mo",go:pgChats,nav:1},
    {i:"bell",t:"Mitteilungen",s:"Nachrichten und Freundschaftsanfragen",go:pgNote,nav:1},
    {i:"shield",t:"Berechtigungen",s:"Kamera, Mikrofon, Fotos",go:function(){pgPerm()},nav:1},
    {i:"moon",t:"Darstellung",s:function(){return themeLabel()},go:pgAppear,nav:1},
    {i:"globe",t:"Sprache",s:function(){return prof.lang||"English"},go:pgLang,nav:1},
    {i:"help",t:"Hilfe",s:"Frag Mo, Problem melden",go:pgHelp,nav:1},
    {i:"doc",t:"Rechtliches",s:"Datenschutz, Nutzungsbedingungen, Impressum",go:pgLegal,nav:1}]);
  var o=el("button","btn sout");o.type="button";o.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20">'+PI.out+'</svg>';o.appendChild(document.createTextNode(tr("Abmelden")));o.onclick=function(){$("pout").onclick()};B.appendChild(o);
  var v=el("p","pver");v.textContent="LOOK GOOD · "+tr("Version")+" "+APPV;B.appendChild(v)})}
renderSets=function(){subRefresh()};
function pgKonto(){subPage("Konto",function(B){
  setList(B,[{i:"key",t:"Anmeldemethoden",s:methodSub,go:pgMethods,nav:1},{i:"devs",t:"Geräte",s:"Wo du angemeldet bist",go:pgDevices,nav:1},
    {i:"dl",t:"Meine Daten herunterladen",s:"Eine Kopie von allem, was gespeichert ist",go:function(){dataExport()},nav:1}]);
  setList(B,[{i:"trash",t:"Konto löschen",s:"Endgültig, mit allen Daten",go:function(){$("pdel").onclick()},cls:"warn"}])})}
function pgPriv(){subPage("Datenschutz und Sicherheit",function(B){
  setList(B,[{i:"eye",t:"Wer sieht dein Profil",s:function(){return tr(prof.vis||"Nur Freunde")},go:function(){choose("Wer sieht dein Profil","vis",["Nur Freunde","Niemand"],function(){subRefresh()})},nav:1},
    SRV&&soOn()?{svg:soSvg(SOI.msg),t:"Wer darf dir schreiben",s:function(){return dmSub()},go:function(){dmPick()},nav:1}:null,
    SRV&&soOn()?{svg:soSvg(SOI.users),t:"Konto anderen vorschlagen",s:function(){return tr(myAge()<18?"Nur anderen unter 18, nie Erwachsenen":"Freunde deiner Freunde sehen dich als Vorschlag")},sw:"sug",on:function(){soProfSync()}}:null,
    {i:"ban",t:"Blockierte Personen",s:"Wen du blockiert hast",go:function(){blockedSheet()},nav:1},
    SRV&&soOn()?coverRow():null,
    SRV&&soOn()?moRow():null,
    SRV&&soOn()&&(SRV.tryon||prof.aitry)?tryRow():null,
    {svg:moSvg("sun"),t:"Wetter für Mo",s:"Für Outfits zum Wetter. Deine Stadt sieht Mo nicht.",sw:"loc"}]);
  if(window.V4PRIV)V4PRIV.forEach(function(f){f(B)})})}
function pgChats(){subPage("Chats",function(B){
  setList(B,[{i:"eye",t:"Lesebestätigungen",s:"Zeigt, wann ihr Nachrichten gelesen habt. Aus heißt: in beide Richtungen aus.",sw:"rr",on:function(v){if(typeof rrSync==="function")rrSync(v)}},
    {i:"vol",t:"Sende-Ton",s:"Kurzer Ton, wenn deine Nachricht rausgeht",sw:"snd"},
    {i:"clock",t:"Verlauf mit Mo",s:function(){return tr(prof.hist!==false?"Gespräche werden gespeichert":"Gespräche werden nicht gespeichert")},go:function(){
      var on=prof.hist!==false;menu("Verlauf mit Mo",on?"Gespräche werden gespeichert":"Gespräche werden nicht gespeichert",[{t:tr(on?"Nicht mehr speichern":"Verlauf speichern"),fn:function(){prof.hist=!on;saveProf();saveChat();subRefresh()}},
        {t:tr("Verlauf löschen"),fn:function(){lgSure("Alle Chats mit Mo löschen?","Das kann nicht rückgängig gemacht werden.","Alle löschen",function(){aiWipe();say("Verlauf gelöscht")})}}])},nav:1}])})}
function pgNote(){subPage("Mitteilungen",function(B){
  setList(B,[{i:"bell",t:"Freunde und Nachrichten",s:"Wenn dir jemand schreibt oder dich hinzufügt",sw:"nF"}]);
  if(soIOS()&&!soStandalone())B.appendChild(el("p","fine subin","Auf dem iPhone kommen Mitteilungen nur, wenn LOOK GOOD auf dem Home-Bildschirm ist: Teilen → „Zum Home-Bildschirm“."))})}
function pgAppear(){subPage("Darstellung",function(B){var b=el("div","apbox");B.appendChild(b);appearPicker(b)})}
function pgLang(){subPage("Sprache",function(B){B.appendChild(el("p","fine subin","Die ganze App wechselt sofort, auch Länder und Städte."));
  var L=el("div","list");LN.forEach(function(n){var on=(prof.lang||"English")===n,r=el("button","set lrow"+(on?" on":""));r.type="button";r.setAttribute("aria-pressed",String(on));
    var t=el("span","tx"),b=document.createElement("b");b.textContent=n;t.appendChild(b);r.appendChild(t);if(on)r.insertAdjacentHTML("beforeend",'<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>');
    r.onclick=function(){prof.lang=n;prof.langSet=true;saveProf();applyLang();paintProf();subRefresh()};L.appendChild(r)});B.appendChild(L)})}
function pgHelp(){subPage("Hilfe",function(B){
  setList(B,[{i:"help",t:"Frag Mo",s:"Mo kennt die App und hilft dir sofort",go:function(){subAllClose();$("profile").classList.add("hidden");showTab("chat")},nav:1},
    {i:"bug",t:"Problem melden",s:"Etwas klappt nicht? Schreib es uns",go:function(){bugSheet()},nav:1}]);faqList(B)})}
/* ---------- Anmeldemethoden (wie TikTok) ---------- */
function ltr(v){return"\u2066"+v+"\u2069"}
function telShow(v){return ltr(telShow0(v))}
function telShow0(v){var m=/^(\+\d{1,3})(\d+)$/.exec(v||"");if(!m)return v||"";for(var k=4;k>0;k--){var c=v.slice(0,k);if(TL[c])return telFmt(c,v.slice(k))}return telFmt(m[1],m[2])}
function pgMethods(){if(!SRV)return loginSheet();subPage("Anmeldemethoden",function(B){
  B.appendChild(el("p","fine subin","Mit jeder verbundenen Methode meldest du dich im selben Konto an. Eine Methode bleibt immer verbunden."));
  var box=el("div");B.appendChild(box);box.appendChild(el("p","fine","Lädt …"));if(MCACHE)draw(MCACHE);
  api("/api/me/methods").then(function(j){if(j.status===200){MCACHE=j;draw(j)}else if(!MCACHE){box.textContent="";box.appendChild(el("p","fine","Keine Verbindung zum Server. Versuch es gleich noch mal."))}}).catch(function(){if(!MCACHE){box.textContent="";box.appendChild(el("p","fine","Keine Verbindung zum Server. Versuch es gleich noch mal."))}});
  function draw(j){box.textContent="";
    var by=function(t){return j.list.filter(function(x){return x.type===t})},T=by("tel")[0],E=by("email")[0],G=by("google")[0],P=by("pk"),A=by("apple")[0],C=tr("Nicht verbunden");
    var rows=[
      {i:"phone",t:"Telefon",s:function(){return T?telShow(T.value):C},pill:T?null:"Verbinden",nav:!!T,go:function(){if(!T)return telLink(false);
        menu("Telefon",telShow(T.value),[{t:"Nummer ändern",fn:function(){telLink(true)}},{t:"Entfernen",fn:function(){mRm(T,"Telefon")}}])}},
      !E&&SRV.strict&&!SRV.mail?null:{i:"mail",t:"E-Mail",s:function(){return E?ltr(E.value)+(j.hasPw?"":" · "+tr("ohne Passwort")):C},pill:E?null:"Verbinden",nav:!!E,go:function(){if(!E)return emailSheet();
        menu("E-Mail",ltr(E.value),[{t:"E-Mail ändern",fn:emailSheet},{t:j.hasPw?"Passwort ändern":"Passwort festlegen",fn:function(){prof.pw=j.hasPw?(prof.pw||"srv"):"";pwSheet()}},{t:"Entfernen",fn:function(){mRm(E,"E-Mail")}}])}},
      !G&&!(SRV&&SRV.google)?null:{svg:svgOf('.btn.sso[data-go="Google"] svg'),t:"Google",s:function(){return G?ltr(G.value):C},pill:G?null:"Verbinden",nav:!!G,go:function(){if(!G)return gLink();
        menu("Google",ltr(G.value),[{t:"Entfernen",fn:function(){mRm(G,"Google")}}])}},
      {i:"face",t:tr(pkName()),s:function(){return P.length?tr("Verbunden")+(P.length>1?" · "+P.length:""):C},pill:P.length?null:"Verbinden",nav:!!P.length,go:function(){if(!P.length)return pkAdd(function(){subRefresh()});pkSheet()}}];
    if(A)rows.push({svg:svgOf("#iApple svg"),t:"Apple",s:"Verbunden",nav:1,go:function(){menu("Apple","",[{t:"Entfernen",fn:function(){mRm(A,"Apple")}}])}});
    setList(box,rows);box.appendChild(el("p","fine subin","Eine entfernte Nummer oder E-Mail ist danach frei und kann für ein neues Konto genutzt werden."))}})}
var MCACHE=null,DCACHE=null;
function mErr(k){say(mMsg(k))}
function meRefresh(){return api("/api/me").then(function(p){if(p.status===200&&p.login){prof.login=p.login;saveProf();paintProf()}})}
function mRm(m,label){if(!m.removable)return osheet(function(P){P.appendChild(el("h3","",tr(label)));P.appendChild(el("p","fine","Das ist deine einzige Anmeldemethode. Verbinde zuerst eine andere, dann kannst du diese entfernen."))},"Verstanden");
  lgSure(tr("# entfernen?").replace("#",tr(label)),m.type==="tel"?"Danach kannst du dich nicht mehr mit dieser Nummer anmelden. Sie ist dann frei für ein neues Konto.":m.type==="email"?"Danach kannst du dich nicht mehr mit dieser E-Mail anmelden. Sie ist dann frei für ein neues Konto.":"Danach kannst du dich damit nicht mehr anmelden.","Entfernen",function(){
    api("/api/me/methods/remove","POST",{key:m.key,type:m.type}).then(function(k){if(k.status!==200)return k.error==="last_method"?say("Das ist deine einzige Anmeldemethode. Verbinde zuerst eine andere, dann kannst du diese entfernen."):mErr(k);
      if(m.type==="tel"){prof.phone=""}if(m.type==="email"||(m.type==="google"&&prof.email===m.value))prof.email="";saveProf();say("Entfernt");meRefresh().then(subRefresh)}).catch(offline)})}
/* Code eingeben: bleibt offen, bis der Code stimmt; „Neuen Code senden“ nach Ablauf */
function codeStep(title,sub,resend,submit){osheet(function(P){P.appendChild(el("h3","",title));var t=document.createElement("p");t.className="fine";t.textContent=sub;P.appendChild(t);
  var w=el("label","fl");w.appendChild(el("small","","6-stelliger Code"));var i=document.createElement("input");i.type="text";i.inputMode="numeric";i.autocomplete="one-time-code";i.maxLength=6;i.className="ccode1";w.appendChild(i);P.appendChild(w);
  var er=el("p","err");er.setAttribute("role","alert");P.appendChild(er);var b=el("button","btn primary","Bestätigen");b.type="button";b.disabled=true;P.appendChild(b);
  var re=el("button","link mini","Neuen Code senden");re.type="button";re.onclick=function(){resend();er.textContent="";i.value="";b.disabled=true;say("Neuer Code gesendet")};P.appendChild(re);
  i.oninput=function(){i.value=i.value.replace(/\D/g,"").slice(0,6);b.disabled=i.value.length!==6;er.textContent=""};
  b.onclick=function(){if(i.value.length!==6)return;b.disabled=true;submit(i.value).then(function(m){if(!m)return closeO();er.textContent=tr(m);b.disabled=false;i.select()})};
  setTimeout(function(){i.focus()},250)})}
/* Code schicken; Antwort = Fehlertext oder "" (vorher prüfen, ob Nummer/E-Mail schon einem anderen Konto gehört – spart SMS) */
function mSendCode(body,sms,mine){return api("/api/auth/check","POST",body).then(function(c){if(c.status===200&&c.exists&&!mine)return"Das gehört schon zu einem anderen Konto.";
  return api("/api/auth/code","POST",body).then(function(j){if(j.status===429)return"Zu viele Versuche. Warte kurz und versuch es noch mal.";
    if(j.error==="send_failed"||j.status===400)return sms?"Der Code konnte nicht gesendet werden. Prüf die Nummer und versuch es noch mal.":"Der Code konnte nicht gesendet werden. Prüf die E-Mail-Adresse und versuch es noch mal.";
    if(j.status!==200)return"Keine Verbindung zum Server. Versuch es gleich noch mal.";if(j.ttl){CODE_MS=j.ttl*1000;cExp=Date.now()+CODE_MS}if(j.dev)setTimeout(function(){codeNote(j.dev,sms)},400);return""})}).catch(function(){return"Keine Verbindung zum Server. Versuch es gleich noch mal."})}
function mMsg(k){return k.error==="exists"?"Das gehört schon zu einem anderen Konto.":k.error==="code_expired"?"Der Code ist abgelaufen. Lass dir einen neuen schicken.":k.error==="bad_code"||k.error==="wrong_code"?"Der Code ist falsch. Versuch es noch mal.":k.status===429?"Zu viele Versuche. Warte kurz und versuch es noch mal.":"Keine Verbindung zum Server. Versuch es gleich noch mal."}
/* Telefonnummer verbinden oder ändern: Nummer → SMS-Code → fertig (das Konto bleibt dasselbe) */
function telLink(change){osheet(function(P){P.appendChild(el("h3","",change?"Nummer ändern":"Telefonnummer verbinden"));
  P.appendChild(el("p","fine",change?"Deine neue Nummer bekommt einen Code per SMS. Dein Konto, deine Chats und Freunde bleiben, wie sie sind.":"Wir schicken dir einen Code per SMS."));
  var lab=el("label","phone tlink"),cs=document.createElement("select");ccFill(cs);ccSet(cs,prof.cc||$("cc").value||"+49");cs.setAttribute("aria-label",tr("Land"));
  var inp=document.createElement("input");inp.type="tel";inp.inputMode="tel";inp.autocomplete="tel-national";inp.setAttribute("aria-label",tr("Telefonnummer"));lab.appendChild(cs);ccWrap(cs);lab.appendChild(inp);P.appendChild(lab);
  var er=el("p","err");er.setAttribute("role","alert");P.appendChild(er);var b=el("button","btn primary","Code senden");b.type="button";b.disabled=true;P.appendChild(b);
  function dig(){return telNorm(inp.value,cs.value)}function ok(){var d=dig(),r=TL[cs.value]||[6,14];return d.length>=r[0]&&d.length<=r[1]&&(!r[2]||r[2].test(d))}
  inp.oninput=function(){b.disabled=!ok();er.textContent=""};cs.addEventListener("change",inp.oninput);
  b.onclick=function(){if(!ok())return;var cc=cs.value,d=dig(),full=cc+d;if(full===(prof.cc||"")+(prof.phone||"")||full===prof.phone){er.textContent=tr("Das ist schon deine Nummer.");return}b.disabled=true;
    mSendCode({method:"phone",phone:full},true).then(function(m){b.disabled=false;if(m){er.textContent=tr(m);return}codeStep("Code eingeben",tr("Wir haben dir einen 6-stelligen Code an # geschickt.").replace("#","\u2066"+telFmt(cc,d)+"\u2069"),function(){mSendCode({method:"phone",phone:full},true,true).then(function(m){if(m)say(m)})},function(c){
      return api("/api/me/methods/phone","POST",{phone:full,code:c}).then(function(k){if(k.status!==200)return mMsg(k);prof.cc=cc;prof.phone=d;saveProf();say("Telefonnummer gespeichert");meRefresh().then(subRefresh);return""}).catch(function(){return"Keine Verbindung zum Server. Versuch es gleich noch mal."})})})};
  setTimeout(function(){inp.focus()},250)})}
var _emailSheet=emailSheet;emailSheet=function(){if(!SRV)return _emailSheet();
  form("E-Mail",[{id:"e",label:"E-Mail-Adresse",type:"email",val:prof.email,ph:"du@beispiel.de",ac:"email"}],"Code senden",function(v){var e=v.e.toLowerCase();if(!mailOk(e))return"Gib eine gültige E-Mail-Adresse ein.";
    var mine=MCACHE&&MCACHE.list.filter(function(x){return String(x.value).toLowerCase()===e})[0];if(mine)return mine.type==="google"?"Diese E-Mail ist schon über Google verbunden.":"Das ist schon deine E-Mail-Adresse.";
    mSendCode({method:"email",email:e},false).then(function(m){if(m)return say(m);codeStep("Code eingeben",tr("Wir haben dir einen 6-stelligen Code an # geschickt.").replace("#",e),function(){mSendCode({method:"email",email:e},false,true).then(function(m){if(m)say(m)})},function(c){
      return api("/api/me/email","POST",{email:e,code:c}).then(function(j){if(j.status!==200)return mMsg(j);prof.email=e;saveProf();paintProf();say("E-Mail gespeichert");meRefresh().then(subRefresh);return""}).catch(function(){return"Keine Verbindung zum Server. Versuch es gleich noch mal."})})});return""})};
/* Google verbinden: echtes Google-Fenster, dann an das Konto hängen */
var _gAuth=gAuth;gAuth=function(tok,u,md){if(!GG.link)return _gAuth(tok,u,md);GG.link=false;
  api("/api/me/methods/google","POST",{accessToken:tok}).then(function(k){if(k.status!==200)return mErr(k);if(!prof.email&&u&&u.email)prof.email=String(u.email);saveProf();say("Google ist verbunden");subRefresh()}).catch(offline)};
function gLink(){if(!SRV||!SRV.google)return;GG.link=true;gTap()}
/* ---------- Geräte ---------- */
function ago(t){var d=new Date(t),s=(Date.now()-d)/1000,L=LC[li()]||"en";if(s<90)return tr("Gerade aktiv");
  try{var R=new Intl.RelativeTimeFormat(L,{numeric:"auto"});if(s<3600)return R.format(-Math.round(s/60),"minute");if(s<86400)return R.format(-Math.round(s/3600),"hour");if(s<7*86400)return R.format(-Math.round(s/86400),"day")}catch(e){}
  return d.toLocaleDateString(L,{day:"numeric",month:"long",year:"numeric"})}
function pgDevices(){if(!SRV)return needSrv();subPage("Geräte",function(B){
  B.appendChild(el("p","fine subin","Hier ist dein Konto gerade angemeldet. Kennst du ein Gerät nicht, melde es ab."));var box=el("div","subb");B.appendChild(box);box.appendChild(el("p","fine","Lädt …"));if(DCACHE)draw(DCACHE);
  api("/api/me/sessions").then(function(j){if(j.status===200){DCACHE=j;draw(j)}else if(!DCACHE){box.textContent="";box.appendChild(el("p","fine","Keine Verbindung zum Server. Versuch es gleich noch mal."))}}).catch(function(){if(!DCACHE){box.textContent="";box.appendChild(el("p","fine","Keine Verbindung zum Server. Versuch es gleich noch mal."))}});
  function draw(j){box.textContent="";
    setList(box,j.list.map(function(d){var mob=/iPhone|Android|iPad/.test(d.device);return{i:mob?"phone":"laptop",t:d.device||"Browser",cls:d.current?"curdev":"",
      s:function(){return d.current?tr("Dieses Gerät"):Date.now()-new Date(d.last_seen)<90000?tr("Gerade aktiv"):tr("Zuletzt aktiv: #").replace("#",ago(d.last_seen))},nav:!d.current,
      go:d.current?null:function(){lgSure(tr("# abmelden?").replace("#",d.device||tr("Browser")),"Das Gerät muss sich danach neu anmelden.","Abmelden",function(){
        api("/api/me/sessions/"+d.id,"DELETE").then(function(k){if(k.status===200){say("Das Gerät wurde abgemeldet.");subRefresh()}else offline()}).catch(offline)})}}}));
    var n=j.list.filter(function(x){return!x.current}).length;
    if(n){var b=el("button","btn warn sall","Auf allen anderen Geräten abmelden");b.type="button";b.onclick=function(){lgSure("Auf allen anderen Geräten abmelden?","Du bleibst nur auf diesem Gerät angemeldet.","Abmelden",function(){
      api("/api/me/sessions/others","POST").then(function(k){if(k.status===200){say("Alle anderen Geräte wurden abgemeldet.");subRefresh()}else offline()}).catch(offline)})};box.appendChild(b)}
    else box.appendChild(el("p","fine subin","Du bist nur auf diesem Gerät angemeldet."))}})}
/* ---------- Hinweis bei neuer Anmeldung ---------- */
var SECT=0;
function secCheck(){if(!SRV||!ls("lg_tok")||!prof.session||Date.now()-SECT<60000)return;SECT=Date.now();
  api("/api/me/alerts").then(function(j){if(j.status!==200||!j.list||!j.list.length)return;var a=j.list[0],L=LC[li()]||"en",w=new Date(a.at);
    var when=w.toLocaleString(L,Object.assign({weekday:"long",day:"numeric",month:"long"},hFmt(L)));
    var seen=function(){api("/api/me/alerts/seen","POST").catch(function(){})};
    osheet(function(P){var ic=el("div","obbell secic");ic.innerHTML='<svg viewBox="0 0 24 24">'+PI.shield+'</svg>';P.appendChild(ic);P.appendChild(el("h3","secH","Neue Anmeldung"));
      P.appendChild(el("p","fine secT","Dein Konto wurde auf einem anderen Gerät angemeldet."));
      var cd=el("div","secdev"),dv=document.createElement("b");dv.textContent=a.device||tr("Browser");cd.appendChild(dv);var wt=document.createElement("small");wt.textContent=when;cd.appendChild(wt);P.appendChild(cd);
      P.appendChild(el("p","fine secT","Warst du das nicht? Dann melde das Gerät ab und prüfe deine Anmeldemethoden."));
      var y=el("button","btn primary","Das war ich");y.type="button";y.onclick=function(){seen();closeO()};P.appendChild(y);
      var n=el("button","btn warn","Das war ich nicht");n.type="button";n.onclick=function(){seen();closeO();var go=function(){$("profile").classList.remove("hidden");pgSettings();pgKonto();pgDevices()};
        if(!a.active)return go();api("/api/me/sessions/"+a.sid,"DELETE").then(function(k){if(k.status===200)say("Das Gerät wurde abgemeldet.");go()}).catch(go)};P.appendChild(n)},"Später")}).catch(function(){})}
addEventListener("load",function(){setTimeout(secCheck,3000);
  if(/[?&]security=1/.test(location.search)){setTimeout(function(){if(!prof.session||!SRV)return;paintProf();$("profile").classList.remove("hidden");pgSettings();pgKonto();pgDevices()},1800);try{history.replaceState(null,"",location.pathname)}catch(e){}}});
document.addEventListener("visibilitychange",function(){if(!document.hidden)secCheck()});
/* ---------- Konto-Wiederherstellung (Anfrage ohne Anmeldung) ---------- */
(function(){var b=el("button","link mini hidden","Kein Zugriff mehr auf dein Konto?");b.type="button";b.id="bRec";b.onclick=function(){recSheet()};
  var t=document.querySelector("#am .terms");t.parentNode.insertBefore(b,t)})();
var _showAuth=showAuth;showAuth=function(m){_showAuth(m);$("bRec").classList.toggle("hidden",m!=="login")};
function recSheet(){if(!SRV)return needSrv();osheet(function(P){P.appendChild(el("h3","","Konto wiederherstellen"));
  P.appendChild(el("p","fine","Du kommst weder mit deiner Nummer noch auf anderem Weg in dein Konto? Schick uns eine Anfrage. Wir prüfen, ob das Konto dir gehört, und melden uns bei dir."));
  var F={};[["n","Dein Name","name"],["u","Dein Benutzername (falls du ihn weißt)","username"],["c","E-Mail oder Telefonnummer, unter der wir dich erreichen","email"]].forEach(function(f){
    var w=el("label","fl");w.appendChild(el("small","",f[1]));var i=document.createElement("input");i.type="text";i.maxLength=f[0]==="c"?120:80;i.autocomplete=f[2];w.appendChild(i);P.appendChild(w);F[f[0]]=i});
  var w=el("label","fl");w.appendChild(el("small","","Was ist passiert?"));var ta=document.createElement("textarea");ta.className="fbta";ta.rows=4;ta.maxLength=1500;w.appendChild(ta);P.appendChild(w);
  var er=el("p","err");er.setAttribute("role","alert");P.appendChild(er);var b=el("button","btn primary","Anfrage senden");b.type="button";P.appendChild(b);
  b.onclick=function(){var c=F.c.value.trim(),t=ta.value.trim();if(c.length<5){er.textContent=tr("Gib an, wie wir dich erreichen können.");return}if(t.length<10){er.textContent=tr("Schreib bitte ein paar Worte mehr.");return}
    b.disabled=true;api("/api/recovery","POST",{name:F.n.value.trim(),username:F.u.value.trim(),contact:c,text:t}).then(function(j){b.disabled=false;
      if(j.status===200)return osheet(function(Q){var ic=el("div","obbell secic");ic.innerHTML='<svg viewBox="0 0 24 24">'+PI.shield+'</svg>';Q.appendChild(ic);Q.appendChild(el("h3","secH","Anfrage gesendet"));
        Q.appendChild(el("p","fine secT","Danke. Wir prüfen, ob das Konto dir gehört, und melden uns bei dir. Das kann ein paar Tage dauern."))},"Fertig");
      er.textContent=tr(j.status===429?"Zu viele Versuche. Warte kurz und versuch es noch mal.":"Keine Verbindung zum Server. Versuch es gleich noch mal.")}).catch(function(){b.disabled=false;er.textContent=tr("Keine Verbindung zum Server. Versuch es gleich noch mal.")})}},"Abbrechen")}
/* ---------- Offline-Leiste: zeigt „Keine Verbindung“; Nachrichten gehen automatisch raus, sobald das Netz wieder da ist ---------- */
var OFFB=el("div","offbar hidden");OFFB.setAttribute("role","status");OFFB.setAttribute("aria-live","polite");document.body.appendChild(OFFB);var OFFT=0;
function offPaint(st){OFFB.textContent=st?tr(st):"";OFFB.classList.toggle("hidden",!st);document.body.classList.toggle("isoff",!!st)}
function offRetry(){try{if(CH&&CH.u&&CH.msgs)CH.msgs.filter(function(m){return m.failed&&m.body0}).forEach(function(m){soRetry(m)})}catch(e){}}
addEventListener("offline",function(){clearTimeout(OFFT);offPaint("Keine Verbindung")});
addEventListener("online",function(){offPaint("Verbindung wird hergestellt …");clearTimeout(OFFT);
  var done=function(){offPaint("");offRetry();try{if(soOn()){soLive();soInbox()}}catch(e){}};
  if(!SRV)return done();fetch("/api/health",{cache:"no-store"}).then(done).catch(function(){OFFT=setTimeout(done,3000)})});
if(navigator.onLine===false)offPaint("Keine Verbindung");
