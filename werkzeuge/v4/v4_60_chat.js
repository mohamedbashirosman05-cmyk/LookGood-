/* ===== v4 Paket 6 (24.12.2026): Haken wie WhatsApp + Lesebestätigungen, drei Profilansichten, Kontaktinfo aus dem Chat,
   Nachrichtenanfragen (nur Erwachsene ↔ Erwachsene; Altersregeln siehe v4_93_tiktok.js), Story-Publikum + Enge Freunde, keine Serien, Foto-Blatt mit runden Symbolen,
   Kamera-Erlaubnis erklärt, Aktivität ohne abgeschnittene Zeit, „Senden an“ ohne Flash ===== */
var STYLES=["Minimalistisch","Lässig","Klassisch","Elegant","Streetwear","Sportlich","Business","Vintage","Boho","Techwear","Preppy","Oversized","Monochrom","Farbenfroh","Skandinavisch","Y2K"];
var P6I={lock:"M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9.5h-13z",globe:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.5 12h17M12 3c2.5 2.6 3.6 5.6 3.6 9s-1.1 6.4-3.6 9c-2.5-2.6-3.6-5.6-3.6-9S9.5 5.6 12 3z",
  star:"M12 3.5l2.6 5.3 5.9.9-4.25 4.15 1 5.85L12 16.9l-5.25 2.8 1-5.85L3.5 9.7l5.9-.9z",img:"M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.5h.01",
  cam:"M4 8h3l2-3h6l2 3h3v11H4zM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",link:"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  play:"M8 5.5v13l10-6.5z",info:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 7.6h.01",check:"M5 12.5l4.5 4.5L19 7.5"};

/* ---------- Profil-Daten zum Server: Geburtsdatum (für Chat-Regeln), „Mein Stil“, Lesebestätigungen ---------- */
soProfData=(function(o){return function(x){return o(Object.assign({birth:prof.birth||"",style:prof.style||[],rr:prof.rr!==false},x||{}))}})(soProfData);
function rrSync(){soProfSync();CH.sig="";SOF.sig="";if(CH.u)soChatPoll(true);soInbox()}
function myAge(){return prof.birth?age(prof.birth):0}
function adultMe(){var a=myAge();return a>=18&&a<=110}

/* ---------- keine Serien mehr ---------- */
soStkOn=function(){return false};

/* ---------- Haken: 1 grau = gesendet, 2 grau = zugestellt, 2 farbig = gelesen; Uhr = wird gesendet ---------- */
var TKS={wait:'<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.2"/><path d="M7 4.2V7l2 1.3"/></svg>',
  sent:'<svg viewBox="0 0 18 12" aria-hidden="true"><path d="M2 6.6l3.3 3.2L12.2 2.4"/></svg>',
  two:'<svg viewBox="0 0 18 12" aria-hidden="true"><path d="M1.2 6.6l3.3 3.2L11.4 2.4"/><path d="M8.6 9.2l.6.6L16.6 2.4"/></svg>'};
function tickEl(st){var s=el("span","tk "+st);s.innerHTML=st==="wait"?TKS.wait:st==="sent"?TKS.sent:TKS.two;
  s.setAttribute("role","img");s.setAttribute("aria-label",tr(st==="wait"?"Wird gesendet":st==="sent"?"Gesendet":st==="dlv"?"Zugestellt":"Gelesen"));return s}
function tickOf(m){if(m.pending)return"wait";if(m.sid&&!m.failed)return"sent";return m.read?"read":m.dlv?"dlv":"sent"}

/* Blasen: Uhrzeit in jeder Blase unten rechts, bei eigenen mit Haken (wie WhatsApp); Videos; kein „gesehen“ mehr darunter */
soBubble=(function(o){return function(m,pos,isLast){var row=o(m,pos,isLast),b=row.querySelector(".mb");if(!b)return row;
  var se=row.querySelector(".mseen");if(se)se.remove();var ot=b.querySelector(".mtime");if(ot)ot.remove();
  if(m.kind==="video"){b.classList.add("img","vid");var vw=el("div","mvid");var vv=document.createElement("video");vv.muted=true;vv.playsInline=true;vv.setAttribute("playsinline","");vv.preload="metadata";vw.appendChild(vv);
    var pi=el("span","mvplay");pi.innerHTML=soSvg(P6I.play);vw.appendChild(pi);b.appendChild(vw);var mt0=m.meta||{};
    soMedia(m.media,function(d){vv.src=d;if(mt0.mirror)vv.classList.add("mirror");if(mt0.filter&&FILT[mt0.filter])vv.style.filter=FILT[mt0.filter][1];vw.onclick=function(){soShowVid(d,mt0)}})}
  if(m.kind==="flash")return row;
  var mine=m.mine&&!m.failed,t=el("span","mtime2"),tx="";if(m.saved)tx=tr("gespeichert")+" · ";tx+=soTime(m.at);var tt=el("span","mtm");tt.textContent=tx;t.appendChild(tt);
  if(mine&&m.kind!=="deleted")t.appendChild(tickEl(tickOf(m)));
  var mt=b.querySelector(".mt");
  /* Richtung nach dem Text (wie WhatsApp): arabischer Text rechtsbündig mit Zeit links, deutscher Text linksbündig mit Zeit rechts – auch in der arabischen App */
  if(mt&&m.kind==="text"){var fs=(m.body||"").match(/[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF\u0900-\u097F\u4E00-\u9FFF\u0590-\u08FF]/);if(fs)b.dir=/[\u0590-\u08FF]/.test(fs[0])?"rtl":"ltr"}
  if(mt&&!b.classList.contains("big")){var sp=el("span","mtsp");sp.setAttribute("aria-hidden","true");sp.textContent=tx;if(mine)sp.appendChild(el("i","tksp"));mt.appendChild(sp);b.classList.add("tin")}
  else if(m.kind==="deleted"){b.classList.add("tin");var sp2=el("span","mtsp");sp2.setAttribute("aria-hidden","true");sp2.textContent=tx;b.appendChild(sp2)}
  else if(b.classList.contains("img")&&!b.classList.contains("ofit2"))t.classList.add("over");
  else if(m.kind!=="voice")t.classList.add("blk");
  b.appendChild(t);return row}})(soBubble);
function soShowVid(d,meta){var o=soOver("simg");o.className="sover dark";var v=document.createElement("video");v.src=d;v.controls=true;v.autoplay=true;v.playsInline=true;v.setAttribute("playsinline","");
  v.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain";if(meta&&meta.mirror)v.classList.add("mirror");if(meta&&meta.filter&&FILT[meta.filter])v.style.filter=FILT[meta.filter][1];o.appendChild(v);
  if(meta&&meta.ov){var im=document.createElement("img");im.src=meta.ov;im.alt="";im.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none";o.appendChild(im)}
  var x=el("button","cglass vclose");x.type="button";x.setAttribute("aria-label",tr("Schließen"));x.innerHTML=soSvg(SOI.x);x.onclick=function(){v.pause();o.remove()};o.appendChild(x)}
soSnip=(function(o){return function(m){return m.kind==="video"?"🎬 "+tr("Video"):o(m)}})(soSnip);
soPrev=(function(o){return function(l,f){if(l&&l.kind==="video")return"🎬 "+tr("Video");return o(l,f)}})(soPrev);

/* Chat-Liste: Haken links vor der Vorschau statt „Du: … · gesehen“ */
soStatus=function(f){var l=f.lm;if(f.typing)return{t:tr("schreibt gerade …"),cls:"typing"};if(f.newFlash)return{t:tr("Neuer Flash"),un:1};
  if(!l)return{t:tr("Sag Hallo")};var body=soPrev(l,f);
  if(l.mine&&l.kind!=="flash"&&l.kind!=="deleted")return{t:body,tick:l.read?"read":l.dlv?"dlv":"sent"};
  return{t:body,un:f.newText>0}};
soRow=(function(o){return function(f){var r=o(f),s=soStatus(f);if(s.tick){var pv=r.querySelector(".cpv");if(pv){pv.classList.add("hastk");pv.insertBefore(tickEl(s.tick),pv.firstChild)}}return r}})(soRow);

/* ---------- Posteingang mit Nachrichtenanfragen ---------- */
SOF.requests=[];
soInbox=function(cb){if(!soOn())return;SOF.n++;
  var acts=SOF.n%2===1||!SOF.act?soApi("/api/activity").then(function(a){if(a.status===200)SOF.act=a}):Promise.resolve();
  Promise.all([soApi("/api/inbox"),acts]).then(function(r){var j=r[0];if(j.status!==200)return;
    var prev=SOF.lm,prevReq=SOF.reqs;dmSync(j.me);SOF.friends=j.friends||[];SOF.requests=j.requests||[];SOF.incoming=j.incoming||[];SOF.my=j.mystory||{n:0,views:0};SOF.ok=true;
    var lm={};SOF.friends.concat(SOF.requests).forEach(function(f){lm[f.id]=f.lm?f.lm.id:""});SOF.lm=lm;SOF.reqs=SOF.incoming.map(function(u){return u.id});
    if(prev){SOF.friends.forEach(function(f){if(f.lm&&!f.lm.mine&&f.lm.id!==prev[f.id]&&!(CH.u&&CH.u.id===f.id)&&!f.muted)soBanner(f,soPrev(f.lm,f),function(){showTab("friends");soCloseAll();f.newFlash?soOpenFlashes(f):soChat(f)})});
      // Anfragen: kein Inhalt im Banner (Schutz vor unerwünschten Nachrichten)
      SOF.requests.forEach(function(f){if(f.lm&&!f.lm.mine&&f.lm.id!==prev[f.id]&&!(CH.u&&CH.u.id===f.id)&&!f.muted)soBanner(f,tr("Nachrichtenanfrage"),function(){showTab("friends");soCloseAll();soRequests()})})}
    if(prevReq)SOF.incoming.forEach(function(u){if(prevReq.indexOf(u.id)<0)soBanner(u,tr("möchte dein Freund sein"),function(){showTab("friends");soCloseAll();soActivity()})});
    soBadge();var sg=JSON.stringify([j,SOF.act]);if(sg!==SOF.sig){SOF.sig=sg;if(cur==="friends"&&!document.querySelector("#app>.sover"))soPaint();if($("sact"))soActPaint();if($("sreq"))soReqPaint()}
    if(cb)cb()})};
/* Kopfzeile über der Chat-Liste: „Nachrichten“ links, „Anfragen (n)“ rechts – nur wenn es Anfragen gibt (wie Instagram) */
soPaint=(function(o){return function(){o();var L=$("clist2");if(!L||!SOF.requests||!SOF.requests.length)return;
  var h=el("div","clhead");h.appendChild(el("b","","Nachrichten"));var un=SOF.requests.filter(function(f){return f.newText>0}).length;
  var b=el("button","link mini reqlink");b.type="button";b.textContent=tr("Anfragen")+" ("+SOF.requests.length+")";if(un){b.classList.add("new");b.setAttribute("aria-label",tr("Anfragen")+", "+tr("# neu").replace("#",un))}
  b.onclick=soRequests;h.appendChild(b);L.parentNode.insertBefore(h,L)}})(soPaint);
function soRequests(){var o=soOver("sreq");var top=el("div","otop");top.appendChild(soBack(function(){o.remove();soPaint()}));top.appendChild(el("b","","Nachrichtenanfragen"));top.appendChild(el("span","otsp"));o.appendChild(top);
  var L=el("div","clist2 reql");L.id="sreql";o.appendChild(L);soReqPaint()}
function soReqPaint(){var L=$("sreql");if(!L)return;L.textContent="";
  var n=el("p","reqnote","Nachrichten von Personen, mit denen du nicht befreundet bist. Sie sehen erst, dass du ihre Nachricht gelesen hast, wenn du antwortest.");L.appendChild(n);
  if(!SOF.requests.length){var e=el("div","cempty2");e.innerHTML=soSvg(SOI.msg);e.appendChild(el("b","","Keine Anfragen"));L.appendChild(e);return}
  SOF.requests.slice().sort(function(a,b){return new Date(b.lm?b.lm.at:0)-new Date(a.lm?a.lm.at:0)}).forEach(function(f){L.appendChild(soRow(f))})}
/* Benachrichtigungs-Link ?chat=… – auch für Anfragen */
soPending=(function(o){return function(){var c=ls("lg_pendchat");if(c&&soOn()&&prof.done){var f=(SOF.requests||[]).filter(function(x){return x.id===c})[0];
    if(f&&!SOF.friends.some(function(x){return x.id===c})){try{localStorage.removeItem("lg_pendchat")}catch(e){}$("profile").classList.add("hidden");showTab("friends");soCloseAll();return soChat(f)}}
  return o()}})(soPending);

/* ---------- Chat: Anfragen-Modus, Kontaktinfo, Suche ---------- */
soChat=(function(o){return function(u){var isF=SOF.friends.some(function(x){return x.id===u.id});
  o(u);CH.req=isF?null:(u.req?{theyWrote:!!u.theyWrote,iWrote:!!u.iWrote}:{theyWrote:false,iWrote:false});CH.find=null;
  var hb=document.querySelector("#schat .chwho");if(hb)hb.onclick=function(){soContact(CH.u)};soReqUi()}})(soChat);
soChatPoll=function(first){if(!CH.u||!soOn()||document.hidden&&!first)return;var id=CH.u.id;CH.pt=Date.now();
  soApi("/api/chat/"+id+"?open=1").then(function(j){if(!CH.u||CH.u.id!==id)return;
    if(j.status===403){var u0=CH.u;soChatClose();if(dmErr(j.error,u0))say(dmErr(j.error,u0));else if(j.error==="minor")say(tr("Mit # kannst du erst schreiben, wenn ihr Freunde seid.").replace("#",soNm(u0)));return}if(j.status!==200)return;
    var rq=j.req||null;if(JSON.stringify(rq)!==JSON.stringify(CH.req)){CH.req=rq;soReqUi()}
    var sg=JSON.stringify([j.messages,j.typing]);var ty=!!j.typing;if(ty!==CH.typing||CH.muted!==!!j.muted){CH.typing=ty;CH.muted=!!j.muted;soChatSub()}
    if(sg===CH.sig)return;CH.sig=sg;var loc=CH.msgs.filter(function(x){return(x.pending||x.failed||x.sid)&&!j.messages.some(function(y){return y.id===x.sid})});CH.msgs=j.messages.concat(loc);soChatPaint()})};
function soReqUi(){var o=$("schat");if(!o)return;var old=o.querySelector(".reqbar");if(old)old.remove();var R=CH.req,u=CH.u;o.classList.toggle("reqtxt",!!R&&!R.theyWrote);
  if(!R)return;var bar=o.querySelector(".cbar2");var c=el("div","reqbar");
  if(R.theyWrote&&!R.iWrote){var p=el("p");p.textContent=tr("# ist nicht mit dir befreundet. Wenn du antwortest, sieht # auch, dass du die Nachrichten gelesen hast.").split("#").join(soNm(u));c.appendChild(p);
    var A=el("div","reqacts");
    var d=el("button","btn","Löschen");d.type="button";d.onclick=function(){lgSure(tr("Anfrage löschen?"),tr("Der Chat verschwindet aus deiner Liste. Schreibt # wieder, erscheint er erneut bei den Anfragen.").replace("#",soNm(u)),tr("Löschen"),function(){soApi("/api/chat/"+u.id+"/clear","POST",{}).then(function(){soChatClose();soInbox();say("Anfrage gelöscht")})})};A.appendChild(d);
    var bl=el("button","btn warn","Blockieren");bl.type="button";bl.onclick=function(){soBlock(u)};A.appendChild(bl);
    var rp=el("button","btn warn","Melden");rp.type="button";rp.onclick=function(){soReport(u)};A.appendChild(rp);c.appendChild(A)}
  else if(!R.theyWrote){var q=el("p","fine");q.textContent=tr("Ihr seid nicht befreundet. Deine Nachricht landet bei # unter „Anfragen“. Bis zur Antwort geht nur Text.").replace("#",soNm(u));c.appendChild(q);c.classList.add("small")}
  else return;
  o.insertBefore(c,bar)}
soPostMsg=function(u,tmp,body){tmp.pending=true;tmp.failed=false;tmp.body0=body;
  soApi("/api/chat/"+u.id,"POST",body).then(function(j){tmp.pending=false;var here=CH.u&&CH.u.id===u.id;
    if(j.status===200&&j.id){tmp.sid=String(j.id);if(body.media)SOMED[tmp.sid]=body.media;if(here){if(CH.req&&!CH.req.iWrote){CH.req.iWrote=true;soReqUi()}CH.sig="";soChatPoll(true)}return}
    var msg=dmErr(j.error,u)||guardMsg(j)||(j.error==="text_only"?tr("Bis # antwortet, geht nur Text.").replace("#",soNm(u)):j.error==="wait_reply"?tr("Warte, bis # antwortet. Bis dahin gehen höchstens 5 Nachrichten.").replace("#",soNm(u))
      :j.error==="minor"||j.error==="not_friends"?tr("Mit # kannst du erst schreiben, wenn ihr Freunde seid.").replace("#",soNm(u)):j.error==="blocked"?tr("Ihr könnt euch gerade nicht schreiben.")
      :j.status===429&&CH.req?tr("Heute hast du schon vielen neuen Personen geschrieben. Versuch es morgen wieder."):"");
    if(msg){CH.msgs=CH.msgs.filter(function(x){return x!==tmp});if(here)soChatPaint();say(msg);return}
    tmp.failed=true;if(here)soChatPaint()})};
soChatMenu=function(u){soSheet(u,[[{i:"user",t:"Kontaktinfo",fn:function(){soContact(u)}},{i:"search",t:"Im Chat suchen",fn:soFindOpen},
    {i:CH.muted?"bell":"bellOff",t:CH.muted?"Stummschaltung aufheben":"Stummschalten",fn:function(){soMute(u,!CH.muted,function(){CH.muted=!CH.muted;soChatSub()})}}],
  [{i:"trash",t:"Chat leeren",fn:function(){soClear(u)}}],
  [{i:"block",t:"Blockieren",fn:function(){soBlock(u)},warn:1},{i:"flag",t:"Melden",fn:function(){soReport(u)},warn:1}]])};
/* Foto-Blatt: zwei runde Symbole (Galerie, Kamera). Datei-Auswahl startet direkt im Tippen (sonst öffnet das iPhone nichts). */
soPlus=function(){if(CH.req&&!CH.req.theyWrote){say(tr("Bis # antwortet, geht nur Text.").replace("#",soNm(CH.u)));return}
  panel.className="panel msheet";sheet.classList.remove("wsh");panel.textContent="";panel.appendChild(el("h3","","Foto senden"));
  var g=el("div","pick2");function opt(ic,lab,cap){var b=el("button","pick2b");b.type="button";var c=el("span","pick2i");c.innerHTML=soSvg(P6I[ic]);b.appendChild(c);b.appendChild(el("span","",lab));
    b.onclick=function(){soPickFile("image/*",function(f){soCompress(f,1600).then(function(d){soSendMedia("photo",d)})},cap);closeSheet()};g.appendChild(b)}
  opt("img","Galerie");opt("cam","Kamera","environment");panel.appendChild(g);
  var c=el("button","link","Abbrechen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")};

/* Im Chat suchen (geladene Nachrichten) */
function soFindOpen(){var o=$("schat");if(!o||o.querySelector(".chfind"))return;var top=o.querySelector(".chtop");top.classList.add("hidden");
  var bar=el("div","otop chfind");var inp=el("input");inp.type="search";inp.placeholder=tr("Im Chat suchen");inp.setAttribute("aria-label",tr("Im Chat suchen"));inp.autocomplete="off";bar.appendChild(inp);
  var cnt=el("small","fcnt");bar.appendChild(cnt);
  var up=soIco("down","Vorheriger Treffer",function(){go(-1)},"sm fup"),dn=soIco("down","Nächster Treffer",function(){go(1)},"sm");bar.appendChild(up);bar.appendChild(dn);
  var x=el("button","link mini","Fertig");x.type="button";x.onclick=close;bar.appendChild(x);o.insertBefore(bar,top.nextSibling);
  CH.find={q:"",ids:[],i:-1};
  function run(){var q=inp.value.trim().toLowerCase();CH.find.q=q;CH.find.ids=q?CH.msgs.filter(function(m){return m.kind==="text"&&String(m.body||"").toLowerCase().indexOf(q)>=0}).map(function(m){return m.id}):[];CH.find.i=CH.find.ids.length-1;mark();jump()}
  function go(d){var F=CH.find;if(!F.ids.length)return;F.i=(F.i+d+F.ids.length)%F.ids.length;jump()}
  function jump(){var F=CH.find;cnt.textContent=F.q?(F.ids.length?(F.i+1)+" / "+F.ids.length:tr("Keine Treffer")):"";if(F.i<0)return;var r=document.querySelector('#clist .mrow[data-id="'+F.ids[F.i]+'"]');
    document.querySelectorAll("#clist .mrow.cur").forEach(function(n){n.classList.remove("cur")});if(r){r.classList.add("cur");r.scrollIntoView({block:"center",behavior:"smooth"})}}
  function close(){CH.find=null;bar.remove();top.classList.remove("hidden");mark()}
  inp.oninput=run;inp.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();go(e.shiftKey?1:-1)}if(e.key==="Escape")close()};setTimeout(function(){inp.focus()},50)}
function mark(){document.querySelectorAll("#clist .mrow").forEach(function(n){var on=!!(CH.find&&CH.find.ids.indexOf(n.dataset.id)>=0);n.classList.toggle("found",on);if(!on)n.classList.remove("cur")})}
soChatPaint=(function(o){return function(){o();if(CH.find){mark();var F=CH.find;if(F.i>=0){var r=document.querySelector('#clist .mrow[data-id="'+F.ids[F.i]+'"]');if(r)r.classList.add("cur")}}}})(soChatPaint);
soChatClose=(function(o){return function(){CH.req=null;CH.find=null;return o.apply(this,arguments)}})(soChatClose);

/* ---------- Kontaktinfo (aus dem Chat-Kopf, wie WhatsApp) ---------- */
function soContact(u){if(!u)return;var o=soOver("scontact");var top=el("div","otop");top.appendChild(soBack(function(){o.remove()}));top.appendChild(el("b","","Kontaktinfo"));top.appendChild(el("span","otsp"));o.appendChild(top);
  var B=el("div","cinfo");o.appendChild(B);
  var hd=el("div","cihead");var ca=soAv(u,96);if(u.pv){var cb=el("button","pavb");cb.type="button";cb.setAttribute("aria-label",tr("Profilbild ansehen"));cb.appendChild(ca);cb.onclick=function(){soBigPic(u)};hd.appendChild(cb)}else hd.appendChild(ca);var n=el("h2");n.textContent=soFull(u);n.dir="auto";hd.appendChild(n);if(u.user&&n.textContent!=="@"+u.user){var un=el("p","puser2");un.textContent="@"+u.user;hd.appendChild(un)}B.appendChild(hd);
  var A=el("div","ciacts");function act(ic,lab,fn){var b=el("button","ciact");b.type="button";var c=el("span","ciic");c.innerHTML=soSvg(SOI[ic]||P6I[ic]);b.appendChild(c);b.appendChild(el("span","",lab));b.onclick=fn;A.appendChild(b);return b}
  act("user","Profil",function(){soProfile(u.id,u)});
  setTimeout(function(){A.querySelectorAll(".ciact span:last-child").forEach(function(x){var f=13;while(x.scrollWidth>x.clientWidth+1&&f>10){f-=.5;x.style.fontSize=f+"px"}})},0);
  var mb=act(CH.muted?"bellOff":"bell",CH.muted?"Stumm":"Stummschalten",function(){soMute(u,!CH.muted,function(){CH.muted=!CH.muted;soChatSub();o.remove();soContact(u)})});mb.setAttribute("aria-pressed",String(!!CH.muted));
  act("search","Suchen",function(){o.remove();soFindOpen()});B.appendChild(A);
  var M=el("div","cimed");B.appendChild(M);M.appendChild(el("p","fine cload","Wird geladen …"));
  soApi("/api/chat/"+u.id+"/info").then(function(j){M.textContent="";if(j.status!==200){M.appendChild(el("p","fine","Keine Verbindung zum Server. Versuch es gleich noch mal."));return}
    var md=j.media||[],vo=j.voice||[],lk=j.links||[];
    var h1=el("h3","sh");h1.textContent=tr("Fotos und Videos")+(md.length?" · "+md.length:"");M.appendChild(h1);
    if(md.length){var G=el("div","cigrid");md.forEach(function(x){var t=el("button","cith");t.type="button";t.setAttribute("aria-label",tr(x.kind==="video"?"Video":"Foto"));
        if(x.kind==="video"){var vv=document.createElement("video");vv.muted=true;vv.playsInline=true;vv.setAttribute("playsinline","");vv.preload="metadata";t.appendChild(vv);var pi=el("span","mvplay");pi.innerHTML=soSvg(P6I.play);t.appendChild(pi);soMedia(x.media,function(d){vv.src=d;t.onclick=function(){soShowVid(d,{})}})}
        else{var im=document.createElement("img");im.alt="";im.loading="lazy";t.appendChild(im);soMedia(x.media,function(d){im.src=d;t.onclick=function(){soShowImg(d)}})}
        G.appendChild(t)});M.appendChild(G)}
    else M.appendChild(el("p","fine ciempty","Noch keine Fotos oder Videos."));
    var h2=el("h3","sh");h2.textContent=tr("Sprachnachrichten")+(vo.length?" · "+vo.length:"");M.appendChild(h2);
    if(vo.length){var VL=el("div","list");vo.forEach(function(x){var r=el("button","set civo");r.type="button";var ic=el("span","ic");ic.innerHTML=soSvg(P6I.play);r.appendChild(ic);var t=el("span","tx");var b=el("b");b.textContent=x.mine?tr("Du"):soNm(u);t.appendChild(b);
        var s=el("small");s.textContent=soDur(x.sec||0)+" · "+new Date(x.at).toLocaleDateString(LC[li()]||undefined,{day:"numeric",month:"short"})+" · "+soTime(x.at);t.appendChild(s);r.appendChild(t);
        var au=null;r.onclick=function(){if(au&&!au.paused){au.pause();ic.innerHTML=soSvg(P6I.play);return}soMedia(x.media,function(d){if(!au){au=new Audio(d);au.onended=function(){ic.innerHTML=soSvg(P6I.play)}}au.play().catch(function(){});ic.innerHTML=soSvg("M8 5h3v14H8zM13 5h3v14h-3z")})};VL.appendChild(r)});M.appendChild(VL)}
    else M.appendChild(el("p","fine ciempty","Noch keine Sprachnachrichten."));
    var h3=el("h3","sh");h3.textContent=tr("Links")+(lk.length?" · "+lk.length:"");M.appendChild(h3);
    if(lk.length){var LL=el("div","list");lk.forEach(function(x){var r=el("a","set cilink");r.href=x.url;r.target="_blank";r.rel="noopener noreferrer";var ic=el("span","ic");ic.innerHTML=soSvg(P6I.link);r.appendChild(ic);var t=el("span","tx");var b=el("b");b.textContent=x.url.replace(/^https?:\/\//,"");b.dir="ltr";t.appendChild(b);
        var s=el("small");s.textContent=(x.mine?tr("Du"):soNm(u))+" · "+new Date(x.at).toLocaleDateString(LC[li()]||undefined,{day:"numeric",month:"short"});t.appendChild(s);r.appendChild(t);LL.appendChild(r)});M.appendChild(LL)}
    else M.appendChild(el("p","fine ciempty","Noch keine Links."))});
  var E=el("div","list cidng");function row(ic,lab,fn,warn){var r=el("button","set"+(warn?" warn":""));r.type="button";var i=el("span","ic");i.innerHTML=soSvg(SOI[ic]);r.appendChild(i);var t=el("span","tx");t.appendChild(el("b","",lab));r.appendChild(t);r.onclick=fn;E.appendChild(r)}
  row("trash","Chat leeren",function(){soClear(u)});row("block","Blockieren",function(){soBlock(u)},1);row("flag","Melden",function(){soReport(u)},1);B.appendChild(E)}

/* ---------- Profil: drei Ansichten (fremd / Freund / ich) ---------- */
function mutualText(mu){var L=(mu.list||[]).map(soNm),n=mu.n||0;if(!n)return"";var arr=n<=3?L.slice(0,n):[L[0],L[1],tr("# weitere").replace("#",n-2)];
  var s;try{s=new Intl.ListFormat(LC[li()]||"en",{style:"long",type:"conjunction"}).format(arr)}catch(e){s=arr.join(", ")}return tr("Gemeinsame Freunde: #").replace("#",s)}
soProfile=function(id,hint,byName){var o=soOver("sprof"),top=el("div","otop clear");top.appendChild(soBack(function(){o.remove()}));top.appendChild(el("b",""));o.appendChild(top);
  var mb=el("button","hico pmore");mb.type="button";mb.setAttribute("aria-label",tr("Mehr"));mb.innerHTML=soSvg(SOI.more);mb.style.visibility="hidden";top.appendChild(mb);
  var box=el("div","pv2 pv3");o.appendChild(box);var cur=null;
  mb.onclick=function(){var u=cur;if(!u)return;var G1=[],G2=[];
    if(u.rel==="friend"){if(u.user)G1.push({i:"share",t:"Profil teilen",fn:function(){soShareUser(u)}});G1.push({i:"user",t:"Freund entfernen",fn:function(){soRemove(u,function(){var p=$("sprof");if(p)p.remove()})}})}
    if(u.rel!=="blocked")G2.push({i:"block",t:"Blockieren",fn:function(){soBlock(u)},warn:1});
    G2.push({i:"flag",t:"Melden",fn:function(){soReport(u)},warn:1});soSheet(u,[G1,G2])};
  function pbtn(A,lab,ic,fn,ink,dis){var b=el("button","btn pbtn"+(ink?" ink":""));b.type="button";if(ic)b.innerHTML=soSvg(SOI[ic]);b.appendChild(el("span","",lab));b.onclick=fn;if(dis)b.disabled=true;A.appendChild(b);return b}
  function msg(u){o.remove();var f=SOF.friends.filter(function(x){return x.id===u.id})[0]||(SOF.requests||[]).filter(function(x){return x.id===u.id})[0];soChat(f||Object.assign({},u,{req:u.rel!=="friend"}))}
  function paint(u){cur=u;box.textContent="";var me=u.rel==="me",fr=u.rel==="friend",stranger=!me&&!fr&&!!u.rel;mb.style.visibility=!me&&u.rel?"visible":"hidden";
    var who=me?soMe():u,av=soAv(who,112),st=me?(SOF.my&&SOF.my.n?{unseen:0}:null):u.story;
    if(!st&&who.pv||!st&&me&&prof.photo){var pb=el("button","pavb");pb.type="button";pb.setAttribute("aria-label",tr("Profilbild ansehen"));pb.appendChild(av);pb.onclick=function(){soBigPic(who)};box.appendChild(pb)}
    else if(st){av.classList.add(st.unseen?"hasst":"seenst");var ab=el("button","pavb");ab.type="button";ab.setAttribute("aria-label",tr("Story ansehen"));ab.appendChild(av);ab.onclick=function(){if(me)soStory(soMe(),true);else soStory(u)};box.appendChild(ab)}else box.appendChild(av);
    var nm=el("h2");nm.textContent=soFull(who);nm.dir="auto";box.appendChild(nm);if((u.user||me)&&nm.textContent!=="@"+u.user){var un=el("p","puser2");un.textContent="@"+(me?prof.user:u.user);box.appendChild(un)}
    var bio=me?prof.bio:u.bio;if((me||fr)&&bio){var bi=el("p","pbio");bi.textContent=bio;box.appendChild(bi)}
    var sty=me?(prof.style||[]):(u.style||[]);if(sty.length){var S=el("div","pstyle");S.setAttribute("aria-label",tr("Mein Stil"));S.appendChild(el("small","","Mein Stil"));sty.forEach(function(x){S.appendChild(el("span","pchip",x))});box.appendChild(S)}
    if(u.mutual&&u.mutual.n){var mr=el("div","pmut");var st2=el("span","pmav");(u.mutual.list||[]).forEach(function(x){st2.appendChild(soAv(x,24))});mr.appendChild(st2);var mt=el("span");mt.textContent=mutualText(u.mutual);mr.appendChild(mt);box.appendChild(mr)}
    var A=el("div","pacts");
    var rq=function(){soApi("/api/friends/request","POST",{to:u.id}).then(function(j){if(j.status===200){u.rel=j.rel;if(j.rel==="friend")u.since=new Date().toISOString();paint(u);soInbox()}else say(frErr(j))})};
    if(me){pbtn(A,"Profil bearbeiten","pen",function(){o.remove();editProfile()},true);pbtn(A,"Profil teilen","share",soShareMe)}
    else if(fr){if(u.canMsg!==false)pbtn(A,"Nachricht","msg",function(){msg(u)},true)}
    else if(u.rel==="sent"){pbtn(A,"Angefragt","addUser",null,false,true);pbtn(A,"Zurückziehen","x",function(){soApi("/api/friends/"+u.id,"DELETE").then(function(){u.rel="none";paint(u)})})}
    else if(u.rel==="incoming"){pbtn(A,"Annehmen","addUser",function(){soApi("/api/friends/accept","POST",{from:u.id}).then(function(){u.rel="friend";u.since=new Date().toISOString();paint(u);soInbox()})},true);pbtn(A,"Ablehnen","x",function(){soApi("/api/friends/decline","POST",{from:u.id}).then(function(){u.rel="none";paint(u);soInbox()})})}
    else if(u.rel==="blocked"){pbtn(A,"Entblocken","block",function(){soApi("/api/blocks/"+u.id,"DELETE").then(function(){u.rel="none";paint(u)})})}
    else if(u.rel==="none"){pbtn(A,"Als Freund hinzufügen","addUser",rq,true)}
    if(stranger&&u.rel!=="blocked"&&u.canMsg)pbtn(A,"Nachricht","msg",function(){msg(u)});
    if(u.rel&&A.children.length){A.classList.toggle("one",A.children.length===1);box.appendChild(A)}
    if(fr&&u.canMsg===false&&dmErr(u.why,u)){var nd=el("div","pnodm");nd.appendChild(el("span",""));nd.firstChild.textContent=dmErr(u.why,u);if(u.why==="me_off"){var nb2=el("button","link mini","Einschalten");nb2.type="button";nb2.onclick=dmPick;nd.appendChild(nb2)}box.appendChild(nd)}
    if(fr&&u.since){var L=el("div","pinfo");var r=el("div","pinf");var i=el("span","pinic");i.innerHTML=soSvg("M4 6h16v14H4zM4 10h16M8 3.5v4M16 3.5v4");r.appendChild(i);var t=el("div","sti");var b=el("b");
      b.textContent=tr("Befreundet seit #").replace("#",new Date(u.since).toLocaleDateString(SOL[li()]||undefined,{month:"long",year:"numeric"}));t.appendChild(b);r.appendChild(t);L.appendChild(r);box.appendChild(L)}
    if(stranger&&u.rel!=="blocked"){var lk=el("div","plock");var li2=el("span","plic");li2.innerHTML=soSvg(P6I.lock);lk.appendChild(li2);lk.appendChild(el("p","","Dieses Profil ist privat."));box.appendChild(lk)}}
  if(id==="me"){paint(soMe());return}
  if(hint)paint(Object.assign({},hint,{rel:hint.rel||"",bio:hint.rel==="friend"?hint.bio:"",last:""}));
  soApi(byName?"/api/users/by/"+encodeURIComponent(id):"/api/users/"+id+"/profile").then(function(j){if(!$("sprof"))return;if(j.status===200)paint(j.user);else{box.textContent="";mb.style.visibility="hidden";var e=el("div","cempty2");e.appendChild(el("b","","Profil nicht gefunden"));e.appendChild(el("p","","Vielleicht hat die Person ihren Benutzernamen geändert."));box.appendChild(e)}})};
soMe=(function(o){return function(){var m=o();m.style=prof.style||[];return m}})(soMe);
/* eigenes Profil (Einstellungen): „Mein Stil“ unter „Über mich“ */
paintProf=(function(o){return function(){o.apply(this,arguments);var p=$("pbio");if(!p)return;var s=$("pstyle");if(!s){s=el("div","pstyle");s.id="pstyle";p.parentNode.insertBefore(s,p.nextSibling)}s.textContent="";
  var st=prof.style||[];s.classList.toggle("hidden",!st.length);if(st.length){s.appendChild(el("small","","Mein Stil"));st.forEach(function(x){s.appendChild(el("span","pchip",x))})}}})(paintProf);

/* ---------- Storys: Publikum vor dem Teilen, Enge Freunde, Senden an = Foto/Video im Chat ---------- */
var AUDL={public:["Öffentlich","Alle auf LOOK GOOD – auch wer nicht mit dir befreundet ist",P6I.globe],friends:["Freunde","Alle deine Freunde",SOI.users],
  close:["Enge Freunde","Nur deine Liste",P6I.star],me:["Nur ich","Nur du siehst sie",P6I.lock]};
var CLOSE={ids:null};
function closeLoad(){return soApi("/api/stories/close").then(function(j){if(j.status===200)CLOSE.ids=j.ids||[];return CLOSE.ids||[]})}
function storyAud(){var a=prof.saud||"friends";if(a==="public"&&!adultMe())a="friends";return a}
function nPeople(n){return n===0?tr("Noch niemand"):n===1?tr("1 Person"):tr("# Personen").replace("#",n)}
function audSub(a){return a==="close"?(CLOSE.ids?nPeople(CLOSE.ids.length):"…"):tr(AUDL[a][1])}
/* Blatt „Wer darf deine Story sehen?“ – runde Auswahl, unter 18 ohne „Öffentlich“ */
function audSheet(cb,btn){var sel=storyAud();closeLoad().then(function(){if($("osheet").classList.contains("hidden")===false)draw()});
  function draw(){osheet(function(P){P.appendChild(el("h3","","Wer darf deine Story sehen?"));var L=el("div","audl");L.setAttribute("role","radiogroup");
    ["public","friends","close","me"].forEach(function(k){if(k==="public"&&!adultMe())return;var r=el("button","audr");r.type="button";r.setAttribute("role","radio");r.setAttribute("aria-checked",String(sel===k));
      var ic=el("span","ic");ic.innerHTML=soSvg(AUDL[k][2]);r.appendChild(ic);var t=el("span","tx");t.appendChild(el("b","",AUDL[k][0]));var s=el("small");s.textContent=audSub(k);t.appendChild(s);r.appendChild(t);
      if(k==="close"){var e=el("span","link mini audedit","Bearbeiten");e.setAttribute("role","button");e.tabIndex=0;e.onclick=function(ev){ev.stopPropagation();closeO();closeFriends(function(){sel="close";draw()})};r.appendChild(e)}
      r.appendChild(el("span","rtick"));r.onclick=function(){sel=k;L.querySelectorAll(".audr").forEach(function(x){x.setAttribute("aria-checked",String(x===r))})};L.appendChild(r)});P.appendChild(L);
    if(!adultMe())P.appendChild(el("p","fine","Unter 18 sind Storys nie öffentlich."));
    var b=el("button","btn primary",btn||"Teilen");b.type="button";b.onclick=function(){if(sel==="close"&&!(CLOSE.ids&&CLOSE.ids.length)){closeO();closeFriends(function(){sel="close";draw()});return}
      prof.saud=sel;saveProf();closeO();cb(sel)};P.appendChild(b)})}
  draw()}
/* Enge Freunde: Liste mit runden Häkchen (wie Instagram), niemand wird benachrichtigt */
function closeFriends(done){var o=soOver("sclose");var sel={};var top=el("div","otop");top.appendChild(soBack(function(){o.remove()}));top.appendChild(el("b","","Enge Freunde"));top.appendChild(el("span","otsp"));o.appendChild(top);
  var B=el("div","slist");o.appendChild(B);B.appendChild(el("p","reqnote","Nur diese Personen sehen Storys, die du für Enge Freunde teilst. Niemand wird benachrichtigt."));
  var sq=null;if(SOF.friends.length>8){var sb=el("label","ssearch");sb.innerHTML=soSvg(SOI.search);sq=el("input");sq.type="search";sq.placeholder=tr("In Freunden suchen");sq.setAttribute("aria-label",tr("In Freunden suchen"));sb.appendChild(sq);B.appendChild(sb)}
  var L=el("div");B.appendChild(L);
  var bar=el("div","sendbar on");var lab=el("span","");bar.appendChild(lab);var ok=el("button","btn primary cfdone","Fertig");ok.type="button";bar.appendChild(ok);o.appendChild(bar);
  function upd(){var n=Object.keys(sel).length;lab.textContent=tr("# ausgewählt").replace("#",n)}
  function paint(){L.textContent="";var q=sq?sq.value.trim().toLowerCase():"";
    if(!SOF.friends.length){L.appendChild(el("p","fine snote","Noch keine Freunde."));return}
    SOF.friends.filter(function(u){return!q||(soFull(u)+" "+(u.user||"")).toLowerCase().indexOf(q)>=0}).forEach(function(u){var r=el("label","spick");r.appendChild(soAv(u,44));var t=el("div","sti");var n=el("b");n.textContent=soFull(u);t.appendChild(n);if(u.user){var s=el("small");s.textContent="@"+u.user;t.appendChild(s)}r.appendChild(t);
      var c=document.createElement("input");c.type="checkbox";c.checked=!!sel[u.id];c.setAttribute("aria-label",soFull(u));c.onchange=function(){if(c.checked)sel[u.id]=1;else delete sel[u.id];upd()};r.appendChild(c);L.appendChild(r)})}
  if(sq)sq.oninput=paint;
  ok.onclick=function(){ok.disabled=true;soApi("/api/stories/close","PUT",{ids:Object.keys(sel)}).then(function(j){ok.disabled=false;if(j.status!==200){say("Keine Verbindung zum Server. Versuch es gleich noch mal.");return}CLOSE.ids=j.ids||[];o.remove();if(done)done();else say("Gespeichert")})};
  closeLoad().then(function(ids){(ids||[]).forEach(function(i){sel[i]=1});paint();upd()})}
function soSendAsChat(id,f,story){var vid=/^data:video/.test(f.media),meta=vid?{ov:f.ov,filter:f.filter,mirror:!!f.mirror}:{};if(story)meta.story=true;
  return soApi("/api/chat/"+id,"POST",{kind:vid?"video":"photo",media:f.media,meta:meta})}
soPost=function(f,ids,story,aud){if(story&&!aud){audSheet(function(a){soPost(f,ids,story,a)},ids.length?"Senden":"Teilen");return}
  say("Wird gesendet …");var jobs=[];
  if(story)jobs.push(soApi("/api/flash","POST",{to:[],story:true,aud:aud,media:f.media,ov:f.ov,filter:f.filter,mirror:f.mirror,timer:f.timer}));
  ids.forEach(function(id){jobs.push(soSendAsChat(id,f))});
  Promise.all(jobs).then(function(rs){var ok=rs.filter(function(j){return j.status===200}).length;
    if(ok===rs.length){var rp=ED_REPL;ED_REPL=null;if(rp&&story){soApi("/api/stories/item/"+rp,"DELETE");say("Story aktualisiert")}else say(story&&!ids.length?"Zu deiner Story hinzugefügt":ids.length>1?tr("An # Freunde gesendet").replace("#",ids.length):"Gesendet");soEdDone()}
    else say(rs.some(function(j){return j.status===0})?"Nicht gesendet. Prüfe deine Verbindung. Ein kürzeres Video geht schneller.":"Nicht gesendet. Versuch es noch mal.")})};
soSendScreen=function(f){var o=soOver("fsend");var sel={},story=false,aud=storyAud();
  var top=el("div","otop");top.appendChild(soBack(function(){o.remove()}));top.appendChild(el("b","","Senden an"));top.appendChild(el("span","otsp"));o.appendChild(top);
  var L=el("div","slist");var srow=el("label","spick");srow.appendChild(soAv({id:"me",first:prof.name},44));var tt=el("div","sti");tt.appendChild(el("b","","Meine Story"));var ss=el("small");tt.appendChild(ss);srow.appendChild(tt);
  var sc=document.createElement("input");sc.type="checkbox";sc.setAttribute("aria-label",tr("Meine Story"));sc.onchange=function(){story=sc.checked;upd()};srow.appendChild(sc);L.appendChild(srow);
  var ar=el("button","audpick");ar.type="button";ar.onclick=function(){audSheet(function(a){aud=a;story=true;sc.checked=true;upd()},"Fertig")};L.appendChild(ar);
  L.appendChild(el("small","wlab","Freunde"));
  var mf=SOF.friends.filter(canMsg);if(!mf.length){var ne=el("p","fine snote");ne.textContent=dmErr({young:"me_young",none:"me_off"}[dmMe()],null)||tr("Noch keine Freunde.");L.appendChild(ne)}
  mf.forEach(function(u){var r=el("label","spick");r.appendChild(soAv(u,44));var t=el("div","sti");var n=el("b");n.textContent=soFull(u);t.appendChild(n);r.appendChild(t);var c=document.createElement("input");c.type="checkbox";c.setAttribute("aria-label",soFull(u));c.onchange=function(){if(c.checked)sel[u.id]=u;else delete sel[u.id];upd()};r.appendChild(c);L.appendChild(r)});
  o.appendChild(L);var bar=el("div","sendbar");var lab=el("span","");bar.appendChild(lab);var b=el("button","cpill main");b.type="button";b.innerHTML=soSvg(SOI.send);b.disabled=true;b.setAttribute("aria-label",tr("Senden"));
  b.onclick=function(){b.disabled=true;soPost(f,Object.keys(sel),story,aud)};bar.appendChild(b);o.appendChild(bar);
  function upd(){ss.textContent=tr("24 Stunden")+" · "+tr(AUDL[aud][0]);ar.textContent="";var ic=el("span","ic");ic.innerHTML=soSvg(AUDL[aud][2]);ar.appendChild(ic);var at=el("span","");at.textContent=tr("Wer sieht sie: #").replace("#",tr(AUDL[aud][0]));ar.appendChild(at);ar.insertAdjacentHTML("beforeend",'<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>');
    var n=Object.keys(sel).map(function(i){return soNm(sel[i])});if(story)n.unshift(tr("Meine Story"));lab.textContent=n.join(", ");b.disabled=!n.length;bar.classList.toggle("on",!!n.length)}
  closeLoad();upd()};
/* Storys einer Person: Antworten nur, wenn ihr euch schreiben dürft */
soStory=function(u,mine){var go=function(uidv){soApi("/api/stories/"+uidv).then(function(j){if(j.status!==200||!(j.items||[]).length){say("Keine Story vorhanden.");return}var nr=!mine&&j.canReply===false;
    soPlayer(j.items.map(function(s){return{u:u,at:s.at,dur:5,story:true,id:s.id,mine:!!mine,views:s.views||0,likes:s.likes||0,liked:!!s.liked,media:s.media,noReply:nr,frd:!mine&&SOF.friends.some(function(x){return x.id===u.id}),aud:s.aud,
      load:function(){return soApi("/api/media/"+s.media).then(function(r){return r.status===200?{data:r.data,meta:s.meta||{}}:null})}}}),function(it){if(!mine)soApi("/api/stories/item/"+it.id+"/view","POST",{})},function(){soInbox(soPaint)})})};
  if(mine)soApi("/api/me").then(function(p){go(p.uid)});else go(u.id)};
/* Einstellungen → Datenschutz: Enge Freunde */
(window.V4PRIV=window.V4PRIV||[]).push(function(B){if(!SRV||!soOn())return;var r=setRow({svg:soSvg(P6I.star),nav:1,t:"Enge Freunde",s:function(){return CLOSE.ids?nPeople(CLOSE.ids.length):""},go:function(){closeFriends(function(){if(typeof subRefresh==="function")subRefresh()})}});
  var L=el("div","list");L.appendChild(r);B.appendChild(L);if(!CLOSE.ids)closeLoad().then(function(){if(typeof subRefresh==="function")subRefresh()})});

/* ---------- Kamera: kurz erklären, bevor das Handy fragt; bei „Nicht erlaubt“ zeigen, wie man es einschaltet ---------- */
function camPerm(){try{if(navigator.permissions&&navigator.permissions.query)return navigator.permissions.query({name:"camera"}).then(function(r){return r.state}).catch(function(){return"prompt"})}catch(e){}return Promise.resolve("prompt")}
function camExplain(go){osheet(function(P){var ic=el("div","secic");ic.innerHTML=soSvg(P6I.cam);P.appendChild(ic);P.appendChild(el("h3","secH","LOOK GOOD möchte deine Kamera nutzen"));
  P.appendChild(el("p","fine secT","Damit nimmst du Fotos und Videos für deine Story auf. Gleich fragt dein Gerät nach der Erlaubnis – tippe dort auf „Erlauben“."));
  var b=el("button","btn primary","Weiter");b.type="button";b.onclick=function(){closeO();ls("lg_camx",1);go()};P.appendChild(b)},"Jetzt nicht")}
function camDenied(){var ios=soIOS(),and=/Android/i.test(navigator.userAgent);
  var steps=ios?["Öffne die Einstellungen deines iPhones.","Tippe auf Apps → Safari → Kamera (bei älteren iPhones: Safari → Kamera).","Wähle „Fragen“ oder „Erlauben“.","Öffne LOOK GOOD neu und tippe noch mal auf die Kamera."]
    :and?["Tippe oben neben der Adresse auf das Schloss-Symbol (in der Home-Bildschirm-App: lange auf das Symbol drücken → App-Info).","Öffne „Berechtigungen“ → „Kamera“.","Wähle „Zulassen“.","Lade LOOK GOOD neu."]
    :["Klicke in der Adressleiste auf das Kamera- oder Schloss-Symbol.","Erlaube die Kamera für diese Seite.","Lade die Seite neu."];
  osheet(function(P){var ic=el("div","secic");ic.innerHTML=soSvg(P6I.cam);P.appendChild(ic);P.appendChild(el("h3","secH","Kamera ist nicht erlaubt"));
    P.appendChild(el("p","fine secT","LOOK GOOD darf deine Kamera gerade nicht nutzen. So schaltest du sie ein:"));var ol=el("ol","camsteps");steps.forEach(function(s){ol.appendChild(el("li","",s))});P.appendChild(ol);
    var g=el("button","btn","Stattdessen Foto aus der Galerie");g.type="button";g.onclick=function(){soPickFile("image/*,video/*",function(fl){closeO();soFromFile(fl)})};P.appendChild(g)},"Schließen")}
soCam=(function(o){return function(toU,story){if(!soOn())return o(toU,story);
  camPerm().then(function(st){if(st==="denied")return camDenied();if(st==="granted"||ls("lg_camx"))return o(toU,story);camExplain(function(){o(toU,story)})})}})(soCam);
camFail=(function(o){return function(msg){if(/^Der Zugriff auf die Kamera ist blockiert/.test(msg||"")){var c=$("fcam");if(c)c.remove();camStop();camDenied();return}return o.apply(this,arguments)}})(camFail);

/* ---------- Aktivität: Zeit nie abschneiden (Benutzername kürzt sich, die Zeit bleibt) ---------- */
soActPaint=(function(o){return function(){o();document.querySelectorAll("#sactl .arow .sti small").forEach(function(s){var t=s.textContent,k=t.lastIndexOf(" · ");if(k<0||s.querySelector(".atime"))return;
  var rw=s.closest(".arow");if(rw&&rw.querySelector(".fbtn"))s.classList.add("acol");s.textContent="";var a=el("span","auser");a.textContent=t.slice(0,k);s.appendChild(a);s.appendChild(el("span","asep","·"));var b=el("span","atime");b.textContent=t.slice(k+3);s.appendChild(b);s.classList.add("asplit")})}})(soActPaint);
/* Bilder/Videos laden später als die Liste: dann trotzdem unten bleiben */
soChatPaint=(function(o){return function(){o();var L=$("clist");if(!L)return;L.querySelectorAll("img,video").forEach(function(x){if(x.dataset.sk)return;x.dataset.sk=1;
  x.addEventListener((x instanceof HTMLVideoElement)?"loadedmetadata":"load",function(){if(CH.stick)L.scrollTop=L.scrollHeight},{once:true})})}})(soChatPaint);
