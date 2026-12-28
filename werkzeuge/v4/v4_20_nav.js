/* ===== Paket 2: Navigation – 4 Tabs, eine Kopfzeile pro Seite, Willkommen, Hinweise zur richtigen Zeit ===== */
(function(){var h=document.querySelector("header.bar");if(h&&!$("btitle")){var t=el("h1","btitle");t.id="btitle";h.insertBefore(t,$("avatar"))}})();
/* Profilkreis: auf Home/Garderobe in der oberen Leiste, in Chats und bei Mo in deren Kopfzeile (eine Zeile pro Seite) */
var AVB=$("avatar");
function placeHead(k){k=k||cur;var a=AVB;if(!a)return;app.classList.remove("tab-home","tab-wardrobe","tab-friends","tab-chat");app.classList.add("tab-"+k);
  var bt=$("btitle");if(bt)bt.textContent=k==="wardrobe"?tr("Garderobe"):"";
  var host=null;if(k==="friends")host=document.querySelector("#v-friends .chead2 .hacts");else if(k==="chat")host=document.querySelector("#v-chat .chead");
  if(!host)host=document.querySelector("header.bar");if(a.parentNode!==host)host.appendChild(a)}
var _showTab=showTab;showTab=function(k){_showTab(k);placeHead(k)};
KEYS.forEach(function(k){$("t-"+k).onclick=function(){showTab(k)}});
var _soPaint=soPaint;soPaint=function(){var hb=document.querySelector("header.bar");if(AVB&&hb&&AVB.parentNode!==hb&&$("v-friends").contains(AVB))hb.appendChild(AVB);_soPaint.apply(this,arguments);if(cur==="friends")placeHead("friends")};

/* ---------- Willkommen: drei kurze Seiten (wie Pinterest/Duolingo), dann Konto erstellen / Anmelden ---------- */
var WPG=[{v:"items",t:"Fotografiere deine Kleidung",p:"Ein Foto genügt. LOOK GOOD schneidet das Teil aus und legt es in deine Garderobe."},
  {v:"people",t:"Stell dir Outfits zusammen",p:"Leg deine Teile nebeneinander und sieh sofort, was zusammenpasst."},
  {v:"mo",t:"Mo stylt dich jeden Tag",p:"Passend zum Wetter, zu deinem Tag und zu dem, was du hast."}];
function buildWelcome(){var w=$("welcome");if(!w)return;var top=w.querySelector(".wtop");var box=$("wel");
  if(!box){box=el("div","wel");box.id="wel";if(top)top.replaceWith(box);else w.querySelector(".wrap").insertBefore(box,w.querySelector(".wrap").firstChild)}
  var pos=box.querySelector(".wtrack")?Math.round(box.querySelector(".wtrack").scrollLeft/Math.max(1,box.querySelector(".wtrack").clientWidth)):0;
  box.textContent="";var lg=el("div","wlogo");lg.innerHTML='L<span class="o">OO</span>K G<span class="o">OO</span>D';lg.setAttribute("aria-label","LOOK GOOD");box.appendChild(lg);
  var tr_=el("div","wtrack noswipe");tr_.setAttribute("role","region");tr_.setAttribute("aria-label",tr("Was LOOK GOOD kann"));
  WPG.forEach(function(g,i){var p=el("section","wpage");p.setAttribute("aria-roledescription","slide");var v=el("div","wvis "+g.v);v.setAttribute("aria-hidden","true");
    if(g.v==="people")["w2","m1"].forEach(function(c){var im=document.createElement("img");im.alt="";im.src=LG_CHARS[c];v.appendChild(im)});
    else if(g.v==="items")["tops","bottoms","outer","shoes","bags","glasses"].forEach(function(k){var s=el("span");s.innerHTML=wico(k);v.appendChild(s)});
    else{var hd=el("div","wmh");var fx=el("span","fx");fx.innerHTML=FOX_SVG;hd.appendChild(fx);hd.appendChild(el("span","","Mo"));v.appendChild(hd);
      v.appendChild(el("div","wb me","Was ziehe ich heute an?"));v.appendChild(el("div","wb","Heute 4° und ab 15 Uhr Regen. Deine dunkle Jeans, der graue Pullover und die Wolljacke – fertig."))}
    p.appendChild(v);p.appendChild(el("h2","",g.t));p.appendChild(el("p","",g.p));tr_.appendChild(p)});
  box.appendChild(tr_);var dots=el("div","wdots");WPG.forEach(function(){dots.appendChild(el("i"))});box.appendChild(dots);
  var paint=function(){var i=Math.round(tr_.scrollLeft/Math.max(1,tr_.clientWidth));if(document.documentElement.dir==="rtl")i=Math.abs(i);[].forEach.call(dots.children,function(d,n){d.classList.toggle("on",n===i)})};
  tr_.addEventListener("scroll",paint,{passive:true});setTimeout(function(){tr_.scrollLeft=pos*tr_.clientWidth*(document.documentElement.dir==="rtl"?-1:1);paint()},0);
  clearInterval(buildWelcome.t);buildWelcome.t=setInterval(function(){if(w.classList.contains("hidden")||document.hidden)return;if(Date.now()-(buildWelcome.touch||0)<6000)return;
    var i=Math.round(Math.abs(tr_.scrollLeft)/Math.max(1,tr_.clientWidth));if(i>=WPG.length-1){clearInterval(buildWelcome.t);return}i++;tr_.scrollTo({left:i*tr_.clientWidth*(document.documentElement.dir==="rtl"?-1:1),behavior:"smooth"})},4800);
  tr_.addEventListener("pointerdown",function(){buildWelcome.touch=Date.now()},{passive:true})}
buildWelcome();

/* ---------- Hinweis „Benachrichtigungen“: erst wenn es Freunde/Nachrichten gibt, einmal, als Blatt von unten ---------- */
soPushCard=function(){};
function pushNudge(){if(!soOn()||prof.nF===false||ls("lg_pushhide")||pushNudge.shown)return;if(!SOF||!SOF.friends||!SOF.friends.length)return;
  var ios=soIOS()&&!soStandalone(),ask=!ios&&soPushOk()&&Notification.permission==="default";if(!ios&&!ask)return;
  if(document.querySelector("#osheet:not(.hidden), #sheet:not(.hidden), #app>.sover"))return;
  pushNudge.shown=true;osheet(function(P){P.classList.add("nudge");var ic=el("div","nic2");ic.innerHTML=soSvg(SOI.bell);P.appendChild(ic);
    P.appendChild(el("h3","",ios?"Benachrichtigungen aufs iPhone":"Verpasse keine Nachricht"));
    P.appendChild(el("p","fine",ios?"Leg LOOK GOOD auf deinen Home-Bildschirm. Dann kommen Nachrichten wie bei jeder App.":"Erlaube Benachrichtigungen für neue Nachrichten und Anfragen."));
    var b=el("button","btn primary",ios?"So geht’s":"Einschalten");b.type="button";b.onclick=function(){closeO();ls("lg_pushhide",1);if(ios)soHomeHelp();else soPushOn(true).then(function(ok){say(ok?"Benachrichtigungen sind an.":"Benachrichtigungen wurden nicht erlaubt.")})};P.appendChild(b)},"Später");
  var c=$("opanel").querySelector("button.link:last-child");if(c)c.onclick=function(){ls("lg_pushhide",1);closeO();$("opanel").classList.remove("nudge")}}
var _soInbox=soInbox;soInbox=function(cb){return _soInbox(function(){try{if(cb)cb.apply(this,arguments)}finally{if(cur==="friends")setTimeout(pushNudge,1200)}})};
V4LANG.push(function(){buildWelcome();placeHead()});
