/* ===== 25.12.2026: Liste des Owners =====
   Garderobe: kein „Alle“-Reiter mehr (das Blatt öffnet bei der Art, in der Teile sind, und merkt sich die letzte Art),
   Scroll-Position bleibt beim Neuzeichnen; „Mehr“ aufgeräumt (nur eigene Arten + „Art hinzufügen“, keine lange Vorschlagsliste),
   Abaya/Thobe als lange Gewänder gezeichnet.
   Freunde hinzufügen: Suche zuerst, QR-Code klein in einer Zeile (antippen = groß zum Scannen).
   Storys: farbiger Ring (ein Stück je Story), Vorschaubild statt Profilbild, „+“ für eine weitere Story. */

/* ---------- Symbole: lange Gewänder ---------- */
WIC.robe='<path d="M10.1 2.2 8 3.1Q6.9 3.5 6.6 4.8L5.4 13.2l1.9.3.9-5.2-.9 14q4.7.5 9.4 0l-.9-14 .9 5.2 1.9-.3-1.2-8.4q-.3-1.3-1.4-1.7l-2.1-.9q-.6 1.1-1.9 1.1t-1.9-1.1z"/><path d="M12 3.3v4.4"/>';
WIC.abaya='<path d="M10 2.2 7.6 3.2Q6.4 3.6 6 5L4.6 13.4l2 .4 1-5.6L6 22.2q6 .6 12 0L16.4 8.2l1 5.6 2-.4L18 5q-.4-1.4-1.6-1.8L14 2.2q-.6 1.1-2 1.1t-2-1.1z"/><path d="M12 3.3v19.2"/>';
wtReg();

/* ---------- Garderobe: Arten ohne „Alle“ ---------- */
var WSUB={};
function wsubPick(k){var c=CATS.filter(function(q){return q.k===k})[0];if(!c||c.s.length<2)return"Alle";
  if(WSUB[k]&&c.s.indexOf(WSUB[k])>=0)return WSUB[k];
  var its=WD.items.filter(function(i){return i.cat===k});
  for(var j=0;j<c.s.length;j++){if(its.some(function(i){return i.sub===c.s[j]}))return c.s[j]}
  /* alte Teile ohne passende Art: in die erste Art */
  return c.s[0]}
catSheet=(function(o){return function(k,keep){var c=CATS.filter(function(q){return q.k===k})[0];
  var same=!!keep&&wcat===k,sc=same?panel.scrollTop:0,chs=panel.querySelector(".wchips"),cx=same&&chs?chs.scrollLeft:0;
  if(c&&c.s.length>1){
    /* Teile mit einer Art, die es nicht (mehr) gibt, zählen zur ersten Art – damit nichts unsichtbar wird */
    WD.items.forEach(function(it){if(it.cat===k&&c.s.indexOf(it.sub)<0)it.sub=c.s[0]});
    if(!same){WD.edit=false;wcat=k;wsub=wsubPick(k)}else if(c.s.indexOf(wsub)<0)wsub=wsubPick(k);
    o(k,true);WSUB[k]=wsub;var ch=panel.querySelector(".wchips");if(ch&&ch.firstChild)ch.removeChild(ch.firstChild)}
  else o(k,keep);
  var ch2=panel.querySelector(".wchips");
  if(same){panel.scrollTop=sc;if(ch2)ch2.scrollLeft=cx}
  else if(ch2){var on=ch2.querySelector('button[aria-pressed="true"]');if(on)ch2.scrollLeft=Math.max(0,on.offsetLeft-ch2.clientWidth/2+on.offsetWidth/2)}}})(catSheet);

/* ---------- eigene Art entfernen (aus „Mehr“ und aus dem Blatt der Art) ---------- */
function wtRemove(k,after){var w=wtOf(k);if(!w)return;var n=WD.items.filter(function(i){return i.cat===k}).length;
  lgSure(tr("„#“ entfernen?").replace("#",w.own?w.n:tr(w.n)),n?tr("Die Teile darin werden auch gelöscht."):"","Entfernen",function(){
    WD.items.filter(function(i){return i.cat===k}).forEach(function(it){idbDo("readwrite",function(s){return s.delete(it.id)});Object.keys(WD.fit).forEach(function(s){if(WD.fit[s]===it.id)delete WD.fit[s]})});
    WD.items=WD.items.filter(function(i){return i.cat!==k});prof.wtypes=wtList().filter(function(x){return"x:"+x.id!==k});saveProf();wtReg();saveFit();delete WSUB[k];(after||wdMore)()})}

/* ---------- Mehr: aufgeräumter Werkzeugkasten ---------- */
var WMEDIT=false;
wdMore=function(){panel.textContent="";var own=wtList(),under=WD.items.some(function(i){return i.cat==="under"});
  var h=el("div","wsh-h"),ic=el("span","wh");ic.innerHTML=wico("more");h.appendChild(ic);h.appendChild(el("h3","","Mehr"));
  if(own.length){var ed=el("button","wsm",WMEDIT?"Fertig":"Bearbeiten");ed.type="button";ed.onclick=function(){WMEDIT=!WMEDIT;wdMore()};h.appendChild(ed)}else WMEDIT=false;
  var x=el("button","wclose");x.type="button";x.innerHTML=wico("x");x.setAttribute("aria-label",tr("Schließen"));x.onclick=function(){WMEDIT=false;closeSheet()};h.appendChild(x);panel.appendChild(h);
  if(!own.length&&!under){
    var e=el("div","wmempty");var ei=el("span","wmei");ei.innerHTML=wico("plus");e.appendChild(ei);
    e.appendChild(el("b","","Deine eigenen Kleidungsarten"));e.appendChild(el("p","","Füge eine Art hinzu, die bei den Kategorien fehlt – zum Beispiel Abaya oder Thobe."));
    var ab=el("button","btn ink");ab.type="button";ab.innerHTML=wico("plus");ab.appendChild(el("span","","Art hinzufügen"));ab.onclick=function(){wtSearch("")};e.appendChild(ab);panel.appendChild(e)}
  else{var g=el("div","wmore");
    function tile(k,name,icon,fn){var b=el("button","wmt");b.type="button";b.innerHTML=icon;var t=el("span","");t.textContent=name;b.appendChild(t);
      var n=WD.items.filter(function(i){return i.cat===k}).length;if(n&&!WMEDIT){var c=el("small","");c.textContent=n;b.appendChild(c)}
      if(Object.keys(WD.fit).some(function(s){var it=byId(WD.fit[s]);return it&&it.cat===k}))b.classList.add("on");
      if(WMEDIT&&k!=="under"){b.classList.add("edit");var dx=el("span","wdel");dx.innerHTML=wico("x");b.appendChild(dx);b.setAttribute("aria-label",tr("„#“ entfernen?").replace("#",name));b.onclick=function(){wtRemove(k)}}
      else b.onclick=fn;g.appendChild(b)}
    own.forEach(function(x){var k="x:"+x.id,w=wtOf(k);if(w)tile(k,w.own?w.n:tr(w.n),wico(k),function(){catSheet(k)})});
    if(under)tile("under",tr("Unterwäsche"),wico("under"),function(){catSheet("under")});
    if(!WMEDIT){var a=el("button","wmt add");a.type="button";a.innerHTML=wico("plus");a.appendChild(el("span","","Art hinzufügen"));a.onclick=function(){wtSearch("")};g.appendChild(a)}
    panel.appendChild(g)}
  var r=el("button","wrowbtn");r.type="button";r.innerHTML=wico("user");r.appendChild(el("span","","Charakter wechseln"));r.onclick=function(){WMEDIT=false;chrSheet(false)};panel.appendChild(r);
  wSheet()};

/* ---------- Art hinzufügen: erst suchen, keine lange Liste ---------- */
wtSearch=function(q){WMEDIT=false;panel.textContent="";var h=el("div","wsh-h");var bk=el("button","wclose");bk.type="button";bk.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';bk.setAttribute("aria-label",tr("Zurück"));bk.onclick=wdMore;h.appendChild(bk);
  h.appendChild(el("h3","","Art hinzufügen"));var x=el("button","wclose");x.type="button";x.innerHTML=wico("x");x.setAttribute("aria-label",tr("Schließen"));x.onclick=closeSheet;h.appendChild(x);panel.appendChild(h);
  var sb=el("label","ssearch wtq");sb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';var inp=document.createElement("input");inp.type="search";inp.autocomplete="off";
  inp.placeholder=tr("Kleidungsart suchen");inp.setAttribute("aria-label",tr("Kleidungsart suchen"));inp.value=q||"";sb.appendChild(inp);panel.appendChild(sb);
  var list=el("div","wtres");list.setAttribute("role","list");panel.appendChild(list);
  var built=[];CATS.forEach(function(c){if(c.wt)return;c.s.forEach(function(s){built.push({k:c.k,s:s,cn:c.n})});if(c.s.indexOf(c.n)<0)built.push({k:c.k,s:c.n,cn:c.n})});
  function has(id){return wtList().some(function(x){return x.id===id})}
  function row(icon,name,sub,right,fn){var b=el("button","wtr");b.type="button";b.setAttribute("role","listitem");var i=el("span","wh");i.innerHTML=icon;b.appendChild(i);
    var t=el("span","wtt");var n=el("b");n.textContent=name;t.appendChild(n);if(sub){var s=el("small");s.textContent=sub;t.appendChild(s)}b.appendChild(t);
    if(right){var r=el("span","wtrr"+(right.on?" on":""));r.textContent=right.t;b.appendChild(r)}b.onclick=fn;list.appendChild(b)}
  function paint(){var v=wtNorm(inp.value);list.textContent="";
    if(!v){list.appendChild(el("small","wlab","Beispiele"));["abaya","thobe"].forEach(function(id){var t=WTI[id];if(!t)return;var on=has(id);
        row(wico(t[2]),tr(t[3]),"",{t:tr(on?"Hinzugefügt":"Hinzufügen"),on:on},function(){wtAdd({id:id})})});
      list.appendChild(el("p","fine wthint","Tippe den Namen ein – es gibt Kleidung aus aller Welt."));return}
    var ws=WTYPES.filter(function(t){return t[5].indexOf(v)>=0||wtNorm(tr(t[3])).indexOf(v)>=0}).map(function(t){return{t:t,nm:tr(t[3])}});
    ws.sort(function(a,b){var as=wtNorm(a.nm).indexOf(v)===0?0:1,bs=wtNorm(b.nm).indexOf(v)===0?0:1;if(as!==bs)return as-bs;return a.nm.localeCompare(b.nm,LC[li()])});
    built.filter(function(b){return wtNorm(tr(b.s)).indexOf(v)>=0||wtNorm(b.s).indexOf(v)>=0}).slice(0,6).forEach(function(b){
      row(wico(b.k),tr(b.s),tr("In „#“").replace("#",tr(b.cn)),{t:tr("Öffnen")},function(){wsub=b.s===b.cn?"Alle":b.s;WSUB[b.k]=wsub;catSheet(b.k,true)})});
    ws.slice(0,12).forEach(function(o){var t=o.t,on=has(t[0]);row(wico(t[2]),o.nm,"",{t:tr(on?"Hinzugefügt":"Hinzufügen"),on:on},function(){wtAdd({id:t[0]})})});
    if(!ws.length){var e=el("div","wnone small");e.appendChild(el("p","",tr("Nichts gefunden.")));var b=el("button","btn");b.type="button";b.textContent=tr("„#“ als eigene Art anlegen").replace("#",inp.value.trim().slice(0,30));
      b.onclick=function(){wtOwn(inp.value.trim().slice(0,30))};e.appendChild(b);list.appendChild(e)}}
  inp.oninput=paint;paint();wSheet();setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},250)};

/* ---------- Freunde hinzufügen: Suche zuerst, QR-Code klein ---------- */
function soQRBig(){osheet(function(P){P.appendChild(el("h3","","Dein QR-Code"));var b=el("div","qrbig");var q=el("div","qr qrl");q.innerHTML=soQR(soInvite());b.appendChild(q);var u=el("b","qun");u.textContent="@"+prof.user;b.appendChild(u);
  b.appendChild(el("p","fine","Lass deine Freunde diesen Code mit der Handy-Kamera scannen."));
  var s=el("button","btn ink");s.type="button";s.innerHTML=soSvg(SOI.share);s.appendChild(el("span","","Link teilen"));s.onclick=function(){closeO();soShareMe()};b.appendChild(s);P.appendChild(b)},"Schließen")}
soAddPaint=(function(o){return function(){o();var c=document.querySelector("#sfrl .qrcard");if(!c||!prof.user)return;
  c.textContent="";c.classList.add("qrmini");
  var qb=el("button","qrbox");qb.type="button";qb.setAttribute("aria-label",tr("QR-Code groß anzeigen"));qb.innerHTML=soQR(soInvite());qb.onclick=soQRBig;
  var t=el("div","qrtx");var un=el("b","qun");un.textContent="@"+prof.user;t.appendChild(un);t.appendChild(el("small","","Freunde scannen den Code mit ihrer Handy-Kamera oder öffnen deinen Link."));
  var top=el("div","qrrow");top.appendChild(qb);top.appendChild(t);c.appendChild(top);
  var bs=el("div","qbtns");var s1=el("button","btn ink");s1.type="button";s1.innerHTML=soSvg(SOI.share);s1.appendChild(el("span","","Link teilen"));s1.onclick=soShareMe;bs.appendChild(s1);
  var s2=el("button","btn");s2.type="button";s2.innerHTML=soSvg(SOI.copy);s2.appendChild(el("span","","Kopieren"));s2.onclick=function(){soCopy(soInvite(),"Link kopiert")};bs.appendChild(s2);c.appendChild(bs)}})(soAddPaint);

/* ---------- Storys: Vorschaubild beim Posten mitschicken ---------- */
function stThumb(src){return new Promise(function(res){if(typeof src!=="string"){res(null);return}
  function draw(m,w,h){try{var S=160,c=document.createElement("canvas");c.width=S;c.height=S;var g=c.getContext("2d"),s=Math.max(S/w,S/h);g.drawImage(m,(S-w*s)/2,(S-h*s)/2,w*s,h*s);res(c.toDataURL("image/jpeg",.72))}catch(e){res(null)}}
  if(/^data:image\//.test(src)){var im=new Image();im.onload=function(){draw(im,im.naturalWidth,im.naturalHeight)};im.onerror=function(){res(null)};im.src=src;return}
  if(/^data:video\//.test(src)){var v=document.createElement("video");v.muted=true;v.playsInline=true;v.preload="auto";var done=false,tm=setTimeout(function(){if(!done){done=true;res(null)}},4000);
    v.onloadeddata=function(){try{v.currentTime=Math.min(.2,(v.duration||1)/2)}catch(e){}};v.onseeked=function(){if(done)return;done=true;clearTimeout(tm);draw(v,v.videoWidth,v.videoHeight)};v.onerror=function(){if(!done){done=true;clearTimeout(tm);res(null)}};v.src=src;return}
  res(null)})}
soApi=(function(o){return function(p,m,b){if(p==="/api/flash"&&m==="POST"&&b&&b.story&&!b.thumb&&b.media)return stThumb(b.media).then(function(t){if(t)b.thumb=t;return o(p,m,b)});return o(p,m,b)}})(soApi);

/* ---------- Storys: Ring + Vorschaubild in der Reihe ---------- */
var STH={};
function stThumbGet(sid){if(!sid)return Promise.resolve(null);if(STH[sid]!==undefined)return Promise.resolve(STH[sid]);
  return soApi("/api/stories/thumb/"+encodeURIComponent(sid)).then(function(j){STH[sid]=j.status===200&&j.thumb?j.thumb:null;return STH[sid]})}
function stRing(av,n,cls){var s=parseFloat(av.style.getPropertyValue("--s"))||62,R=s/2+4,C=2*Math.PI*R,k=Math.max(1,Math.min(n||1,12)),gap=k>1?4:0,seg=C/k-gap;
  var NS="http://www.w3.org/2000/svg",svg=document.createElementNS(NS,"svg");svg.setAttribute("class","sring "+cls);svg.setAttribute("viewBox","0 0 "+(2*R+4)+" "+(2*R+4));svg.setAttribute("aria-hidden","true");
  var c=document.createElementNS(NS,"circle");c.setAttribute("cx",R+2);c.setAttribute("cy",R+2);c.setAttribute("r",R);c.setAttribute("stroke-dasharray",k>1?seg+" "+gap:"none");
  c.setAttribute("transform","rotate(-90 "+(R+2)+" "+(R+2)+")");svg.appendChild(c);av.classList.remove("hasst","seenst","mine");av.classList.add("st2");av.appendChild(svg)}
function stPut(av,t){if(!t)return;var i=av.querySelector(".savi");if(!i)return;i.textContent="";i.style.backgroundImage="url("+t+")";i.classList.add("thumb")}
soPaint=(function(o){return function(){o();var row=$("srow2");if(!row)return;var bs=row.querySelectorAll(".stb2");if(!bs.length)return;
  /* eigene Story */
  var me=bs[0],mav=me.querySelector(".sav");if(mav&&SOF.my&&SOF.my.n){stRing(mav,SOF.my.n,"own");
    var pl=el("span","splus st2p");pl.innerHTML=soSvg(SOI.plus);pl.setAttribute("role","button");pl.setAttribute("aria-label",tr("Story hinzufügen"));
    pl.addEventListener("click",function(e){e.stopPropagation();e.preventDefault();soCam(null,true)});mav.appendChild(pl);
    var sid=SOF.my.sid;stThumbGet(sid).then(function(t){if(mav.isConnected)stPut(mav,t)})}
  /* Freunde: gleiche Reihenfolge wie oben */
  var fs=SOF.friends.filter(function(f){return f.story}).sort(function(a,b){return(b.story.unseen?1:0)-(a.story.unseen?1:0)});
  fs.forEach(function(f,ix){var b=bs[ix+1];if(!b)return;var av=b.querySelector(".sav");if(!av)return;stRing(av,f.story.n,f.story.unseen?"new":"seen");
    stThumbGet(f.story.sid).then(function(t){if(av.isConnected)stPut(av,t)})})}})(soPaint);

/* ---------- eigene Story ansehen: „+“ oben für eine weitere Story ---------- */
soPlayer=(function(o){return function(items,a,b){var r=o.apply(this,arguments);
  if(items&&items.length&&items[0].story&&items[0].mine){var ov=document.querySelector(".sover.fview");if(ov&&!ov.querySelector(".vadd")){
    var ad=el("button","cglass vadd");ad.type="button";ad.setAttribute("aria-label",tr("Story hinzufügen"));ad.innerHTML=soSvg(SOI.plus);
    ad.addEventListener("pointerdown",function(e){e.stopPropagation()});ad.addEventListener("pointerup",function(e){e.stopPropagation()});
    ad.onclick=function(e){e.stopPropagation();var x=ov.querySelector(".vx");if(x)x.click();setTimeout(function(){soCam(null,true)},60)};ov.appendChild(ad)}}
  return r}})(soPlayer);

/* ---------- Hinweis „Angezogen · …“ ohne interne Nummer (#1) ---------- */
itLabel=function(it){return it.name||tr(it.sub)};
