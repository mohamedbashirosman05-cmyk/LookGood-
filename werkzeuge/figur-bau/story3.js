/* ===== Storys 3 (6.12.2026): Antworten mit Senden-Knopf, schnelle Emoji-Reaktionen, Herz (Like);
   eigene Story: Auge unten links (Angesehen / Gefällt), drei Punkte oben rechts (Senden an, Bearbeiten, Löschen) ===== */
var ED_REPL=null,SRX=["😂","😍","🔥","👏","😮","😢"];
var SVI={eye:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>',
  dots:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>'};
function soStory(u,mine){var go=function(uidv){soApi("/api/stories/"+uidv).then(function(j){if(j.status!==200||!(j.items||[]).length){say("Keine Story vorhanden.");return}
    soPlayer(j.items.map(function(s){return{u:u,at:s.at,dur:5,story:true,id:s.id,mine:!!mine,views:s.views||0,likes:s.likes||0,liked:!!s.liked,media:s.media,
      load:function(){return soApi("/api/media/"+s.media).then(function(r){return r.status===200?{data:r.data,meta:s.meta||{}}:null})}}}),function(it){if(!mine)soApi("/api/stories/item/"+it.id+"/view","POST",{})},function(){soInbox(soPaint)})})};
  if(mine)soApi("/api/me").then(function(p){go(p.uid)});else go(u.id)}
function soPlayer(items,onSeen,onEnd){if(!items.length)return;var o=soOver("fview");o.className="sover dark fview";
  var i=0,el0=0,lastT=0,paused=false,raf=0,curDur=5,loading=false,token=0,cur=null,inp=null,vHeld=false;
  var bars=el("div","vbars2");items.forEach(function(){var b=el("i");b.appendChild(el("b"));bars.appendChild(b)});o.appendChild(bars);
  var head=el("div","vhead");o.appendChild(head);var stage=el("div","vstage");o.appendChild(stage);
  var x=el("button","cglass vx");x.type="button";x.innerHTML=soSvg(SOI.x);x.setAttribute("aria-label",tr("Schließen"));x.onclick=function(e){e.stopPropagation();close()};o.appendChild(x);
  var more=el("button","cglass vmore hidden");more.type="button";more.innerHTML=SVI.dots;more.setAttribute("aria-label",tr("Mehr"));more.onclick=function(e){e.stopPropagation();ownMenu()};o.appendChild(more);
  var foot=el("div","vfoot");o.appendChild(foot);
  function held(){return paused||loading||!sheet.classList.contains("hidden")||!!$("fsend")||!!(inp&&document.activeElement===inp)}
  function vid(){return stage.querySelector("video")}
  function close(){cancelAnimationFrame(raf);var v=vid();if(v)v.pause();o.remove();if(onEnd)onEnd()}
  function show(k){i=k;if(i>=items.length){close();return}if(i<0)i=0;var it=items[i],my=++token;loading=true;cur=null;inp=null;stage.textContent="";head.textContent="";foot.textContent="";foot.className="vfoot";
    head.appendChild(soAv(it.mine?{id:"me",first:prof.name,nick:prof.nick}:it.u,34));var hn=el("div","sti");var hb=el("b");hb.textContent=it.mine?tr("Meine Story"):soNm(it.u);hn.appendChild(hb);var hs=el("small");hs.textContent=soWhen(it.at);hn.appendChild(hs);head.appendChild(hn);
    more.classList.toggle("hidden",!it.mine);
    Array.prototype.forEach.call(bars.children,function(b,j){b.firstChild.style.width=j<i?"100%":"0%"});
    if(onSeen)onSeen(it);
    it.load().then(function(r){if(my!==token)return;loading=false;el0=0;if(!r||!r.data){stage.appendChild(el("p","fine","Nicht mehr verfügbar."));curDur=2;return}
      cur={it:it,data:r.data,meta:r.meta||{}};var meta=cur.meta;
      if(/^data:video/.test(r.data)){var v=document.createElement("video");v.src=r.data;v.setAttribute("playsinline","");v.autoplay=true;v.style.filter=(FILT[meta.filter||0]||FILT[0])[1];if(meta.mirror)v.classList.add("mirror");stage.appendChild(v);v.play().catch(function(){v.muted=true;v.play().catch(function(){})});
        if(meta.ov){var im=document.createElement("img");im.src=meta.ov;im.className="vov";stage.appendChild(im)}
        curDur=it.dur||5;v.onloadedmetadata=function(){curDur=it.dur===0&&!it.story?0:(v.duration&&isFinite(v.duration)?v.duration:5);el0=0}}
      else{var im2=document.createElement("img");im2.src=r.data;stage.appendChild(im2);curDur=it.story?5:(it.dur||0)}});
    if(it.story&&!it.mine)friendFoot(it);
    else if(it.mine)ownFoot(it);
    else{var cb=el("button","cpill");cb.type="button";cb.appendChild(el("span","","Antworten im Chat"));cb.onclick=function(e){e.stopPropagation();close()};foot.appendChild(cb)}
    el0=0;curDur=it.dur||0}
  /* Story eines Freundes: Emoji-Reihe, Antwortfeld mit Senden, Herz */
  function friendFoot(it){foot.classList.add("friend");
    var rx=el("div","vrx");SRX.forEach(function(e){var b=el("button","");b.type="button";b.textContent=e;b.setAttribute("aria-label",tr("Reagieren mit")+" "+e);b.onclick=function(ev){ev.stopPropagation();reply(it,e,b)};rx.appendChild(b)});foot.appendChild(rx);
    var row=el("div","vrow");inp=document.createElement("input");inp.className="vreply";inp.placeholder=tr("Antworten …");inp.setAttribute("aria-label",tr("Antworten …"));inp.setAttribute("enterkeyhint","send");inp.maxLength=500;
    var sd=el("button","vsend hidden");sd.type="button";sd.setAttribute("aria-label",tr("Senden"));sd.innerHTML=soSvg(SOI.send);
    var lk=el("button","vlike"+(it.liked?" on":""));lk.type="button";lk.setAttribute("aria-label",tr(it.liked?"Gefällt mir nicht mehr":"Gefällt mir"));lk.setAttribute("aria-pressed",String(!!it.liked));lk.innerHTML=SVI.heart;
    inp.oninput=function(){var h=!!inp.value.trim();sd.classList.toggle("hidden",!h);lk.classList.toggle("hidden",h)};
    inp.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();go()}};inp.onblur=function(){setTimeout(function(){if(!inp||!inp.value.trim())foot.classList.remove("typing")},50)};inp.onfocus=function(){foot.classList.add("typing")};
    function go(){var v=inp.value.trim();if(!v)return;inp.value="";inp.oninput();reply(it,v,null);inp.blur()}
    sd.onpointerdown=function(e){e.preventDefault()};sd.onclick=function(e){e.stopPropagation();go()};
    lk.onclick=function(e){e.stopPropagation();it.liked=!it.liked;lk.classList.toggle("on",it.liked);lk.setAttribute("aria-pressed",String(it.liked));lk.setAttribute("aria-label",tr(it.liked?"Gefällt mir nicht mehr":"Gefällt mir"));
      if(it.liked){lk.classList.remove("pop");void lk.offsetWidth;lk.classList.add("pop");if(navigator.vibrate)try{navigator.vibrate(8)}catch(_){}}
      soApi("/api/stories/item/"+it.id+"/like","POST",{on:it.liked})};
    row.appendChild(inp);row.appendChild(sd);row.appendChild(lk);foot.appendChild(row);
    [rx,row].forEach(function(n){n.addEventListener("pointerdown",function(e){e.stopPropagation()});n.addEventListener("pointerup",function(e){e.stopPropagation()})})}
  function reply(it,text,btn){soApi("/api/chat/"+it.u.id,"POST",{kind:"text",body:text,meta:{reply:{text:"story",kind:"story"}}}).then(function(j){say(j.status===200?(btn?"Reaktion gesendet":"Antwort gesendet"):"Nicht gesendet. Versuch es noch mal.")});
    soSentSound();if(btn){var f=el("span","vfly");f.textContent=text;var r=btn.getBoundingClientRect(),orr=o.getBoundingClientRect();f.style.left=(r.left-orr.left+r.width/2)+"px";f.style.top=(r.top-orr.top)+"px";o.appendChild(f);setTimeout(function(){f.remove()},1100)}}
  /* eigene Story: unten links Auge (Angesehen + Gefällt) */
  function ownFoot(it){foot.classList.add("own");var a=el("button","vact");a.type="button";a.setAttribute("aria-label",tr("Wer hat sie angesehen"));
    a.innerHTML=SVI.eye;var n1=el("span");n1.textContent=String(it.views||0);a.appendChild(n1);a.insertAdjacentHTML("beforeend",SVI.heart);var n2=el("span");n2.textContent=String(it.likes||0);a.appendChild(n2);
    a.onclick=function(e){e.stopPropagation();soStoryActivity(it,function(){n1.textContent=String(it.views||0);n2.textContent=String(it.likes||0)})};
    a.addEventListener("pointerdown",function(e){e.stopPropagation()});a.addEventListener("pointerup",function(e){e.stopPropagation()});foot.appendChild(a)}
  function ownMenu(){var it=items[i];if(!it||!it.mine)return;
    menu(tr("Meine Story"),"",[{t:tr("Senden an …"),fn:function(){if(!cur)return;soPickFriends("Story senden an",function(ids){soApi("/api/flash","POST",{to:ids,story:false,media:cur.data,ov:cur.meta.ov,filter:cur.meta.filter,mirror:cur.meta.mirror,timer:5}).then(function(j){say(j.status===200?(ids.length>1?tr("An # Freunde gesendet").replace("#",ids.length):"Gesendet"):"Nicht gesendet. Versuch es noch mal.")})})}},
      {t:tr("Bearbeiten"),fn:function(){if(!cur)return;var c=cur;ED_REPL=it.id;close();if(/^data:video/.test(c.data))fetch(c.data).then(function(r){return r.blob()}).then(function(bl){soEditor({type:"video",blob:bl,mirror:!!c.meta.mirror})});else soEditor({type:"photo",url:c.data})}},
      {t:tr("Story löschen"),fn:function(){lgSure("Diese Story löschen?","Willst du sie wirklich löschen? Das kann nicht rückgängig gemacht werden.","Löschen",function(){
        soApi("/api/stories/item/"+it.id,"DELETE").then(function(j){if(j.status!==200){say("Keine Verbindung zum Server. Versuch es gleich noch mal.");return}say("Story gelöscht");
          items.splice(i,1);bars.removeChild(bars.children[i]);if(!items.length)close();else show(Math.min(i,items.length-1))})})}}]);
    var b=panel.querySelectorAll(".btn");if(b[2])b[2].classList.add("danger")}
  function loop(now){raf=requestAnimationFrame(loop);var dt=lastT?Math.min(.1,(now-lastT)/1000):0;lastT=now;var v=vid(),h=held();
    if(v){if(h&&!v.paused){v.pause();vHeld=true}else if(!h&&vHeld){vHeld=false;v.play().catch(function(){})}}
    if(h)return;el0+=dt;var b=bars.children[i];
    if(curDur>0){var p=Math.min(1,el0/curDur);if(b)b.firstChild.style.width=p*100+"%";if(p>=1)show(i+1)}else if(b)b.firstChild.style.width="100%"}
  var hold=null,downY=0,downX=0,wasHeld=false;
  stage.addEventListener("pointerdown",function(e){downY=e.clientY;downX=e.clientX;wasHeld=false;hold=setTimeout(function(){wasHeld=true;paused=true},260)});
  stage.addEventListener("pointerup",function(e){clearTimeout(hold);if(wasHeld){paused=false;return}
    if(inp&&document.activeElement===inp){inp.blur();return}
    if(e.clientY-downY>90){close();return}var w=window.innerWidth,left=e.clientX<w*.3;if(document.documentElement.dir==="rtl")left=e.clientX>w*.7;show(left?i-1:i+1)});
  show(0);raf=requestAnimationFrame(loop)}
/* Angesehen / Gefällt (eigene Story) */
function soStoryActivity(it,after){panel.className="panel vacts";sheet.classList.remove("wsh");panel.textContent="";
  var h=el("div","vah");h.appendChild(el("h3","","Aktivität"));panel.appendChild(h);var tabs=el("div","vtabs"),L=el("div","valist");panel.appendChild(tabs);panel.appendChild(L);
  L.appendChild(el("p","fine","Lädt …"));var c=el("button","link","Schließen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden");
  soApi("/api/stories/item/"+it.id+"/viewers").then(function(r){if(r.status!==200){L.textContent="";L.appendChild(el("p","fine","Keine Verbindung zum Server. Versuch es gleich noch mal."));return}
    var V=r.viewers||[],K=r.likes||[];it.views=V.length;it.likes=K.length;if(after)after();var k=0;
    function tab(n,svg,lab,cnt){var b=el("button","vtab");b.type="button";b.innerHTML=svg;b.appendChild(el("span","",lab));var s=el("b");s.textContent=String(cnt);b.appendChild(s);b.onclick=function(){k=n;paint()};tabs.appendChild(b);return b}
    var t1=tab(0,SVI.eye,"Angesehen",V.length),t2=tab(1,SVI.heart,"Gefällt",K.length);
    function paint(){t1.setAttribute("aria-pressed",String(k===0));t2.setAttribute("aria-pressed",String(k===1));L.textContent="";var arr=k?K:V;
      if(!arr.length){L.appendChild(el("p","fine vaempty",k?"Noch keine Likes.":"Noch niemand hat sie angesehen."));return}
      arr.forEach(function(u){var row=el("div","varow");row.appendChild(soAv(u,42));var t=el("div","sti");var n=el("b");n.textContent=soFull(u);t.appendChild(n);var s=el("small");s.textContent=(u.user?"@"+u.user+" · ":"")+soWhen(u.at);t.appendChild(s);row.appendChild(t);
        if(k===1||u.liked){var hh=el("span","vahrt");hh.innerHTML=SVI.heart;hh.setAttribute("aria-label",tr("Gefällt"));row.appendChild(hh)}L.appendChild(row)})}
    paint()})}
/* Freunde auswählen (z. B. Story weiterschicken) */
function soPickFriends(title,cb){var o=soOver("fsend");var sel={};
  var top=el("div","otop");top.appendChild(soBack(function(){o.remove()}));top.appendChild(el("b","",title));o.appendChild(top);
  var L=el("div","slist");if(!SOF.friends.length)L.appendChild(el("p","fine snote","Noch keine Freunde. Suche oben nach einem Namen."));
  SOF.friends.forEach(function(u){var r=el("label","spick");r.appendChild(soAv(u,44));var t=el("div","sti");var n=el("b");n.textContent=soFull(u);t.appendChild(n);r.appendChild(t);var c=document.createElement("input");c.type="checkbox";c.onchange=function(){if(c.checked)sel[u.id]=u;else delete sel[u.id];upd()};r.appendChild(c);L.appendChild(r)});
  o.appendChild(L);var bar=el("div","sendbar");var lab=el("span","");bar.appendChild(lab);var b=el("button","cpill main");b.type="button";b.innerHTML=soSvg(SOI.send);b.disabled=true;b.setAttribute("aria-label",tr("Senden"));
  b.onclick=function(){var ids=Object.keys(sel);if(!ids.length)return;b.disabled=true;o.remove();cb(ids)};bar.appendChild(b);o.appendChild(bar);
  function upd(){var n=Object.keys(sel).map(function(i){return soNm(sel[i])});lab.textContent=n.join(", ");b.disabled=!n.length;bar.classList.toggle("on",!!n.length)}upd()}
