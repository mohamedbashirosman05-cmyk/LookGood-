/* ===== Garderobe: Foto-Charaktere + Anprobe (5.12.2026) =====
   12 Foto-Charaktere (mit Google Gemini erstellt, eingebettet in window.LG_CHARS).
   „Anziehen“ schickt den Charakter + die Fotos der angezogenen Teile an den Server (/api/tryon);
   der lässt die Google-Bild-KI ein Foto des Charakters in genau diesen Sachen machen.
   Fertige Anproben werden auf dem Gerät gemerkt (IndexedDB lookgood_try) und kosten beim nächsten Mal nichts. */
var CHM=["m1","m2","m3","m4","m5","m6"],CHW=["w1","w2","w3","w4","w5","w6"],TRY={busy:false,shown:""},wpFront="wpa";
function chrId(){var c=prof.char;return c&&window.LG_CHARS&&LG_CHARS[c]?c:(fem()?"w1":"m1")}
function tryItems(){var its=fitItems();return Object.keys(its).map(function(k){return its[k]}).filter(function(it){return it&&it.img&&it.cat!=="under"})}
function tryKey(){var L=tryItems();return L.length?(prof.uid||"")+"|"+chrId()+"|"+L.map(function(it){return it.id}).sort().join(","):""}
function tdb(){return new Promise(function(res){try{var r=indexedDB.open("lookgood_try",1);r.onupgradeneeded=function(){r.result.createObjectStore("t")};r.onsuccess=function(){res(r.result)};r.onerror=function(){res(null)}}catch(e){res(null)}})}
function tGet(k){if(!k)return Promise.resolve(null);return tdb().then(function(db){if(!db)return null;return new Promise(function(res){try{var q=db.transaction("t").objectStore("t").get(k);q.onsuccess=function(){res(q.result||null);db.close()};q.onerror=function(){res(null)}}catch(e){res(null)}})})}
function tPut(k,v){return tdb().then(function(db){if(!db)return;return new Promise(function(res){try{var t=db.transaction("t","readwrite");t.objectStore("t").put(v,k);t.oncomplete=function(){db.close();res()};t.onerror=function(){res()}}catch(e){res()}})})}
function tClear(){try{indexedDB.deleteDatabase("lookgood_try")}catch(e){}}
var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>';
function wdPhoto(){var st=$("wStage");if(!st)return null;var box=$("wPh");if(box)return box;
  box=el("div","wph");box.id="wPh";var bg=document.createElement("img");bg.className="wpbg";bg.alt="";bg.setAttribute("aria-hidden","true");box.appendChild(bg);
  ["wpa","wpb"].forEach(function(c){var i=document.createElement("img");i.className="wpi "+c;i.alt="";i.draggable=false;box.appendChild(i)});
  box.appendChild(el("div","wpshim"));st.insertBefore(box,st.firstChild);
  var cb=el("button","wpchar");cb.type="button";cb.setAttribute("aria-label",tr("Charakter wechseln"));cb.innerHTML=wico("user");cb.onclick=function(){chrSheet(false)};st.appendChild(cb);
  var go=el("button","wptry hidden");go.id="wTry";go.type="button";go.innerHTML=SPK;go.appendChild(el("span","","Anziehen"));go.onclick=tryOn;st.appendChild(go);
  var bz=el("div","wpbusy hidden");bz.id="wBusy";bz.setAttribute("role","status");bz.appendChild(el("span","spin"));bz.appendChild(el("span","","Wird angezogen …"));st.appendChild(bz);
  // Halten zeigt den Charakter ohne Outfit (Vorher / Nachher)
  var ht=null;box.addEventListener("pointerdown",function(){if(!TRY.shown)return;ht=setTimeout(function(){box.classList.add("peek")},350)});
  ["pointerup","pointerleave","pointercancel"].forEach(function(e){box.addEventListener(e,function(){clearTimeout(ht);box.classList.remove("peek")})});
  window.addEventListener("resize",wpFit);return box}
function wpFit(){var st=$("wStage"),box=$("wPh");if(!st||!box)return;box.classList.toggle("wide",st.clientWidth/Math.max(1,st.clientHeight)>.62)}
function wdSet(src){var box=wdPhoto();if(!box)return;wpFit();var front=box.querySelector("."+wpFront);if(front.getAttribute("src")===src&&front.classList.contains("on"))return;
  var nx=box.querySelector(wpFront==="wpa"?".wpb":".wpa"),done=false;box.style.setProperty("--peek","url("+LG_CHARS[chrId()]+")");
  nx.onload=function(){if(done)return;done=true;nx.classList.add("on");front.classList.remove("on");wpFront=wpFront==="wpa"?"wpb":"wpa";box.querySelector(".wpbg").src=src};nx.src=src;if(nx.complete&&nx.naturalWidth)nx.onload()}
function tryBtn(on){var b=$("wTry");if(b)b.classList.toggle("hidden",!on||TRY.busy)}
function wdPhotoShow(){var box=wdPhoto();if(!box)return;var k=tryKey();
  if(!k){TRY.shown="";wdSet(LG_CHARS[chrId()]);tryBtn(false);return}
  tGet(k).then(function(img){if(k!==tryKey())return;if(img){TRY.shown=k;wdSet(img);tryBtn(false)}else{TRY.shown="";wdSet(LG_CHARS[chrId()]);tryBtn(true)}})}
function tryOn(){if(TRY.busy)return;var L=tryItems(),k=tryKey();if(!L.length)return;
  if(!SRV)return info("Anziehen braucht den Server","Die KI zieht deinem Charakter deine Kleidung über den LOOK GOOD Server an. Öffne die App über deinen Online-Link und melde dich an.");
  if(!soOn())return say("Melde dich zuerst an.");
  if(!SRV.tryon)return info("Anprobe noch nicht eingerichtet","Auf dem Server fehlt noch der Google-Schlüssel. Sobald er eingetragen ist, funktioniert das Anziehen.");
  TRY.busy=true;tryBtn(false);$("wBusy").classList.remove("hidden");$("wPh").classList.add("busy");
  var end=function(){TRY.busy=false;var z=$("wBusy");if(z)z.classList.add("hidden");var p=$("wPh");if(p)p.classList.remove("busy")};
  api("/api/tryon","POST",{char:chrId(),items:L.map(function(it){return{id:it.id,cat:it.cat,sub:it.sub,name:it.name||"",img:it.img}})}).then(function(j){end();
    if(j.status===200&&j.img){tPut(k,j.img).then(function(){if(k===tryKey()){TRY.shown=k;wdSet(j.img);tryBtn(false)}});if(!j.cached)say("Fertig angezogen");return}
    tryBtn(true);say(j.error==="limit"?"Du hast heute schon viele Outfits anprobiert. Morgen geht es weiter.":j.error==="ai_busy"||j.error==="slow_down"?"Die KI ist gerade ausgelastet. Versuch es gleich noch mal.":j.error==="no_ai"?"Auf dem Server fehlt noch der Google-Schlüssel.":"Das Anziehen hat nicht geklappt. Versuch es noch mal.")
  }).catch(function(){end();tryBtn(true);say("Keine Verbindung zum Server. Versuch es gleich noch mal.")})}
function chrSheet(first){panel.className="panel wsheet chs";sheet.classList.add("wsh");panel.textContent="";
  panel.appendChild(el("h3","",first?"Wähle deinen Charakter":"Charakter wechseln"));
  panel.appendChild(el("p","fine","Ihm wird deine Kleidung angezogen. Du kannst ihn jederzeit wechseln."));
  (fem()?[["Frauen",CHW],["Männer",CHM]]:[["Männer",CHM],["Frauen",CHW]]).forEach(function(g){panel.appendChild(el("small","wlab",g[0]));var gr=el("div","chgrid");
    g[1].forEach(function(id,i){var b=el("button","chc"+(id===chrId()?" on":""));b.type="button";b.setAttribute("aria-label",tr(g[0])+" "+(i+1));b.setAttribute("aria-pressed",String(id===chrId()));
      var im=document.createElement("img");im.src=LG_CHARS[id];im.alt="";b.appendChild(im);b.onclick=function(){prof.char=id;saveProf();closeSheet();wdPhotoShow()};gr.appendChild(b)});panel.appendChild(gr)});
  var c=el("button","link",first?"Später":"Schließen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")}
