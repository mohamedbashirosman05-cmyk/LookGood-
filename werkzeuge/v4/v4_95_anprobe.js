/* ===== Anprobe (27.12.2026): Antippen = der Charakter trägt es =====
   Der Server (server/tryon.js) macht EIN Bild für das ganze Outfit und hebt jede Kombination auf. Das Handy merkt sie sich zusätzlich.
   - vorher einmal fragen, weil die Fotos der Kleidung an den KI-Anbieter gehen (Regel von Apple und DSGVO)
   - kurz warten, ob noch ein Teil dazukommt: Oberteil + Hose + Schuhe = ein Bild statt drei
   - reißt die Verbindung ab, wird nachgefragt und nie doppelt bestellt */
var TRYT={wait:1500};
function tryOkay(){return !!(SRV&&SRV.tryon&&soOn())}
function tryWant(){return tryOkay()&&prof.aitry!==true&&!prof.aitryno}      /* noch nie gefragt */
tryReady=function(){return tryOkay()&&prof.aitry===true&&!(TRY.down>Date.now())};
/* gleiches Foto + gleiche Art = gleiches Bild; ein verbessertes Foto bekommt ein neues */
tryKey=function(){var L=tryItems();return L.length?(prof.uid||"")+"|"+chrId()+"|"+L.map(function(it){return it.id+"."+it.img.length.toString(36)+"."+it.cat+"."+(it.sub||"")}).sort().join(","):""};
function tryLine(t,fn){var n=$("wNote");if(!n)return;n.textContent="";n.classList.toggle("hidden",!t);n.classList.toggle("act",!!fn);if(!t)return;
  if(!fn){n.textContent=tr(t);return}var b=el("button","wnb",t);b.type="button";b.onclick=fn;n.appendChild(b)}
function trySeen(){return cur==="wardrobe"&&sheet.classList.contains("hidden")&&$("osheet").classList.contains("hidden")&&!SUBS.length&&!document.hidden}
mainBtn=(function(o){return function(act){o("");clearTimeout(mainBtn.t);if(TRY.busy)return;var k=tryKey();if(!k||!tryOkay()||act!=="try")stBusy("");
  if(!k||!tryOkay())return tryLine("");
  if(act!=="try")return tryLine(TRY.shown?"Von KI erstellt":"");
  if(prof.aitry!==true){stBusy("");tryLine("Anprobe einschalten",function(){tryAsk(wdPhotoShow)});
    if(!prof.aitryno&&trySeen()&&!tryAsk.on)mainBtn.t=setTimeout(function(){if(trySeen()&&tryWant()&&tryKey())tryAsk(wdPhotoShow)},500);return}
  if(TRY.fail===k||TRY.down>Date.now()){stBusy("");return tryLine(TRY.lim?"Morgen geht es weiter":"Erneut versuchen",TRY.lim?null:function(){TRY.fail="";TRY.down=0;wdPhotoShow()})}
  tryLine("");if(!trySeen()){stBusy("");return}
  stBusy("Wird angezogen …");
  mainBtn.t=setTimeout(function(){if(TRY.busy)return;if(tryKey()===k&&trySeen())tryOn();else stBusy("")},TRYT.wait)}})(mainBtn);
document.addEventListener("visibilitychange",function(){if(!document.hidden&&cur==="wardrobe"&&!TRY.busy&&$("wPh"))setTimeout(wdPhotoShow,200)});
tryOn=function(){if(TRY.busy)return;var L=tryItems(),k=tryKey();if(!L.length||!tryReady())return;
  TRY.busy=true;TRY.lim=0;tryLine("");spinStop();setMode();stBusy("Wird angezogen …");
  var t0=Date.now(),key="",net=0,sl=setTimeout(function(){if(TRY.busy)stBusy("Gleich fertig …")},14000);
  function end(){clearTimeout(sl);TRY.busy=false;stBusy("")}
  function bad(j){end();var e=j.error||"",now=Date.now();TRY.fail=k;
    if(e==="ai_consent"){TRY.fail="";prof.aitry=false;prof.aitryno=0;saveProf();return wdPhotoShow()}
    TRY.lim=e==="limit"||e==="limit_all"?1:0;if(e==="no_ai"||e==="no_credit"||e==="ai_setup")TRY.down=now+6e5;
    wdPhotoShow();if(TRY.lim){if(TRY.limAt&&now-TRY.limAt<6e5)return;TRY.limAt=now}      /* Tagesgrenze nur einmal sagen; schon bezahlte Outfits gehen weiter */
    say(e==="limit"?"Du hast heute schon viele Outfits anprobiert. Morgen geht es weiter.":e==="limit_all"?"Die Anprobe ist für heute ausgeschöpft. Morgen geht es weiter.":e==="blocked"?"Dieses Outfit kann die Anprobe nicht zeigen.":
      e==="ai_busy"||e==="slow_down"?"Die Anprobe ist gerade sehr gefragt. Versuch es gleich noch mal.":e==="net"?"Keine Verbindung. Versuch es gleich noch mal.":"Die Anprobe hat gerade nicht geklappt.")}
  function later(ms){setTimeout(function(){ask()},ms)}
  function ask(){(key?api("/api/tryon/"+key,"GET"):api("/api/tryon","POST",tryBody.last)).then(function(j){net=0;
      if(j.status===200&&j.img){end();return tPut(k,j.img).then(wdPhotoShow,wdPhotoShow)}
      if(j.status===202&&j.key&&Date.now()-t0<18e4){key=j.key;return later(600)}
      if(j.status===404&&key&&!ask.re){ask.re=1;key="";return later(400)}      /* Server neu gestartet: noch einmal bestellen */
      bad(j)}).catch(function(){if(++net>4||Date.now()-t0>18e4)return bad({error:"net"});later(1200*net)})}
  tryBody.last=tryBody();ask.re=0;ask()};
/* Name des Teils bleibt auf dem Handy; der Anbieter bekommt nur Bild und Art */
tryBody=(function(o){return function(){var b=o();b.items.forEach(function(it){delete it.name});return b}})(tryBody);
/* Teil gelöscht → gespeicherte Bilder mit diesem Teil auch auf dem Handy löschen (auf dem Server macht es server/tryon.js) */
function tryForget(gone){return tdb().then(function(db){if(!db)return;try{var t=db.transaction("t","readwrite"),s=t.objectStore("t"),r=s.getAllKeys();
  r.onsuccess=function(){r.result.forEach(function(k){var K=String(k);if(gone.some(function(id){return K.indexOf("|"+id+".")>=0||K.indexOf(","+id+".")>=0}))s.delete(k)})};t.oncomplete=t.onerror=function(){db.close()}}catch(e){}})}
var tryIds=null;function tryIdSet(){return WD.items.map(function(it){return it.id})}
wdLoad=(function(o){return function(){return o().then(function(r){if(!tryIds)tryIds=tryIdSet();return r})}})(wdLoad);
saveFit=(function(o){return function(){var n=tryIdSet(),g=(tryIds||[]).filter(function(id){return n.indexOf(id)<0});tryIds=n;if(g.length)tryForget(g);return o()}})(saveFit);
/* ---------- Erlaubnis ---------- */
function trySet(on){return soApi("/api/me/ai","PUT",{on:on,what:"try"}).then(function(j){if(j.status!==200){offline();return false}prof.aitry=on;prof.aitryno=on?0:1;saveProf();return true})}
function tryAsk(then){if(tryAsk.on)return;tryAsk.on=true;var kid=myAge()<16,yes=false;osheet(function(P){P.classList.add("moask","tryask");
  /* Bild statt Zeichen: dein Charakter und die Teile, die er gleich trägt */
  var f=el("div","trypic"),c=el("span","trych"),ci=document.createElement("img");ci.alt="";ci.src=LG_CHARS[chrId()];c.appendChild(ci);f.appendChild(c);
  var on=fitItems()||{};Object.keys(on).filter(function(k){return on[k]&&on[k].img}).slice(0,3).forEach(function(k){var s=el("span","tryit"),i=document.createElement("img");i.alt="";i.src=on[k].img;s.appendChild(i);f.appendChild(s)});P.appendChild(f);
  P.appendChild(el("h3","","Dein Charakter zieht es an"));
  P.appendChild(el("p","mogt","Eine KI macht daraus ein Bild. Dafür gehen die Fotos deiner Teile und dein Charakter an den KI-Anbieter OpenAI. Dein Name, dein Alter und deine Chats gehen nicht mit."));
  var par=null;if(kid){var l=el("label","mochk");par=document.createElement("input");par.type="checkbox";l.appendChild(par);l.appendChild(el("span","","Meine Eltern sind einverstanden"));P.appendChild(l)}
  var b=el("button","btn primary","Zustimmen und anziehen");b.type="button";b.disabled=kid;if(par)par.onchange=function(){b.disabled=!par.checked};
  b.onclick=function(){b.disabled=true;trySet(true).then(function(ok){b.disabled=false;if(!ok)return;yes=true;TRY.fail="";TRY.down=0;closeO()})};P.appendChild(b);
  var d=el("button","link mini","Datenschutzerklärung");d.type="button";d.onclick=function(){tryAsk.doc=1;closeO();legalDoc("privacy")};P.appendChild(d)},"Nicht jetzt");
  OCLOSE=function(){tryAsk.on=false;$("opanel").classList.remove("tryask");if(!yes&&!tryAsk.doc&&prof.aitry!==true){prof.aitryno=1;saveProf()}tryAsk.doc=0;if(then)then(yes)}}
function tryRow(){return{svg:'<svg viewBox="0 0 24 24" aria-hidden="true">'+WIC.tops+'</svg>',t:"Anprobe erlauben",s:"Fotos deiner Kleidung dürfen an den KI-Anbieter gehen",sw:"aitry",on:function(v){
  if(!v)return trySet(false).then(function(ok){if(ok)say("Die Anprobe ist aus");else{prof.aitry=true;saveProf()}subRefresh()});
  prof.aitry=false;saveProf();tryAsk(subRefresh)}}}
meHook=(function(o){return function(p){if(typeof p.aiTry==="boolean"&&prof.aitry!==p.aiTry){prof.aitry=p.aiTry;saveProf()}return o(p)}})(meHook);
/* Hilfe: Antwort zur Anprobe nur zeigen, wenn es sie gibt */
faqList=(function(o){return function(B){var x=["Wie funktioniert die Anprobe?","Tippe ein Teil an, dann zeigt ein KI-Bild deinen Charakter damit. Das erste Mal dauert ein paar Sekunden, danach ist dasselbe Outfit sofort da. Das Bild kann leicht von deiner Kleidung abweichen."],i=FAQ.indexOf(faqList.x);
  if(i>=0)FAQ.splice(i,1);faqList.x=x;if(tryOkay())FAQ.splice(2,0,x);return o(B)}})(faqList);
