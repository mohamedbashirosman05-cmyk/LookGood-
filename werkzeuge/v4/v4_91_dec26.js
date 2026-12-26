/* ===== 26.12.2026: Garderobe (Owner, zwei Runden) =====
   - „Mehr“ = nur Kleidungsart suchen (+ „Bearbeiten“ für hinzugefügte Arten); kein „Charakter wechseln“ (Knopf auf der Figur), keine Unterwäsche-Kategorie
   - eine hinzugefügte Art (z. B. Bikini, Thobe, Abaya) wird ein eigener Knopf in den Spalten: große Teile links, kleine rechts.
     Die Spalten füllen sich nach unten und lassen sich scrollen; „Mehr“ bleibt unten rechts stehen.
   - Kategorie-Blatt: es stehen nur Arten da, in denen schon Teile liegen; „Bearbeiten“ = Teil löschen oder an eine andere Stelle verschieben
   - Männer-Figur: kein „Kleider“, „Hosen“ statt „Hosen & Röcke“ (ohne „Röcke“)
   - neues Teil öffnet seine Art und ist sichtbar (kurz markiert); Kopf + Arten bleiben beim Scrollen stehen
   - Kamera-Knopf auf der Figur weg, „Anprobe kommt bald“ steht klein bei „Dein Outfit“
   - Freunde suchen: nur @Benutzername, kein Vor- und Nachname */

var CATS0={};CATS.forEach(function(c){if(c.k.indexOf("x:")!==0)CATS0[c.k]={n:c.n,s:c.s.slice()}});
var WBIG={tops:1,bottoms:1,dresses:1,outer:1,shoes:1,bags:1};
var WNEW=null;
function wMale(){return chrId().charAt(0)==="m"}
function wtSide(w){return WBIG[w.base]&&!w.head?"L":"R"}
/* Kategorien passend zur Figur: ein Mann hat kein „Kleider“ und keine „Röcke“ (außer es liegen schon Teile darin) */
function wGender(){var m=wMale(),b=CATS.filter(function(c){return c.k==="bottoms"})[0];if(!b||!CATS0.bottoms)return;
  var rock=WD&&WD.items&&WD.items.some(function(i){return i.cat==="bottoms"&&i.sub==="Röcke"});
  b.n=m?"Hosen":CATS0.bottoms.n;b.s=CATS0.bottoms.s.filter(function(s){return !m||s!=="Röcke"||rock})}
function wDress(){return !wMale()||!!(WD&&WD.items&&WD.items.some(function(i){return i.cat==="dresses"}))}
/* hinzugefügte Arten bleiben eigene Kategorien (x:…) */
wtReg=function(){CATS=CATS.filter(function(c){return c.k.indexOf("x:")!==0});
  wtList().forEach(function(x){var w=wtOf("x:"+x.id);if(!w)return;CATS.push({k:"x:"+x.id,n:w.n,s:[w.n],wt:true});WIC["x:"+x.id]=WIC[w.ic]||WIC.hanger});wGender()};
wtReg();

/* Teile aus der ersten Runde (Art lag als Reiter in der Kategorie) zurück in ihren eigenen Knopf; Unterwäsche zählt nicht mehr zum Outfit */
var WMIG=false;
function wtMigrate(){if(WMIG||!WD||!WD.items)return;WMIG=true;try{var ch=[];
  WD.items.forEach(function(it){if(!it.wt)return;var w=wtOf("x:"+it.wt);if(!w){delete it.wt;ch.push(it);return}
    if(String(it.cat).indexOf("x:")!==0){it.cat="x:"+it.wt;it.sub=w.n}delete it.wt;ch.push(it)});
  ch.forEach(function(it){idbDo("readwrite",function(s){return s.put(it)})});
  var off=false;Object.keys(WD.fit).forEach(function(s){var it=byId(WD.fit[s]);if(it&&it.cat==="under"){delete WD.fit[s];off=true}});
  if(off)saveFit()}finally{WMIG=false}}

/* ---------- Spalten links/rechts: füllen sich nach unten, scrollen, „Mehr“ bleibt unten ---------- */
function wColKeys(){var L=["tops","bottoms"].concat(wDress()?["dresses"]:[]).concat(["outer","shoes","bags"]),R=["acc","jewelry","watch","glasses","socks"];
  wtList().forEach(function(x){var w=wtOf("x:"+x.id);if(w)(wtSide(w)==="L"?L:R).push("x:"+x.id)});return[L,R]}
function wCb(k){var c=CATS.filter(function(q){return q.k===k})[0],b=el("button","wcb");b.type="button";b.dataset.k=k;b.innerHTML=wico(k);
  var w=wtOf(k),sp=el("span","");sp.textContent=k==="more"?tr("Mehr"):w&&w.own?w.n:tr(c?c.n:k);b.appendChild(sp);
  b.onclick=function(){if(k==="more")wdMore();else catSheet(k)};return b}
var WCOLK="";
function wCols(force){var g=document.querySelector("#v-wardrobe .wd");if(!g)return;var cols=g.querySelectorAll(":scope>.wcol");if(cols.length<2)return;
  wtMigrate();wGender();var ks=wColKeys(),key=JSON.stringify(ks)+"|"+li();if(!force&&key===WCOLK&&g.querySelector(".wcs"))return;WCOLK=key;
  [0,1].forEach(function(i){var col=cols[i],old=col.querySelector(".wcs"),top=old?old.scrollTop:0;col.textContent="";col.classList.toggle("r",i===1);
    var wr=el("div","wcw"),sc=el("div","wcs"),dn=el("span","wcdn");dn.setAttribute("aria-hidden","true");dn.innerHTML='<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';
    ks[i].forEach(function(k){sc.appendChild(wCb(k))});wr.appendChild(sc);wr.appendChild(dn);col.appendChild(wr);if(i===1)col.appendChild(wCb("more"));
    sc.scrollTop=top;sc.onscroll=function(){wColFade(sc)}});
  wColSize();wdOutfit();setTimeout(wcbFit,0);setTimeout(wcbFit,400)}
function wColSize(){var g=document.querySelector("#v-wardrobe .wd");if(!g)return;var col=g.querySelector(".wcol");if(!col||!col.clientHeight)return;
  var gap=parseFloat(getComputedStyle(col).rowGap)||6,h=Math.max(44,(col.clientHeight-5*gap)/6);g.style.setProperty("--bh",h.toFixed(1)+"px");
  g.querySelectorAll(".wcs").forEach(wColFade)}
function wColFade(sc){var more=sc.scrollHeight-sc.clientHeight>2,fb=more&&sc.scrollTop<sc.scrollHeight-sc.clientHeight-2;sc.classList.toggle("fb",fb);sc.classList.toggle("ft",more&&sc.scrollTop>2);
  if(sc.parentNode)sc.parentNode.classList.toggle("fb",fb)}
wdBuild=(function(o){return function(){o();WCOLK="";wCols(true);
  var g=document.querySelector("#v-wardrobe .wd");if(g&&window.ResizeObserver){if(wdBuild.ro)wdBuild.ro.disconnect();wdBuild.ro=new ResizeObserver(function(){wColSize()});wdBuild.ro.observe(g)}}})(wdBuild);
/* Figur gewechselt (Mann ↔ Frau): Spalten neu */
wdPhotoShow=(function(o){return function(){o();wCols()}})(wdPhotoShow);
V4LANG.push(function(){wtReg();WCOLK="";wCols(true)});
/* in „Mehr“ liegt nichts mehr: kein Rahmen um „Mehr“ */
wdOutfit=(function(o){return function(){wtMigrate();o();var m=document.querySelector('.wcb[data-k="more"]');if(m)m.classList.remove("on");wNoteMove()}})(wdOutfit);
function wColShow(k){var b=document.querySelector('#v-wardrobe .wcb[data-k="'+k+'"]');if(!b)return;var sc=b.parentNode;
  if(sc&&sc.classList.contains("wcs")){var t=b.offsetTop-sc.offsetTop;if(t<sc.scrollTop||t+b.offsetHeight>sc.scrollTop+sc.clientHeight)sc.scrollTo({top:Math.max(0,t-sc.clientHeight/2+b.offsetHeight/2),behavior:"smooth"})}
  b.classList.add("wnewb");setTimeout(function(){b.classList.remove("wnewb")},2400)}

/* ---------- Kategorie-Blatt ---------- */
/* Art merken nur, wenn darin noch Teile liegen */
wsubPick=(function(o){return function(k){var its=WD.items.filter(function(i){return i.cat===k});
  if(WSUB[k]&&its.length&&!its.some(function(i){return i.sub===WSUB[k]}))delete WSUB[k];return o(k)}})(wsubPick);
catSheet=(function(o){return function(k,keep){wtMigrate();wGender();o(k,keep);
  var c=CATS.filter(function(q){return q.k===k})[0],items=WD.items.filter(function(i){return i.cat===k});
  /* nur Arten zeigen, in denen schon Teile liegen */
  var ch=panel.querySelector(".wchips");
  if(ch&&c){if(!items.length)ch.remove();else{var bs=[].slice.call(ch.querySelectorAll("button")),used={};items.forEach(function(i){used[i.sub]=1});
      c.s.forEach(function(s,i){if(bs[i]&&!used[s]&&s!==wsub)bs[i].remove()})}}
  var h=panel.querySelector(".wsh-h");ch=panel.querySelector(".wchips");
  if(h&&h.parentNode===panel){var st=panel.scrollTop,cx=ch?ch.scrollLeft:0,s=el("div","wstick");panel.insertBefore(s,h);s.appendChild(h);
    if(ch&&ch.parentNode===panel){s.appendChild(ch);ch.scrollLeft=cx}panel.scrollTop=st}
  var on=panel.querySelector('.wchips button[aria-pressed="true"]');if(on){try{on.scrollIntoView({block:"nearest",inline:"nearest"})}catch(e){}}
  /* Bearbeiten: Punkte statt ×, denn man kann löschen oder verschieben */
  panel.querySelectorAll(".wgrid .wdel").forEach(function(d){d.innerHTML=wico("more")});
  /* eigene Art: „Diese Art entfernen“ entfernt auch den Knopf in der Spalte */
  if(wtOf(k)){panel.querySelectorAll(".link.danger").forEach(function(d){d.remove()});
    var del=el("button","link danger wtdel","Diese Art entfernen");del.type="button";del.onclick=function(){wtRemoveCat(k,closeSheet)};panel.appendChild(del)}
  if(WNEW){var id=WNEW;WNEW=null;var list=items.filter(function(i){return wtOf(k)||i.sub===wsub}),ix=-1;
    list.forEach(function(i,n){if(i.id===id)ix=n});var tile=ix>=0?panel.querySelectorAll(".wgrid .wit")[ix]:null;
    if(tile){tile.classList.add("wnew");setTimeout(function(){try{tile.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(e){tile.scrollIntoView(false)}},80);
      setTimeout(function(){tile.classList.remove("wnew")},2200)}}}})(catSheet);
/* Bearbeiten → Teil antippen: löschen oder verschieben */
var delItem0=delItem;
delItem=function(it){panel.textContent="";
  var hd=el("div","witem");var im=document.createElement("img");im.src=it.img;im.alt="";hd.appendChild(im);var tt=el("div","");var b=el("b","");b.textContent=itLabel(it);tt.appendChild(b);
  var w=wtOf(it.cat),c=CATS.filter(function(q){return q.k===it.cat})[0],sm=el("small","");sm.textContent=w?(w.own?w.n:tr(w.n)):tr(c?c.n:"")+(c&&c.s.length>1?" · "+tr(it.sub):"");tt.appendChild(sm);hd.appendChild(tt);panel.appendChild(hd);
  var g=el("div","wacts");var mv=el("button","btn");mv.type="button";mv.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 3.5 7.5 7 11M3.5 7.5H16M17 13l3.5 3.5L17 20m3.5-3.5H8"/></svg>';mv.appendChild(el("span","","Verschieben"));mv.onclick=function(){wMove(it)};g.appendChild(mv);
  var dl=el("button","btn danger");dl.type="button";dl.innerHTML=wico("trash");dl.appendChild(el("span","","Löschen"));dl.onclick=function(){delItem0(it)};g.appendChild(dl);panel.appendChild(g);
  var cn=el("button","link","Abbrechen");cn.type="button";cn.onclick=function(){catSheet(it.cat,true)};panel.appendChild(cn);wSheet()};
function wMove(it,k2){panel.textContent="";wGender();
  var hd=el("div","wsh-h");if(k2){var bk=el("button","wclose");bk.type="button";bk.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';bk.setAttribute("aria-label",tr("Zurück"));bk.onclick=function(){wMove(it)};hd.appendChild(bk)}
  hd.appendChild(el("h3","",k2?"Welche Art?":"Wohin gehört das Teil?"));var x=el("button","wclose");x.type="button";x.innerHTML=wico("x");x.setAttribute("aria-label",tr("Schließen"));x.onclick=function(){catSheet(it.cat,true)};hd.appendChild(x);panel.appendChild(hd);
  function done(k,s){var old=slotOf(it),worn=WD.fit[old]===it.id;if(worn)delete WD.fit[old];it.cat=k;it.sub=s;if(worn)WD.fit[slotOf(it)]=it.id;
    idbDo("readwrite",function(st){return st.put(it)});saveFit();var c=CATS.filter(function(q){return q.k===k})[0],w=wtOf(k);
    say(tr("Verschoben nach #").replace("#",w?(w.own?w.n:tr(w.n)):tr(c.n)+(c.s.length>1?" · "+tr(s):"")));wsub=s;WSUB[k]=s;WNEW=it.id;wcat="";catSheet(k,true)}
  if(!k2){var ks=wColKeys(),gr=el("div","wmv");ks[0].concat(ks[1]).forEach(function(k){var c=CATS.filter(function(q){return q.k===k})[0];if(!c)return;var w=wtOf(k);
      var b=el("button","wtr"+(k===it.cat?" cur":""));b.type="button";var i=el("span","wh");i.innerHTML=wico(k);b.appendChild(i);var t=el("span","wtt"),n=el("b","");n.textContent=w&&w.own?w.n:tr(c.n);t.appendChild(n);b.appendChild(t);
      b.onclick=function(){if(c.s.length>1)wMove(it,k);else if(k!==it.cat)done(k,c.s[0]);else catSheet(it.cat,true)};gr.appendChild(b)});panel.appendChild(gr)}
  else{var c=CATS.filter(function(q){return q.k===k2})[0],chs=el("div","wchips wrap");c.s.forEach(function(s){var b=el("button","",s);b.type="button";b.setAttribute("aria-pressed",String(k2===it.cat&&s===it.sub));
      b.onclick=function(){done(k2,s)};chs.appendChild(b)});panel.appendChild(chs)}
  wSheet()}

/* ---------- eigene Art entfernen ---------- */
function wtRemoveCat(k,after){var w=wtOf(k);if(!w)return;var its=WD.items.filter(function(i){return i.cat===k});
  lgSure(tr("„#“ entfernen?").replace("#",w.own?w.n:tr(w.n)),its.length?tr("Die Teile darin werden auch gelöscht."):"","Entfernen",function(){
    its.forEach(function(it){idbDo("readwrite",function(s){return s.delete(it.id)});Object.keys(WD.fit).forEach(function(s){if(WD.fit[s]===it.id)delete WD.fit[s]})});
    WD.items=WD.items.filter(function(i){return i.cat!==k});prof.wtypes=wtList().filter(function(x){return"x:"+x.id!==k});saveProf();wtReg();saveFit();delete WSUB[k];wCols();(after||closeSheet)()})}

/* ---------- Art hinzufügen: neuer Knopf in der Spalte ---------- */
wtAdd=function(x){var k="x:"+x.id,isNew=!wtList().some(function(y){return y.id===x.id});
  if(isNew){prof.wtypes=wtList().concat([x]);saveProf();wtReg();wCols()}WD.edit=false;WMEDIT=false;
  if(!isNew){wsub="Alle";wcat="";catSheet(k);return}
  closeSheet();var w=wtOf(k);setTimeout(function(){wColShow(k);say(tr("„#“ ist jetzt in deiner Garderobe.").replace("#",w&&w.own?w.n:tr(w?w.n:"")))},220)};

/* ---------- Mehr = Kleidungsart suchen; „Bearbeiten“ zeigt deine Arten ---------- */
wdMore=function(){WMEDIT=false;wtSearch("")};
wtSearch=function(q){panel.textContent="";var mine=wtList().filter(function(x){return wtOf("x:"+x.id)});if(!mine.length)WMEDIT=false;
  var s0=el("div","wstick"),h=el("div","wsh-h"),ic=el("span","wh");ic.innerHTML=wico("more");h.appendChild(ic);h.appendChild(el("h3","","Mehr"));
  if(mine.length){var ed=el("button","wsm",WMEDIT?"Fertig":"Bearbeiten");ed.type="button";ed.onclick=function(){WMEDIT=!WMEDIT;wtSearch(WMEDIT?"":inp.value)};h.appendChild(ed)}
  var x=el("button","wclose");x.type="button";x.innerHTML=wico("x");x.setAttribute("aria-label",tr("Schließen"));x.onclick=function(){WMEDIT=false;closeSheet()};h.appendChild(x);s0.appendChild(h);
  var inp=document.createElement("input");
  if(!WMEDIT){var sb=el("label","ssearch wtq");sb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';inp.type="search";inp.autocomplete="off";
    inp.placeholder=tr("Kleidungsart suchen");inp.setAttribute("aria-label",tr("Kleidungsart suchen"));inp.value=q||"";sb.appendChild(inp);s0.appendChild(sb)}
  panel.appendChild(s0);var list=el("div","wtres");list.setAttribute("role","list");panel.appendChild(list);
  function row(icon,name,sub,right,fn){var b=el("button","wtr");b.type="button";b.setAttribute("role","listitem");var i=el("span","wh");i.innerHTML=icon;b.appendChild(i);
    var t=el("span","wtt");var n=el("b");n.textContent=name;t.appendChild(n);if(sub){var s=el("small");s.textContent=sub;t.appendChild(s)}b.appendChild(t);
    if(right){var r=el("span","wtrr"+(right.on?" on":"")+(right.red?" red":""));r.textContent=right.t;b.appendChild(r)}b.onclick=fn;list.appendChild(b)}
  if(WMEDIT){list.appendChild(el("small","wlab","Deine Arten"));
    mine.forEach(function(x){var k="x:"+x.id,w=wtOf(k),n=WD.items.filter(function(i){return i.cat===k}).length;
      row(wico(k),w.own?w.n:tr(w.n),n?(n===1?tr("1 Teil"):tr("# Teile").replace("#",n)):"",{t:tr("Entfernen"),red:true},function(){wtRemoveCat(k,function(){wtSearch("")})})});
    wSheet();return}
  var built=[];wColKeys()[0].concat(wColKeys()[1]).forEach(function(k){if(k.indexOf("x:")===0)return;var c=CATS.filter(function(q){return q.k===k})[0];if(!c)return;
    c.s.forEach(function(s){built.push({k:k,s:s,cn:c.n})});if(c.s.indexOf(c.n)<0)built.push({k:k,s:c.n,cn:c.n})});
  function has(id){return wtList().some(function(x){return x.id===id})}
  /* in Arabisch (rechts nach links) sind die Spalten gespiegelt */
  function where(t){var l=!!WBIG[t[1]];if(document.documentElement.dir==="rtl")l=!l;return tr(l?"Links in der Garderobe":"Rechts in der Garderobe")}
  function paint(){var v=wtNorm(inp.value);list.textContent="";
    if(!v){list.appendChild(el("small","wlab","Beispiele"));["abaya","thobe","bikini"].forEach(function(id){var t=WTI[id];if(!t)return;var on=has(id);
        row(wico(t[2]),tr(t[3]),where(t),{t:tr(on?"Hinzugefügt":"Hinzufügen"),on:on},function(){wtAdd({id:id})})});
      list.appendChild(el("p","fine wthint","Tippe den Namen ein. Die Art bekommt dann einen eigenen Knopf in deiner Garderobe."));return}
    var ws=WTYPES.filter(function(t){return t[5].indexOf(v)>=0||wtNorm(tr(t[3])).indexOf(v)>=0}).map(function(t){return{t:t,nm:tr(t[3])}});
    ws.sort(function(a,b){var as=wtNorm(a.nm).indexOf(v)===0?0:1,bs=wtNorm(b.nm).indexOf(v)===0?0:1;if(as!==bs)return as-bs;return a.nm.localeCompare(b.nm,LC[li()])});
    built.filter(function(b){return wtNorm(tr(b.s)).indexOf(v)>=0||wtNorm(b.s).indexOf(v)>=0}).slice(0,6).forEach(function(b){
      row(wico(b.k),tr(b.s),tr("In „#“").replace("#",tr(b.cn)),{t:tr("Öffnen")},function(){var c=CATS.filter(function(q){return q.k===b.k})[0];wsub=c.s.indexOf(b.s)>=0?b.s:c.s[0];WSUB[b.k]=wsub;wcat="";catSheet(b.k,true)})});
    ws.slice(0,12).forEach(function(o){var t=o.t,on=has(t[0]);row(wico(t[2]),o.nm,where(t),{t:tr(on?"Hinzugefügt":"Hinzufügen"),on:on},function(){wtAdd({id:t[0]})})});
    if(!ws.length){var e=el("div","wnone small");e.appendChild(el("p","",tr("Nichts gefunden.")));var b=el("button","btn");b.type="button";b.textContent=tr("„#“ als eigene Art anlegen").replace("#",inp.value.trim().slice(0,30));
      b.onclick=function(){wtOwn(inp.value.trim().slice(0,30))};e.appendChild(b);list.appendChild(e)}}
  inp.oninput=paint;paint();wSheet()};

/* ---------- „Anprobe kommt bald“ bei „Dein Outfit“ statt auf der Figur ---------- */
function wNoteMove(){var n=$("wNote"),ot=$("wOT");if(!n||!ot)return;var c=ot.parentNode;
  if(!c.classList.contains("wotc")){var d=el("div","wotc");c.insertBefore(d,ot);d.appendChild(ot);c=d}
  if(n.parentNode!==c)c.appendChild(n)}
mainBtn=(function(o){return function(a){o(a);wNoteMove()}})(mainBtn);

/* ---------- Freunde suchen: nur @Benutzername ---------- */
soUserRow=(function(o){return function(u,after){var r=o(u,after);if(!u||!u.user)return r;var t=r.querySelector(".sti");if(!t)return r;
  var b=t.querySelector("b"),s=t.querySelector("small");if(b)b.textContent="@"+u.user;
  var m=u.mutual?(u.mutual===1?tr("1 gemeinsamer Freund"):tr("# gemeinsame Freunde").replace("#",u.mutual)):"";if(s){if(m)s.textContent=m;else s.remove()}return r}})(soUserRow);
soAddPaint=(function(o){return function(){o();var t=document.querySelector("#sfrl .stip");if(t)t.remove()}})(soAddPaint);
soAdd=(function(o){return function(q0){o(q0);var i=$("sq");if(i){i.placeholder=tr("Benutzername suchen");i.setAttribute("aria-label",tr("Benutzername suchen"))}}})(soAdd);
