/* ===== 26.12.2026: Garderobe aufgeräumt (Owner) =====
   - „Mehr“ = nur noch Kleidungsart hinzufügen: kein „Charakter wechseln“ (der Knopf sitzt auf der Figur), keine Unterwäsche/Badesachen
   - eine hinzugefügte Art (z. B. Abaya) erscheint als eigene Art in der passenden Kategorie (Abaya bei Kleider, Kimono bei Jacken …), nicht mehr in „Mehr“
   - ein neues Teil öffnet sofort seine Art und ist sichtbar (kurz markiert)
   - Liste: Kopf und Arten bleiben oben stehen, nur die Teile scrollen; unten Platz für den Home-Balken
   - Kamera-Knopf auf der Figur weg (Hinzufügen geht in jeder Kategorie), „Anprobe kommt bald“ steht unter „Dein Outfit“ statt auf den Füßen */

/* ---------- Arten wohnen in ihrer Kategorie ---------- */
var CATS0={};CATS.forEach(function(c){if(c.k.indexOf("x:")!==0)CATS0[c.k]=c.s.slice()});
var WHOME={tops:1,bottoms:1,dresses:1,outer:1,shoes:1,acc:1,socks:1,jewelry:1,bags:1,watch:1,glasses:1};
var WNEW=null;
function wtHome(w){if(!w)return null;if(WHOMEX[w.id])return WHOMEX[w.id];var b=w.head?"acc":w.base;return WHOME[b]?b:null}
/* Abaya wird über der Kleidung getragen (Anprobe: darüber), man sucht sie aber bei Kleider */
var WHOMEX={abaya:"dresses"};
/* alle hinzugefügten Arten mit ihrer Kategorie (Unterwäsche/Badesachen gibt es nicht mehr) */
function wtAll(){var o=[];wtList().forEach(function(x){var w=wtOf("x:"+x.id),k=wtHome(w);if(w&&k)o.push({id:x.id,w:w,k:k,n:w.n})});return o}
wtReg=function(){CATS=CATS.filter(function(c){return c.k.indexOf("x:")!==0});
  CATS.forEach(function(c){if(CATS0[c.k])c.s=CATS0[c.k].slice()});
  wtAll().forEach(function(t){var c=CATS.filter(function(q){return q.k===t.k})[0];if(c&&c.s.indexOf(t.n)<0)c.s.push(t.n)})};
wtReg();
/* ein neues Teil in einer hinzugefügten Art merkt sich die Art (für Anprobe und Entfernen) */
function wtTag(it){if(!it||it.wt)return;var t=wtAll().filter(function(t){return t.k===it.cat&&t.n===it.sub})[0];if(t)it.wt=t.id}
function wtOfItem(it){return it&&it.wt?wtOf("x:"+it.wt):wtOf(it&&it.cat)}
slotOf=(function(o){return function(it){var w=it&&it.wt?wtOf("x:"+it.wt):null;
  if(w){if(w.head||w.ic==="headscarf"||w.ic==="hat"||w.ic==="cap")return"acc:head";
    return{tops:"tops",bottoms:"bottoms",dresses:"dresses",outer:"outer",shoes:"shoes",socks:"socks",bags:"bags",glasses:"glasses",watch:"watch"}[w.base]||(w.base+":"+w.id)}
  return o(it)}})(slotOf);
catBase=(function(o){return function(it){var w=it&&it.wt?wtOf("x:"+it.wt):null;return w?w.base:o(it)}})(catBase);
tryBody=function(){return{char:chrId(),items:tryItems().map(function(it){var x=wtOfItem(it);return{id:it.id,cat:catBase(it),sub:x?"":it.sub,kind:x?x.kind:"",name:it.name||"",img:it.img}})}};

/* alte Teile aus „Mehr“ (Kategorie x:…) einmalig in ihre Kategorie umziehen; Unterwäsche zählt nicht mehr zum Outfit */
var WMIG=false;
function wtMigrate(){if(WMIG||!WD||!WD.items)return;WMIG=true;try{var ch=[];
  WD.items.forEach(function(it){if(typeof it.cat!=="string"||it.cat.indexOf("x:")!==0)return;var w=wtOf(it.cat),k=wtHome(w);if(!k)return;
    it.wt=it.cat.slice(2);it.cat=k;it.sub=w.n;ch.push(it)});
  ch.forEach(function(it){idbDo("readwrite",function(s){return s.put(it)})});
  var off=false;Object.keys(WD.fit).forEach(function(s){var it=byId(WD.fit[s]);if(it&&catBase(it)==="under"){delete WD.fit[s];off=true}});
  if(off)saveFit()}finally{WMIG=false}}
wdOutfit=(function(o){return function(){wtMigrate();o();wNoteMove()}})(wdOutfit);

/* ---------- Kategorie-Blatt: Kopf bleibt stehen, neues Teil sichtbar, hinzugefügte Art entfernen ---------- */
catSheet=(function(o){return function(k,keep){wtMigrate();o(k,keep);
  var h=panel.querySelector(".wsh-h"),ch=panel.querySelector(".wchips");
  if(h&&h.parentNode===panel){var st=panel.scrollTop,cx=ch?ch.scrollLeft:0,s=el("div","wstick");panel.insertBefore(s,h);s.appendChild(h);
    if(ch&&ch.parentNode===panel){s.appendChild(ch);ch.scrollLeft=cx}panel.scrollTop=st}
  /* gewählte Art immer sichtbar in der Reihe */
  var on=panel.querySelector('.wchips button[aria-pressed="true"]');if(on){try{on.scrollIntoView({block:"nearest",inline:"nearest"})}catch(e){}}
  var t=wtAll().filter(function(t){return t.k===k&&t.n===wsub})[0];
  if(t){var del=el("button","link danger wtdel","Diese Art entfernen");del.type="button";del.onclick=function(){wtRemove2(t)};panel.appendChild(del)}
  if(WNEW){var id=WNEW;WNEW=null;var list=WD.items.filter(function(i){return i.cat===k&&i.sub===wsub}),ix=-1;
    list.forEach(function(i,n){if(i.id===id)ix=n});var tile=ix>=0?panel.querySelectorAll(".wgrid .wit")[ix]:null;
    if(tile){tile.classList.add("wnew");setTimeout(function(){try{tile.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(e){tile.scrollIntoView(false)}},80);
      setTimeout(function(){tile.classList.remove("wnew")},2200)}}}})(catSheet);
function wtRemove2(t){var its=WD.items.filter(function(i){return i.wt===t.id});
  lgSure(tr("„#“ entfernen?").replace("#",t.w.own?t.n:tr(t.n)),its.length?tr("Die Teile darin werden auch gelöscht."):"","Entfernen",function(){
    its.forEach(function(it){idbDo("readwrite",function(s){return s.delete(it.id)});Object.keys(WD.fit).forEach(function(s){if(WD.fit[s]===it.id)delete WD.fit[s]})});
    WD.items=WD.items.filter(function(i){return i.wt!==t.id});prof.wtypes=wtList().filter(function(x){return x.id!==t.id});saveProf();wtReg();saveFit();
    delete WSUB[t.k];wcat="";catSheet(t.k)})}

/* ---------- Art hinzufügen: landet in ihrer Kategorie ---------- */
wtAdd=function(x){if(!wtList().some(function(y){return y.id===x.id})){prof.wtypes=wtList().concat([x]);saveProf();wtReg()}
  var w=wtOf("x:"+x.id),k=wtHome(w);WD.edit=false;if(!k){wdMore();return}
  wsub=w.n;WSUB[k]=w.n;wcat="";catSheet(k,true)};

/* ---------- Mehr = Kleidungsart suchen (Beispiele, sonst nichts) ---------- */
wdMore=function(){WMEDIT=false;wtSearch("")};
wtSearch=function(q){WMEDIT=false;panel.textContent="";
  var s0=el("div","wstick"),h=el("div","wsh-h"),ic=el("span","wh");ic.innerHTML=wico("more");h.appendChild(ic);h.appendChild(el("h3","","Mehr"));
  var x=el("button","wclose");x.type="button";x.innerHTML=wico("x");x.setAttribute("aria-label",tr("Schließen"));x.onclick=closeSheet;h.appendChild(x);s0.appendChild(h);
  var sb=el("label","ssearch wtq");sb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';var inp=document.createElement("input");inp.type="search";inp.autocomplete="off";
  inp.placeholder=tr("Kleidungsart suchen");inp.setAttribute("aria-label",tr("Kleidungsart suchen"));inp.value=q||"";sb.appendChild(inp);s0.appendChild(sb);panel.appendChild(s0);
  var list=el("div","wtres");list.setAttribute("role","list");panel.appendChild(list);
  var built=[];CATS.forEach(function(c){if(c.wt||c.k==="under")return;(CATS0[c.k]||c.s).forEach(function(s){built.push({k:c.k,s:s,cn:c.n})});if(c.s.indexOf(c.n)<0)built.push({k:c.k,s:c.n,cn:c.n})});
  function has(id){return wtList().some(function(x){return x.id===id})}
  function row(icon,name,sub,right,fn){var b=el("button","wtr");b.type="button";b.setAttribute("role","listitem");var i=el("span","wh");i.innerHTML=icon;b.appendChild(i);
    var t=el("span","wtt");var n=el("b");n.textContent=name;t.appendChild(n);if(sub){var s=el("small");s.textContent=sub;t.appendChild(s)}b.appendChild(t);
    if(right){var r=el("span","wtrr"+(right.on?" on":""));r.textContent=right.t;b.appendChild(r)}b.onclick=fn;list.appendChild(b)}
  function where(t){var k=wtHome({id:t[0],base:t[1],head:false});var c=CATS.filter(function(q){return q.k===k})[0];return c?tr("In „#“").replace("#",tr(c.n)):""}
  function paint(){var v=wtNorm(inp.value);list.textContent="";
    if(!v){list.appendChild(el("small","wlab","Beispiele"));["abaya","thobe"].forEach(function(id){var t=WTI[id];if(!t)return;var on=has(id);
        row(wico(t[2]),tr(t[3]),where(t),{t:tr(on?"Hinzugefügt":"Hinzufügen"),on:on},function(){wtAdd({id:id})})});
      list.appendChild(el("p","fine wthint","Tippe den Namen ein – die Art erscheint dann in der passenden Kategorie."));return}
    var ws=WTYPES.filter(function(t){return WHOME[t[1]]&&(t[5].indexOf(v)>=0||wtNorm(tr(t[3])).indexOf(v)>=0)}).map(function(t){return{t:t,nm:tr(t[3])}});
    ws.sort(function(a,b){var as=wtNorm(a.nm).indexOf(v)===0?0:1,bs=wtNorm(b.nm).indexOf(v)===0?0:1;if(as!==bs)return as-bs;return a.nm.localeCompare(b.nm,LC[li()])});
    built.filter(function(b){return wtNorm(tr(b.s)).indexOf(v)>=0||wtNorm(b.s).indexOf(v)>=0}).slice(0,6).forEach(function(b){
      row(wico(b.k),tr(b.s),tr("In „#“").replace("#",tr(b.cn)),{t:tr("Öffnen")},function(){wsub=b.s===b.cn&&CATS0[b.k]&&CATS0[b.k].indexOf(b.s)<0?(CATS0[b.k][0]||b.s):b.s;WSUB[b.k]=wsub;wcat="";catSheet(b.k,true)})});
    ws.slice(0,12).forEach(function(o){var t=o.t,on=has(t[0]);row(wico(t[2]),o.nm,where(t),{t:tr(on?"Hinzugefügt":"Hinzufügen"),on:on},function(){wtAdd({id:t[0]})})});
    if(!ws.length){var e=el("div","wnone small");e.appendChild(el("p","",tr("Nichts gefunden.")));var b=el("button","btn");b.type="button";b.textContent=tr("„#“ als eigene Art anlegen").replace("#",inp.value.trim().slice(0,30));
      b.onclick=function(){wtOwn(inp.value.trim().slice(0,30))};e.appendChild(b);list.appendChild(e)}}
  inp.oninput=paint;paint();wSheet()};

/* ---------- „Anprobe kommt bald“ unter „Dein Outfit“ statt auf der Figur ---------- */
function wNoteMove(){var n=$("wNote"),ot=$("wOT");if(!n||!ot)return;var c=ot.parentNode;
  if(!c.classList.contains("wotc")){var d=el("div","wotc");c.insertBefore(d,ot);d.appendChild(ot);c=d}
  if(n.parentNode!==c)c.appendChild(n)}
mainBtn=(function(o){return function(a){o(a);wNoteMove()}})(mainBtn);
