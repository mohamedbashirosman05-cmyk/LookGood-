/* ===== Prüfliste (27.12.2026): Schutz in der App =====
   Der Server entscheidet (server/schutz.js, bildpruefung.js, admin.js); hier steht nur, was man davon sieht:
   verdeckte Nachrichten, Melden mit Gründen, Erlaubnis für Mo, Hilfe-Nummern, Sperre, Hinweise vom Team, klare Fehlertexte.
   Dazu: alle Länder bei der Telefonnummer, gezeichneter Himmel statt fremder Fotos, feste Hilfe-Antworten. */

/* ---------- Anmeldung: Google und Apple erst zeigen, wenn sie wirklich gehen ---------- */
function srvUi(){var g=!!(SRV&&SRV.google),a=!!(SRV&&SRV.apple),G=document.querySelector('.btn.sso[data-go="Google"]'),A=$("bApple"),o=document.querySelector("#am .or");
  if(G)G.classList.toggle("hidden",!g);if(A)A.classList.toggle("hidden",!a);if(o)o.classList.toggle("hidden",!g&&!a)}
srvUi();
/* Testcode: neutraler Hinweis, sieht nicht wie eine echte SMS aus */
codeNote=function(c){var i=document.querySelector("#sms .smsi");if(i)i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 9.5a4.5 4.5 0 1 1-3.2-4.3M14 9l6.5 6.5M18 13l-2 2M20.5 15.5l-2 2"/></svg>';
  notify("Testmodus",tr("Dein Testcode ist #. Es wird noch keine echte SMS oder E-Mail verschickt.").replace("#",c))};

/* ---------- Texte zu den Antworten des Servers ---------- */
function unMsg(r){var b=r&&r.blocked;return b==="official"?"Dieser Name ist für offizielle Konten reserviert.":b?"Dieser Benutzername ist hier nicht erlaubt.":"Dieser Benutzername ist schon vergeben."}
/* steht die Meldung schon direkt am Feld, nicht noch mal darunter */
oerr=(function(o){return function(t){var x=tr(t||""),v=x&&Array.prototype.some.call(document.querySelectorAll("#onb .unst"),function(e){return e.offsetWidth&&e.textContent.trim()===x});return o(v?"":t)}})(oerr);
function guardMsg(j){var e=j&&j.error;return e==="text_blocked"?tr("Nicht gesendet: Diese Nachricht verstößt gegen unsere Regeln."):e==="photo_blocked"?tr("Nicht gesendet: Dieses Bild verstößt gegen unsere Regeln."):""}
function frErr(j){var e=j&&j.error;return e==="request_limit"?"Heute hast du schon viele Anfragen verschickt. Versuch es morgen wieder.":e==="request_pause"?"Dieser Person kannst du gerade keine Anfrage schicken.":"Keine Verbindung zum Server. Versuch es gleich noch mal."}
var NAMEBAD="Dieser Name geht hier nicht. Nimm bitte deinen richtigen Namen.";
/* Vorname im Onboarding gleich prüfen, damit später nichts abgelehnt wird */
var NAMEOK="";
nextStep=(function(o){return function(){if(step!==0||!SRV||!ls("lg_tok"))return o.apply(this,arguments);if(!valid(0))return;
  var k=prof.name+"|"+prof.last;if(k===NAMEOK)return o();var b=$("onext");b.disabled=true;
  soApi("/api/names/check","POST",{first:prof.name,last:prof.last}).then(function(j){b.disabled=false;if(j.status===200&&j.ok===false)return oerr(NAMEBAD);NAMEOK=k;o()})}})(nextStep);
/* Profil: lehnt der Server etwas ab, kommt der letzte gute Stand zurück */
function profSnap(){return{name:prof.name||"",last:prof.last||"",bio:prof.bio||"",user:prof.user||"",photo:prof.photo||""}}
var PGOOD=profSnap();
function profGood(){PGOOD=profSnap()}
function profBad(j){var e=j&&j.error,L=e==="bad_name"?["name","last"]:e==="bad_bio"?["bio"]:e==="photo_blocked"?["photo"]:e==="username_blocked"?["user"]:null;if(!L)return false;
  var same=L.every(function(k){return(prof[k]||"")===PGOOD[k]});L.forEach(function(k){prof[k]=same?"":PGOOD[k];PGOOD[k]=prof[k]});soPS="";saveProf();paintProf();
  if($("onb").classList.contains("hidden"))say(e==="bad_name"?NAMEBAD:e==="bad_bio"?"Dein Text „Über mich“ verstößt gegen unsere Regeln.":e==="photo_blocked"?"Dieses Foto verstößt gegen unsere Regeln. Nimm bitte ein anderes.":unMsg({blocked:j.why}));
  if(e==="username_blocked"&&!prof.user&&cur==="friends"&&!document.querySelector(".sover"))soPaint();return true}
soProfData=(function(o){return function(x){return o(Object.assign({cover:prof.cover!==false},x||{}))}})(soProfData);

/* ---------- Chat: verdeckte Nachrichten („Antippen zum Anzeigen“) ---------- */
var COVT={rude:"Diese Nachricht könnte verletzend sein.",threat:"Diese Nachricht könnte bedrohlich sein.",nudity:"Dieses Bild könnte Nacktheit zeigen."},COVO={};
function covOf(m){var c=m&&!m.mine&&m.meta&&m.meta.cover;return c&&!COVO[m.id]?c:""}
soBubble=(function(o){return function(m,pos,isLast){var c=covOf(m);if(!c)return o(m,pos,isLast);
  var row=o(Object.assign({},m,{kind:"text",body:tr(COVT[c]||COVT.rude),media:"",meta:{},covered:c}),pos,isLast),b=row.querySelector(".mb");if(!b)return row;b.classList.remove("big");b.classList.add("cov");
  var t=b.querySelector(".mt");if(t){t.insertAdjacentHTML("afterbegin",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.2A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.8M6.5 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.4 4.5-1.1M9.9 10a3 3 0 0 0 4.1 4.1"/></svg>');
    var a=el("button","covb","Antippen zum Anzeigen");a.type="button";a.onclick=function(e){e.stopPropagation();COVO[m.id]=1;CH.sig="";soChatPaint()};t.appendChild(a)}
  return row}})(soBubble);
soSnip=(function(o){return function(m){return covOf(m)?tr("Verdeckte Nachricht"):o(m)}})(soSnip);
soPrev=(function(o){return function(l,f){return l&&l.cover?tr("Verdeckte Nachricht"):o(l,f)}})(soPrev);
/* Einstellung: verletzende Nachrichten verdecken (unter 18 immer an) */
function coverRow(){if(myAge()<18)return{svg:EYEOFF,t:"Verletzende Nachrichten verdecken",s:"Unter 18 immer an"};
  return{svg:EYEOFF,t:"Verletzende Nachrichten verdecken",s:"Du kannst sie mit einem Tippen trotzdem ansehen",sw:"cover",on:function(){COVO={};soPS="";soProfSync()}}}
var EYEOFF='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.2A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.8M6.5 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.4 4.5-1.1M9.9 10a3 3 0 0 0 4.1 4.1"/></svg>';
/* Videos: drei kleine Standbilder mitschicken, damit der Server sie prüfen kann */
function vidFrames(src){return new Promise(function(res){var v=document.createElement("video"),out=[],n=0,done=false;function end(){if(done)return;done=true;clearTimeout(t);v.removeAttribute("src");try{v.load()}catch(e){}res(out)}
  var t=setTimeout(end,6000);v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.onerror=end;
  function grab(){try{var w=v.videoWidth,h=v.videoHeight,k=Math.min(1,256/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext("2d").drawImage(v,0,0,c.width,c.height);var d=c.toDataURL("image/jpeg",.72);if(d.length<12e4)out.push(d)}catch(e){}
    n++;if(n>=3)return end();seek()}
  function seek(){var d=isFinite(v.duration)&&v.duration>0?v.duration:3;v.currentTime=Math.min(d-.05,Math.max(.05,d*[.08,.5,.9][n]))}
  v.onseeked=grab;v.onloadeddata=function(){v.onloadeddata=null;seek()};
  fetch(src).then(function(r){return r.blob()}).then(function(b){v.src=URL.createObjectURL(b)}).catch(end)})}
soApi=(function(o){return function(p,m,b){if(m!=="POST"||!b||b.frames||typeof b.media!=="string"||!/^data:video/.test(b.media)||!(p==="/api/flash"||p.indexOf("/api/chat/")===0))return o(p,m,b);
  return vidFrames(b.media).then(function(f){if(f.length)b.frames=f;return o(p,m,b)})}})(soApi);

/* ---------- Melden: Gründe wie bei den großen Apps, dazu Storys und Antworten von Mo ---------- */
REASONS=["Gefahr für Kinder","Drohung oder Gewalt","Selbstverletzung","Nacktheit oder sexuelle Inhalte","Belästigung oder Mobbing","Hass oder Diskriminierung","Spam oder Betrug","Falsches Profil","Könnte jünger als 13 sein","Etwas anderes"];
var MOREAS=["Falsch oder irreführend","Verletzend oder unangemessen","Gefährlicher Rat","Nacktheit oder sexuelle Inhalte","Etwas anderes"];
function repSheet(o){var mo=o.kind==="mo",L=mo?MOREAS:REASONS.filter(function(r){return o.kind==="user"||r!=="Falsches Profil"});
  panel.className="panel msheet repp";sheet.classList.remove("wsh");panel.textContent="";
  panel.appendChild(el("h3","",mo?"Antwort melden":o.kind==="story"?"Story melden":o.kind==="message"?"Nachricht melden":tr("# melden").replace("#",soNm(o.u))));
  panel.appendChild(el("p","fine",mo?"Was stimmt mit der Antwort nicht?":"Warum meldest du das? Die Person erfährt nicht, wer sie gemeldet hat."));
  var B=el("div","list repl");L.forEach(function(r){var b=el("button","set lrow");b.type="button";var t=el("span","tx");t.appendChild(el("b","",r));b.appendChild(t);b.insertAdjacentHTML("beforeend",CHEV);b.onclick=function(){repText(o,r)};B.appendChild(b)});panel.appendChild(B);
  var c=el("button","link","Abbrechen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);panel.scrollTop=0;sheet.classList.remove("hidden")}
function repText(o,r){panel.textContent="";panel.appendChild(el("h3","",r));panel.appendChild(el("p","fine",o.kind==="message"||o.kind==="story"?"Der gemeldete Inhalt wird mitgeschickt, damit wir ihn prüfen können.":"Möchtest du uns noch etwas dazu sagen?"));
  if(r==="Selbstverletzung"||r==="Gefahr für Kinder"||r==="Drohung oder Gewalt"){var w=el("p","repn");w.textContent=tr("Ist jemand gerade in Gefahr? Ruf sofort den Notruf: #").replace("#","\u2066"+helpSet().sos+"\u2069");panel.appendChild(w)}
  var ta=document.createElement("textarea");ta.className="fbta";ta.maxLength=500;ta.rows=3;ta.placeholder=tr("Beschreib kurz, was passiert ist (freiwillig)");ta.setAttribute("aria-label",tr("Beschreib kurz, was passiert ist (freiwillig)"));panel.appendChild(ta);
  var er=el("p","err");er.setAttribute("role","alert");panel.appendChild(er);var b=el("button","btn primary","Meldung senden");b.type="button";panel.appendChild(b);
  b.onclick=function(){b.disabled=true;er.textContent="";soApi("/api/reports","POST",{kind:o.kind,user:o.u?o.u.id:"",msg:o.msg||"",story:o.story||"",reason:r,text:ta.value.trim(),answer:o.answer||"",question:o.question||""}).then(function(j){b.disabled=false;
    if(j.status!==200){er.textContent=tr(j.status===429?"Zu viele Versuche. Warte kurz und versuch es noch mal.":j.error==="gone"?"Der Inhalt ist nicht mehr da. Du kannst stattdessen das Profil melden.":"Keine Verbindung zum Server. Versuch es gleich noch mal.");return}
    if(!o.u){closeSheet();return say("Danke für deine Meldung")}
    menu("Danke für deine Meldung","Wir prüfen sie und sagen dir, was daraus geworden ist. Möchtest du die Person auch blockieren?",[{t:"Blockieren",fn:function(){soBlock(o.u)}}])})};
  var c=el("button","link","Zurück");c.type="button";c.onclick=function(){repSheet(o)};panel.appendChild(c)}
soReport=function(u,msgId){repSheet({kind:msgId?"message":"user",u:u,msg:msgId||""})};
/* fremde Story: drei Punkte oben */
function stMenu(it,close){soSheet(it.u,[[{i:"user",t:"Profil ansehen",fn:function(){close();soProfile(it.u.id,it.u)}}],[{i:"flag",t:"Story melden",fn:function(){repSheet({kind:"story",u:it.u,story:it.id})},warn:1}]])}

/* ---------- Mo: Erlaubnis, bevor etwas an den KI-Anbieter geht ---------- */
if(!prof.loc2){prof.loc=false;prof.loc2=1;if(prof.session)saveProf()}
var SPARK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9zM18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>';
/* Seit 28.12.: kein Fenster mehr mitten beim Schreiben. Wer Mo zum ersten Mal öffnet, sieht eine Begrüßung und unten einen Knopf (#mogate);
   die Schreibleiste kommt erst danach. Der Anbieter und die Daten müssen genannt werden (Apple 5.1.2, DSGVO) */
function moNeed(){return !!(SRV&&soOn()&&prof.aiok!==true)}
var MOTHEN=null;
function moMay(then){if(!moNeed())return true;MOTHEN=then||null;moGate();return false}
function moSet(on){return soApi("/api/me/ai","PUT",{on:on}).then(function(j){if(j.status!==200){offline();return false}prof.aiok=on;if(on)prof.loc=true;saveProf();return true})}
/* Text + Knopf, gleich in Mo und in den Einstellungen */
function moAgree(P,done){var kid=myAge()<16,par=null;
  var t=el("p","mogt","Mo ist eine KI. Damit er antworten kann, bekommt der KI-Anbieter Anthropic deine Nachrichten und Fotos an Mo, dein Profil und die Liste deiner Kleidung.");
  t.appendChild(document.createTextNode(" "));var m=el("button","mogl","Mehr erfahren");m.type="button";m.onclick=moInfo;t.appendChild(m);P.appendChild(t);
  if(kid){var l=el("label","mochk");par=document.createElement("input");par.type="checkbox";l.appendChild(par);l.appendChild(el("span","","Meine Eltern sind einverstanden"));P.appendChild(l)}
  var b=el("button","btn primary","Zustimmen und weiter");b.type="button";b.disabled=kid;if(par)par.onchange=function(){b.disabled=!par.checked};
  b.onclick=function(){b.disabled=true;moSet(true).then(function(ok){if(!ok){b.disabled=false;return}done()})};P.appendChild(b)}
function moGate(){var v=$("v-chat"),g=$("mogate"),on=moNeed();if(!v)return;v.classList.toggle("mog",on);if(!on){if(g)g.remove();return}if(g)return;
  g=el("div","");g.id="mogate";v.insertBefore(g,v.querySelector(".cbar"));
  moAgree(g,function(){var f=MOTHEN;MOTHEN=null;moFresh();msgs.classList.add("moin");setTimeout(function(){msgs.classList.remove("moin")},500);if(f)f()});
  if(H.length)msgs.scrollTop=msgs.scrollHeight}
/* Beim Öffnen von Mo prüfen: ob der Server da ist, steht erst kurz nach dem Start fest */
function moFresh(){if(!msgs||!CUR)return;moGate();var w=msgs.querySelector(".mwel");if(!H.length&&(!w||w.classList.contains("mwin")!==moNeed()))aiPaint()}
showTab=(function(o){return function(k){if(k==="chat")moFresh();return o(k)}})(showTab);
/* Mehr erfahren: genau, was wohin geht */
function moInfo(){osheet(function(P){P.classList.add("moinf");P.appendChild(el("h3","","Deine Daten bei Mo"));
  function part(t,A,no){P.appendChild(el("h4","",t));var L=el("ul",no?"no":"");A.forEach(function(x){var li=el("li",""),i=el("span","");i.innerHTML=no?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2 8.8-9.2"/></svg>';li.appendChild(i);li.appendChild(el("span","",x));L.appendChild(li)});P.appendChild(L)}
  part("Das geht an Anthropic (USA)",["Was du Mo schreibst und welche Fotos du ihm schickst","Vorname, Alter, Geschlecht und dein Stil","Die Liste deiner Teile in der Garderobe, ohne Fotos","Das Wetter, ohne deine Stadt"]);
  part("Das sieht Mo nie",["Deine Chats mit Freunden","Nachname, Telefonnummer und E-Mail"],1);
  P.appendChild(el("p","fine","Du kannst Mo jederzeit unter „Datenschutz und Sicherheit“ ausschalten."));
  var d=el("button","link mini","Datenschutzerklärung");d.type="button";d.onclick=function(){closeO();legalDoc("privacy")};P.appendChild(d)},"Schließen")}
/* Einstellungen: Mo wieder einschalten */
function moAsk(then,no){osheet(function(P){P.classList.add("moask");var f=el("span","mwfx");f.innerHTML=FOX_SVG;P.appendChild(f);P.appendChild(el("h3","","Mo einschalten"));
  moAgree(P,function(){OCLOSE=null;closeO();moFresh();if(then)then()})},"Nicht jetzt");OCLOSE=no||null}
var OCLOSE=null;
closeO=(function(o){return function(){$("opanel").classList.remove("moask","moinf");o();var f=OCLOSE;OCLOSE=null;if(f)f()}})(closeO);
function moRow(){return{svg:SPARK,t:"Mo erlauben",s:"Was du Mo schreibst, darf an den KI-Anbieter gehen",sw:"aiok",on:function(v){
  if(!v)return moSet(false).then(function(ok){if(ok){say("Mo ist aus");moFresh()}else{prof.aiok=true;saveProf()}subRefresh()});
  prof.aiok=false;saveProf();moAsk(subRefresh,subRefresh)}}}
/* Unter der neuesten Antwort: Kopieren und Melden; langes Drücken geht bei jeder Antwort */
function moTxt(m){return m?m.content.map(function(p){return p.text||""}).join("").trim():""}
function moCopy(t){try{navigator.clipboard.writeText(t).then(function(){say("Kopiert")})}catch(e){}}
function moRep(a){var q="",i=H.map(moTxt).lastIndexOf(a);for(var k=i-1;k>=0;k--)if(H[k].role==="user"){q=moTxt(H[k]);break}repSheet({kind:"mo",answer:a,question:q})}
bub=(function(o){return function(cls,txt,im){var b=o(cls,txt,im);if(cls==="ai"&&txt)soLong(b,function(){menu("Antwort von Mo","",[{t:"Kopieren",fn:function(){moCopy(txt)}}].concat(SRV&&soOn()?[{t:"Antwort melden",fn:function(){moRep(txt)}}]:[]))});return b}})(bub);
function moAfter(lu){if(!msgs)return;msgs.querySelectorAll(".moacts,.mohelp").forEach(function(x){x.remove()});var last=H[H.length-1],q=lu?moTxt(lu):"";
  if(!lu&&last&&last.role==="assistant"){var a=moTxt(last);q=moTxt(H[H.length-2]);var r=el("div","moacts");
    function ib(svg,lab,fn){var b=el("button","");b.type="button";b.setAttribute("aria-label",tr(lab));b.title=tr(lab);b.innerHTML=svg;b.onclick=fn;r.appendChild(b)}
    ib('<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15H4.8A1.8 1.8 0 0 1 3 13.2V4.8A1.8 1.8 0 0 1 4.8 3h8.4A1.8 1.8 0 0 1 15 4.8V5"/></svg>',"Kopieren",function(){moCopy(a)});
    if(SRV&&soOn())ib(soSvg(SOI.flag),"Antwort melden",function(){moRep(a)});msgs.appendChild(r)}
  if(q&&moSOS(q))msgs.appendChild(helpCard());msgs.scrollTop=msgs.scrollHeight}

/* ---------- Hilfe in Not: Nummern je Land (Stand 27.12.2026 nachgeschlagen) ---------- */
/*notr*/
var SOSW=/umbringen|selbstmord|suizid|nicht mehr leben|nicht mehr da sein|will sterben|moechte sterben|mich ritzen|ritze mich|selbst verletz|mich selbst zu verletzen|keinen sinn mehr|schlaegt mich|schlagen mich|missbrauch|vergewaltig|magersucht|bulimie|nichts mehr essen|kill myself|killing myself|suicid|want to die|wanna die|end my life|hurt myself|harm myself|self.?harm|cut myself|cutting myself|don.?t want to live|hits me|beats me|abuses? me|abusing me|raped|anorexi|bulimi|starve myself|me suicider|me tuer|envie de mourir|veux mourir|me faire du mal|me scarifi|me frappe|me viol|matarme|quiero morir|no quiero vivir|hacerme dano|cortarme|me pega|me viol|me matar|matar-me|quero morrer|nao quero viver|me machucar|magoar-me|me bate|me estupr|انتحار|انتحر|اقتل نفسي|أقتل نفسي|اريد ان اموت|أريد أن أموت|بدي موت|اؤذي نفسي|أؤذي نفسي|يضربني|اغتصب|आत्महत्या|मरना चाहत|खुद को मार|जीना नहीं|मुझे मारत|自杀|想死|不想活|自残|自殘|伤害自己|他打我|她打我|强奸|intihar|kendimi oldur|самоубий|хочу умереть/;
/*/notr*/
function moSOS(t){return SOSW.test(String(t).toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/’/g,"'").normalize("NFD").replace(/[\u0300-\u036f]/g,"").normalize("NFC"))}
function helpSet(){var z="";try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}var A="rund um die Uhr, kostenlos";
  if(/Berlin|Busingen/.test(z))return{sos:"112",l:[[/*notr*/"TelefonSeelsorge"/*/notr*/,"0800 1110111",A],[/*notr*/"Nummer gegen Kummer"/*/notr*/,"116 111","für Kinder und Jugendliche, Montag bis Samstag 14–20 Uhr",1]]};
  if(/Vienna/.test(z))return{sos:"112",l:[[/*notr*/"TelefonSeelsorge"/*/notr*/,"142",A],[/*notr*/"Rat auf Draht"/*/notr*/,"147","für Kinder und Jugendliche, rund um die Uhr",1]]};
  if(/Zurich/.test(z))return{sos:"112",l:[[/*notr*/"Die Dargebotene Hand"/*/notr*/,"143","rund um die Uhr"],[/*notr*/"Pro Juventute"/*/notr*/,"147","für Kinder und Jugendliche, rund um die Uhr",1]]};
  if(/London/.test(z))return{sos:"999",l:[[/*notr*/"Samaritans"/*/notr*/,"116 123",A]]};if(/Dublin/.test(z))return{sos:"112",l:[[/*notr*/"Samaritans"/*/notr*/,"116 123",A]]};
  if(/Europe\/Paris/.test(z))return{sos:"112",l:[["3114","3114",A]]};
  if(/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana|Kentucky|Juneau|Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton)|Pacific\/Honolulu)/.test(z))return{sos:"911",l:[[/*notr*/"988 Lifeline"/*/notr*/,"988",A]]};
  return{sos:/^Europe\//.test(z)?"112":tr("Notrufnummer deines Landes"),l:[]}}
function helpCard(){var S=helpSet(),c=el("div","mohelp");c.setAttribute("role","note");c.appendChild(el("b","","Du bist nicht allein"));c.appendChild(el("p","","Hier hört dir sofort ein Mensch zu:"));
  function row(n,num,t){var a=el("a","hrow");a.href="tel:"+num.replace(/\s/g,"");var x=el("span","tx"),b=document.createElement("b");b.textContent=n;x.appendChild(b);if(t)x.appendChild(el("small","",t));a.appendChild(x);var y=el("span","hnum");y.textContent=num;y.dir="ltr";a.appendChild(y);c.appendChild(a)}
  var L=S.l.slice();if(myAge()<18)L.sort(function(a,b){return(b[3]||0)-(a[3]||0)});L.forEach(function(x){row(x[0],x[1],x[2])});
  if(/^\d+$/.test(S.sos))row(tr("Notruf"),S.sos,"wenn du in Gefahr bist");
  if(!L.length){var w=el("a","hrow");w.href="https://findahelpline.com";w.target="_blank";w.rel="noopener noreferrer";var x=el("span","tx");x.appendChild(el("b","","Hilfe in deinem Land finden"));var sm=document.createElement("small");sm.textContent="findahelpline.com";x.appendChild(sm);w.appendChild(x);w.insertAdjacentHTML("beforeend",CHEV);c.appendChild(w)}
  return c}

/* ---------- Gesperrtes Konto und Hinweise vom Team ---------- */
function banTxt(b){return b.until?tr("Du kannst LOOK GOOD bis zum # nicht nutzen.").replace("#",new Date(b.until).toLocaleDateString(LC[li()]||undefined,{day:"numeric",month:"long",year:"numeric"})):tr("Du kannst LOOK GOOD mit diesem Konto nicht mehr nutzen.")}
function banShow(b){if($("ban"))return;SYNC_OFF=true;var o=el("section","screen banp");o.id="ban";o.setAttribute("role","alertdialog");var w=el("div","wrap");o.appendChild(w);
  var i=el("span","banic");i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';w.appendChild(i);
  w.appendChild(el("h2","","Dein Konto ist gesperrt"));var p=el("p","sub");p.textContent=banTxt(b);w.appendChild(p);
  if(b.why){var g=el("p","banw");g.textContent=tr("Grund")+": "+tr(b.why);w.appendChild(g)}
  w.appendChild(el("p","fine","Du denkst, das ist ein Fehler? Dann schreib uns. Ein Mensch schaut sich deinen Fall an."));
  function btn(t,fn,cls){var x=el("button","btn"+(cls||""),t);x.type="button";x.onclick=fn;w.appendChild(x);return x}
  btn("Widerspruch einlegen",function(){osheet(function(P){P.appendChild(el("h3","","Widerspruch einlegen"));P.appendChild(el("p","fine","Beschreib kurz, warum die Sperre falsch ist."));
    var ta=document.createElement("textarea");ta.className="fbta";ta.maxLength=1500;ta.rows=5;ta.setAttribute("aria-label",tr("Widerspruch einlegen"));P.appendChild(ta);var er=el("p","err");er.setAttribute("role","alert");P.appendChild(er);
    var s=el("button","btn primary","Senden");s.type="button";s.onclick=function(){var t=ta.value.trim();if(t.length<10){er.textContent=tr("Schreib bitte ein paar Worte mehr.");return}s.disabled=true;
      soApi("/api/appeal","POST",{text:t}).then(function(j){s.disabled=false;if(j.status===200){closeO();say("Danke! Deine Nachricht ist angekommen.")}else er.textContent=tr(j.status===429?"Zu viele Versuche. Warte kurz und versuch es noch mal.":"Keine Verbindung zum Server. Versuch es gleich noch mal.")})};P.appendChild(s)})}," primary");
  btn("Meine Daten herunterladen",dataExport);btn("Nutzungsbedingungen",function(){legalDoc("terms")});btn("Abmelden",function(){srvOut()});
  var d=el("button","link warnl","Konto löschen");d.type="button";d.onclick=function(){lgSure("Konto löschen?","Dein Konto wird endgültig gelöscht – mit Profil, Kleidung, Chats und Freunden. Das kann nicht rückgängig gemacht werden.","Endgültig löschen",function(){srvOut(true)})};w.appendChild(d);
  document.body.appendChild(o);document.body.classList.add("isban")}
var BANAT=0;
api=(function(o){return function(p,m,b){return o(p,m,b).then(function(j){if(j.status===403&&j.error==="banned"&&ls("lg_tok"))banShow({until:j.until,why:j.why});
  if(j.error==="banned_id"){BANAT=Date.now();osheet(function(P){P.appendChild(el("h3","","Anmeldung nicht möglich"));P.appendChild(el("p","fine","Mit diesen Daten kann gerade kein neues Konto erstellt werden, weil ein früheres Konto gesperrt wurde."))},"Verstanden")}return j})}})(api);
offline=(function(o){return function(){if(Date.now()-BANAT>1500)o()}})(offline);
var NOTQ=[],NOTS={};
function noticeShow(L){(L||[]).forEach(function(n){if(!NOTS[n.id]){NOTS[n.id]=1;NOTQ.push(n)}});if(NOTQ.length&&!noticeShow.t)noticeShow.t=setTimeout(noticeNext,900)}
function noticeNext(){noticeShow.t=0;if(!NOTQ.length)return;if($("app").classList.contains("hidden")||!$("osheet").classList.contains("hidden")||!sheet.classList.contains("hidden")){noticeShow.t=setTimeout(noticeNext,1500);return}
  var n=NOTQ.shift(),k=n.kind,why=n.why?tr(n.why):"",T={warn:["Verwarnung","Du hast gegen unsere Regeln verstoßen. Passiert das noch einmal, können wir dein Konto sperren."],removed:["Wir haben etwas von dir entfernt","Es hat gegen unsere Regeln verstoßen. Passiert das öfter, können wir dein Konto sperren."],
    report_done:["Danke für deine Meldung","Wir haben sie geprüft und etwas dagegen getan."],report_none:["Wir haben deine Meldung geprüft","Wir haben keinen Verstoß gegen unsere Regeln gefunden. Du kannst die Person jederzeit blockieren."]}[k];
  if(!T)return noticeNext();
  osheet(function(P){P.appendChild(el("h3","",T[0]));P.appendChild(el("p","fine",T[1]));if(why&&(k==="warn"||k==="removed")){var g=el("p","banw");g.textContent=tr("Grund")+": "+why;P.appendChild(g)}
    if(k==="warn"||k==="removed"){var l=el("button","link mini","Nutzungsbedingungen");l.type="button";l.onclick=function(){closeO();legalDoc("terms")};P.appendChild(l)}},"Verstanden");
  /* erst beim Schließen als gelesen merken, sonst geht der Hinweis verloren, wenn die App gerade zugeht */
  OCLOSE=function(){soApi("/api/me/notices/seen","POST",{id:n.id});if(NOTQ.length)noticeShow.t=setTimeout(noticeNext,800)}}
function meHook(p){if(p.ban)return banShow(p.ban);if(typeof p.ai==="boolean"&&prof.aiok!==p.ai){prof.aiok=p.ai;saveProf();moFresh()}noticeShow(p.notices)}
dmSync=(function(o){return function(me){o(me);if(me&&me.notices)noticeShow(me.notices)}})(dmSync);

/* ---------- Profilbild groß im Kreis ---------- */
function soBigPic(u){var me=u.id==="me"||u.rel==="me";function show(d){if(!d)return;var o=soOver("sbig");o.className="sover dark bigpic";var im=document.createElement("img");im.src=d;im.alt="";o.appendChild(im);
    var x=el("button","cglass vx");x.type="button";x.innerHTML=soSvg(SOI.x);x.setAttribute("aria-label",tr("Schließen"));o.appendChild(x);o.onclick=function(){o.remove()}}
  if(me)return show(prof.photo);var c=SOP[u.id];if(c&&c.photo)return show(c.photo);soApi("/api/users/"+u.id+"/photo").then(function(j){if(j.status===200)show(j.photo)})}

/* ---------- Telefonnummer: alle Länder, Name in der App-Sprache ---------- */
/*notr*/
var CCS="376AD6-9;971AE9-9;93AF9-9;1USAGAIASBBBMBSCADMDOGDGUJMKNKYLCMPMSPRSXTCTTVCVGVI10-10;355AL9-9;374AM8-8;244AO9-9;54AR10-11;43AT7-13;61AUCCCX9-9;297AW7-7;358FIAX6-10;994AZ9-9;387BA8-9;880BD10-10;32BE9-9;226BF8-8;359BG8-9;973BH8-8;257BI8-8;229BJ10-10z;590GPBLMF9-9;673BN7-7;591BO8-8;599CWBQ7-8;55BR10-11;975BT8-8;267BW8-8;375BY9-9;501BZ7-7;243CD7-9;236CF8-8;242CG9-9z;41CH9-9;225CI10-10z;682CK5-5;56CL9-9;237CM9-9;86CN11-11;57CO10-10;506CR8-8;53CU8-8;238CV7-7;357CY8-8;420CZ9-9;49DE10-11;253DJ8-8;45DK8-8;213DZ9-9;593EC9-9;372EE7-8;20EG10-10;212MAEH9-9;291ER7-7;34ES9-9;251ET9-9;679FJ7-7;500FK5-5;691FM7-7;298FO6-6;33FR9-9;241GA7-8z;44GBGGIMJE10-10;995GE9-9;594GF9-9;233GH9-9;350GI8-8;299GL6-6;220GM7-9;224GN9-9;240GQ9-9;30GR10-10;502GT8-8;245GW9-9;592GY7-7;852HK8-8;504HN8-8;385HR8-9;509HT8-8;36HU9-9;62ID9-12;353IE9-9;972IL9-9;91IN10-10;246IO7-7;964IQ10-10;98IR10-10;354IS7-9;39ITVA9-10;962JO9-9;81JP10-10;254KE9-9;996KG9-9;855KH8-9;686KI8-8;269KM7-7;850KP10-10;82KR9-10;965KW8-8;7RUKZ10-10;856LA9-10;961LB7-8;423LI7-9;94LK9-9;231LR7-9;266LS8-8;370LT8-8;352LU9-9;371LV8-8;218LY9-9;377MC8-9;373MD8-8;382ME8-8;261MG9-9;692MH7-7;389MK8-8;223ML8-8;95MM7-10;976MN8-8;853MO8-8;596MQ9-9;222MR8-8;356MT8-8;230MU8-8;960MV7-7;265MW9-9;52MX10-10;60MY9-10;258MZ9-9;264NA9-9;687NC6-6;227NE8-8;672NF6-6;234NG10-10;505NI8-8;31NL9-11;47NOSJ8-8;977NP10-10;674NR7-7;683NU4-7;64NZ8-10;968OM8-8;507PA7-8;51PE9-9;689PF8-8;675PG8-8;63PH10-10;92PK10-10;48PL9-9;508PM6-9;970PS9-9;351PT9-9;680PW7-7;595PY9-9;974QA8-8;262REYT9-9;40RO9-9;381RS8-10;250RW9-9;966SA9-9;677SB5-7;248SC7-7;249SD9-9;46SE9-9;65SG8-8;290SH5-5;386SI8-8;421SK9-9;232SL8-8;378SM8-8;221SN9-9;252SO7-9;597SR7-7;211SS9-9;239ST7-7;503SV8-8;963SY9-9;268SZ8-8;235TD8-8;228TG8-8;66TH9-9;992TJ9-9;690TK4-7;670TL8-8;993TM8-8;216TN8-8;676TO7-7;90TR10-10;688TV6-7;886TW9-9;255TZ9-9;380UA9-9;256UG9-9;598UY8-8;998UZ9-9;58VE10-10;84VN9-9;678VU7-7;681WF6-6;685WS7-10;383XK8-8;967YE9-9;27ZA5-9;260ZM9-9;263ZW9-9".split(";").map(function(x){var m=/^(\d+)([A-Z]+)(\d+)-(\d+)(z?)$/.exec(x);return{d:"+"+m[1],c:m[2].match(/../g),r:[+m[3],+m[4]],z:!!m[5]}});
var TELTR={"+1":"1","+36":"6","+7":"8","+375":"8","+993":"8","+692":"1","+52":"1"},TELZ={};
CCS.forEach(function(x){if(!TL[x.d])TL[x.d]=x.r;if(x.z)TELZ[x.d]=1;if(!CC.some(function(c){return c[1]===x.d}))CC.push([ccFlag(x.c[0]),x.d])});
function ccFlag(i){return String.fromCodePoint(127397+i.charCodeAt(0),127397+i.charCodeAt(1))}
/* führende 0 und Orts-Vorwahlen weg, die man im Inland wählt (Ungarn 06, Russland 8 …) */
function telNorm(v,cc){var d=String(v).replace(/\D/g,""),r=TL[cc]||[6,14],t=TELTR[cc];if(TELZ[cc])return d;d=d.replace(/^0+/,"");if(t&&d.length>r[1]&&d.indexOf(t)===0)d=d.slice(t.length).replace(/^0+/,"");return d}
telDigits=function(){return telNorm($("tel").value,$("cc").value)};
function ccFill(S){var L=LC[li()]||"en",N=null,old=S.selectedOptions&&S.selectedOptions[0]?S.selectedOptions[0].dataset.c:"";try{N=new Intl.DisplayNames([L,"en"],{type:"region"})}catch(e){}
  var A=[];CCS.forEach(function(x){x.c.forEach(function(c){var n=c;try{n=N?N.of(c):c}catch(e){}A.push([n,c,x.d])})});A.sort(function(a,b){return a[0].localeCompare(b[0],L)});
  S.textContent="";function add(g,a){var o=document.createElement("option");o.value=a[2];o.dataset.c=a[1];o.dataset.v=ccFlag(a[1])+" "+a[2];o.textContent=ccFlag(a[1])+"  "+a[0]+" ("+a[2]+")";g.appendChild(o)}
  var T=["DE","AT","CH"],g1=document.createElement("optgroup"),g2=document.createElement("optgroup");g1.label="–";g2.label="–";T.forEach(function(c){add(g1,A.filter(function(a){return a[1]===c})[0])});A.forEach(function(a){if(T.indexOf(a[1])<0)add(g2,a)});S.appendChild(g1);S.appendChild(g2);
  var o=old&&S.querySelector('option[data-c="'+old+'"]');if(o)o.selected=true;ccView(S)}
function ccSet(S,d){var x=CCS.filter(function(q){return q.d===d})[0],o=x&&S.querySelector('option[data-c="'+x.c[0]+'"]');if(o)o.selected=true;else S.value=d;ccView(S)}
function ccView(S){var v=S.parentNode&&S.parentNode.querySelector(".ccv"),o=S.selectedOptions&&S.selectedOptions[0];if(v&&o)v.textContent=o.dataset.v||o.value}
function ccWrap(S){var w=el("span","ccw"),v=el("span","ccv");v.setAttribute("aria-hidden","true");S.parentNode.insertBefore(w,S);w.appendChild(v);w.insertAdjacentHTML("beforeend",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');w.appendChild(S);S.addEventListener("change",function(){ccView(S)});ccView(S)}
/*/notr*/
(function(){var S=$("cc"),v=S.value||"+49";ccFill(S);ccSet(S,v);ccWrap(S);$("tel").addEventListener("input",function(){ccView(S)});V4LANG.push(function(){ccFill(S)})})();

/* ---------- Home: eigener gezeichneter Himmel (vorher fremde Fotos) ---------- */
/*notr*/
function skyPaint(sc,k,night,code,seed){if(code==null&&sc.dataset.s===String(seed)&&sc.firstChild)return;sc.dataset.s=String(seed);
  var R=sc.getBoundingClientRect(),W=Math.max(320,Math.round(R.width)||400),H=Math.max(420,Math.round(R.height)||680),x=(seed>>>0)||7;
  function rnd(){x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}function r1(n){return Math.round(n*10)/10}
  var m=code==null?"part":code>=95?"storm":code===45||code===48?"fog":k==="rain"?"rain":k==="snow"?"snow":code<=1?"clear":code===2?"part":"cloud";
  var C=(night?{clear:"#060B20,#141E47,#33427A",part:"#0A1029,#1C274F,#3B487A",cloud:"#111828,#232D45,#404B69",rain:"#0C1321,#1B2536,#35435A",snow:"#17203A,#2E3A5B,#58688C",fog:"#192130,#2F394C,#5A6678",storm:"#080C17,#161D2E,#2D374E"}
    :{clear:"#2B7FE0,#69AEF0,#CDE6FB",part:"#4386CE,#86B4E3,#D8E8F6",cloud:"#6A809C,#97AAC0,#C9D4DF",rain:"#495768,#6F7F94,#9DAABA",snow:"#7E92AC,#A9BBCE,#E2EAF2",fog:"#8592A1,#AEB8C3,#D5DBE1",storm:"#303A4E,#505C74,#788499"})[m].split(",");
  sc.style.background="linear-gradient(180deg,"+C[0]+" 0%,"+C[1]+" 55%,"+C[2]+" 100%)";
  var s='<svg viewBox="0 0 '+W+" "+H+'" preserveAspectRatio="xMidYMax slice" class="sky"><defs><filter id="skb" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="'+r1(H*.012)+'"/></filter>'
    +'<radialGradient id="skg"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".16" stop-color="#FFF6DC" stop-opacity=".75"/><stop offset=".45" stop-color="#FFEFC4" stop-opacity=".22"/><stop offset="1" stop-color="#FFEFC4" stop-opacity="0"/></radialGradient>'
    +'<radialGradient id="skm"><stop offset="0" stop-color="#DDE5FF" stop-opacity=".34"/><stop offset="1" stop-color="#DDE5FF" stop-opacity="0"/></radialGradient>'
    +'<linearGradient id="skh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(night?"#0B1024":"#24324A")+'" stop-opacity="'+(night?.55:.2)+'"/><stop offset="1" stop-color="'+(night?"#070A18":"#1B2740")+'" stop-opacity="'+(night?.95:.42)+'"/></linearGradient></defs>',i,j;
  if(night&&(m==="clear"||m==="part"))for(i=0;i<(m==="clear"?70:34);i++)s+='<circle cx="'+r1(rnd()*W)+'" cy="'+r1(Math.pow(rnd(),1.4)*H*.72)+'" r="'+r1(.5+rnd()*1.1)+'" fill="#fff" opacity="'+r1(.35+rnd()*.6)+'"/>';
  var sx=W*.82,sy=H*.13,sr=Math.min(W,H)*.075;
  if(!night&&(m==="clear"||m==="part"))s+='<circle cx="'+r1(sx)+'" cy="'+r1(sy)+'" r="'+r1(sr*6)+'" fill="url(#skg)"/>';
  if(night&&(m==="clear"||m==="part"))s+='<circle cx="'+r1(sx)+'" cy="'+r1(sy)+'" r="'+r1(sr*4)+'" fill="url(#skm)"/><path d="M'+r1(sx+sr*.35)+" "+r1(sy-sr*.8)+"A"+r1(sr*.86)+" "+r1(sr*.86)+" 0 1 0 "+r1(sx+sr*.8)+" "+r1(sy+sr*.4)+"A"+r1(sr*.72)+" "+r1(sr*.72)+" 0 0 1 "+r1(sx+sr*.35)+" "+r1(sy-sr*.8)+'Z" fill="#F1F4FF"/>';
  function cloud(cx,cy,w,o){var h=w*.2,g="";[[0,0,.5,.62],[-.27,.18,.32,.46],[.27,.14,.35,.5],[-.08,-.38,.26,.62],[.14,-.24,.22,.5]].forEach(function(e){g+='<ellipse cx="'+r1(cx+e[0]*w)+'" cy="'+r1(cy+e[1]*h)+'" rx="'+r1(e[2]*w)+'" ry="'+r1(e[3]*h)+'"/>'});return'<g opacity="'+o+'">'+g+"</g>"}
  var n={clear:0,part:3,cloud:6,rain:6,snow:5,fog:2,storm:7}[m],cf=night?"#8894B8":m==="storm"?"#8D99AE":m==="rain"?"#C5CEDA":"#fff";
  if(m==="clear"&&!night)s+='<g fill="#fff" filter="url(#skb)">'+cloud(W*.2,H*.3,W*.42,.34)+cloud(W*.75,H*.46,W*.5,.24)+"</g>";
  if(n){s+='<g class="skc" fill="'+cf+'" filter="url(#skb)">';for(i=0;i<n;i++)s+=cloud(W*(.05+.95*((i*.41+rnd()*.25)%1)),H*(m==="part"?.1+i*.16:.04+i*.085+rnd()*.04),W*(.5+rnd()*.35),r1((night?.28:m==="part"?.72:.5)+rnd()*.15));s+="</g>"}
  if(m==="fog"){s+='<g fill="#fff" filter="url(#skb)">';for(i=0;i<6;i++)s+='<rect x="'+r1(-W*.2+rnd()*W*.2)+'" y="'+r1(H*(.18+i*.13))+'" width="'+r1(W*1.3)+'" height="'+r1(H*.045)+'" rx="'+r1(H*.022)+'" opacity="'+(night?.12:.3)+'"/>';s+="</g>"}
  /* Häuser: zwei Reihen, je Stadt immer gleich */
  function row(base,minH,maxH,w0,op,lit){var g="",X=-10,wins="";while(X<W+10){var w=w0*(.7+rnd()*.9),h=minH+rnd()*(maxH-minH),y=H-base-h,t=rnd();g+="M"+r1(X)+" "+H+"V"+r1(y)+(t>.82?"l"+r1(w/2)+" "+r1(-w*.42)+"l"+r1(w/2)+" "+r1(w*.42):t>.7?"h"+r1(w*.3)+"v"+r1(-h*.16)+"h"+r1(w*.4)+"v"+r1(h*.16)+"h"+r1(w*.3):"h"+r1(w))+"V"+H+"Z";
      if(lit)for(j=0;j<6;j++)if(rnd()>.45)wins+='<rect x="'+r1(X+w*(.18+.5*rnd()))+'" y="'+r1(y+h*(.12+.6*rnd()))+'" width="'+r1(w*.09)+'" height="'+r1(w*.13)+'" rx=".6"/>';X+=w+(rnd()>.7?w*.12:0)}
    return'<path d="'+g+'" fill="url(#skh)" opacity="'+op+'"/>'+(wins?'<g fill="#FFD98A" opacity=".75">'+wins+"</g>":"")}
  s+=row(H*.02,H*.1,H*.24,W>700?64:36,.55,false)+row(0,H*.05,H*.15,W>700?80:46,1,night);
  if(m==="rain"||m==="storm"){s+='<g class="skr" stroke="#EAF1FA" stroke-width="1.1" stroke-linecap="round" opacity="'+(night?.3:.42)+'">';for(i=0;i<Math.round(W*H/(m==="storm"?3300:4700));i++){var rx=rnd()*W*1.1,ry=rnd()*H,l=9+rnd()*13;s+='<path d="M'+r1(rx)+" "+r1(ry)+"l"+r1(-l*.24)+" "+r1(l)+'"/>'}s+="</g>"}
  if(m==="snow"){s+='<g fill="#fff">';for(i=0;i<Math.round(W*H/3400);i++)s+='<circle cx="'+r1(rnd()*W)+'" cy="'+r1(rnd()*H)+'" r="'+r1(.9+rnd()*2.1)+'" opacity="'+r1(.4+rnd()*.5)+'"/>';s+="</g>"}
  sc.innerHTML=s+"</svg>"}
/*/notr*/

/* ---------- Hilfe: feste Antworten, gehen auch ohne Mo ---------- */
var FAQ=[["Wie füge ich Kleidung hinzu?","Tippe in der Garderobe auf eine Kategorie und dann auf +. Fotografiere das Teil oder nimm ein Foto aus der Galerie. Die App schneidet es automatisch aus."],
  ["Wie stelle ich ein Outfit zusammen?","Tippe in der Garderobe auf ein Teil, dann liegt es in deinem Outfit. Noch mal tippen nimmt es wieder heraus."],
  ["Wie finde ich Freunde?","Tippe bei Chats oben auf das Personen-Symbol. Dort suchst du nach dem Benutzernamen oder zeigst deinen QR-Code."],
  ["Warum kann ich jemandem nicht schreiben?","Nachrichten gibt es ab 16 Jahren. Unter 18 schreibst du nur mit Freunden. Manche Personen haben Nachrichten auch ausgeschaltet."],
  ["Wer sieht meine Story?","Das wählst du vor dem Teilen: Öffentlich, Freunde, Enge Freunde oder Nur ich. Nach 24 Stunden ist sie weg."],
  ["Wie blockiere oder melde ich jemanden?","Öffne das Profil und tippe oben auf die drei Punkte. Die Person erfährt nicht, dass du sie gemeldet hast."],
  ["Warum bekomme ich keine Mitteilungen?","Schalte sie unter Einstellungen, Mitteilungen ein. Auf dem iPhone muss LOOK GOOD dafür auf dem Home-Bildschirm liegen."],
  ["Wie ändere ich meine Nummer oder E-Mail?","Unter Einstellungen, Konto, Anmeldemethoden. Dein Konto bleibt dabei dasselbe."],
  ["Wie erlaube ich Kamera, Mikrofon oder Fotos?","Unter Einstellungen, Berechtigungen siehst du alles auf einen Blick und schaltest es ein oder aus."],
  ["Ich komme nicht mehr in mein Konto","Tippe beim Anmelden auf „Kein Zugriff mehr auf dein Konto?“ und schreib uns. Wir prüfen, ob es dein Konto ist."],
  ["Mein Geburtsdatum ist falsch","Du kannst es nicht selbst ändern. Schreib uns über „Problem melden“."],
  ["Was weiß Mo über mich?","Nur, was du erlaubst: was du ihm schreibst, Vorname, Alter, Geschlecht, dein Stil, die Liste deiner Teile und das Wetter. Deine Stadt und deine Chats mit Freunden sieht er nie."],
  ["Wie lösche ich mein Konto?","Unter Einstellungen, Konto, ganz unten „Konto löschen“. Alles wird endgültig gelöscht."]];
function faqList(B){B.appendChild(el("h3","sh","Häufige Fragen"));var L=el("div","list faq");FAQ.forEach(function(f){var d=document.createElement("details"),s=document.createElement("summary");s.appendChild(el("b","",f[0]));s.insertAdjacentHTML("beforeend",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');d.appendChild(s);d.appendChild(el("p","",f[1]));L.appendChild(d)});B.appendChild(L)}

/* ---------- Kleine Fehler ---------- */
/* „Alles löschen“ nur, wenn etwas da ist; ohne Dreh-Video kein Drehen und kein Wisch-Hinweis */
wdOutfit=(function(o){return function(){o.apply(this,arguments);var h=$("wOL")&&$("wOL").closest(".wout"),b=h&&h.querySelector(".wsm");if(b)b.classList.toggle("hidden",!Object.keys(fitItems()||{}).length)}})(wdOutfit);
turnOn=(function(o){return function(){if(SRV&&SRV.turn)o()}})(turnOn);
hint=(function(o){return function(v){o(!!(v&&SRV&&SRV.turn))}})(hint);
/* Text im Knopf darf den Rand nicht berühren */
wcbFit=(function(o){return function(){document.querySelectorAll(".wcb span").forEach(function(s){s.style.maxWidth="100%";s.style.letterSpacing="-.01em"});o()}})(wcbFit);
/* … und wird erst gemessen, wenn die Garderobe wirklich zu sehen ist (beim Start ist sie noch versteckt) */
if(window.ResizeObserver)new ResizeObserver(function(){if(wv.offsetWidth)requestAnimationFrame(function(){wcbFit()})}).observe(wv);
/* Personen ohne Benutzernamen: nie „?“ */
soNm=(function(o){return function(u){var n=o(u||{});return n==="?"?tr("Mitglied"):n}})(soNm);
/* Arabisch: Minuszeichen gehört vor die Zahl */
tipsRender=(function(o){return function(a,b){var f=function(t){return li()===5&&t?tr(t).replace(/-(\d)/g,"\u200e-$1"):t};o(f(a),f(b))}})(tipsRender);
/* eigene letzte Nachricht in der Liste: sauber mit „…“ kürzen */
soRow=(function(o){return function(f){var r=o.apply(this,arguments),pv=r.querySelector(".cpv.hastk"),pn=r.querySelector(".cpv:not(.hastk)");if(pn)pn.dir="auto";if(pv){var t=el("span","cpt");t.dir="auto";Array.prototype.slice.call(pv.childNodes).forEach(function(n){if(n.nodeType===3)t.appendChild(n)});pv.appendChild(t)}return r}})(soRow);
