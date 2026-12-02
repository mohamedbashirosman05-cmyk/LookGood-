/* ===== Freunde, Chat, Flash (echt über den Server, 30.11.2026) ===== */
var SOF={friends:[],incoming:[],my:{n:0,views:0},tot:0,ok:false,off:false,prevTot:-1,sig:""};
var SOL=["de-DE","en-US","fr-FR","es-ES","pt-BR","ar-SA","hi-IN","zh-CN"];
var SOP={};            // Profilfotos anderer: id -> {pv,photo}
var SOMED={};          // geladene Medien (Chatfotos, Sprachnachrichten)
function soOn(){return !!(SRV&&ls("lg_tok")&&prof.session)}
function soApi(p,m,b){return api(p,m,b).catch(function(){return{status:0}})}
function soNm(u){return u.nick||u.first||"?"}
function soFull(u){var n=((u.first||"")+" "+(u.last||"")).trim();return n||soNm(u)}
function soAv(u,s){var a=el("span","sav");a.style.setProperty("--s",s+"px");var i=el("span","savi");i.textContent=(soNm(u).charAt(0)||"?").toUpperCase();a.appendChild(i);
  if(u.id==="me"){if(prof.photo){i.textContent="";i.style.backgroundImage="url("+prof.photo+")"}return a}
  var c=SOP[u.id];function put(ph){if(ph){i.textContent="";i.style.backgroundImage="url("+ph+")"}}
  if(c&&c.pv===(u.pv||0)){put(c.photo)}else if(u.pv){soApi("/api/users/"+u.id+"/photo").then(function(j){if(j.status===200){SOP[u.id]={pv:j.pv,photo:j.photo};put(j.photo)}})}
  return a}
function soDay(t){var d=new Date(t),n=new Date(),y=new Date(n.getTime()-864e5);
  if(d.toDateString()===n.toDateString())return tr("Heute");if(d.toDateString()===y.toDateString())return tr("Gestern");return d.toLocaleDateString(SOL[li()]||undefined,{day:"numeric",month:"short"})}
function soTime(t){return new Date(t).toLocaleTimeString(SOL[li()]||undefined,{hour:"2-digit",minute:"2-digit"})}
function soWhen(t){var d=new Date(t);return d.toDateString()===new Date().toDateString()?soTime(t):soDay(t)}
function soOver(id){var o=$(id);if(o)o.remove();o=el("div","sover");o.id=id;$("app").appendChild(o);return o}
function soBack(fn){var b=el("button","back");b.type="button";b.setAttribute("aria-label",tr("Zurück"));b.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';b.onclick=fn;return b}
function soSvg(d){return '<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'}
var SOI={cam:"M4 8h3l2-3h6l2 3h3v11H4zM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",plus:"M12 5v14M5 12h14",send:"M22 2 11 13M22 2l-7 20-4-9-9-4z",x:"M6 6l12 12M18 6 6 18",users:"M16 11a3.5 3.5 0 1 0-3.5-3.5M9 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M18 14.3c2 .7 3.2 2.5 3.5 5.7",
  mic:"M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4",more:"M5 12h.01M12 12h.01M19 12h.01",img:"M4 5h16v14H4zM9 10a1.6 1.6 0 1 0 0-.01M20 16l-5-5-8 8",sun:"M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 5 5M19 19l-1.3-1.3M17.7 6.3 19 5M5 19l1.3-1.3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",flash:"M13 2 4 14h7l-1 8 9-12h-7z"};
/* ---------- Profil für die Suche an den Server melden ---------- */
var soPS="";
function soProfSync(){if(!soOn())return;var d={first:prof.name||"",last:prof.last||"",nick:prof.nick||"",photo:prof.photo||"",vis:prof.vis},sg=sig(JSON.stringify(d));if(sg===soPS)return;
  soApi("/api/me/profile","PUT",d).then(function(j){if(j.status===200)soPS=sg})}
/* ---------- Posteingang ---------- */
function soInbox(cb){if(!soOn())return;soApi("/api/inbox").then(function(j){if(j.status!==200)return;
  SOF.friends=j.friends||[];SOF.incoming=j.incoming||[];SOF.my=j.mystory||{n:0,views:0};SOF.ok=true;
  var tot=SOF.incoming.length;SOF.friends.forEach(function(f){tot+=f.newFlash+f.newText});
  if(SOF.prevTot>=0&&tot>SOF.prevTot){var nf=SOF.friends.filter(function(f){return f.newFlash+f.newText>0&&!(CH.u&&CH.u.id===f.id)})[0];
    if(nf)say(soNm(nf)+": "+tr(nf.newFlash?"Neuer Flash":"Neue Nachricht"));else if(SOF.incoming.length)say("Neue Freundschaftsanfrage")}
  SOF.prevTot=tot;SOF.tot=tot;var bd=$("sbadge");if(bd){bd.textContent=tot>99?"99+":tot;bd.classList.toggle("hidden",!tot)}
  var sg=JSON.stringify(j);if(sg!==SOF.sig){SOF.sig=sg;if(cur==="friends"&&!$("sfr")&&!$("schat"))soPaint()}
  if(cb)cb()})}
function soPaint(){var v=$("v-friends");if(!v)return;v.textContent="";
  var h=el("div","shead");h.appendChild(el("h2","","Chat"));var pb=el("button","sicon");pb.type="button";pb.setAttribute("aria-label",tr("Freunde finden"));pb.innerHTML=soSvg(SOI.users);
  if(SOF.incoming.length){var dt=el("span","dot");dt.textContent=SOF.incoming.length;pb.appendChild(dt)}pb.onclick=soFriends;h.appendChild(pb);v.appendChild(h);
  if(!SRV||!soOn()){var c=el("div","scard");c.appendChild(el("b","","Chat und Flash brauchen den Server"));c.appendChild(el("p","","Öffne die App über deinen Online-Link und melde dich an. Dann kannst du Freunde finden, schreiben und Flashes schicken."));v.appendChild(c);return}
  var any=SOF.friends.some(function(f){return f.story})||SOF.my.n;
  var row=el("div","srow noswipe");var me=el("button","stb");me.type="button";var mw=soAv({id:"me",first:prof.name,nick:prof.nick},56);
  if(SOF.my.n)mw.classList.add("hasst");else{var pl=el("span","splus","+");mw.appendChild(pl)}me.appendChild(mw);me.appendChild(el("small","",SOF.my.n?"Meine Story":"Story hinzufügen"));
  me.onclick=function(){if(SOF.my.n)soStory({id:"me",first:prof.name,nick:prof.nick},true);else soCam(null,true)};row.appendChild(me);
  SOF.friends.filter(function(f){return f.story}).forEach(function(f){var b=el("button","stb");b.type="button";var a=soAv(f,56);if(f.story.unseen)a.classList.add("hasst");b.appendChild(a);var s=el("small");s.textContent=soNm(f);b.appendChild(s);b.onclick=function(){soStory(f)};row.appendChild(b)});
  v.appendChild(row);
  if(SOF.incoming.length){v.appendChild(el("small","wlab","Anfragen"));SOF.incoming.forEach(function(u){v.appendChild(soReqRow(u))})}
  if(!SOF.friends.length){var e=el("div","scard cempty");e.appendChild(el("b","","Noch keine Freunde"));e.appendChild(el("p","","Tippe oben auf das Personen-Symbol und suche deine Freunde nach Namen."));var bt=el("button","btn primary","Freunde finden");bt.type="button";bt.onclick=soFriends;e.appendChild(bt);v.appendChild(e);return}
  var L=el("div","slist");
  SOF.friends.slice().sort(function(a,b){var x=a.lm?new Date(a.lm.at).getTime():0,y=b.lm?new Date(b.lm.at).getTime():0;return y-x||soNm(a).localeCompare(soNm(b))}).forEach(function(f){L.appendChild(soRow(f))});v.appendChild(L)}
function soStatus(f){var l=f.lm;if(f.typing)return{t:tr("schreibt gerade …"),cls:"typing"};if(f.newFlash)return{t:tr("Neuer Flash"),un:1};
  if(!l)return{t:tr("Sag Hallo")};
  if(l.kind==="flash"){return{t:l.mine?tr(l.read?"Flash geöffnet":"Flash gesendet"):tr("Flash geöffnet"),un:0}}
  var body=l.kind==="photo"?tr("Foto"):l.kind==="voice"?tr("Sprachnachricht"):l.kind==="weather"?tr("Wetter-Tipp"):l.body;
  if(l.mine)return{t:tr("Du")+": "+body,st:tr(l.read?"gesehen":"gesendet")};
  return{t:body,un:f.newText>0}}
function soRow(f){var r=el("div","srowi"+(f.newFlash+f.newText?" un":""));var b=el("button","smain");b.type="button";b.appendChild(soAv(f,52));
  var t=el("div","sti");var nb=el("b");nb.textContent=soNm(f);t.appendChild(nb);var s=soStatus(f),sm=el("small","sstat"+(s.un?" un":""));var pv=el("span","spv"+(s.cls?" "+s.cls:""));pv.textContent=s.t;sm.appendChild(pv);
  if(s.st){var a=el("span","sstate");a.textContent=s.st;sm.appendChild(a)}if(f.lm){var g=el("span","sago");g.textContent=soWhen(f.lm.at);sm.appendChild(g)}t.appendChild(sm);b.appendChild(t);
  b.onclick=function(){f.newFlash?soOpenFlashes(f):soChat(f)};r.appendChild(b);
  if(f.newFlash+f.newText)r.appendChild(el("span","sdot"));return r}
function soReqRow(u){var r=el("div","sreq");r.appendChild(soAv(u,44));var t=el("div","sti");var b=el("b");b.textContent=soFull(u);t.appendChild(b);t.appendChild(el("small","","möchte dein Freund sein"));r.appendChild(t);
  var ok=el("button","sbtn on","Annehmen");ok.type="button";ok.onclick=function(){soApi("/api/friends/accept","POST",{from:u.id}).then(function(){soInbox(function(){soPaint();soFriendsPaint()})})};
  var no=el("button","sbtn","Ablehnen");no.type="button";no.onclick=function(){soApi("/api/friends/decline","POST",{from:u.id}).then(function(){soInbox(function(){soPaint();soFriendsPaint()})})};r.appendChild(ok);r.appendChild(no);return r}
/* ---------- Freunde finden ---------- */
var SOS={q:"",res:[],tm:0,lists:null};
function soFriends(){var o=soOver("sfr"),top=el("div","otop");top.appendChild(soBack(function(){o.remove();soInbox(soPaint)}));top.appendChild(el("b","","Freunde finden"));o.appendChild(top);
  var i=el("input","sinput");i.type="search";i.id="sq";i.placeholder=tr("Suche nach Namen");i.setAttribute("aria-label",tr("Suche nach Namen"));i.autocomplete="off";i.value=SOS.q;
  i.oninput=function(){SOS.q=i.value;clearTimeout(SOS.tm);SOS.tm=setTimeout(soSearch,260)};o.appendChild(i);var b=el("div","slist");b.id="sfrl";o.appendChild(b);
  soApi("/api/friends").then(function(j){if(j.status===200)SOS.lists=j;soFriendsPaint()});soSearch()}
function soSearch(){var q=SOS.q.trim();if(q.length<2){SOS.res=[];soFriendsPaint();return}
  soApi("/api/users/search?q="+encodeURIComponent(q)).then(function(j){if(q!==SOS.q.trim())return;SOS.res=j.users||[];SOS.err=j.status!==200;soFriendsPaint()})}
function soRel(u,rel){u.rel=rel;var L=SOS.lists;soFriendsPaint()}
function soFriendsPaint(){var b=$("sfrl");if(!b)return;b.textContent="";var q=SOS.q.trim();
  if(q.length>=2){if(!SOS.res.length)b.appendChild(el("p","fine snote",SOS.err?"Keine Verbindung zum Server. Versuch es gleich noch mal.":"Niemand gefunden. Prüfe die Schreibweise oder frag deinen Freund, ob er die App schon hat."));
    SOS.res.forEach(function(u){var r=el("div","sreq");r.appendChild(soAv(u,44));var t=el("div","sti");var nm=el("b");nm.textContent=soFull(u);t.appendChild(nm);if(u.nick&&u.first){var sm=el("small");sm.textContent=u.nick;t.appendChild(sm)}r.appendChild(t);
      var bt=el("button","sbtn"+(u.rel==="friend"||u.rel==="sent"?"":" on"),u.rel==="friend"?"Befreundet":u.rel==="sent"?"Angefragt":u.rel==="incoming"?"Annehmen":"Hinzufügen");bt.type="button";
      bt.onclick=function(){if(u.rel==="friend"||u.rel==="sent")return;soApi("/api/friends/request","POST",{to:u.id}).then(function(j){if(j.status===200){u.rel=j.rel;soFriendsPaint();soInbox();soApi("/api/friends").then(function(k){if(k.status===200){SOS.lists=k;soFriendsPaint()}})}else say("Keine Verbindung zum Server. Versuch es gleich noch mal.")})};
      r.appendChild(bt);b.appendChild(r)});return}
  var L=SOS.lists;if(!L)return;
  if(L.incoming.length){b.appendChild(el("small","wlab","Anfragen"));L.incoming.forEach(function(u){b.appendChild(soReqRow(u))})}
  if(L.sent.length){b.appendChild(el("small","wlab","Gesendete Anfragen"));L.sent.forEach(function(u){var r=el("div","sreq");r.appendChild(soAv(u,44));var t=el("div","sti");var n=el("b");n.textContent=soFull(u);t.appendChild(n);t.appendChild(el("small","","wartet auf Antwort"));r.appendChild(t);b.appendChild(r)})}
  b.appendChild(el("small","wlab","Deine Freunde"));
  if(!L.friends.length)b.appendChild(el("p","fine snote","Noch keine Freunde. Suche oben nach einem Namen."));
  L.friends.forEach(function(u){var r=el("div","srowi");var m=el("button","smain");m.type="button";m.appendChild(soAv(u,44));var t=el("div","sti");var n=el("b");n.textContent=soFull(u);t.appendChild(n);m.appendChild(t);
    m.onclick=function(){menu(soFull(u),"",[{t:"Chat öffnen",fn:function(){var o=$("sfr");if(o)o.remove();soChat(u)}},{t:"Freund entfernen",fn:function(){soApi("/api/friends/"+u.id,"DELETE").then(function(){soApi("/api/friends").then(function(k){SOS.lists=k;soFriendsPaint()});soInbox()})}},{t:"Blockieren",fn:function(){soApi("/api/blocks","POST",{id:u.id}).then(function(){soApi("/api/friends").then(function(k){SOS.lists=k;soFriendsPaint()});soInbox()})}}])};r.appendChild(m);b.appendChild(r)});
  if(L.blocked.length){b.appendChild(el("small","wlab","Blockiert"));L.blocked.forEach(function(u){var r=el("div","sreq");r.appendChild(soAv(u,44));var t=el("div","sti");var n=el("b");n.textContent=soFull(u);t.appendChild(n);r.appendChild(t);
    var bt=el("button","sbtn","Entblocken");bt.type="button";bt.onclick=function(){soApi("/api/blocks/"+u.id,"DELETE").then(function(){soApi("/api/friends").then(function(k){SOS.lists=k;soFriendsPaint()})})};r.appendChild(bt);b.appendChild(r)})}}
/* ---------- 1-zu-1-Chat ---------- */
var CH={u:null,sig:"",tm:0,typedAt:0,msgs:[],typing:false,stick:true};
function soChat(u){CH.u=u;CH.sig="";CH.msgs=[];CH.typing=false;var o=soOver("schat");
  var top=el("div","otop");top.appendChild(soBack(soChatClose));top.appendChild(soAv(u,38));var t=el("div","sti");var n=el("b");n.textContent=soFull(u);t.appendChild(n);var st=el("small");st.id="chst";t.appendChild(st);top.appendChild(t);
  var mo=el("button","sicon sm");mo.type="button";mo.setAttribute("aria-label",tr("Mehr"));mo.innerHTML=soSvg(SOI.more);mo.onclick=function(){menu(soFull(u),"",[{t:"Freund entfernen",fn:function(){soApi("/api/friends/"+u.id,"DELETE").then(function(){soChatClose();soInbox(soPaint)})}},{t:"Blockieren",fn:function(){soApi("/api/blocks","POST",{id:u.id}).then(function(){soChatClose();soInbox(soPaint)})}}])};top.appendChild(mo);o.appendChild(top);
  var L=el("div","clist");L.id="clist";L.onscroll=function(){CH.stick=L.scrollHeight-L.scrollTop-L.clientHeight<80};o.appendChild(L);
  var bar=el("div","cbar2");
  var cam=el("button","cround cam");cam.type="button";cam.setAttribute("aria-label",tr("Flash senden"));cam.innerHTML=soSvg(SOI.cam);cam.onclick=function(){soCam(u)};bar.appendChild(cam);
  var pl=el("button","cround");pl.type="button";pl.setAttribute("aria-label",tr("Mehr"));pl.innerHTML=soSvg(SOI.plus);pl.onclick=soPlus;bar.appendChild(pl);
  var inp=document.createElement("input");inp.type="text";inp.className="cin2";inp.id="cin2";inp.placeholder=tr("Nachricht");inp.setAttribute("aria-label",tr("Nachricht"));inp.autocomplete="off";bar.appendChild(inp);
  var mic=el("button","cround mic");mic.type="button";mic.id="cmic2";mic.setAttribute("aria-label",tr("Sprachnachricht: gedrückt halten"));mic.innerHTML=soSvg(SOI.mic);bar.appendChild(mic);
  var sd=el("button","cround send hidden");sd.type="button";sd.id="csd2";sd.setAttribute("aria-label",tr("Senden"));sd.innerHTML=soSvg(SOI.send);bar.appendChild(sd);o.appendChild(bar);
  function upd(){var has=!!inp.value.trim();sd.classList.toggle("hidden",!has);mic.classList.toggle("hidden",has)}
  inp.oninput=function(){upd();if(Date.now()-CH.typedAt>2500){CH.typedAt=Date.now();soApi("/api/typing","POST",{to:u.id})}};
  function go(){var v=inp.value.trim();if(!v)return;inp.value="";upd();soSendText(v)}
  sd.onclick=go;inp.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();go()}};soVoice(mic);
  soChatPoll(true);clearInterval(CH.tm);CH.tm=setInterval(function(){soChatPoll(false)},1400)}
function soChatClose(){clearInterval(CH.tm);var o=$("schat");if(o)o.remove();CH.u=null;soInbox(soPaint)}
function soChatPoll(first){if(!CH.u||!soOn()||document.hidden&&!first)return;var id=CH.u.id;
  soApi("/api/chat/"+id+"?open=1").then(function(j){if(!CH.u||CH.u.id!==id)return;if(j.status===403){soChatClose();return}if(j.status!==200)return;
    var sg=JSON.stringify([j.messages,j.typing]);CH.typing=!!j.typing;var st=$("chst");if(st)st.textContent=j.typing?tr("schreibt gerade …"):"";
    if(sg===CH.sig)return;CH.sig=sg;CH.msgs=j.messages;soChatPaint()})}
function soChatPaint(){var L=$("clist");if(!L)return;var keep=L.scrollTop;L.textContent="";var day="",lastMine=-1;
  CH.msgs.forEach(function(m,i){if(m.mine)lastMine=i});
  if(!CH.msgs.length)L.appendChild(el("p","fine cempty","Schreib die erste Nachricht oder schick einen Flash."));
  CH.msgs.forEach(function(m,i){var d=new Date(m.at).toDateString();if(d!==day){day=d;L.appendChild(el("div","cday",soDay(m.at)))}L.appendChild(soBubble(m,i===lastMine))});
  if(CH.typing){var t=el("div","cm them typing");t.innerHTML="<i></i><i></i><i></i>";L.appendChild(t)}
  if(CH.stick)L.scrollTop=L.scrollHeight;else L.scrollTop=keep}
function soMedia(id,cb){if(SOMED[id])return cb(SOMED[id]);soApi("/api/media/"+id).then(function(j){if(j.status===200&&j.data){SOMED[id]=j.data;cb(j.data)}})}
function soBubble(m,isLast){var b=el("div","cm "+(m.mine?"me":"them"));if(m.saved)b.classList.add("saved");
  if(m.meta&&m.meta.reply){var q=el("div","quote");var sm=el("small");sm.textContent=tr("Antwort auf deine Story");q.appendChild(sm);b.appendChild(q)}
  if(m.kind==="text"){var tx=el("span");tx.textContent=m.body;b.appendChild(tx)}
  else if(m.kind==="flash"){b.classList.add("fl");var gone=m.media==="";var open=!m.mine&&!m.read&&!gone;if(open)b.classList.add("new");
    var ic=el("span","sic");ic.innerHTML=soSvg(SOI.flash);b.appendChild(ic);var lb=el("span");lb.textContent=m.mine?tr(m.read?"Flash geöffnet":"Flash gesendet"):tr(open?"Neuer Flash · zum Ansehen tippen":"Flash geöffnet");b.appendChild(lb);
    if(open)b.onclick=function(){soOpenFlashes(CH.u)}}
  else if(m.kind==="photo"){b.classList.add("img");var im=document.createElement("img");im.alt="";b.appendChild(im);soMedia(m.media,function(d){im.src=d;im.onclick=function(){soShowImg(d)}})}
  else if(m.kind==="voice"){b.classList.add("voice");var pb=el("button","vplay");pb.type="button";pb.setAttribute("aria-label",tr("Abspielen"));pb.innerHTML='<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>';var bars=el("span","vbars");for(var k=0;k<18;k++){var bi=document.createElement("i");bi.style.height=(30+Math.abs(Math.sin(k*1.7+m.id))*70)+"%";bars.appendChild(bi)}
    var sc=el("small");sc.textContent=Math.round((m.meta&&m.meta.sec)||0)+" s";pb.onclick=function(){soMedia(m.media,function(d){var a=new Audio(d);a.play().catch(function(){})})};b.appendChild(pb);b.appendChild(bars);b.appendChild(sc)}
  else if(m.kind==="weather"){b.classList.add("ofit");var w=(m.meta&&m.meta.w)||{};var p1=el("p");p1.textContent=(w.city||"")+" · "+(w.temp||"")+"°";b.appendChild(p1);var s1=el("small");s1.textContent=w.cond||"";b.appendChild(s1);if(w.tip){var s2=el("span");s2.textContent=w.tip;b.appendChild(s2)}}
  var mt=el("span","cmeta");mt.textContent=soTime(m.at)+(m.mine&&isLast&&m.kind!=="flash"?" · "+tr(m.read?"gesehen":"gesendet"):"");b.appendChild(mt);
  // lange drücken: speichern, kopieren, löschen
  var lp=null;function menuOf(){var it=[{t:m.saved?"Nicht mehr speichern":"Im Chat speichern",fn:function(){soApi("/api/messages/"+m.id+"/save","POST",{}).then(function(){soChatPoll(true)})}}];
    if(m.kind==="text")it.push({t:"Kopieren",fn:function(){try{navigator.clipboard.writeText(m.body)}catch(e){}say("Kopiert")}});
    if(m.mine)it.push({t:"Löschen",fn:function(){soApi("/api/messages/"+m.id,"DELETE").then(function(){soChatPoll(true)})}});menu("","",it)}
  b.addEventListener("pointerdown",function(){lp=setTimeout(function(){lp=null;menuOf()},520)});["pointerup","pointerleave","pointercancel","pointermove"].forEach(function(ev){b.addEventListener(ev,function(){if(lp){clearTimeout(lp);lp=null}})});
  b.addEventListener("contextmenu",function(e){e.preventDefault()});return b}
function soShowImg(d){var o=soOver("simg");o.className="sover dark";var im=document.createElement("img");im.src=d;im.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain";o.appendChild(im);o.onclick=function(){o.remove()}}
function soSendText(v){if(!CH.u)return;var tmp={id:"t"+Date.now(),mine:true,kind:"text",body:v,at:new Date().toISOString(),read:false,saved:false,meta:{}};CH.msgs.push(tmp);CH.stick=true;soChatPaint();
  soApi("/api/chat/"+CH.u.id,"POST",{kind:"text",body:v}).then(function(j){if(j.status!==200)say("Nicht gesendet. Versuch es noch mal.");CH.sig="";soChatPoll(true)})}
function soSendMedia(kind,data,meta){if(!CH.u)return;soApi("/api/chat/"+CH.u.id,"POST",{kind:kind,media:data,meta:meta||{}}).then(function(j){if(j.status!==200)say("Nicht gesendet. Versuch es noch mal.");CH.sig="";CH.stick=true;soChatPoll(true)})}
function soPlus(){menu("","",[{t:"Foto aus Galerie",fn:function(){var i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=function(){if(i.files[0])soCompress(i.files[0],1280).then(function(d){soSendMedia("photo",d)})};i.click()}},
  {t:"Wetter-Tipp senden",fn:function(){var c=$("cName").textContent;if(!c||!soWxOk()){say("Wähle zuerst auf Home eine Stadt.");return}
    var tp=document.querySelector("#tips .d1");soApi("/api/chat/"+CH.u.id,"POST",{kind:"weather",meta:{city:c,temp:$("cTemp").textContent.replace("°",""),cond:$("cCond").textContent,tip:tp?tp.textContent:""}}).then(function(){CH.sig="";CH.stick=true;soChatPoll(true)})}}])}
function soWxOk(){return !$("wx").classList.contains("hidden")}
function soCompress(f,max){return loadImg(f).then(function(im){var s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*s;c.height=im.height*s;c.getContext("2d").drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.82)})}
function soPickFile(acc,cb){var i=document.createElement("input");i.type="file";i.accept=acc;i.onchange=function(){if(i.files[0])cb(i.files[0])};i.click()}
function soVoice(btn){var rec=null,chunks=[],t0=0,stream=null;
  function stop(send){if(rec&&rec.state==="recording"){rec._send=send;rec.stop()}btn.classList.remove("rec")}
  btn.addEventListener("pointerdown",function(e){e.preventDefault();if(!navigator.mediaDevices||!window.MediaRecorder){say("Sprachnachricht wird hier nicht unterstützt.");return}
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){stream=s;chunks=[];rec=new MediaRecorder(s);rec.ondataavailable=function(ev){if(ev.data.size)chunks.push(ev.data)};
      rec.onstop=function(){s.getTracks().forEach(function(t){t.stop()});var sec=(Date.now()-t0)/1000,bl=new Blob(chunks,{type:rec.mimeType||"audio/webm"});
        if(rec._send&&sec>=.8&&bl.size){var r=new FileReader();r.onload=function(){soSendMedia("voice",r.result,{sec:sec})};r.readAsDataURL(bl)}rec=null};
      t0=Date.now();rec.start();btn.classList.add("rec")}).catch(function(){say("Mikrofon nicht erlaubt.")})});
  ["pointerup"].forEach(function(ev){btn.addEventListener(ev,function(){stop(true)})});["pointercancel","pointerleave"].forEach(function(ev){btn.addEventListener(ev,function(){stop(false)})})}
/* ---------- Flash: Kamera ---------- */
var CAM={stream:null,face:"environment",torch:false,to:null,story:false};
function camStop(){if(CAM.stream){CAM.stream.getTracks().forEach(function(t){t.stop()});CAM.stream=null}}
function soCam(toU,story){if(!soOn()){say("Chat und Flash brauchen den Server");return}CAM.to=toU||null;CAM.story=!!story;var o=soOver("fcam");o.className="sover dark";
  var v=document.createElement("video");v.id="fvid";v.setAttribute("playsinline","");v.muted=true;v.autoplay=true;o.appendChild(v);
  var fl=el("div","fflash");fl.id="fflash";o.appendChild(fl);
  var top=el("div","ctop"),x=el("button","cglass");x.type="button";x.innerHTML=soSvg(SOI.x);x.setAttribute("aria-label",tr("Schließen"));x.onclick=closeCam;top.appendChild(x);
  if(toU){var ct=el("span","cto");ct.textContent=tr("An")+" "+soNm(toU);top.appendChild(ct)}else if(story)top.appendChild(el("span","cto","Für deine Story"));
  var right=el("div","ccol"),flip=el("button","cglass");flip.type="button";flip.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 7h11l-3-3M20 17H9l3 3"/></svg>';flip.setAttribute("aria-label",tr("Kamera wechseln"));flip.onclick=function(){CAM.face=CAM.face==="user"?"environment":"user";camStart()};
  var torch=el("button","cglass");torch.type="button";torch.innerHTML=soSvg(SOI.flash);torch.setAttribute("aria-label",tr("Blitz"));torch.onclick=function(){CAM.torch=!CAM.torch;torch.classList.toggle("on",CAM.torch);applyTorch()};
  right.appendChild(flip);right.appendChild(torch);top.appendChild(right);o.appendChild(top);
  var fb=el("div","cfall hidden");fb.id="cfall";fb.appendChild(el("p","","Die Live-Kamera ist hier nicht verfügbar. Nimm ein Foto oder Video mit der Kamera deines Handys auf."));
  [["Foto aufnehmen","image/*","environment"],["Video aufnehmen","video/*","environment"]].forEach(function(a){var b=el("button","btn",a[0]);b.type="button";b.onclick=function(){var i=document.createElement("input");i.type="file";i.accept=a[1];i.setAttribute("capture",a[2]);i.onchange=function(){if(i.files[0])soFromFile(i.files[0])};i.click()};fb.appendChild(b)});o.appendChild(fb);
  var bot=el("div","cbot"),gal=el("button","cglass");gal.type="button";gal.innerHTML=soSvg(SOI.img);gal.setAttribute("aria-label",tr("Aus Galerie wählen"));gal.onclick=function(){soPickFile("image/*,video/*",soFromFile)};bot.appendChild(gal);
  var sh=el("button","shut");sh.type="button";sh.id="fshut";sh.setAttribute("aria-label",tr("Tippen: Foto. Gedrückt halten: Video."));sh.innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="sring"/><circle cx="50" cy="50" r="44" class="sprog" id="fprog"/></svg>';bot.appendChild(sh);
  bot.appendChild(el("span","chint","Tippen: Foto · Halten: Video"));o.appendChild(bot);soShutter(sh);camStart()}
function camStart(){camStop();var v=$("fvid");if(!v)return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$("cfall").classList.remove("hidden");return}
  navigator.mediaDevices.getUserMedia({video:{facingMode:CAM.face,width:{ideal:1280},height:{ideal:1920}},audio:false}).then(function(s){CAM.stream=s;v.srcObject=s;v.classList.toggle("mirror",CAM.face==="user");$("cfall").classList.add("hidden");applyTorch()})
  .catch(function(){var f=$("cfall");if(f)f.classList.remove("hidden")})}
function applyTorch(){var t=CAM.stream&&CAM.stream.getVideoTracks()[0];if(!t||CAM.face==="user")return;try{var c=t.getCapabilities&&t.getCapabilities();if(c&&c.torch)t.applyConstraints({advanced:[{torch:CAM.torch}]})}catch(e){}}
function closeCam(){camStop();var o=$("fcam");if(o)o.remove()}
function soShutter(b){var hold=null,rec=null,chunks=[],tick=null;
  b.addEventListener("pointerdown",function(e){e.preventDefault();hold=setTimeout(function(){hold=null;startVideo()},350)});
  function end(){if(hold){clearTimeout(hold);hold=null;takePhoto()}else if(rec&&rec.state==="recording")rec.stop()}
  b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);
  function startVideo(){if(!CAM.stream||!window.MediaRecorder){say("Video wird hier nicht unterstützt. Tippe für ein Foto.");return}
    var go=function(stream){chunks=[];try{rec=new MediaRecorder(stream,{videoBitsPerSecond:1500000})}catch(e){try{rec=new MediaRecorder(stream)}catch(e2){say("Video wird hier nicht unterstützt. Tippe für ein Foto.");return}}
      rec.ondataavailable=function(ev){if(ev.data.size)chunks.push(ev.data)};
      rec.onstop=function(){clearInterval(tick);b.classList.remove("rec");$("fprog").style.strokeDashoffset="";stream.getAudioTracks().forEach(function(t){t.stop()});var bl=new Blob(chunks,{type:rec.mimeType||"video/webm"});rec=null;if(bl.size)soEditor({type:"video",blob:bl,mirror:CAM.face==="user"})};
      rec.start();b.classList.add("rec");var t0=Date.now();tick=setInterval(function(){var p=Math.min(1,(Date.now()-t0)/10000);$("fprog").style.strokeDashoffset=String(277*(1-p));if(p>=1&&rec&&rec.state==="recording")rec.stop()},80)};
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(a){go(new MediaStream(CAM.stream.getVideoTracks().concat(a.getAudioTracks())))}).catch(function(){go(new MediaStream(CAM.stream.getVideoTracks()))})}}
function takePhoto(){var v=$("fvid");if(!CAM.stream||!v||!v.videoWidth)return;var fl=$("fflash");
  var shoot=function(){var c=document.createElement("canvas"),w=v.videoWidth,h=v.videoHeight;c.width=w;c.height=h;var g=c.getContext("2d");if(CAM.face==="user"){g.translate(w,0);g.scale(-1,1)}g.drawImage(v,0,0,w,h);soEditor({type:"photo",url:c.toDataURL("image/jpeg",.9)})};
  if(CAM.torch&&CAM.face==="user"){fl.classList.add("on");setTimeout(function(){shoot();fl.classList.remove("on")},180)}else{fl.classList.add("blink");setTimeout(function(){fl.classList.remove("blink")},200);shoot()}}
function soFromFile(f){if(/^video\//.test(f.type)){if(f.size>6e6){say("Das Video ist zu groß. Nimm ein kürzeres auf.");return}soEditor({type:"video",blob:f})}else soCompress(f,1440).then(function(d){soEditor({type:"photo",url:d})})}
/* ---------- Flash: Bearbeiten ---------- */
var FILT=[["Normal",""],["Warm","sepia(.25) saturate(1.25) brightness(1.04)"],["Kühl","hue-rotate(-12deg) saturate(.9) brightness(1.05) contrast(1.05)"],["S/W","grayscale(1) contrast(1.1)"],["Vintage","sepia(.45) contrast(.95) brightness(1.05) saturate(.85)"],["Lebendig","saturate(1.6) contrast(1.08)"],["Abend","brightness(.85) contrast(1.15) saturate(1.1) hue-rotate(-8deg)"]];
var TIMERS=[3,5,10,0],ED=null;
function soEditor(src){camStop();var o=soOver("fedit");o.className="sover dark";ED={src:src,filter:0,timer:5,draw:false,color:"#ffffff",strokes:[],texts:[],stickers:[]};
  var st=el("div","estage");st.id="estage";o.appendChild(st);var med;
  if(src.type==="photo"){med=document.createElement("img");med.src=src.url}else{med=document.createElement("video");med.src=URL.createObjectURL(src.blob);med.loop=true;med.autoplay=true;med.setAttribute("playsinline","");if(src.mirror)med.classList.add("mirror");med.play().catch(function(){med.muted=true;med.play().catch(function(){})})}
  med.className+=" emed";med.id="emed";st.appendChild(med);
  var cv=document.createElement("canvas");cv.className="edraw";cv.id="edraw";st.appendChild(cv);var lay=el("div","elay");lay.id="elay";st.appendChild(lay);
  setTimeout(function(){var r=st.getBoundingClientRect();cv.width=r.width*2;cv.height=r.height*2;redraw()},30);drawing(cv);
  var top=el("div","ctop"),x=el("button","cglass");x.type="button";x.innerHTML=soSvg(SOI.x);x.setAttribute("aria-label",tr("Verwerfen"));x.onclick=function(){o.remove();soCam(CAM.to,CAM.story)};top.appendChild(x);
  var tools=el("div","ccol tools");function tool(svg,lab,fn){var b=el("button","cglass");b.type="button";b.innerHTML=svg;b.setAttribute("aria-label",tr(lab));b.onclick=function(){fn(b)};tools.appendChild(b);return b}
  tool('<svg viewBox="0 0 24 24"><path d="M5 5h14M12 5v14"/></svg>',"Text",function(){addText()});
  tool('<svg viewBox="0 0 24 24"><path d="M3 21l3-1 12-12-2-2L4 18zM14 6l2 2"/></svg>',"Zeichnen",function(b){ED.draw=!ED.draw;b.classList.toggle("on",ED.draw);$("epal").classList.toggle("hidden",!ED.draw)});
  tool('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.5 2.3 2 4 2s3-.5 4-2"/><circle cx="9" cy="10" r=".8"/><circle cx="15" cy="10" r=".8"/></svg>',"Emoji",emojiSheet);
  var tb=tool('<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',"Timer",function(){var i=(TIMERS.indexOf(ED.timer)+1)%TIMERS.length;ED.timer=TIMERS[i];tl.textContent=ED.timer?ED.timer+"s":"∞"});var tl=el("span","tlab","5s");tb.appendChild(tl);
  tool('<svg viewBox="0 0 24 24"><path d="M9 14l-4 4M15 4l5 5-9 9-5-5z"/></svg>',"Rückgängig",function(){if(ED.strokes.length){ED.strokes.pop();redraw()}});top.appendChild(tools);o.appendChild(top);
  var pal=el("div","epal hidden");pal.id="epal";["#ffffff","#111111","#E0275F","#3b2a55","#c8a27a","#2e6b3a","#f1c40f","#9aa0a6"].forEach(function(c){var b=el("button");b.type="button";b.style.background=c;b.setAttribute("aria-label",c);b.onclick=function(){ED.color=c;Array.prototype.forEach.call(pal.children,function(x){x.classList.toggle("on",x===b)})};if(c==="#ffffff")b.classList.add("on");pal.appendChild(b)});o.appendChild(pal);
  var fr=el("div","efil noswipe");FILT.forEach(function(f,i){var b=el("button","",f[0]);b.type="button";b.setAttribute("aria-pressed",String(i===0));b.onclick=function(){ED.filter=i;med.style.filter=f[1];Array.prototype.forEach.call(fr.children,function(x,j){x.setAttribute("aria-pressed",String(j===i))})};fr.appendChild(b)});o.appendChild(fr);
  var trash=el("div","etrash hidden");trash.id="etrash";trash.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>';o.appendChild(trash);
  var bot=el("div","ebot");
  var sto=el("button","cpill");sto.type="button";sto.appendChild(el("span","","Meine Story"));sto.onclick=function(){edFinish(function(f){soPost(f,[],true)})};
  var snd=el("button","cpill main");snd.type="button";var sl=el("span");sl.textContent=CAM.to?tr("An")+" "+soNm(CAM.to):tr("Senden an");snd.appendChild(sl);snd.insertAdjacentHTML("beforeend",soSvg("M5 12h14M13 6l6 6-6 6"));
  snd.onclick=function(){edFinish(function(f){if(CAM.to)soPost(f,[CAM.to.id],false);else soSendScreen(f)})};
  if(CAM.to){bot.appendChild(el("span"))}else bot.appendChild(sto);bot.appendChild(snd);o.appendChild(bot)}
function drawing(cv){var cur2=null;cv.addEventListener("pointerdown",function(e){if(!ED.draw)return;var r=cv.getBoundingClientRect();cur2={c:ED.color,p:[[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]]};ED.strokes.push(cur2);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener("pointermove",function(e){if(!cur2)return;var r=cv.getBoundingClientRect();cur2.p.push([(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]);redraw()});cv.addEventListener("pointerup",function(){cur2=null});cv.style.pointerEvents="auto"}
function redraw(){var cv=$("edraw");if(!cv)return;var g=cv.getContext("2d");g.clearRect(0,0,cv.width,cv.height);g.lineCap=g.lineJoin="round";g.lineWidth=cv.width*.012;
  ED.strokes.forEach(function(s){g.strokeStyle=s.c;g.beginPath();s.p.forEach(function(p,i){var x=p[0]*cv.width,y=p[1]*cv.height;if(i)g.lineTo(x,y);else g.moveTo(x,y)});g.stroke()})}
function addText(){var t={y:.62,style:0,size:1,txt:""};ED.texts.push(t);var b=el("div","etext s0");b.contentEditable="true";b.setAttribute("aria-label",tr("Text"));b.spellcheck=false;$("elay").appendChild(b);t.el=b;b.focus();
  b.oninput=function(){t.txt=b.innerText};b.onblur=function(){if(!b.innerText.trim()){b.remove();ED.texts=ED.texts.filter(function(x){return x!==t})}};
  var y0=0,p0=0,moved=false;b.addEventListener("pointerdown",function(e){if(document.activeElement===b)return;y0=e.clientY;p0=t.y;moved=false;try{b.setPointerCapture(e.pointerId)}catch(_){}b.dataset.drag="1";$("etrash").classList.remove("hidden")});
  b.addEventListener("pointermove",function(e){if(b.dataset.drag!=="1")return;var r=$("estage").getBoundingClientRect(),dy=(e.clientY-y0)/r.height;if(Math.abs(dy)>.01)moved=true;t.y=Math.max(.05,Math.min(.92,p0+dy));b.style.top=t.y*100+"%";$("etrash").classList.toggle("hot",t.y>.86)});
  b.addEventListener("pointerup",function(){if(b.dataset.drag!=="1")return;b.dataset.drag="";$("etrash").classList.add("hidden");if(t.y>.86){b.remove();ED.texts=ED.texts.filter(function(x){return x!==t});return}if(!moved){t.style=(t.style+1)%3;b.className="etext s"+t.style}});
  b.style.top=t.y*100+"%"}
var EMOJIS="😀 😂 😍 🥰 😎 🤩 😜 🤔 😴 😭 😡 🥶 🥵 👀 🔥 ✨ 💯 ❤️ 💜 💙 👍 👏 🙌 🙏 💪 👑 🎉 🌧️ ☀️ ❄️ ⛅ 🌈 👕 👖 👟 🧢 🧥 👗 👜 🕶️ ⌚ 💍".split(" ");
function emojiSheet(){panel.className="panel";panel.textContent="";panel.appendChild(el("h3","","Emoji"));var g=el("div","egrid");EMOJIS.forEach(function(e){var b=el("button");b.type="button";b.textContent=e;b.onclick=function(){closeSheet();addSticker(e)};g.appendChild(b)});panel.appendChild(g);
  var c=el("button","link","Schließen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")}
function addSticker(e){var s={x:.5,y:.4,k:1,e:e};ED.stickers.push(s);var d=el("div","estk");d.textContent=e;$("elay").appendChild(d);s.el=d;place();
  function place(){d.style.left=s.x*100+"%";d.style.top=s.y*100+"%";d.style.transform="translate(-50%,-50%) scale("+s.k+")"}
  var pts={},start=null;d.addEventListener("pointerdown",function(ev){pts[ev.pointerId]=[ev.clientX,ev.clientY];try{d.setPointerCapture(ev.pointerId)}catch(_){}start={x:s.x,y:s.y,k:s.k,p:JSON.parse(JSON.stringify(pts))};$("etrash").classList.remove("hidden")});
  d.addEventListener("pointermove",function(ev){if(!pts[ev.pointerId])return;pts[ev.pointerId]=[ev.clientX,ev.clientY];var ids=Object.keys(pts),r=$("estage").getBoundingClientRect();
    if(ids.length===1&&start.p[ids[0]]){s.x=Math.max(0,Math.min(1,start.x+(pts[ids[0]][0]-start.p[ids[0]][0])/r.width));s.y=Math.max(0,Math.min(1,start.y+(pts[ids[0]][1]-start.p[ids[0]][1])/r.height))}
    else if(ids.length>=2&&start.p[ids[0]]&&start.p[ids[1]]){var d0=Math.hypot(start.p[ids[0]][0]-start.p[ids[1]][0],start.p[ids[0]][1]-start.p[ids[1]][1]),d1=Math.hypot(pts[ids[0]][0]-pts[ids[1]][0],pts[ids[0]][1]-pts[ids[1]][1]);s.k=Math.max(.4,Math.min(4,start.k*d1/(d0||1)))}
    $("etrash").classList.toggle("hot",s.y>.86);place()});
  function up(ev){delete pts[ev.pointerId];start={x:s.x,y:s.y,k:s.k,p:JSON.parse(JSON.stringify(pts))};if(!Object.keys(pts).length){$("etrash").classList.add("hidden");if(s.y>.86){d.remove();ED.stickers=ED.stickers.filter(function(x){return x!==s})}}}
  d.addEventListener("pointerup",up);d.addEventListener("pointercancel",up);
  d.addEventListener("wheel",function(ev){ev.preventDefault();s.k=Math.max(.4,Math.min(4,s.k*(ev.deltaY<0?1.1:.9)));place()},{passive:false})}
function overlayCanvas(W,H){var c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d"),st=$("estage").getBoundingClientRect(),k=W/st.width;
  var dc=$("edraw");if(dc)g.drawImage(dc,0,0,W,H);
  ED.stickers.forEach(function(s){g.font=Math.round(56*s.k*k)+"px system-ui,Apple Color Emoji,Segoe UI Emoji";g.textAlign="center";g.textBaseline="middle";g.fillText(s.e,s.x*W,s.y*H)});
  ED.texts.forEach(function(t){if(!t.txt||!t.txt.trim())return;var y=t.y*H,fs=Math.round((t.style===0?22:34)*k);g.font=(t.style===0?"600 ":"800 ")+fs+"px system-ui";g.textAlign="center";g.textBaseline="middle";
    var lines=t.txt.trim().split("\n");if(t.style===0){g.fillStyle="rgba(0,0,0,.55)";g.fillRect(0,y-fs*.95,W,fs*(1.2*lines.length+.7))}
    lines.forEach(function(l,i){var yy=y+i*fs*1.2;if(t.style===2){var w=g.measureText(l).width;g.fillStyle="#ffffff";g.fillRect(W/2-w/2-fs*.4,yy-fs*.7,w+fs*.8,fs*1.4);g.fillStyle="#111"}else{g.fillStyle="#fff";if(t.style===1){g.lineWidth=fs*.12;g.strokeStyle="rgba(0,0,0,.45)";g.strokeText(l,W/2,yy)}}g.fillText(l,W/2,yy)})});return c}
function edFinish(cb){var src=ED.src,st=$("estage").getBoundingClientRect(),W=1080,H=Math.round(W*st.height/st.width);
  if(src.type==="photo"){var im=new Image();im.onload=function(){var c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,W,H);
      var s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s;g.filter=FILT[ED.filter][1]||"none";g.drawImage(im,(W-w)/2,(H-h)/2,w,h);g.filter="none";g.drawImage(overlayCanvas(W,H),0,0);
      cb({media:c.toDataURL("image/jpeg",.82),timer:ED.timer})};im.src=src.url;return}
  var ov=overlayCanvas(540,Math.round(540*st.height/st.width)).toDataURL("image/png"),r=new FileReader();
  r.onload=function(){cb({media:r.result,ov:ov,filter:ED.filter,mirror:!!src.mirror,timer:ED.timer})};r.readAsDataURL(src.blob)}
function soEdDone(){["fedit","fsend","fcam"].forEach(function(i){var x=$(i);if(x)x.remove()});camStop();if(CH.u){CH.sig="";soChatPoll(true)}else{showTab("friends");soInbox(soPaint)}}
function soPost(f,ids,story){say("Wird gesendet …");
  soApi("/api/flash","POST",{to:ids,story:!!story,media:f.media,ov:f.ov,filter:f.filter,mirror:f.mirror,timer:f.timer}).then(function(j){
    if(j.status===200){say(story&&!ids.length?"Zu deiner Story hinzugefügt":ids.length>1?tr("An # Freunde gesendet").replace("#",ids.length):"Gesendet");soEdDone()}
    else say(j.status===0?"Nicht gesendet. Prüfe deine Verbindung. Ein kürzeres Video geht schneller.":"Nicht gesendet. Versuch es noch mal.")})}
function soSendScreen(f){var o=soOver("fsend");var sel={},story=false;
  var top=el("div","otop");top.appendChild(soBack(function(){o.remove()}));top.appendChild(el("b","","Senden an"));o.appendChild(top);
  var L=el("div","slist");var srow=el("label","spick");srow.appendChild(soAv({id:"me",first:prof.name,nick:prof.nick},44));var tt=el("div","sti");tt.appendChild(el("b","","Meine Story"));tt.appendChild(el("small","","24 Stunden für alle deine Freunde"));srow.appendChild(tt);
  var sc=document.createElement("input");sc.type="checkbox";sc.onchange=function(){story=sc.checked;upd()};srow.appendChild(sc);L.appendChild(srow);L.appendChild(el("small","wlab","Freunde"));
  if(!SOF.friends.length)L.appendChild(el("p","fine snote","Noch keine Freunde. Suche oben nach einem Namen."));
  SOF.friends.forEach(function(u){var r=el("label","spick");r.appendChild(soAv(u,44));var t=el("div","sti");var n=el("b");n.textContent=soFull(u);t.appendChild(n);r.appendChild(t);var c=document.createElement("input");c.type="checkbox";c.onchange=function(){if(c.checked)sel[u.id]=u;else delete sel[u.id];upd()};r.appendChild(c);L.appendChild(r)});
  o.appendChild(L);var bar=el("div","sendbar");var lab=el("span","");bar.appendChild(lab);var b=el("button","cpill main");b.type="button";b.innerHTML=soSvg(SOI.send);b.disabled=true;b.setAttribute("aria-label",tr("Senden"));
  b.onclick=function(){b.disabled=true;soPost(f,Object.keys(sel),story)};bar.appendChild(b);o.appendChild(bar);
  function upd(){var n=Object.keys(sel).map(function(i){return soNm(sel[i])});if(story)n.unshift(tr("Meine Story"));lab.textContent=n.join(", ");b.disabled=!n.length;bar.classList.toggle("on",!!n.length)}upd()}
/* ---------- Ansehen: Flashes und Storys ---------- */
function soOpenFlashes(u){soApi("/api/chat/"+u.id).then(function(j){if(j.status!==200)return;
  var fl=j.messages.filter(function(m){return m.kind==="flash"&&!m.mine&&!m.read&&m.media==="flash"});if(!fl.length){soChat(u);return}
  soPlayer(fl.map(function(m){return{u:u,at:m.at,dur:(m.meta&&m.meta.timer)!=null?m.meta.timer:5,load:function(){return soApi("/api/messages/"+m.id+"/open","POST",{}).then(function(r){return r.status===200?{data:r.data,meta:r.meta||{}}:null})}}}),null,function(){soInbox(soPaint);if(!$("schat"))soChat(u)})})}
function soStory(u,mine){var uid=mine?"me":u.id;var id=mine?null:u.id;
  var go=function(uidv){soApi("/api/stories/"+uidv).then(function(j){if(j.status!==200||!(j.items||[]).length){say("Keine Story vorhanden.");return}
    soPlayer(j.items.map(function(s){return{u:u,at:s.at,dur:5,story:true,id:s.id,mine:!!mine,views:s.views,load:function(){return soApi("/api/media/"+s.media).then(function(r){return r.status===200?{data:r.data,meta:s.meta||{}}:null})}}}),function(it){if(!mine)soApi("/api/stories/item/"+it.id+"/view","POST",{})},function(){soInbox(soPaint)})})};
  if(mine)soApi("/api/me").then(function(p){go(p.uid)});else go(id)}
function soPlayer(items,onSeen,onEnd){if(!items.length)return;var o=soOver("fview");o.className="sover dark fview";var i=0,t0=0,el0=0,paused=false,raf=0,curDur=5,loading=false,token=0;
  var bars=el("div","vbars2");items.forEach(function(){var b=el("i");b.appendChild(el("b"));bars.appendChild(b)});o.appendChild(bars);
  var head=el("div","vhead");o.appendChild(head);var stage=el("div","vstage");o.appendChild(stage);
  var x=el("button","cglass vx");x.type="button";x.innerHTML=soSvg(SOI.x);x.setAttribute("aria-label",tr("Schließen"));x.onclick=function(e){e.stopPropagation();close()};o.appendChild(x);
  var foot=el("div","vfoot");o.appendChild(foot);
  function close(){cancelAnimationFrame(raf);var v=stage.querySelector("video");if(v)v.pause();o.remove();if(onEnd)onEnd()}
  function show(k){i=k;if(i>=items.length){close();return}if(i<0)i=0;var it=items[i],my=++token;loading=true;stage.textContent="";head.textContent="";foot.textContent="";
    head.appendChild(soAv(it.mine?{id:"me",first:prof.name,nick:prof.nick}:it.u,34));var hn=el("div","sti");var hb=el("b");hb.textContent=it.mine?tr("Meine Story"):soNm(it.u);hn.appendChild(hb);var hs=el("small");hs.textContent=soWhen(it.at);hn.appendChild(hs);head.appendChild(hn);
    Array.prototype.forEach.call(bars.children,function(b,j){b.firstChild.style.width=j<i?"100%":"0%"});
    if(onSeen)onSeen(it);
    it.load().then(function(r){if(my!==token)return;loading=false;if(!r||!r.data){stage.appendChild(el("p","fine","Nicht mehr verfügbar."));curDur=2;t0=performance.now();el0=0;return}
      var meta=r.meta||{};if(/^data:video/.test(r.data)){var v=document.createElement("video");v.src=r.data;v.setAttribute("playsinline","");v.autoplay=true;v.style.filter=(FILT[meta.filter||0]||FILT[0])[1];if(meta.mirror)v.classList.add("mirror");stage.appendChild(v);v.play().catch(function(){v.muted=true;v.play().catch(function(){})});
        if(meta.ov){var im=document.createElement("img");im.src=meta.ov;im.className="vov";stage.appendChild(im)}
        v.onloadedmetadata=function(){curDur=it.dur===0&&!it.story?0:(v.duration&&isFinite(v.duration)?v.duration:5);t0=performance.now();el0=0};curDur=it.dur||5;}
      else{var im2=document.createElement("img");im2.src=r.data;stage.appendChild(im2);curDur=it.story?5:(it.dur||0)}
      t0=performance.now();el0=0});
    if(it.story&&!it.mine){var inp=el("input","vreply");inp.placeholder=tr("Antworten …");inp.setAttribute("aria-label",tr("Antworten …"));inp.onfocus=function(){paused=true};inp.onblur=function(){paused=false;t0=performance.now()-el0*1000};
      inp.onkeydown=function(e){if(e.key==="Enter"&&inp.value.trim()){soApi("/api/chat/"+it.u.id,"POST",{kind:"text",body:inp.value.trim(),meta:{reply:{text:"story",kind:"story"}}});inp.value="";say("Antwort gesendet");inp.blur()}};foot.appendChild(inp)}
    if(it.mine){var vb=el("button","cpill");vb.type="button";var vs=el("span");vs.textContent=tr("Angesehen von")+" "+(it.views||0);vb.appendChild(vs);
      vb.onclick=function(e){e.stopPropagation();paused=true;soApi("/api/stories/item/"+it.id+"/viewers").then(function(r){menu(tr("Angesehen von"),"",(r.viewers||[]).length?r.viewers.map(function(u){return{t:soFull(u),fn:function(){}}}):[{t:tr("Noch niemand hat sie angesehen"),fn:function(){}}]);paused=false;t0=performance.now()-el0*1000})};foot.appendChild(vb);
      var db=el("button","cpill");db.type="button";db.appendChild(el("span","","Löschen"));db.onclick=function(e){e.stopPropagation();soApi("/api/stories/item/"+it.id,"DELETE").then(function(){close()})};foot.appendChild(db)}
    if(!it.story){var cb=el("button","cpill");cb.type="button";cb.appendChild(el("span","","Antworten im Chat"));cb.onclick=function(e){e.stopPropagation();close()};foot.appendChild(cb)}
    t0=performance.now();el0=0;curDur=it.dur||0}
  function loop(now){raf=requestAnimationFrame(loop);if(paused||loading)return;el0=(now-t0)/1000;if(curDur>0){var p=Math.min(1,el0/curDur);var b=bars.children[i];if(b)b.firstChild.style.width=p*100+"%";if(p>=1)show(i+1)}else{var b2=bars.children[i];if(b2)b2.firstChild.style.width="100%"}}
  var hold=null,downY=0,held=false;
  stage.addEventListener("pointerdown",function(e){downY=e.clientY;held=false;hold=setTimeout(function(){held=true;paused=true;var v=stage.querySelector("video");if(v)v.pause()},260)});
  stage.addEventListener("pointerup",function(e){clearTimeout(hold);if(held){paused=false;t0=performance.now()-el0*1000;var v=stage.querySelector("video");if(v)v.play();return}
    if(e.clientY-downY>90){close();return}var w=window.innerWidth;if(e.clientX<w*.3)show(i-1);else show(i+1)});
  show(0);raf=requestAnimationFrame(loop)}
/* ---------- Einbau in die App ---------- */
function socTab(k){if(k==="friends"){soInbox(soPaint);soPaint()}}
function socLang(){if(cur==="friends"&&!$("sfr")&&!$("schat"))soPaint()}
$("t-flash").onclick=function(){soCam(null,false)};
var soN=0;
setInterval(function(){if(document.hidden||!soOn())return;soN++;if(soN%3===0)soInbox();if(soN%4===0)soProfSync()},1500);
setTimeout(function(){soProfSync();soInbox()},2500);
