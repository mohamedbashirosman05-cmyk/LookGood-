/* ===== Paket 8: iPad und Computer nutzen den ganzen Bildschirm (wie WhatsApp für iPad/Web).
   Handy bleibt unverändert. Groß = mind. 768 px breit UND 560 px hoch (Handy quer bleibt Handy). ===== */
var BIGQ=window.matchMedia?matchMedia("(min-width:768px) and (min-height:560px)"):{matches:false};
function bigOn(){return !!BIGQ.matches}
/* rechte Seite in Chats, wenn kein Chat offen ist */
(function(){var p=el("div","");p.id="bigph";p.setAttribute("aria-hidden","true");var i=el("span","bpi");i.innerHTML='<svg viewBox="0 0 24 24"><path d="M20 15a2 2 0 0 1-2 2H8l-4 3.5V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/></svg>';p.appendChild(i);
  p.appendChild(el("b","","Wähle einen Chat"));p.appendChild(el("span","","Deine Nachrichten mit Freunden erscheinen hier."));app.appendChild(p)})();
/* Tab wechseln: was zur alten Seite gehört, schließt sich (auf dem Handy liegt es ohnehin über der Leiste) */
var BIGOV=["sprof","scontact","sreq","sact","sfr","sclose"];
showTab=(function(o){return function(k){if(bigOn()){
    if(k!=="friends"){if($("schat"))soChatClose();BIGOV.forEach(function(id){var x=$(id);if(x)x.remove()})}
    var pr=$("profile");if(pr&&!pr.classList.contains("hidden")){pr.classList.add("hidden");subAllClose()}}
  var r=o.apply(this,arguments);if(bigOn()&&k==="chat"&&typeof aiListPaint==="function")aiListPaint();return r}})(showTab);
/* offener Chat ist in der Liste markiert; beim Wechsel direkt von Chat zu Chat alles sauber beenden */
function bigSel(){var id=CH.u&&$("schat")?CH.u.id:"";document.querySelectorAll("#v-friends .crow").forEach(function(r){r.classList.toggle("sel",!!id&&r.dataset.uid===id)})}
soRow=(function(o){return function(f){var r=o.apply(this,arguments);if(f&&f.id)r.dataset.uid=f.id;if(CH.u&&$("schat")&&f&&CH.u.id===f.id)r.classList.add("sel");return r}})(soRow);
soChat=(function(o){return function(u){if(bigOn()&&cur!=="friends")showTab("friends");if($("schat")){clearInterval(CH.tm);if(typeof VREC!=="undefined"&&VREC)soRecEnd();if(VP.au){VP.au.pause();VP.au=null;VP.id=null}}
  BIGOV.forEach(function(id){if(bigOn()){var x=$(id);if(x)x.remove()}});var r=o.apply(this,arguments);bigSel();return r}})(soChat);
soChatClose=(function(o){return function(){var r=o.apply(this,arguments);bigSel();return r}})(soChatClose);
/* Einstellungen wie in der iPad-App: Liste links, gewählte Seite rechts */
pgSettings=(function(o){return function(){o();var s=SUBS[SUBS.length-1];if(!s||s.classList.contains("sroot"))return;s.classList.add("sroot");app.classList.add("sroot-on");s._cur=-1;
  var b0=s._build;s._build=function(){b0();sMark()};
  function sMark(){var R=s.querySelectorAll(".subb .set");R.forEach(function(x,i){x.classList.toggle("cur",i===s._cur)})}
  s.addEventListener("click",function(e){if(!bigOn())return;var r=e.target.closest(".subb .set");if(!r||!s.contains(r)||r.classList.contains("warn"))return;
    var i=[].indexOf.call(s.querySelectorAll(".subb .set"),r);SUBS.slice(SUBS.indexOf(s)+1).forEach(function(x){subClose(x)});s._cur=i;sMark();
    setTimeout(function(){var n=SUBS[SUBS.indexOf(s)+1];if(n)n.classList.add("lvl1")},0)},true);
  if(bigOn())setTimeout(function(){if(SUBS[SUBS.length-1]!==s)return;var f=s.querySelector(".subb .set");if(f)f.click()},40)}})(pgSettings);
subClose=(function(o){return function(s){if(s&&s.classList.contains("sroot")){SUBS.slice(SUBS.indexOf(s)+1).forEach(function(x){o(x)});app.classList.remove("sroot-on")}return o.apply(this,arguments)}})(subClose);
/* Drehen / Fenster größer-kleiner: Mo-Liste malen, Markierung im Chat aktualisieren */
(function(){var f=function(){if(bigOn()&&cur==="chat"&&typeof aiListPaint==="function")aiListPaint();bigSel()};if(BIGQ.addEventListener)BIGQ.addEventListener("change",f);else if(BIGQ.addListener)BIGQ.addListener(f)})();
