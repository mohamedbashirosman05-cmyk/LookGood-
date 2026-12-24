/* ===== Paket 3: Garderobe =====
   - alle 12 Figuren im weißen T-Shirt + grauer Hose, ruhiges helles Studio (das Foto selbst, kein Freistellen)
   - Antippen = anziehen: kein „Anziehen“-Knopf, kein „Look speichern“; mit Anprobe-Guthaben zieht die KI das Outfit gleich an
   - Kategorien: links Tops, Hosen & Röcke, Kleider, Jacken, Schuhe, Taschen; rechts Accessoires, Schmuck, Uhren, Brillen, Socken, Mehr
   - Mehr: Unterwäsche + eigene Kleidungsarten aus aller Welt (Suche mit echten Namen, z. B. Thobe, Macawiis, Kimono)
   - 360° bleibt aus, bis Guthaben da ist (TURN_ON) */
var TURN_ON=false;
isNewLook=function(){return true};           /* Foto direkt zeigen (Hintergrund = Studio im Foto) */
bareTop=function(){return false};
canTurn=function(){return false};
turnOn=function(){};
WIC.dresses='<path d="M9.2 3.2c.5 1.5 1.5 2.3 2.8 2.3s2.3-.8 2.8-2.3l1.4 4.6-1.9 1.6L19 20.8H5l4.5-11.4-1.7-1.6z"/>';
WIC.robe='<path d="M9 3 4.2 5.6 3 12l2.4.6L6.6 9 7 21h10l.4-12 1.2 3.6L21 12l-1.2-6.4L15 3c-.6 1.3-1.6 2-3 2s-2.4-.7-3-2z"/><path d="M12 5v16"/>';
WIC.skirt='<path d="M7.5 4h9l3.5 16.5H4z"/><path d="M7.3 7.2h9.4"/>';
WIC.hat='<path d="M7 14V9.8a5 5 0 0 1 10 0V14"/><path d="M2.5 14.5c2.6 1.6 6 2.3 9.5 2.3s6.9-.7 9.5-2.3"/><path d="M7 12h10"/>';
WIC.cap=WIC.acc;WIC.dress=WIC.dresses;
WIC.headscarf='<path d="M12 3a7 7 0 0 0-7 7v4.5c0 2.8 1.8 5.4 4 6.5h6c2.2-1.1 4-3.7 4-6.5V10a7 7 0 0 0-7-7z"/><path d="M9 10.6a3 3 0 0 1 6 0V13a3 3 0 0 1-6 0z"/>';
WIC.scarf='<path d="M5 5c3.2 2 10.8 2 14 0v4c-3.2 2-10.8 2-14 0z"/><path d="M13.5 10.6V20l3.5 1V10"/>';
WIC.tie='<path d="M10 3h4l-.8 3h-2.4z"/><path d="M10.8 6 8.6 17l3.4 4 3.4-4-2.2-11"/>';
WIC.glove='<path d="M7.5 21v-4.5L4.6 13a1.3 1.3 0 0 1 2-1.7l1.4 1.4V5.5a1.3 1.3 0 0 1 2.6 0V10m0-.5V4.3a1.3 1.3 0 0 1 2.6 0V10m0-.6V5.3a1.3 1.3 0 0 1 2.6 0V10.5m0-.5V7.8a1.3 1.3 0 0 1 2.6 0V16l-1.3 5z"/><path d="M7.5 18h9.6"/>';
WIC.swim='<path d="M8 3v4.4c0 1.4 1.8 2.4 4 2.4s4-1 4-2.4V3"/><path d="M8 7.4 6.4 12c2 1 3.6 3 4.1 6h3c.5-3 2.1-5 4.1-6L16 7.4"/>';
WIC.suit='<path d="M8.5 3 4 5.6 3 21h18L20 5.6 15.5 3 12 8.2z"/><path d="M12 8.2V21M8.5 3l1.6 5.8-1.4 1.4L12 15M15.5 3l-1.6 5.8 1.4 1.4L12 15"/>';

/* ---------- Kleidungsarten der Welt ---------- */
var WTI={};WTYPES.forEach(function(t){WTI[t[0]]=t});   /* [id, base, icon, deutscher Name, englische Art, Suchtext] */
var WHERE=[["tops","Oberkörper"],["bottoms","Beine"],["dresses","Ganzer Körper"],["outer","Darüber getragen"],["shoes","Füße"],["head","Kopf"],["acc","Sonstiges"]];
function wtList(){var a=prof.wtypes;return Array.isArray(a)?a.filter(function(x){return x&&x.id}):[]}
function wtOf(k){if(!k||k.indexOf("x:")!==0)return null;var id=k.slice(2),own=null;wtList().forEach(function(x){if(x.id===id)own=x});
  var t=WTI[id];if(t)return{id:id,base:t[1],ic:t[2],n:t[3],kind:t[4]};
  if(own)return{id:id,base:own.base==="head"?"acc":own.base||"acc",head:own.base==="head",ic:own.ic||"hanger",n:own.n||"",kind:String(own.n||"").slice(0,40),own:true};return null}
function catBase(it){var w=wtOf(it.cat);return w?w.base:it.cat}
function wtReg(){CATS=CATS.filter(function(c){return c.k.indexOf("x:")!==0});
  wtList().forEach(function(x){var w=wtOf("x:"+x.id);if(!w)return;CATS.push({k:"x:"+x.id,n:w.n,s:[w.n],wt:true});WIC["x:"+x.id]=WIC[w.ic]||WIC.hanger})}
wtReg();
/* Ein Kleid ersetzt Oberteil und Hose – und umgekehrt */
slotOf=function(it){var w=wtOf(it.cat);
  if(w){if(w.head||w.ic==="headscarf"||w.ic==="hat"||w.ic==="cap")return"acc:head";
    return{tops:"tops",bottoms:"bottoms",dresses:"dresses",outer:"outer",shoes:"shoes",socks:"socks",bags:"bags",glasses:"glasses",watch:"watch"}[w.base]||(w.base+":"+w.id)}
  return it.cat==="acc"?(it.sub==="Caps"||it.sub==="Mützen"?"acc:head":"acc:"+it.sub):it.cat==="jewelry"?"jewelry:"+it.sub:it.cat==="under"?"under:"+it.sub:it.cat};
function wearTap(it,k){var s=slotOf(it);
  if(WD.fit[s]===it.id){delete WD.fit[s];saveFit();catSheet(k,true);return}
  WD.fit[s]=it.id;if(s==="dresses"){delete WD.fit.tops;delete WD.fit.bottoms}if(s==="tops"||s==="bottoms")delete WD.fit.dresses;
  saveFit();catSheet(k,true);
  if(tryReady()&&catBase(it)!=="under")setTimeout(function(){if(cur==="wardrobe")closeSheet()},380);
  else if(!wearTap.told){wearTap.told=true;setTimeout(function(){say(tr("Angezogen")+" · "+itLabel(it))},200)}}
/* ---------- Anprobe: automatisch, wenn möglich; sonst ruhiger Hinweis auf der Bühne ---------- */
function tryReady(){return !!(SRV&&SRV.tryon&&soOn()&&!TRY.down)}
function tryNote(){say("Die Anprobe am Charakter ist gerade nicht verfügbar. Dein Outfit ist gespeichert.")}
mainBtn=function(act){var b=$("wTry");if(!b)return;b.classList.add("hidden");var n=$("wNote");
  if(!n){var st=$("wStage");if(!st)return;n=el("div","wnote hidden");n.id="wNote";n.setAttribute("role","status");st.appendChild(n)}
  var k=tryKey(),show=act==="try"&&!TRY.busy&&!VIEW.busy;
  if(show&&tryReady()&&TRY.fail!==k){n.classList.add("hidden");clearTimeout(mainBtn.t);mainBtn.t=setTimeout(function(){
      if(tryKey()===k&&!TRY.busy&&cur==="wardrobe"&&sheet.classList.contains("hidden"))tryOn()},450);return}
  n.textContent=tr("Anprobe kommt bald");n.classList.toggle("hidden",!show)};
/* wenn das Blatt zugeht und ein neues Outfit wartet: jetzt anziehen */
var _closeSheet=closeSheet;closeSheet=function(){_closeSheet();if(cur==="wardrobe"&&$("wPh"))setTimeout(wdPhotoShow,60)};
/* ---------- Mehr: Unterwäsche + eigene Arten + Charakter ---------- */
wdMore=function(){panel.textContent="";var h=el("div","wsh-h"),ic=el("span","wh");ic.innerHTML=wico("more");h.appendChild(ic);h.appendChild(el("h3","","Mehr"));
  var x=el("button","wclose");x.type="button";x.innerHTML=wico("x");x.setAttribute("aria-label",tr("Schließen"));x.onclick=closeSheet;h.appendChild(x);panel.appendChild(h);
  var g=el("div","wmore");
  function tile(k,name,icon,fn,cls){var b=el("button","wmt"+(cls?" "+cls:""));b.type="button";b.innerHTML=icon;var t=el("span","");t.textContent=name;b.appendChild(t);
    var n=WD.items.filter(function(i){return i.cat===k}).length;if(k&&n){var c=el("small","");c.textContent=n;b.appendChild(c)}
    if(k&&Object.keys(WD.fit).some(function(s){var it=byId(WD.fit[s]);return it&&it.cat===k}))b.classList.add("on");b.onclick=fn;g.appendChild(b)}
  tile("under",tr("Unterwäsche"),wico("under"),function(){catSheet("under")});
  wtList().forEach(function(x){var k="x:"+x.id,w=wtOf(k);if(w)tile(k,w.own?w.n:tr(w.n),wico(k),function(){catSheet(k)})});
  tile("",tr("Art hinzufügen"),wico("plus"),function(){wtSearch("")},"add");
  panel.appendChild(g);
  panel.appendChild(el("p","fine wmhint","Thobe, Kimono, Sari oder Macawiis: Füge jede Kleidungsart hinzu, die du trägst."));
  var r=el("button","wrowbtn");r.type="button";r.innerHTML=wico("user");r.appendChild(el("span","","Charakter wechseln"));r.onclick=function(){chrSheet(false)};panel.appendChild(r);
  wSheet()};
/* ---------- Suche: Kleidungsart hinzufügen ---------- */
function wtNorm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’'`´\-]/g,"").replace(/\s+/g," ").trim()}
function wtSearch(q){panel.textContent="";var h=el("div","wsh-h");var bk=el("button","wclose");bk.type="button";bk.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';bk.setAttribute("aria-label",tr("Zurück"));bk.onclick=wdMore;h.appendChild(bk);
  h.appendChild(el("h3","","Art hinzufügen"));var x=el("button","wclose");x.type="button";x.innerHTML=wico("x");x.setAttribute("aria-label",tr("Schließen"));x.onclick=closeSheet;h.appendChild(x);panel.appendChild(h);
  var sb=el("label","ssearch wtq");sb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';var inp=document.createElement("input");inp.type="search";inp.autocomplete="off";
  inp.placeholder=tr("Suchen, z. B. Thobe, Kimono, Sari");inp.setAttribute("aria-label",tr("Kleidungsart suchen"));inp.value=q||"";sb.appendChild(inp);panel.appendChild(sb);
  var list=el("div","wtres");list.setAttribute("role","list");panel.appendChild(list);
  var built=[];CATS.forEach(function(c){if(c.wt)return;c.s.forEach(function(s){built.push({k:c.k,s:s,cn:c.n})});if(c.s.indexOf(c.n)<0)built.push({k:c.k,s:c.n,cn:c.n})});
  function has(id){return wtList().some(function(x){return x.id===id})}
  function row(icon,name,sub,right,fn){var b=el("button","wtr");b.type="button";b.setAttribute("role","listitem");var i=el("span","wh");i.innerHTML=icon;b.appendChild(i);
    var t=el("span","wtt");var n=el("b");n.textContent=name;t.appendChild(n);if(sub){var s=el("small");s.textContent=sub;t.appendChild(s)}b.appendChild(t);
    if(right){var r=el("span","wtrr"+(right.on?" on":""));r.textContent=right.t;b.appendChild(r)}b.onclick=fn;list.appendChild(b)}
  function paint(){var v=wtNorm(inp.value);list.textContent="";
    var ws=WTYPES.filter(function(t){return!v||t[5].indexOf(v)>=0||wtNorm(tr(t[3])).indexOf(v)>=0}).map(function(t){return{t:t,nm:tr(t[3])}});
    ws.sort(function(a,b){if(v){var as=wtNorm(a.nm).indexOf(v)===0?0:1,bs=wtNorm(b.nm).indexOf(v)===0?0:1;if(as!==bs)return as-bs}return a.nm.localeCompare(b.nm,LC[li()])});
    if(v){built.filter(function(b){return wtNorm(tr(b.s)).indexOf(v)>=0||wtNorm(b.s).indexOf(v)>=0}).slice(0,6).forEach(function(b){
      row(wico(b.k),tr(b.s),tr("In „#“").replace("#",tr(b.cn)),{t:tr("Öffnen")},function(){wsub=b.s===b.cn?"Alle":b.s;catSheet(b.k,true)})})}
    if(!v)list.appendChild(el("small","wlab","Aus aller Welt"));
    ws.forEach(function(o){var t=o.t,on=has(t[0]);row(wico(t[2]),o.nm,"",{t:tr(on?"Hinzugefügt":"Hinzufügen"),on:on},function(){wtAdd({id:t[0]})})});
    if(v&&!ws.length){var e=el("div","wnone small");e.appendChild(el("p","",tr("Nichts gefunden.")));var b=el("button","btn");b.type="button";b.textContent=tr("„#“ als eigene Art anlegen").replace("#",inp.value.trim().slice(0,30));
      b.onclick=function(){wtOwn(inp.value.trim().slice(0,30))};e.appendChild(b);list.appendChild(e)}}
  inp.oninput=paint;paint();wSheet();setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},250)}
function wtAdd(x){if(!wtList().some(function(y){return y.id===x.id})){prof.wtypes=wtList().concat([x]);saveProf();wtReg()}wsub="Alle";WD.edit=false;catSheet("x:"+x.id)}
function wtOwn(name){if(!name)return;panel.textContent="";var h=el("div","wsh-h");h.appendChild(el("h3","",tr("Wo trägt man „#“?").replace("#",name)));
  var x=el("button","wclose");x.type="button";x.innerHTML=wico("x");x.setAttribute("aria-label",tr("Schließen"));x.onclick=closeSheet;h.appendChild(x);panel.appendChild(h);
  var g=el("div","wtwhere");WHERE.forEach(function(w){var b=el("button","",w[1]);b.type="button";b.onclick=function(){
    var ic={tops:"tops",bottoms:"bottoms",dresses:"robe",outer:"outer",shoes:"shoes",head:"hat",acc:"hanger"}[w[0]];wtAdd({id:"c"+Date.now().toString(36),n:name,base:w[0],ic:ic})};g.appendChild(b)});
  panel.appendChild(g);var c=el("button","link","Abbrechen");c.type="button";c.onclick=function(){wtSearch(name)};panel.appendChild(c);wSheet()}
/* eigene Art entfernen (unten im Blatt der Art) */
var _catSheet=catSheet;catSheet=function(k,keep){_catSheet(k,keep);if(!wtOf(k))return;var w=wtOf(k);
  var del=el("button","link danger","Diese Art entfernen");del.type="button";del.onclick=function(){var n=WD.items.filter(function(i){return i.cat===k}).length;
    lgSure(tr("„#“ entfernen?").replace("#",w.own?w.n:tr(w.n)),n?tr("Die Teile darin werden auch gelöscht."):"","Entfernen",function(){
      WD.items.filter(function(i){return i.cat===k}).forEach(function(it){idbDo("readwrite",function(s){return s.delete(it.id)});Object.keys(WD.fit).forEach(function(s){if(WD.fit[s]===it.id)delete WD.fit[s]})});
      WD.items=WD.items.filter(function(i){return i.cat!==k});prof.wtypes=wtList().filter(function(x){return"x:"+x.id!==k});saveProf();wtReg();saveFit();wdMore()})};
  panel.appendChild(del)};
/* Kachel „Mehr“ zeigt einen Rahmen, wenn etwas daraus angezogen ist */
var _wdOutfit=wdOutfit;wdOutfit=function(){_wdOutfit();var m=document.querySelector('.wcb[data-k="more"]');if(!m)return;var its=fitItems();
  m.classList.toggle("on",Object.keys(its).some(function(s){var c=its[s].cat;return c==="under"||c.indexOf("x:")===0}))};
/* nach Konto-Wechsel / Sprachwechsel */
V4LANG.push(function(){wtReg()});
