/* ===== Chat, Freunde, Flash (echt über den Server; Profi-Ausbau 2.12.2026) =====
   Chats-Seite: Titel, rechts „Freunde hinzufügen“ + Glocke (Aktivität), Suche in Freunden, Storys, Chatliste.
   Profilansicht (Tippen aufs Profilbild), eigenes Profil bearbeiten, Benutzername (eindeutig), QR-Code + Einladungslink.
   Chat: Antworten (wischen oder lange drücken), Reaktionen, für alle löschen, stumm, leeren, melden, blockieren, Outfit-Karte.
   Benachrichtigungen: Banner in der App + Web-Push (Home-Bildschirm-App). */
var SOF={friends:[],incoming:[],my:{n:0,views:0},tot:0,ok:false,sig:"",lm:null,act:null,q:"",n:0,reqs:null};
var SOL=["de-DE","en-US","fr-FR","es-ES","pt-BR","ar-SA","hi-IN","zh-CN"];
var SOP={};            // Profilfotos anderer: id -> {pv,photo}
var SOMED={};          // geladene Medien (Chatfotos, Sprachnachrichten, Outfit-Karten)
var RX=["❤️","😂","😮","😢","🔥","👍"];
function soOn(){return !!(SRV&&ls("lg_tok")&&prof.session)}
function soApi(p,m,b){return api(p,m,b).catch(function(){return{status:0}})}
function soNm(u){return u.nick||u.first||(u.user?"@"+u.user:"?")}
function soFull(u){var n=((u.first||"")+" "+(u.last||"")).trim();return n||soNm(u)}
function soAv(u,s){var a=el("span","sav");a.style.setProperty("--s",s+"px");var i=el("span","savi");i.textContent=(soNm(u).replace(/^@/,"").charAt(0)||"?").toUpperCase();a.appendChild(i);
  if(u.id==="me"){if(prof.photo){i.textContent="";i.style.backgroundImage="url("+prof.photo+")"}return a}
  var c=SOP[u.id];function put(ph){if(ph){i.textContent="";i.style.backgroundImage="url("+ph+")"}}
  if(c&&c.pv===(u.pv||0)){put(c.photo)}else if(u.pv){soApi("/api/users/"+u.id+"/photo").then(function(j){if(j.status===200){SOP[u.id]={pv:j.pv,photo:j.photo};put(j.photo)}})}
  return a}
function soMe(){return{id:"me",first:prof.name,last:prof.last,nick:prof.nick,user:prof.user,bio:prof.bio||"",rel:"me"}}
function soDay(t){var d=new Date(t),n=new Date(),y=new Date(n.getTime()-864e5);
  if(d.toDateString()===n.toDateString())return tr("Heute");if(d.toDateString()===y.toDateString())return tr("Gestern");
  return d.toLocaleDateString(SOL[li()]||undefined,n.getTime()-d.getTime()<6*864e5?{weekday:"long"}:{day:"numeric",month:"short"})}
function soTime(t){return new Date(t).toLocaleTimeString(SOL[li()]||undefined,{hour:"2-digit",minute:"2-digit"})}
function soWhen(t){var d=new Date(t);return d.toDateString()===new Date().toDateString()?soTime(t):soDay(t)}
function soAgo(t){var s=(Date.now()-new Date(t).getTime())/1000;if(s<60)return tr("gerade eben");if(s<3600)return tr("vor # Min.").replace("#",Math.floor(s/60));if(s<86400)return tr("vor # Std.").replace("#",Math.floor(s/3600));return soDay(t)}
function soOver(id){var o=$(id);if(o)o.remove();o=el("div","sover");o.id=id;$("app").appendChild(o);return o}
function soBack(fn){var b=el("button","back");b.type="button";b.setAttribute("aria-label",tr("Zurück"));b.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';b.onclick=fn;return b}
function soSvg(d){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'}
var SOI={cam:"M4 8h3l2-3h6l2 3h3v11H4zM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",plus:"M12 5v14M5 12h14",send:"M22 2 11 13M22 2l-7 20-4-9-9-4z",x:"M6 6l12 12M18 6 6 18",users:"M16 11a3.5 3.5 0 1 0-3.5-3.5M9 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M18 14.3c2 .7 3.2 2.5 3.5 5.7",
  mic:"M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4",more:"M5 12h.01M12 12h.01M19 12h.01",img:"M4 5h16v14H4zM9 10a1.6 1.6 0 1 0 0-.01M20 16l-5-5-8 8",sun:"M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 5 5M19 19l-1.3-1.3M17.7 6.3 19 5M5 19l1.3-1.3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",flash:"M13 2 4 14h7l-1 8 9-12h-7z",
  bell:"M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0",bellOff:"M13.7 21a2 2 0 0 1-3.4 0M18.6 13A17 17 0 0 1 18 8M6.3 6.3A6 6 0 0 0 6 8c0 7-3 9-3 9h14M17.7 6.3A6 6 0 0 0 8.7 3.3M3 3l18 18",
  addUser:"M15 19c-.5-3.5-3-5.5-6-5.5S3.5 15.5 3 19M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19 8v6M16 11h6",search:"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",share:"M12 3v12M8 7l4-4 4 4M5 13v6h14v-6",copy:"M9 9h11v11H9zM5 15H4V4h11v1",
  reply:"M9 14 4 9l5-5M4 9h10a6 6 0 0 1 6 6v4",flag:"M5 21V4M5 4h11l-2 4 2 4H5",block:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.6 5.6l12.8 12.8",trash:"M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13",
  pen:"M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",down:"M6 9l6 6 6-6",hanger:"M12 7a2.5 2.5 0 1 0-2.5-2.5M12 7v2l9 6a1.5 1.5 0 0 1-.8 2.7H3.8A1.5 1.5 0 0 1 3 15l9-6",
  user:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.6-4 3.8-6 8-6s7.4 2 8 6",save:"M6 3h12v18l-6-4-6 4z",msg:"M4 5h16v11H9l-5 4z",qr:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"};
function soIco(k,lab,fn,cls){var b=el("button","hico"+(cls?" "+cls:""));b.type="button";b.setAttribute("aria-label",tr(lab));b.innerHTML=soSvg(SOI[k]);b.onclick=fn;return b}
function soLong(node,fn){var t=null,x0=0,y0=0;node.addEventListener("pointerdown",function(e){x0=e.clientX;y0=e.clientY;t=setTimeout(function(){t=null;if(navigator.vibrate)try{navigator.vibrate(8)}catch(_){}fn()},480)});
  node.addEventListener("pointermove",function(e){if(t&&(Math.abs(e.clientX-x0)>8||Math.abs(e.clientY-y0)>8)){clearTimeout(t);t=null}});
  ["pointerup","pointerleave","pointercancel"].forEach(function(ev){node.addEventListener(ev,function(){if(t){clearTimeout(t);t=null}})});
  node.addEventListener("contextmenu",function(e){e.preventDefault();fn()})}
function soConfirm(title,text,label,fn){menu(title,text,[{t:label,fn:fn}])}
/* ---------- Benutzername: a–z, 0–9, Punkt, Unterstrich; 3–20 Zeichen ---------- */
function unNorm(v){return String(v||"").trim().toLowerCase().replace(/^@/,"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9._]/g,"").slice(0,20)}
function unOk(v){return /^[a-z0-9._]{3,20}$/.test(v)&&!/^[._]|[._]$|[._]{2}/.test(v)}
var UNC={};
function unCheck(v,cb){if(!unOk(v))return cb({valid:false});if(!SRV||!ls("lg_tok"))return cb({valid:true,available:true});if(UNC[v])return cb(UNC[v]);
  soApi("/api/users/check?u="+encodeURIComponent(v)).then(function(j){if(j.status===200){UNC[v]=j;cb(j)}else cb({valid:true,available:null})})}
function unSuggest(){var b=unNorm(prof.nick||prof.name||"").replace(/[._]/g,"");if(b.length<3)b=(b+"style").slice(0,8);return b}
/* Eingabefeld mit @ und Live-Prüfung. st = Statuszeile */
function unWire(inp,st,onState){var tm=0,stamp=0,al=el("div","unalt hidden");if(st.parentNode)st.parentNode.insertBefore(al,st.nextSibling);
  function show(t,c,alt){st.textContent=t?tr(t):"";st.className="unst"+(c?" "+c:"");al.textContent="";al.classList.toggle("hidden",!(alt&&alt.length));
    if(alt&&alt.length){al.appendChild(el("small","","Noch frei:"));alt.forEach(function(a){var b=el("button","");b.type="button";b.textContent="@"+a;b.onclick=function(){inp.value=a;run();inp.focus()};al.appendChild(b)})}}
  function run(){var v=unNorm(inp.value);if(inp.value!==v){var p=inp.selectionStart;inp.value=v;try{inp.setSelectionRange(p,p)}catch(e){}}
    if(!v){show("So finden dich deine Freunde.");if(onState)onState(false);return}
    if(!unOk(v)){show("3–20 Zeichen: a–z, 0–9, Punkt oder Unterstrich.","bad");if(onState)onState(false);return}
    if(v===prof.user){show("Das ist dein Benutzername.","ok");if(onState)onState(true);return}
    show("Wird geprüft …");var my=++stamp;clearTimeout(tm);tm=setTimeout(function(){unCheck(v,function(r){if(my!==stamp)return;
      if(r.available)show("✓ Verfügbar","ok");else if(r.available===false)show("Schon vergeben. Füg etwas hinzu, z. B. eine Zahl.","bad",r.alt);else show("");if(onState)onState(!!r.available)})},300)}
  inp.addEventListener("input",run);run();return run}
function unField(val){var w=el("label","unf");w.appendChild(el("span","at","@"));var i=el("input");i.type="text";i.autocapitalize="none";i.autocomplete="username";i.spellcheck=false;i.maxLength=20;i.value=val||"";i.setAttribute("aria-label",tr("Benutzername"));w.appendChild(i);return{wrap:w,input:i}}
function soUserSheet(after){panel.className="panel";sheet.classList.remove("wsh");panel.textContent="";panel.appendChild(el("h3","","Wähle deinen Benutzernamen"));
  panel.appendChild(el("p","fine","Damit finden dich deine Freunde und können dich hinzufügen."));
  var f=unField(prof.user||"");panel.appendChild(f.wrap);var st=el("p","unst");panel.appendChild(st);var ok=false;
  var b=el("button","btn primary","Speichern");b.type="button";var er=el("p","err");unWire(f.input,st,function(v){ok=v;b.disabled=!v});
  b.onclick=function(){var v=unNorm(f.input.value);if(!ok)return;b.disabled=true;soApi("/api/me/profile","PUT",soProfData({user:v})).then(function(j){b.disabled=false;
    if(j.status===200){prof.user=v;saveProf();soPS="";paintProf();closeSheet();say("Gespeichert");if(after)after()}else er.textContent=tr(j.status===409?"Schon vergeben. Versuch einen anderen.":"Keine Verbindung zum Server. Versuch es gleich noch mal.")})};
  panel.appendChild(er);panel.appendChild(b);var c=el("button","link","Abbrechen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden");setTimeout(function(){f.input.focus()},60)}
/* ---------- Profil für Suche und Profilansicht an den Server melden ---------- */
var soPS="";
function soProfData(x){return Object.assign({first:prof.name||"",last:prof.last||"",nick:prof.nick||"",photo:prof.photo||"",vis:prof.vis,user:prof.user||"",bio:prof.bio||"",lang:prof.lang||"English"},x||{})}
function soProfSync(){if(!soOn())return;var d=soProfData(),sg=sig(JSON.stringify(d));if(sg===soPS)return;
  soApi("/api/me/profile","PUT",d).then(function(j){if(j.status===200)soPS=sg;else if(j.status===409||j.error==="bad_username"){prof.user="";saveProf();soPS="";say("Dein Benutzername ist schon vergeben. Bitte wähle einen neuen.");if(cur==="friends"&&!document.querySelector(".sover"))soPaint()}})}
/* ---------- Posteingang + Aktivität ---------- */
function soActN(){var n=SOF.incoming.length,seen=ls("lg_actseen")||0;if(SOF.act)SOF.act.accepted.forEach(function(u){if(new Date(u.at).getTime()>seen)n++});return n}
function soBadge(){var tot=SOF.incoming.length;SOF.friends.forEach(function(f){if(!f.muted)tot+=f.newFlash+f.newText});SOF.tot=tot;var bd=$("sbadge");if(bd){bd.textContent=tot>99?"99+":tot;bd.classList.toggle("hidden",!tot)}}
function soInbox(cb){if(!soOn())return;SOF.n++;
  var acts=SOF.n%2===1||!SOF.act?soApi("/api/activity").then(function(a){if(a.status===200)SOF.act=a}):Promise.resolve();
  Promise.all([soApi("/api/inbox"),acts]).then(function(r){var j=r[0];if(j.status!==200)return;
    var prev=SOF.lm,prevReq=SOF.reqs;SOF.friends=j.friends||[];SOF.incoming=j.incoming||[];SOF.my=j.mystory||{n:0,views:0};SOF.ok=true;
    var lm={};SOF.friends.forEach(function(f){lm[f.id]=f.lm?f.lm.id:""});SOF.lm=lm;SOF.reqs=SOF.incoming.map(function(u){return u.id});
    // Banner für Neues (nicht beim ersten Laden, nicht im offenen Chat, nicht bei stummen Chats)
    if(prev){SOF.friends.forEach(function(f){if(f.lm&&!f.lm.mine&&f.lm.id!==prev[f.id]&&!(CH.u&&CH.u.id===f.id)&&!f.muted)soBanner(f,soPrev(f.lm,f),function(){showTab("friends");soCloseAll();f.newFlash?soOpenFlashes(f):soChat(f)})})}
    if(prevReq)SOF.incoming.forEach(function(u){if(prevReq.indexOf(u.id)<0)soBanner(u,tr("möchte dein Freund sein"),function(){showTab("friends");soCloseAll();soActivity()})});
    soBadge();var sg=JSON.stringify([j,SOF.act]);if(sg!==SOF.sig){SOF.sig=sg;if(cur==="friends"&&!document.querySelector("#app>.sover"))soPaint();if($("sact"))soActPaint()}
    if(cb)cb()})}
function soCloseAll(){Array.prototype.forEach.call(document.querySelectorAll("#app>.sover"),function(o){if(o.id==="schat")soChatClose();else o.remove()});closeSheet()}
function soPrev(l,f){if(!l)return tr("Sag Hallo");var k=l.kind;
  return k==="photo"?"📷 "+tr("Foto"):k==="voice"?"🎤 "+tr("Sprachnachricht"):k==="weather"?"☀️ "+tr("Wetter-Tipp"):k==="outfit"?"👕 "+tr("Outfit"):k==="flash"?tr(l.mine?(l.read?"Flash geöffnet":"Flash gesendet"):"Neuer Flash"):k==="deleted"?tr("Nachricht gelöscht"):l.body}
function soStatus(f){var l=f.lm;if(f.typing)return{t:tr("schreibt gerade …"),cls:"typing"};if(f.newFlash)return{t:tr("Neuer Flash"),un:1};
  if(!l)return{t:tr("Sag Hallo")};var body=soPrev(l,f);
  if(l.mine&&l.kind!=="flash"&&l.kind!=="deleted")return{t:tr("Du")+": "+body,st:tr(l.read?"gesehen":"gesendet")};
  return{t:body,un:f.newText>0}}
/* ---------- Chats-Seite ---------- */
function soPaint(){var v=$("v-friends");if(!v)return;var fo=document.activeElement&&document.activeElement.id==="sq2";v.textContent="";
  var h=el("div","chead2");h.appendChild(el("h2","","Chats"));var acts=el("div","hacts");
  acts.appendChild(soIco("addUser","Freunde hinzufügen",function(){soAdd("")}));
  var bl=soIco("bell","Aktivität",soActivity);var n=soActN();if(n){var dt=el("span","hdot");dt.textContent=n>9?"9+":n;bl.appendChild(dt)}acts.appendChild(bl);h.appendChild(acts);v.appendChild(h);
  if(!SRV||!soOn()){var c=el("div","scard");c.appendChild(el("b","","Chat und Flash brauchen den Server"));c.appendChild(el("p","","Öffne die App über deinen Online-Link und melde dich an. Dann kannst du Freunde finden, schreiben und Flashes schicken."));v.appendChild(c);return}
  if(!prof.user)v.appendChild(soNote("user","Wähle deinen Benutzernamen","Damit finden dich deine Freunde und können dich hinzufügen.","Wählen",function(){soUserSheet(soPaint)}));
  else soPushCard(v);
  var sb=el("label","ssearch");sb.innerHTML=soSvg(SOI.search);var si=el("input");si.type="search";si.id="sq2";si.placeholder=tr("In Freunden suchen");si.setAttribute("aria-label",tr("In Freunden suchen"));si.autocomplete="off";si.value=SOF.q;
  si.oninput=function(){SOF.q=si.value;soListPaint()};sb.appendChild(si);v.appendChild(sb);
  var row=el("div","srow2 noswipe");row.id="srow2";var me=el("button","stb2");me.type="button";var mw=soAv(soMe(),62);
  if(SOF.my.n)mw.classList.add("hasst","mine");else{var pl=el("span","splus");pl.innerHTML=soSvg(SOI.plus);mw.appendChild(pl)}me.appendChild(mw);me.appendChild(el("small","",SOF.my.n?"Deine Story":"Deine Story"));
  me.onclick=function(){if(SOF.my.n)soStory(soMe(),true);else soCam(null,true)};row.appendChild(me);
  SOF.friends.filter(function(f){return f.story}).sort(function(a,b){return(b.story.unseen?1:0)-(a.story.unseen?1:0)}).forEach(function(f){var b=el("button","stb2"+(f.story.unseen?" un":""));b.type="button";var a=soAv(f,62);a.classList.add(f.story.unseen?"hasst":"seenst");b.appendChild(a);var s=el("small");s.textContent=soNm(f);b.appendChild(s);b.onclick=function(){soStory(f)};row.appendChild(b)});
  v.appendChild(row);var L=el("div","clist2");L.id="clist2";v.appendChild(L);soListPaint();if(fo){si.focus();try{si.setSelectionRange(si.value.length,si.value.length)}catch(e){}}}
function soNote(ic,title,text,btn,fn,close){var c=el("div","ncard");var i=el("span","nic");i.innerHTML=soSvg(SOI[ic]);c.appendChild(i);var t=el("div","sti");t.appendChild(el("b","",title));t.appendChild(el("small","",text));c.appendChild(t);
  var b=el("button","fbtn",btn);b.type="button";b.onclick=fn;c.appendChild(b);if(close){var x=el("button","nx");x.type="button";x.setAttribute("aria-label",tr("Schließen"));x.innerHTML=soSvg(SOI.x);x.onclick=close;c.appendChild(x)}return c}
function soListPaint(){var L=$("clist2");if(!L)return;L.textContent="";var q=SOF.q.trim().toLowerCase().replace(/^@/,"");var row=$("srow2");if(row)row.classList.toggle("hidden",!!q);
  if(!SOF.friends.length){var e=el("div","cempty2");e.innerHTML=soSvg(SOI.msg);e.appendChild(el("b","","Hier erscheinen deine Chats"));e.appendChild(el("p","","Füge Freunde über ihren Benutzernamen hinzu oder teile deinen Einladungslink."));
    var b1=el("button","btn ink","Freunde hinzufügen");b1.type="button";b1.onclick=function(){soAdd("")};e.appendChild(b1);var b2=el("button","btn","Einladungslink teilen");b2.type="button";b2.onclick=soShareMe;e.appendChild(b2);L.appendChild(e);return}
  var list=SOF.friends.filter(function(f){return!q||(soFull(f)+" "+soNm(f)+" "+(f.user||"")).toLowerCase().indexOf(q)>=0});
  list.sort(function(a,b){var x=a.lm?new Date(a.lm.at).getTime():0,y=b.lm?new Date(b.lm.at).getTime():0;return y-x||soNm(a).localeCompare(soNm(b))});
  list.forEach(function(f){L.appendChild(soRow(f))});
  if(q&&!list.length){var n=el("div","cempty2 small");n.appendChild(el("p","","Keine Freunde gefunden."));var b=el("button","btn","In ganz LOOK GOOD suchen");b.type="button";b.onclick=function(){soAdd(SOF.q)};n.appendChild(b);L.appendChild(n)}}
function soRow(f){var un=f.newFlash+f.newText,r=el("div","crow"+(un?" un":""));
  var ab=el("button","cav2");ab.type="button";ab.setAttribute("aria-label",tr("Profil ansehen"));var av=soAv(f,54);if(f.story&&f.story.unseen)av.classList.add("hasst");ab.appendChild(av);ab.onclick=function(){soProfile(f.id,f)};r.appendChild(ab);
  var m=el("button","cmain");m.type="button";var tp=el("span","ctop2");var nb=el("b");nb.textContent=soNm(f);tp.appendChild(nb);
  if(f.muted){var mi=el("span","cmute");mi.innerHTML=soSvg(SOI.bellOff);tp.appendChild(mi)}var tm=el("small","ctime");tm.textContent=f.lm?soWhen(f.lm.at):"";tp.appendChild(tm);m.appendChild(tp);
  var bt=el("span","cbot2");var s=soStatus(f),pv=el("span","cpv"+(s.cls?" "+s.cls:""));pv.textContent=s.t;bt.appendChild(pv);if(s.st){var a=el("span","cstate");a.textContent=s.st;bt.appendChild(a)}
  if(un){var c=el("span","cun"+(f.muted?" m":""));c.textContent=f.newFlash&&!f.newText?"":un>99?"99+":un;if(f.newFlash&&!f.newText)c.classList.add("dot");bt.appendChild(c)}m.appendChild(bt);
  m.onclick=function(){f.newFlash?soOpenFlashes(f):soChat(f)};soLong(m,function(){soRowMenu(f)});r.appendChild(m);return r}
function soRowMenu(f){menu(soNm(f),"",[{t:"Profil ansehen",fn:function(){soProfile(f.id,f)}},{t:f.muted?"Stummschaltung aufheben":"Stummschalten",fn:function(){soMute(f,!f.muted)}},
  {t:"Chat leeren",fn:function(){soClear(f)}},{t:"Blockieren",fn:function(){soBlock(f)}}])}
function soMute(u,on,after){soApi("/api/chat/"+u.id+"/mute","POST",{on:on}).then(function(j){if(j.status!==200)return say("Keine Verbindung zum Server. Versuch es gleich noch mal.");
  u.muted=on;say(on?"Stummgeschaltet. Du bekommst keine Benachrichtigungen mehr aus diesem Chat.":"Benachrichtigungen sind wieder an.");soInbox();if(after)after()})}
function soClear(u,after){soConfirm(tr("Chat mit # leeren?").replace("#",soNm(u)),tr("Die Nachrichten verschwinden nur bei dir."),"Chat leeren",function(){soApi("/api/chat/"+u.id+"/clear","POST",{}).then(function(){say("Chat geleert");CH.sig="";if(CH.u&&CH.u.id===u.id)soChatPoll(true);soInbox();if(after)after()})})}
function soBlock(u,after){soConfirm(tr("# blockieren?").replace("#",soNm(u)),tr("Ihr seid dann keine Freunde mehr. # kann dich nicht mehr finden und dir nicht mehr schreiben.").replace("#",soNm(u)),"Blockieren",function(){
  soApi("/api/blocks","POST",{id:u.id}).then(function(){say(tr("# ist blockiert.").replace("#",soNm(u)));soCloseAll();soInbox(soPaint);if(after)after()})})}
function soRemove(u,after){soConfirm(tr("# als Freund entfernen?").replace("#",soNm(u)),"","Entfernen",function(){soApi("/api/friends/"+u.id,"DELETE").then(function(){soCloseAll();soInbox(soPaint);if(after)after()})})}
var REASONS=["Spam","Belästigung oder Mobbing","Unangemessene Inhalte","Falsches Profil","Etwas anderes"];
function soReport(u,msgId){menu(tr("# melden").replace("#",soNm(u)),tr("Warum meldest du das? Die Person erfährt nicht, wer sie gemeldet hat."),REASONS.map(function(r){return{t:r,fn:function(){
  soApi("/api/reports","POST",{user:u.id,msg:msgId||"",reason:r}).then(function(j){if(j.status!==200)return say("Keine Verbindung zum Server. Versuch es gleich noch mal.");
    setTimeout(function(){menu("Danke für deine Meldung","Wir prüfen sie. Möchtest du die Person auch blockieren?",[{t:"Blockieren",fn:function(){soBlock(u)}}])},250)})}}}))}
/* ---------- Aktivität (Glocke): Anfragen + angenommene Anfragen ---------- */
function soActivity(){var o=soOver("sact"),top=el("div","otop");top.appendChild(soBack(function(){o.remove();soPaint()}));top.appendChild(el("b","","Aktivität"));o.appendChild(top);
  var L=el("div","slist2");L.id="sactl";o.appendChild(L);soActPaint();soApi("/api/activity").then(function(a){if(a.status===200){SOF.act=a;ls("lg_actseen",Date.now());soActPaint();soBadge()}})}
function soActPaint(){var L=$("sactl");if(!L)return;L.textContent="";var A=SOF.act||{incoming:SOF.incoming,accepted:[]},inc=A.incoming||[];
  if(inc.length){L.appendChild(el("h4","sh2","Freundschaftsanfragen"));inc.forEach(function(u){var r=el("div","arow");var ab=el("button","cav2");ab.type="button";ab.appendChild(soAv(u,48));ab.onclick=function(){soProfile(u.id,u)};r.appendChild(ab);
    var t=el("div","sti");var b=el("b");b.textContent=soFull(u);t.appendChild(b);var sm=el("small");sm.textContent=(u.user?"@"+u.user+" · ":"")+(u.at?soAgo(u.at):"");t.appendChild(sm);r.appendChild(t);
    var ok=el("button","fbtn","Annehmen");ok.type="button";ok.onclick=function(){ok.disabled=true;soApi("/api/friends/accept","POST",{from:u.id}).then(function(){say(tr("Du und # seid jetzt Freunde.").replace("#",soNm(u)));soRefreshAct()})};
    var no=el("button","fbtn ghost","Ablehnen");no.type="button";no.onclick=function(){no.disabled=true;soApi("/api/friends/decline","POST",{from:u.id}).then(soRefreshAct)};r.appendChild(ok);r.appendChild(no);L.appendChild(r)})}
  var acc=A.accepted||[];if(acc.length){L.appendChild(el("h4","sh2","Neu"));acc.forEach(function(u){var r=el("button","arow tap");r.type="button";r.appendChild(soAv(u,48));var t=el("div","sti");var p=el("span","atx");var b=el("b");b.textContent=soNm(u);p.appendChild(b);p.appendChild(document.createTextNode(" "+tr("hat deine Anfrage angenommen.")));t.appendChild(p);
    var sm=el("small");sm.textContent=u.at?soAgo(u.at):"";t.appendChild(sm);r.appendChild(t);r.onclick=function(){soChat(u)};L.appendChild(r)})}
  if(!inc.length&&!acc.length){var e=el("div","cempty2");e.innerHTML=soSvg(SOI.bell);e.appendChild(el("b","","Keine neuen Benachrichtigungen"));e.appendChild(el("p","","Hier siehst du Freundschaftsanfragen und wer deine Anfrage angenommen hat."));L.appendChild(e)}}
function soRefreshAct(){soApi("/api/activity").then(function(a){if(a.status===200)SOF.act=a;soInbox(function(){soActPaint()});soActPaint()})}
/* ---------- Freunde hinzufügen: Suche, QR-Code, Einladungslink ---------- */
var SOS={q:"",res:[],tm:0,err:false};
function soInvite(){return location.origin+location.pathname+"?add="+encodeURIComponent(prof.user||"")}
function soShareMe(){if(!prof.user)return soUserSheet(soShareMe);var url=soInvite(),txt=tr("Füge mich auf LOOK GOOD hinzu: @#").replace("#",prof.user);
  if(navigator.share)navigator.share({title:"LOOK GOOD",text:txt,url:url}).catch(function(){});else soCopy(url,"Link kopiert")}
function soCopy(t,msg){var done=function(){say(msg||"Kopiert")};try{navigator.clipboard.writeText(t).then(done,function(){soCopyOld(t);done()})}catch(e){soCopyOld(t);done()}}
function soCopyOld(t){var a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();try{document.execCommand("copy")}catch(e){}a.remove()}
function soQR(text){try{var q=qrcode(0,"M");q.addData(text);q.make();var n=q.getModuleCount(),d="";for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))d+="M"+c+" "+r+"h1v1h-1z";
  return '<svg viewBox="-2 -2 '+(n+4)+' '+(n+4)+'" shape-rendering="crispEdges" role="img" aria-label="QR"><rect x="-2" y="-2" width="'+(n+4)+'" height="'+(n+4)+'" fill="#fff"/><path d="'+d+'" fill="#241A38"/></svg>'}catch(e){return""}}
function soAdd(q0){var o=soOver("sfr"),top=el("div","otop");top.appendChild(soBack(function(){o.remove();soInbox(soPaint)}));top.appendChild(el("b","","Freunde hinzufügen"));o.appendChild(top);
  var body=el("div","slist2");o.appendChild(body);var sb=el("label","ssearch");sb.innerHTML=soSvg(SOI.search);var i=el("input");i.type="search";i.id="sq";i.placeholder=tr("Benutzername oder Name");i.setAttribute("aria-label",tr("Benutzername oder Name"));i.autocomplete="off";i.autocapitalize="none";i.spellcheck=false;
  SOS.q=q0||"";i.value=SOS.q;i.oninput=function(){SOS.q=i.value;clearTimeout(SOS.tm);SOS.tm=setTimeout(soSearch,260)};sb.appendChild(i);body.appendChild(sb);
  var res=el("div","");res.id="sfrl";body.appendChild(res);soSearch();if(!q0)setTimeout(function(){i.focus()},80)}
function soSearch(){var q=SOS.q.trim();if(q.replace(/^@/,"").length<2){SOS.res=[];soAddPaint();return}
  soApi("/api/users/search?q="+encodeURIComponent(q)).then(function(j){if(q!==SOS.q.trim())return;SOS.res=j.users||[];SOS.err=j.status!==200;soAddPaint()})}
function soAddPaint(){var b=$("sfrl");if(!b)return;b.textContent="";var q=SOS.q.trim();
  if(q.replace(/^@/,"").length>=2){if(!SOS.res.length)b.appendChild(el("p","fine snote",SOS.err?"Keine Verbindung zum Server. Versuch es gleich noch mal.":"Niemand gefunden. Prüfe die Schreibweise oder schick deinem Freund deinen Einladungslink."));
    if(SOS.res.length>3&&!/^@/.test(q))b.appendChild(el("p","fine snote stip","Tipp: Mit dem @Benutzernamen findest du genau die richtige Person."));
    SOS.res.forEach(function(u){b.appendChild(soUserRow(u,function(){soAddPaint()}))});return}
  var c=el("div","qrcard");if(prof.user){var qr=el("div","qr");qr.innerHTML=soQR(soInvite());c.appendChild(qr);var un=el("b","qun");un.textContent="@"+prof.user;c.appendChild(un);
    c.appendChild(el("p","fine","Freunde scannen den Code mit ihrer Handy-Kamera oder öffnen deinen Link."));var bs=el("div","qbtns");
    var s1=el("button","btn ink");s1.type="button";s1.innerHTML=soSvg(SOI.share);s1.appendChild(el("span","","Link teilen"));s1.onclick=soShareMe;bs.appendChild(s1);
    var s2=el("button","btn");s2.type="button";s2.innerHTML=soSvg(SOI.copy);s2.appendChild(el("span","","Kopieren"));s2.onclick=function(){soCopy(soInvite(),"Link kopiert")};bs.appendChild(s2);c.appendChild(bs);
    var pr=el("button","link","Mein Profil ansehen");pr.type="button";pr.onclick=function(){soProfile("me")};c.appendChild(pr)}
  else{c.appendChild(el("b","","Wähle zuerst deinen Benutzernamen"));c.appendChild(el("p","fine","Dann bekommst du deinen eigenen QR-Code und Einladungslink."));var ub=el("button","btn ink","Benutzernamen wählen");ub.type="button";ub.onclick=function(){soUserSheet(soAddPaint)};c.appendChild(ub)}
  b.appendChild(c);
  soApi("/api/friends").then(function(L){if(L.status!==200||!$("sfrl")||SOS.q.trim().replace(/^@/,"").length>=2)return;
    if(L.sent.length){b.appendChild(el("h4","sh2","Gesendete Anfragen"));L.sent.forEach(function(u){u.rel="sent";b.appendChild(soUserRow(u,soAddPaint))})}
    if(L.blocked.length){b.appendChild(el("h4","sh2 blk","Blockiert"));L.blocked.forEach(function(u){u.rel="blocked";b.appendChild(soUserRow(u,soAddPaint))})}
    soApi("/api/users/suggest").then(function(G){if(G.status!==200||!(G.users||[]).length||!$("sfrl")||SOS.q.trim().replace(/^@/,"").length>=2)return;
      var bl=b.querySelector(".sh2.blk");var h=el("h4","sh2","Leute, die du kennen könntest");var box=el("div","");G.users.forEach(function(u){box.appendChild(soUserRow(u,soAddPaint))});
      if(bl){b.insertBefore(h,bl);b.insertBefore(box,bl)}else{b.appendChild(h);b.appendChild(box)}})})}
function soUserRow(u,after){var r=el("div","arow");var ab=el("button","cav2");ab.type="button";ab.appendChild(soAv(u,48));ab.onclick=function(){soProfile(u.id,u)};r.appendChild(ab);
  var t=el("button","sti tap");t.type="button";var nm=el("b");nm.textContent=soFull(u);t.appendChild(nm);var sm=el("small");sm.textContent=(u.user?"@"+u.user:(u.nick||""))+(u.mutual?" · "+(u.mutual===1?tr("1 gemeinsamer Freund"):tr("# gemeinsame Freunde").replace("#",u.mutual)):"");t.appendChild(sm);t.onclick=function(){soProfile(u.id,u)};r.appendChild(t);
  var lab={friend:"Freunde",sent:"Angefragt",incoming:"Annehmen",none:"Hinzufügen",blocked:"Entblocken"}[u.rel]||"Hinzufügen";
  var bt=el("button","fbtn"+(u.rel==="friend"||u.rel==="sent"||u.rel==="blocked"?" ghost":""),lab);bt.type="button";
  bt.onclick=function(){if(u.rel==="friend")return soChat(u);if(u.rel==="sent")return soConfirm(tr("Anfrage an # zurückziehen?").replace("#",soNm(u)),"","Zurückziehen",function(){soApi("/api/friends/"+u.id,"DELETE").then(function(){u.rel="none";after()})});
    if(u.rel==="blocked")return soApi("/api/blocks/"+u.id,"DELETE").then(function(){u.rel="none";say(tr("# ist nicht mehr blockiert.").replace("#",soNm(u)));after()});
    bt.disabled=true;soApi("/api/friends/request","POST",{to:u.id}).then(function(j){bt.disabled=false;if(j.status===200){u.rel=j.rel;if(j.rel==="friend")say(tr("Du und # seid jetzt Freunde.").replace("#",soNm(u)));else say("Anfrage gesendet");after();soInbox()}else say("Keine Verbindung zum Server. Versuch es gleich noch mal.")})};
  r.appendChild(bt);return r}
/* ---------- Profilansicht ---------- */
function soProfile(id,hint,byName){var o=soOver("sprof"),top=el("div","otop clear");top.appendChild(soBack(function(){o.remove()}));top.appendChild(el("b",""));o.appendChild(top);
  var box=el("div","pv2");o.appendChild(box);
  function act(L,lab,fn,cls,ic){var b=el("button","pli"+(cls?" "+cls:""));b.type="button";if(ic)b.innerHTML=soSvg(SOI[ic]);b.appendChild(el("span","",lab));b.onclick=fn;L.appendChild(b)}
  function paint(u){box.textContent="";var me=u.rel==="me";var av=soAv(me?soMe():u,112);box.appendChild(av);
    var nm=el("h2");nm.textContent=soFull(me?soMe():u);box.appendChild(nm);if(u.user){var un=el("p","puser2");un.textContent="@"+u.user;box.appendChild(un)}
    if(u.nick&&u.first&&u.nick!==u.first){var nk=el("p","pnick");nk.textContent=tr("Spitzname")+": "+u.nick;box.appendChild(nk)}
    if(u.bio){var bi=el("p","pbio");bi.textContent=u.bio;box.appendChild(bi)}
    if(u.rel==="friend"&&u.since){var sn=el("small","psince");sn.textContent=tr("Befreundet seit #").replace("#",new Date(u.since).toLocaleDateString(SOL[li()]||undefined,{month:"long",year:"numeric"}));box.appendChild(sn)}
    var A=el("div","pacts");function btn(lab,fn,ink,dis){var b=el("button","btn"+(ink?" ink":""),lab);b.type="button";b.onclick=fn;if(dis)b.disabled=true;A.appendChild(b);return b}
    var rq=function(){soApi("/api/friends/request","POST",{to:u.id}).then(function(j){if(j.status===200){u.rel=j.rel;if(j.rel==="friend")u.since=new Date().toISOString();paint(u);soInbox()}})};
    if(me){btn("Profil bearbeiten",function(){soEditMe(function(){paint(Object.assign(soMe(),{}))})},true);btn("Profil teilen",soShareMe)}
    else if(u.rel==="friend"){btn("Nachricht",function(){o.remove();soChat(u)},true);btn(u.muted?"Stumm aus":"Stummschalten",function(){soMute(u,!u.muted,function(){paint(u)})})}
    else if(u.rel==="sent"){btn("Angefragt",null,false,true);btn("Zurückziehen",function(){soApi("/api/friends/"+u.id,"DELETE").then(function(){u.rel="none";paint(u)})})}
    else if(u.rel==="incoming"){btn("Annehmen",function(){soApi("/api/friends/accept","POST",{from:u.id}).then(function(){u.rel="friend";u.since=new Date().toISOString();paint(u);soInbox()})},true);btn("Ablehnen",function(){soApi("/api/friends/decline","POST",{from:u.id}).then(function(){u.rel="none";paint(u);soInbox()})})}
    else if(u.rel==="blocked"){btn("Entblocken",function(){soApi("/api/blocks/"+u.id,"DELETE").then(function(){u.rel="none";paint(u)})})}
    else if(u.rel==="none"){btn("Als Freund hinzufügen",rq,true)}
    if(u.rel)box.appendChild(A);
    if(!me&&u.rel&&u.rel!=="blocked"){var L=el("div","plist");if(u.rel==="friend"){act(L,"Chat leeren",function(){soClear(u)},"","trash");act(L,"Freund entfernen",function(){soRemove(u)},"","user")}
      act(L,"Blockieren",function(){soBlock(u)},"warn","block");act(L,"Melden",function(){soReport(u)},"warn","flag");box.appendChild(L)}}
  if(id==="me"){paint(soMe());return}
  if(hint)paint(Object.assign({},hint,{rel:hint.rel||""}));
  soApi(byName?"/api/users/by/"+encodeURIComponent(id):"/api/users/"+id+"/profile").then(function(j){if(!$("sprof"))return;if(j.status===200)paint(j.user);else{box.textContent="";var e=el("div","cempty2");e.appendChild(el("b","","Profil nicht gefunden"));e.appendChild(el("p","","Vielleicht hat die Person ihren Benutzernamen geändert."));box.appendChild(e)}})}
/* eigenes Profil bearbeiten: Foto, Spitzname, Benutzername, Bio */
function soEditMe(after){panel.className="panel";sheet.classList.remove("wsh");panel.textContent="";panel.appendChild(el("h3","","Profil bearbeiten"));
  var ph=el("button","pephoto");ph.type="button";ph.appendChild(soAv(soMe(),84));ph.appendChild(el("span","","Foto ändern"));ph.onclick=function(){closeSheet();$("pfile").click()};panel.appendChild(ph);
  var l1=el("label","fl");l1.appendChild(el("small","","Spitzname"));var ni=el("input");ni.type="text";ni.maxLength=20;ni.value=prof.nick||"";l1.appendChild(ni);panel.appendChild(l1);
  var l2=el("label","fl");l2.appendChild(el("small","","Benutzername"));var f=unField(prof.user||"");l2.appendChild(f.wrap);panel.appendChild(l2);var st=el("p","unst");panel.appendChild(st);var uok=true;
  var l3=el("label","fl");l3.appendChild(el("small","","Über mich"));var bi=document.createElement("textarea");bi.maxLength=150;bi.rows=3;bi.value=prof.bio||"";bi.className="pbioin";l3.appendChild(bi);var cnt=el("small","cnt");l3.appendChild(cnt);panel.appendChild(l3);
  function c(){cnt.textContent=bi.value.length+"/150"}bi.oninput=c;c();
  var er=el("p","err");panel.appendChild(er);var b=el("button","btn primary","Speichern");b.type="button";unWire(f.input,st,function(v){uok=v});
  b.onclick=function(){var nk=ni.value.trim(),u=unNorm(f.input.value),bio=bi.value.trim();if(!nk){er.textContent=tr("Gib deinen Spitznamen ein.");return}if(!uok){er.textContent=tr("Prüfe deinen Benutzernamen.");return}
    b.disabled=true;soApi("/api/me/profile","PUT",soProfData({nick:nk,user:u,bio:bio})).then(function(j){b.disabled=false;
      if(j.status===200){prof.nick=nk;prof.user=u;prof.bio=bio;saveProf();soPS="";paintProf();closeSheet();say("Profil gespeichert");if(after)after()}
      else er.textContent=tr(j.status===409?"Schon vergeben. Versuch einen anderen.":"Keine Verbindung zum Server. Versuch es gleich noch mal.")})};
  panel.appendChild(b);var cc=el("button","link","Abbrechen");cc.type="button";cc.onclick=closeSheet;panel.appendChild(cc);sheet.classList.remove("hidden")}
/* ---------- Banner in der App ---------- */
var BAN={t:0};
function soBanner(u,text,fn){var b=$("nban");if(!b){b=el("div","nban");b.id="nban";b.setAttribute("role","status");document.body.appendChild(b)}b.textContent="";
  b.appendChild(soAv(u,40));var t=el("div","sti");var n=el("b");n.textContent=soNm(u);t.appendChild(n);var s=el("small");s.textContent=text;t.appendChild(s);b.appendChild(t);
  b.onclick=function(){b.classList.remove("show");if(fn)fn()};var y0=0;b.onpointerdown=function(e){y0=e.clientY};b.onpointerup=function(e){if(y0-e.clientY>20){b.classList.remove("show")}};
  requestAnimationFrame(function(){b.classList.add("show")});clearTimeout(BAN.t);BAN.t=setTimeout(function(){b.classList.remove("show")},4200)}
/* ---------- 1-zu-1-Chat ---------- */
var CH={u:null,sig:"",tm:0,typedAt:0,msgs:[],typing:false,stick:true,reply:null,muted:false};
function soChat(u){CH.u=u;CH.sig="";CH.msgs=[];CH.typing=false;CH.reply=null;CH.muted=!!u.muted;var o=soOver("schat");
  var top=el("div","otop chtop");top.appendChild(soBack(soChatClose));var hb=el("button","chwho");hb.type="button";hb.setAttribute("aria-label",tr("Profil ansehen"));hb.appendChild(soAv(u,38));
  var t=el("div","sti");var n=el("b");n.textContent=soNm(u);t.appendChild(n);var st=el("small");st.id="chst";t.appendChild(st);hb.appendChild(t);hb.onclick=function(){soProfile(u.id,u)};top.appendChild(hb);
  var mo=soIco("more","Mehr",function(){soChatMenu(u)},"sm");top.appendChild(mo);o.appendChild(top);soChatSub();
  var L=el("div","clist mlist");L.id="clist";L.onscroll=function(){CH.stick=L.scrollHeight-L.scrollTop-L.clientHeight<80;var d=$("cdown");if(d)d.classList.toggle("hidden",CH.stick)};o.appendChild(L);
  var dn=el("button","cdown hidden");dn.id="cdown";dn.type="button";dn.setAttribute("aria-label",tr("Nach unten"));dn.innerHTML=soSvg(SOI.down);dn.onclick=function(){L.scrollTo({top:L.scrollHeight,behavior:"smooth"})};o.appendChild(dn);
  var rb=el("div","creply hidden");rb.id="creply";o.appendChild(rb);
  var bar=el("div","cbar2");
  var cam=el("button","cround cam");cam.type="button";cam.setAttribute("aria-label",tr("Flash senden"));cam.innerHTML=soSvg(SOI.cam);cam.onclick=function(){soCam(u)};bar.appendChild(cam);
  var pl=el("button","cround");pl.type="button";pl.setAttribute("aria-label",tr("Anhang"));pl.innerHTML=soSvg(SOI.plus);pl.onclick=soPlus;bar.appendChild(pl);
  var inp=document.createElement("textarea");inp.rows=1;inp.className="cin2";inp.id="cin2";inp.placeholder=tr("Nachricht");inp.setAttribute("aria-label",tr("Nachricht"));inp.setAttribute("enterkeyhint","send");bar.appendChild(inp);
  var mic=el("button","cround mic");mic.type="button";mic.id="cmic2";mic.setAttribute("aria-label",tr("Sprachnachricht: gedrückt halten"));mic.innerHTML=soSvg(SOI.mic);bar.appendChild(mic);
  var sd=el("button","cround send hidden");sd.type="button";sd.id="csd2";sd.setAttribute("aria-label",tr("Senden"));sd.innerHTML=soSvg(SOI.send);bar.appendChild(sd);o.appendChild(bar);
  function grow(){inp.style.height="auto";inp.style.height=Math.min(inp.scrollHeight,124)+"px"}
  function upd(){var has=!!inp.value.trim();sd.classList.toggle("hidden",!has);mic.classList.toggle("hidden",has);grow()}
  inp.oninput=function(){upd();if(Date.now()-CH.typedAt>2500){CH.typedAt=Date.now();soApi("/api/typing","POST",{to:u.id})}};
  function go(){var v=inp.value.trim();if(!v)return;inp.value="";upd();soSendText(v);inp.focus()}
  sd.onclick=go;inp.onkeydown=function(e){if(e.key==="Enter"&&!e.shiftKey&&!matchMedia("(pointer:coarse)").matches){e.preventDefault();go()}};soVoice(mic);
  soChatPoll(true);clearInterval(CH.tm);CH.tm=setInterval(function(){soChatPoll(false)},1400)}
function soChatSub(){var st=$("chst");if(!st||!CH.u)return;st.textContent="";st.className="";
  if(CH.typing){st.textContent=tr("schreibt gerade …");st.className="typing";return}
  if(CH.muted){var m=el("span","cmute");m.innerHTML=soSvg(SOI.bellOff);st.appendChild(m)}st.appendChild(document.createTextNode(CH.u.user?"@"+CH.u.user:""))}
function soChatMenu(u){menu(soNm(u),"",[{t:"Profil ansehen",fn:function(){soProfile(u.id,u)}},{t:CH.muted?"Stummschaltung aufheben":"Stummschalten",fn:function(){soMute(u,!CH.muted,function(){CH.muted=!CH.muted;soChatSub()})}},
  {t:"Outfit teilen",fn:soOutfit},{t:"Chat leeren",fn:function(){soClear(u)}},{t:"Blockieren",fn:function(){soBlock(u)}},{t:"Melden",fn:function(){soReport(u)}}])}
function soChatClose(){clearInterval(CH.tm);var o=$("schat");if(o)o.remove();CH.u=null;soInbox(soPaint)}
function soChatPoll(first){if(!CH.u||!soOn()||document.hidden&&!first)return;var id=CH.u.id;
  soApi("/api/chat/"+id+"?open=1").then(function(j){if(!CH.u||CH.u.id!==id)return;if(j.status===403){soChatClose();return}if(j.status!==200)return;
    var sg=JSON.stringify([j.messages,j.typing]);var ty=!!j.typing;if(ty!==CH.typing||CH.muted!==!!j.muted){CH.typing=ty;CH.muted=!!j.muted;soChatSub()}
    if(sg===CH.sig)return;CH.sig=sg;CH.msgs=j.messages;soChatPaint()})}
function soGap(a,b){return!a||!b||a.mine!==b.mine||new Date(b.at)-new Date(a.at)>5*60e3||new Date(a.at).toDateString()!==new Date(b.at).toDateString()||a.kind==="flash"||b.kind==="flash"}
function soChatPaint(){var L=$("clist");if(!L)return;var keep=L.scrollTop,old=L.scrollHeight;L.textContent="";var day="",lastMine=-1,M=CH.msgs;
  M.forEach(function(m,i){if(m.mine&&m.kind!=="deleted")lastMine=i});
  if(!M.length){var e=el("div","cempty2 chat");e.appendChild(soAv(CH.u,72));var b=el("b");b.textContent=soFull(CH.u);e.appendChild(b);e.appendChild(el("p","","Schreib die erste Nachricht oder schick einen Flash."));L.appendChild(e)}
  M.forEach(function(m,i){var d=new Date(m.at).toDateString();if(d!==day){day=d;L.appendChild(el("div","cday2",soDay(m.at)))}
    var top=soGap(M[i-1],m),end=soGap(m,M[i+1]);L.appendChild(soBubble(m,top&&end?"solo":top?"gtop":end?"gend":"gmid",i===lastMine))});
  if(CH.typing){var t=el("div","mrow them solo");var tb=el("div","mb typing2");tb.innerHTML="<i></i><i></i><i></i>";t.appendChild(tb);L.appendChild(t)}
  if(CH.stick)L.scrollTop=L.scrollHeight;else L.scrollTop=keep}
function soMedia(id,cb){if(SOMED[id])return cb(SOMED[id]);soApi("/api/media/"+id).then(function(j){if(j.status===200&&j.data){SOMED[id]=j.data;cb(j.data)}})}
function soFind(id){for(var i=0;i<CH.msgs.length;i++)if(CH.msgs[i].id===String(id))return CH.msgs[i];return null}
function soSnip(m){return m.kind==="text"?m.body:m.kind==="photo"?"📷 "+tr("Foto"):m.kind==="voice"?"🎤 "+tr("Sprachnachricht"):m.kind==="outfit"?"👕 "+tr("Outfit"):m.kind==="weather"?"☀️ "+tr("Wetter-Tipp"):m.kind==="deleted"?tr("Nachricht gelöscht"):tr("Flash")}
function soBubble(m,pos,isLast){var row=el("div","mrow "+(m.mine?"me":"them")+" "+pos);row.dataset.id=m.id;var b=el("div","mb");row.appendChild(b);if(m.saved)b.classList.add("saved");
  var rp=m.meta&&m.meta.reply;if(rp){var q=el("button","mq");q.type="button";
    if(rp.kind==="story"&&!rp.id){q.appendChild(el("b","","Story"));var sm0=el("span");sm0.textContent=tr(m.mine?"Antwort auf eine Story":"Antwort auf deine Story");q.appendChild(sm0)}
    else{var orig=soFind(rp.id),who=el("b");who.textContent=rp.from===prof.uid||(orig&&orig.mine)?tr("Du"):soNm(CH.u);q.appendChild(who);var sn=el("span");sn.textContent=orig?soSnip(orig):rp.kind==="text"?rp.text:soSnip({kind:rp.kind});q.appendChild(sn);
      q.onclick=function(){var t=document.querySelector('.mrow[data-id="'+rp.id+'"]');if(t){t.scrollIntoView({block:"center",behavior:"smooth"});t.classList.remove("hl");void t.offsetWidth;t.classList.add("hl")}}}
    b.appendChild(q)}
  if(m.kind==="text"){var tx=el("span","mt");tx.textContent=m.body;b.appendChild(tx);if(/^\p{Extended_Pictographic}{1,3}$/u.test((m.body||"").replace(/\s|️|‍/g,"")))b.classList.add("big")}
  else if(m.kind==="deleted"){b.classList.add("del");b.textContent=tr(m.mine?"Du hast diese Nachricht gelöscht":"Diese Nachricht wurde gelöscht")}
  else if(m.kind==="flash"){b.classList.add("fl");var gone=m.media==="";var open=!m.mine&&!m.read&&!gone;if(open)b.classList.add("new");
    var ic=el("span","sic");ic.innerHTML=soSvg(SOI.flash);b.appendChild(ic);var lb=el("span");lb.textContent=m.mine?tr(m.read?"Flash geöffnet":"Flash gesendet"):tr(open?"Neuer Flash · zum Ansehen tippen":"Flash geöffnet");b.appendChild(lb);
    if(open)b.onclick=function(){soOpenFlashes(CH.u)}}
  else if(m.kind==="photo"){b.classList.add("img");var im=document.createElement("img");im.alt=tr("Foto");b.appendChild(im);soMedia(m.media,function(d){im.src=d;im.onclick=function(){soShowImg(d)}})}
  else if(m.kind==="outfit"){b.classList.add("ofit2");var oi=document.createElement("img");oi.alt=tr("Outfit");b.appendChild(oi);soMedia(m.media,function(d){oi.src=d;oi.onclick=function(){soShowImg(d)}});var o=(m.meta&&m.meta.o)||{};
    b.appendChild(el("p","oft",m.mine?"Mein Outfit":"Outfit"));if(o.names&&o.names.length){var on=el("p","ofn");on.textContent=o.names.map(function(x){return tr(x)}).join(" · ");b.appendChild(on)}
    if(o.city){var ow=el("p","ofw");ow.textContent=o.city+(o.temp?" · "+o.temp+"°":"");b.appendChild(ow)}}
  else if(m.kind==="voice"){b.classList.add("voice");var pb=el("button","vplay");pb.type="button";pb.setAttribute("aria-label",tr("Abspielen"));pb.innerHTML='<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>';var bars=el("span","vbars");for(var k=0;k<22;k++){var bi=document.createElement("i");bi.style.height=(28+Math.abs(Math.sin(k*1.7+(+m.id||1)))*72)+"%";bars.appendChild(bi)}
    var sc=el("small");sc.textContent=soDur((m.meta&&m.meta.sec)||0);var au=null;pb.onclick=function(){soMedia(m.media,function(d){if(au&&!au.paused){au.pause();row.classList.remove("playing");return}au=au||new Audio(d);row.classList.add("playing");au.onended=function(){row.classList.remove("playing")};au.play().catch(function(){row.classList.remove("playing")})})};b.appendChild(pb);b.appendChild(bars);b.appendChild(sc)}
  else if(m.kind==="weather"){b.classList.add("ofit");var w=(m.meta&&m.meta.w)||{};var p1=el("p");p1.textContent=(w.city||"")+" · "+(w.temp||"")+"°";b.appendChild(p1);var s1=el("small");s1.textContent=w.cond||"";b.appendChild(s1);if(w.tip){var s2=el("span");s2.textContent=w.tip;b.appendChild(s2)}}
  if((pos==="solo"||pos==="gend")&&m.kind!=="deleted"){var mt=el("span","mtime");mt.textContent=soTime(m.at)+(m.saved?" · "+tr("gespeichert"):"");b.appendChild(mt)}
  if(m.rx&&m.rx.length){var g={};m.rx.forEach(function(r){g[r.e]=(g[r.e]||0)+1});var rx=el("button","mrx");rx.type="button";rx.setAttribute("aria-label",tr("Reaktionen"));
    Object.keys(g).forEach(function(e){rx.appendChild(document.createTextNode(e+(g[e]>1?g[e]:"")))});var mineR=m.rx.filter(function(r){return r.mine})[0];if(mineR)rx.classList.add("mine");rx.onclick=function(){if(mineR)soReact(m,mineR.e);else soMsgActions(m)};row.appendChild(rx)}
  if(m.mine&&isLast&&m.kind!=="flash"){var se=el("small","mseen");se.textContent=tr(m.read?"gesehen":"gesendet");row.appendChild(se)}
  if(m.kind!=="deleted"){soLong(b,function(){soMsgActions(m)});soSwipe(row,b,m)}
  return row}
function soDur(s){s=Math.round(s);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
/* nach rechts wischen = antworten */
function soSwipe(row,b,m){if(m.kind==="flash")return;var x0=null,y0=0,dx=0,rtl=document.documentElement.dir==="rtl";
  row.addEventListener("pointerdown",function(e){if(e.pointerType==="mouse")return;x0=e.clientX;y0=e.clientY;dx=0});
  row.addEventListener("pointermove",function(e){if(x0===null)return;var d=(e.clientX-x0)*(rtl?-1:1);if(Math.abs(e.clientY-y0)>Math.abs(d)&&Math.abs(d)<12){x0=null;b.style.transform="";return}dx=Math.max(0,Math.min(72,d));b.style.transform=dx?"translateX("+(rtl?-dx:dx)+"px)":"";row.classList.toggle("swr",dx>56)});
  function end(){if(x0===null)return;x0=null;b.style.transform="";row.classList.remove("swr");if(dx>56)soSetReply(m);dx=0}
  row.addEventListener("pointerup",end);row.addEventListener("pointercancel",end)}
function soSetReply(m){CH.reply=m;var rb=$("creply");if(!rb)return;rb.textContent="";var q=el("div","rq");var b=el("b");b.textContent=m.mine?tr("Antwort an dich selbst"):tr("Antwort an #").replace("#",soNm(CH.u));q.appendChild(b);var s=el("span");s.textContent=soSnip(m);q.appendChild(s);rb.appendChild(q);
  var x=el("button","nx");x.type="button";x.setAttribute("aria-label",tr("Abbrechen"));x.innerHTML=soSvg(SOI.x);x.onclick=soNoReply;rb.appendChild(x);rb.classList.remove("hidden");var i=$("cin2");if(i)i.focus()}
function soNoReply(){CH.reply=null;var rb=$("creply");if(rb){rb.classList.add("hidden");rb.textContent=""}}
function soMsgActions(m){if(m.kind==="deleted")return;panel.className="panel msheet";sheet.classList.remove("wsh");panel.textContent="";
  if(m.kind!=="flash"){var er=el("div","erow");var mine=(m.rx||[]).filter(function(r){return r.mine})[0];RX.forEach(function(e){var b=el("button");b.type="button";b.textContent=e;b.setAttribute("aria-label",e);if(mine&&mine.e===e)b.classList.add("on");b.onclick=function(){closeSheet();soReact(m,e)};er.appendChild(b)});panel.appendChild(er)}
  var L=el("div","mlist2");function it(lab,ic,fn,cls){var b=el("button","mact"+(cls?" "+cls:""));b.type="button";b.innerHTML=soSvg(SOI[ic]);b.appendChild(el("span","",lab));b.onclick=function(){closeSheet();fn()};L.appendChild(b)}
  if(m.kind!=="flash")it("Antworten","reply",function(){soSetReply(m)});
  if(m.kind==="text")it("Kopieren","copy",function(){soCopy(m.body,"Kopiert")});
  if(m.kind!=="flash")it(m.saved?"Nicht mehr speichern":"Im Chat speichern","save",function(){soApi("/api/messages/"+m.id+"/save","POST",{}).then(function(){CH.sig="";soChatPoll(true)})});
  if(m.mine)it(m.kind==="flash"?"Löschen":"Für alle löschen","trash",function(){soConfirm(m.kind==="flash"?"Flash löschen?":"Für alle löschen?",m.kind==="flash"?"":"Die Nachricht verschwindet bei dir und bei deinem Freund.","Löschen",function(){soApi("/api/messages/"+m.id,"DELETE").then(function(){CH.sig="";soChatPoll(true)})})},"warn");
  else it("Melden","flag",function(){soReport(CH.u,m.id)},"warn");
  panel.appendChild(L);var c=el("button","link","Abbrechen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")}
function soReact(m,e){var mine=(m.rx||[]).filter(function(r){return r.mine})[0];m.rx=(m.rx||[]).filter(function(r){return!r.mine});if(!mine||mine.e!==e)m.rx.push({e:e,mine:true});soChatPaint();
  soApi("/api/messages/"+m.id+"/react","POST",{emoji:e}).then(function(){CH.sig="";soChatPoll(true)})}
function soShowImg(d){var o=soOver("simg");o.className="sover dark";var im=document.createElement("img");im.src=d;im.alt="";im.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain";o.appendChild(im);
  var x=el("button","cglass vx");x.type="button";x.innerHTML=soSvg(SOI.x);x.setAttribute("aria-label",tr("Schließen"));o.appendChild(x);o.onclick=function(){o.remove()}}
function soSendText(v){if(!CH.u)return;var rp=CH.reply,meta=rp?{reply:{id:rp.id,kind:rp.kind,text:rp.kind==="text"?rp.body:"",from:rp.mine?prof.uid:CH.u.id}}:{};soNoReply();
  var tmp={id:"t"+Date.now(),mine:true,kind:"text",body:v,at:new Date().toISOString(),read:false,saved:false,meta:meta,rx:[]};CH.msgs.push(tmp);CH.stick=true;soChatPaint();
  soApi("/api/chat/"+CH.u.id,"POST",{kind:"text",body:v,meta:rp?{reply:{id:rp.id}}:{}}).then(function(j){if(j.status!==200)say("Nicht gesendet. Versuch es noch mal.");CH.sig="";soChatPoll(true)})}
function soSendMedia(kind,data,meta){if(!CH.u)return;var rp=CH.reply;meta=meta||{};if(rp)meta.reply={id:rp.id};soNoReply();say("Wird gesendet …");
  soApi("/api/chat/"+CH.u.id,"POST",{kind:kind,media:data,meta:meta}).then(function(j){if(j.status!==200)say("Nicht gesendet. Versuch es noch mal.");CH.sig="";CH.stick=true;soChatPoll(true)})}
function soPlus(){menu("","",[{t:"Foto aus Galerie",fn:function(){soPickFile("image/*",function(f){soCompress(f,1280).then(function(d){soSendMedia("photo",d)})})}},
  {t:"Outfit teilen",fn:soOutfit},
  {t:"Wetter-Tipp senden",fn:function(){var c=$("cName").textContent;if(!c||!soWxOk()){say("Wähle zuerst auf Home eine Stadt.");return}
    var tp=document.querySelector("#tips .d1");soApi("/api/chat/"+CH.u.id,"POST",{kind:"weather",meta:{city:c,temp:$("cTemp").textContent.replace("°",""),cond:$("cCond").textContent,tip:tp?tp.textContent:""}}).then(function(){CH.sig="";CH.stick=true;soChatPoll(true)})}}])}
/* Outfit-Karte: die Teile des aktuellen Outfits aus der Garderobe als ein Bild */
function soOutfit(){if(!CH.u)return;wdLoad().then(function(){var its=fitItems(),L=Object.keys(its).map(function(k){return its[k]}).filter(function(it){return it&&it.img}).slice(0,6);
  if(!L.length){say("Stell zuerst in der Garderobe ein Outfit zusammen.");return}
  Promise.all(L.map(function(it){return new Promise(function(res){var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=it.img})})).then(function(ims){
    var n=L.length,cols=n===1?1:n<=4?2:3,rows=Math.ceil(n/cols),W=720,cw=W/cols,ch=cw*1.1,H=Math.round(ch*rows),c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");
    g.fillStyle="#F4F1FA";g.fillRect(0,0,W,H);
    ims.forEach(function(im,i){if(!im)return;var cx=(i%cols)*cw,cy=Math.floor(i/cols)*ch,pad=cw*.1,bw=cw-pad*2,bh=ch-pad*2,s=Math.min(bw/im.width,bh/im.height);g.drawImage(im,cx+(cw-im.width*s)/2,cy+(ch-im.height*s)/2,im.width*s,im.height*s)});
    var names=L.map(function(it){return it.name||it.sub||""}),wx=soWxOk()?{city:$("cName").textContent,temp:$("cTemp").textContent.replace("°","")}:{};
    soSendMedia("outfit",c.toDataURL("image/jpeg",.86),{names:names,city:wx.city||"",temp:wx.temp||""})})})}
function soWxOk(){var w=$("wx");return!!w&&!w.classList.contains("hidden")}
function soCompress(f,max){return loadImg(f).then(function(im){var s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*s;c.height=im.height*s;c.getContext("2d").drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.82)})}
function soPickFile(acc,cb){var i=document.createElement("input");i.type="file";i.accept=acc;i.onchange=function(){if(i.files[0])cb(i.files[0])};i.click()}
function soVoice(btn){var rec=null,chunks=[],t0=0;
  function stop(send){if(rec&&rec.state==="recording"){rec._send=send;rec.stop()}btn.classList.remove("rec")}
  btn.addEventListener("pointerdown",function(e){e.preventDefault();if(!navigator.mediaDevices||!window.MediaRecorder){say("Sprachnachricht wird hier nicht unterstützt.");return}
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){chunks=[];rec=new MediaRecorder(s);rec.ondataavailable=function(ev){if(ev.data.size)chunks.push(ev.data)};
      rec.onstop=function(){s.getTracks().forEach(function(t){t.stop()});var sec=(Date.now()-t0)/1000,bl=new Blob(chunks,{type:rec.mimeType||"audio/webm"});
        if(rec._send&&sec>=.8&&bl.size){var r=new FileReader();r.onload=function(){soSendMedia("voice",r.result,{sec:sec})};r.readAsDataURL(bl)}rec=null};
      t0=Date.now();rec.start();btn.classList.add("rec")}).catch(function(){say("Mikrofon nicht erlaubt.")})});
  ["pointerup"].forEach(function(ev){btn.addEventListener(ev,function(){stop(true)})});["pointercancel","pointerleave"].forEach(function(ev){btn.addEventListener(ev,function(){stop(false)})})}
