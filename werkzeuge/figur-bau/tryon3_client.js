/* ===== Garderobe v3: Foto-Charakter im schwarzen Studio, mit dem Finger drehen, Anprobe (5.12.2026 Nacht) =====
   - Charaktere im neuen Look (window.LG_LOOK, z. B. m1, w1): Foto mit schwarzem Studio und Lichtleisten, wird direkt gezeigt.
     Alle anderen Charaktere (alter Look) werden grün freigestellt (window.LG_CHARS_G) und vor das gleiche Studio (window.LG_BG_STUDIO) gestellt.
   - Drehen: Server /api/tryon/turn liefert ein 6-Sekunden-Video (Google Gemini Omni), die Person dreht sich einmal um sich selbst.
     Die App zerlegt es einmal in Einzelbilder (IndexedDB lookgood_try, Speicher "f") – danach dreht man die Person mit dem Finger,
     frei in beide Richtungen, mit Schwung, beliebig oft, ohne weitere Kosten.
   - Kein Knopf zum Drehen: Wer auf dem Foto wischt, startet das Vorbereiten (einmal ca. 30 Sekunden).
   - Anziehen: Server /api/tryon → Foto des Charakters in genau dieser Kleidung. */
var CHM=["m1","m2","m3","m4","m5","m6"],CHW=["w1","w2","w3","w4","w5","w6"],TRY={busy:false,shown:"",auto:false},wpFront="wpa";
var VIEW={mode:"photo",key:"",still:null,raf:0,busy:false,frames:null,pos:0,vel:0,intro:0,tvk:""};
function chrId(){var c=prof.char;return c&&window.LG_CHARS&&LG_CHARS[c]?c:(fem()?"w1":"m1")}
function isNewLook(c){return !!(window.LG_LOOK&&LG_LOOK[c||chrId()])}
function tryItems(){var its=fitItems();return Object.keys(its).map(function(k){return its[k]}).filter(function(it){return it&&it.img&&it.cat!=="under"})}
function tryKey(){var L=tryItems();return L.length?(prof.uid||"")+"|"+chrId()+"|"+L.map(function(it){return it.id}).sort().join(","):""}
function viewKey(){return tryKey()||(prof.uid||"")+"|"+chrId()+"|base"+(isNewLook()?"3":"")}
function bgKind(){return isNewLook()?"native":"plate"}
function tdb(){return new Promise(function(res){try{var r=indexedDB.open("lookgood_try",3);r.onupgradeneeded=function(){var d=r.result;["t","v","g","b","f"].forEach(function(s){if(!d.objectStoreNames.contains(s))d.createObjectStore(s)})};r.onsuccess=function(){res(r.result)};r.onerror=function(){res(null)};r.onblocked=function(){res(null)}}catch(e){res(null)}})}
function tGet(k,s){if(!k)return Promise.resolve(null);return tdb().then(function(db){if(!db)return null;return new Promise(function(res){try{var q=db.transaction(s||"t").objectStore(s||"t").get(k);q.onsuccess=function(){res(q.result||null);db.close()};q.onerror=function(){res(null)}}catch(e){res(null)}})})}
function tPut(k,v,s){return tdb().then(function(db){if(!db)return;return new Promise(function(res){try{var t=db.transaction(s||"t","readwrite");t.objectStore(s||"t").put(v,k);t.oncomplete=function(){db.close();res()};t.onerror=function(){res()}}catch(e){res()}})})}
function tClear(){try{indexedDB.deleteDatabase("lookgood_try")}catch(e){}}
var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>',
  ADD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M12 10.5v5M9.5 13h5"/></svg>',
  HAND='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4M17 12h4M5 9.5 2.8 12 5 14.5M19 9.5l2.2 2.5-2.2 2.5"/><path d="M10 19.5v-7a1.3 1.3 0 0 1 2.6 0v3.3l3 .6a1.8 1.8 0 0 1 1.4 2.1l-.4 2"/></svg>';
function wIco(svg,lab,cls,fn){var b=el("button",cls);b.type="button";b.setAttribute("aria-label",tr(lab));b.innerHTML=svg;b.onclick=fn;return b}
/* ---------- Bühne aufbauen ---------- */
function wdPhoto(){var st=$("wStage");if(!st)return null;var box=$("wPh");if(box)return box;
  var bgl=el("div","wbgl");bgl.id="wBgl";st.insertBefore(bgl,st.firstChild);
  box=el("div","wph");box.id="wPh";["wpa","wpb"].forEach(function(c){var i=document.createElement("img");i.className="wpi "+c;i.alt="";i.draggable=false;box.appendChild(i)});
  box.appendChild(el("div","wpshim"));st.insertBefore(box,bgl.nextSibling);
  var sh=el("div","wshadow");sh.id="wShadow";st.insertBefore(sh,box);
  var cv=document.createElement("canvas");cv.className="wgl";cv.id="wGl";st.insertBefore(cv,box.nextSibling);
  var sp=document.createElement("canvas");sp.className="wspin";sp.id="wSpin";st.insertBefore(sp,cv.nextSibling);
  var tl=el("div","wtools");tl.appendChild(wIco(wico("user"),"Charakter wechseln","wpchar",function(){chrSheet(false)}));tl.appendChild(wIco(ADD,"Teil fotografieren und anprobieren","wpchar",quickTry));st.appendChild(tl);
  var go=el("button","wptry hidden");go.id="wTry";go.type="button";go.onclick=tryOn;st.appendChild(go);
  var hint=el("div","wphint hidden");hint.id="wHint";hint.innerHTML=HAND;hint.appendChild(el("span","","Mit dem Finger drehen"));st.appendChild(hint);
  var bz=el("div","wpbusy hidden");bz.id="wBusy";bz.setAttribute("role","status");bz.appendChild(el("span","spin"));var bt=el("span","");bt.id="wBusyT";bz.appendChild(bt);st.appendChild(bz);
  // Halten zeigt den Charakter ohne Outfit (nur Foto-Ansicht)
  var ht=null;box.addEventListener("pointerdown",function(){if(!TRY.shown||VIEW.mode!=="photo")return;ht=setTimeout(function(){box.classList.add("peek")},350)});
  ["pointerup","pointerleave","pointercancel"].forEach(function(e){box.addEventListener(e,function(){clearTimeout(ht);box.classList.remove("peek")})});
  spinGestures(st);window.addEventListener("resize",function(){wpFit();spinDraw()});bgApply();return box}
function wpFit(){var st=$("wStage"),box=$("wPh");if(!st||!box)return;box.classList.toggle("wide",st.clientWidth/Math.max(1,st.clientHeight)>.62)}
function wdSet(src){var box=wdPhoto();if(!box)return;wpFit();var front=box.querySelector("."+wpFront);if(front.getAttribute("src")===src&&front.classList.contains("on"))return;
  var nx=box.querySelector(wpFront==="wpa"?".wpb":".wpa"),done=false;box.style.setProperty("--peek","url("+LG_CHARS[chrId()]+")");
  nx.onload=function(){if(done)return;done=true;nx.classList.add("on");front.classList.remove("on");wpFront=wpFront==="wpa"?"wpb":"wpa"};nx.src=src;if(nx.complete&&nx.naturalWidth)nx.onload()}
function stBusy(t){var z=$("wBusy");if(!z)return;z.classList.toggle("hidden",!t);if(t)$("wBusyT").textContent=tr(t);var p=$("wPh");if(p)p.classList.toggle("busy",!!t&&VIEW.mode==="photo");var st=$("wStage");if(st)st.classList.toggle("wbusy",!!t)}
function mainBtn(act){var b=$("wTry");if(!b)return;if(!act||TRY.busy||VIEW.busy){b.classList.add("hidden");return}b.innerHTML=SPK;b.appendChild(el("span","","Anziehen"));b.classList.remove("hidden")}
function hint(show){var h=$("wHint");if(!h)return;clearTimeout(hint.t);if(!show){h.classList.add("hidden");return}h.classList.remove("hidden");hint.t=setTimeout(function(){h.classList.add("hidden")},3200)}
function bareTop(){return isNewLook()&&chrId()[0]==="m"&&!tryItems().some(function(it){return it.cat==="tops"||it.cat==="outer"})}
function canTurn(){return !!(SRV&&SRV.tryon&&soOn())}
/* ---------- was zeigen? ---------- */
function wdPhotoShow(){var box=wdPhoto();if(!box)return;var k=tryKey(),vk=viewKey(),nat=isNewLook();
  Promise.all([k?tGet(k,"t"):Promise.resolve(null),tGet(vk,"f"),tGet(vk,"v"),nat?Promise.resolve(null):tGet(vk,"g")]).then(function(r){if(vk!==viewKey())return;
    var still=r[0],fr=r[1],vid=r[2],green=r[3];TRY.shown=k&&still?k:"";bgApply();
    mainBtn(k&&!still?"try":"");
    if(fr&&fr.f&&fr.f.length)return showSpin(fr,vk,nat);
    if(vid&&(!k||still))return buildFrames(vid,vk).then(function(f){if(f&&vk===viewKey())showSpin(f,vk,nat,true);else if(vk===viewKey())wdShowStill(still,green,k,vk,nat)});
    wdShowStill(still,green,k,vk,nat)})}
function wdShowStill(still,green,k,vk,nat){spinStop();
  if(nat){showPhoto(still||LG_CHARS[chrId()])}
  else if(green)showKeyed(green);
  else if(k&&still)needGreen(vk);
  else showKeyed(window.LG_CHARS_G&&LG_CHARS_G[chrId()]||LG_CHARS[chrId()]);
  if(canTurn()&&!bareTop()&&(!k||still)&&(ls("lg_spinhint")||0)<3)setTimeout(function(){if(VIEW.mode!=="spin"&&!VIEW.busy&&!TRY.busy)hint(true)},900)}
function showPhoto(src){VIEW.mode="photo";setMode();wdSet(src)}
function setMode(){var st=$("wStage");if(!st)return;st.classList.toggle("keyed",VIEW.mode==="keyed"||(VIEW.mode==="spin"&&!VIEW.nat));st.classList.toggle("spinning",VIEW.mode==="spin"&&VIEW.nat);st.classList.toggle("plate",bgKind()==="plate")}
/* ---------- Freistellen (grüner Hintergrund → durchsichtig), WebGL ---------- */
var GLK=null;
function glk(){if(GLK!==null)return GLK;var c=$("wGl");if(!c)return null;var gl=null;try{gl=c.getContext("webgl",{premultipliedAlpha:true,alpha:true,antialias:false})}catch(e){}
  if(!gl){GLK=false;return GLK}
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
  var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,"attribute vec2 a;varying vec2 v;void main(){v=vec2((a.x+1.)*.5,1.-(a.y+1.)*.5);gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,"precision mediump float;varying vec2 v;uniform sampler2D t;void main(){vec4 c=texture2D(t,v);float m=max(c.r,c.b);float d=c.g-m;float a=1.-smoothstep(.07,.2,d);vec3 o=c.rgb;o.g=min(o.g,m+.03);gl_FragColor=vec4(o*a,a);}"));
  gl.linkProgram(p);gl.useProgram(p);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var a=gl.getAttribLocation(p,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(w){gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE)});
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  GLK={c:c,gl:gl};return GLK}
function glDraw(src){var g=glk();src=src||VIEW.still;if(!g||!src)return;
  var sw=src.videoWidth||src.naturalWidth,sh=src.videoHeight||src.naturalHeight;if(!sw||!sh)return;var c=g.c,gl=g.gl,d=Math.min(2,window.devicePixelRatio||1),W=Math.round(c.clientWidth*d),H=Math.round(c.clientHeight*d);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  var dh=H*.97,dw=sw*dh/sh,x=(W-dw)/2;gl.viewport(Math.round(x),0,Math.round(dw),Math.round(dh));gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}catch(e){}}
function showKeyed(src){spinStop();if(!glk()){showPhoto(LG_CHARS[chrId()]);return}var im=new Image();im.onload=function(){VIEW.still=im;VIEW.mode="keyed";setMode();glDraw()};im.src=src}
function needGreen(vk){if(!canTurn()||VIEW.busy){showKeyed(window.LG_CHARS_G&&LG_CHARS_G[chrId()]||LG_CHARS[chrId()]);return}VIEW.busy=true;stBusy("Wird vorbereitet …");mainBtn("");
  api("/api/tryon/green","POST",tryBody()).then(function(j){VIEW.busy=false;stBusy("");if(j.status===200&&j.img){tPut(vk,j.img,"g").then(wdPhotoShow)}else{showKeyed(LG_CHARS_G[chrId()]);if(j.error==="limit")say("Du hast heute schon viele Outfits anprobiert. Morgen geht es weiter.")}})
  .catch(function(){VIEW.busy=false;stBusy("");showKeyed(LG_CHARS_G[chrId()])})}
function tryBody(){return{char:chrId(),items:tryItems().map(function(it){return{id:it.id,cat:it.cat,sub:it.sub,name:it.name||"",img:it.img}})}}
/* ---------- Drehen: Video einmal in Einzelbilder zerlegen ---------- */
function buildFrames(data,vk){return new Promise(function(done){
  var v=document.createElement("video");v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";var url="",fin=false;
  function end(r){if(fin)return;fin=true;try{v.removeAttribute("src");v.load()}catch(e){}if(url)URL.revokeObjectURL(url);done(r)}
  setTimeout(function(){end(null)},60000);
  fetch(data).then(function(r){return r.blob()}).then(function(b){url=URL.createObjectURL(b);v.src=url;v.load()}).catch(function(){end(null)});
  v.addEventListener("error",function(){end(null)});
  v.addEventListener("loadedmetadata",function(){var dur=v.duration;if(!dur||!isFinite(dur)){end(null);return}
    var N=60,W=Math.min(540,v.videoWidth),H=Math.round(v.videoHeight*W/v.videoWidth),c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");
    var s=document.createElement("canvas");s.width=12;s.height=20;var sg=s.getContext("2d");var out=[],sig=[],i=0;
    function grab(){g.drawImage(v,0,0,W,H);out.push(c.toDataURL("image/jpeg",.86));sg.drawImage(c,0,0,12,20);var d=sg.getImageData(0,0,12,20).data,a=[];for(var p=0;p<d.length;p+=4)a.push(d[p]*.3+d[p+1]*.59+d[p+2]*.11);sig.push(a)}
    function next(){if(i>=N){var n=loopLen(sig);end({n:n,f:out.slice(0,n),w:W,h:H});return}var t=Math.min(dur-.04,i*dur/N);var ok=false;
      var on=function(){if(ok)return;ok=true;v.removeEventListener("seeked",on);try{grab()}catch(e){end(null);return}i++;next()};v.addEventListener("seeked",on);
      setTimeout(on,1500);try{v.currentTime=t}catch(e){on()}}
    if(v.readyState>=2)next();else v.addEventListener("loadeddata",next,{once:true})})})}
/* wo ist die Drehung zu Ende? Bild suchen, das nach der Rückansicht wieder dem ersten Bild am ähnlichsten ist */
function loopLen(sig){var n=sig.length;if(n<8)return n;function df(a,b){var s=0;for(var k=0;k<a.length;k++)s+=Math.abs(a[k]-b[k]);return s/a.length}
  var D=sig.map(function(s){return df(s,sig[0])}),mx=0,bi=0;for(var i=3;i<n;i++)if(D[i]>mx){mx=D[i];bi=i}
  var best=n,bv=1e9;for(var j=bi+2;j<n;j++)if(D[j]<bv){bv=D[j];best=j}
  return bv<mx*.35&&best>n*.4?best:n}
/* ---------- Drehen: anzeigen und mit dem Finger steuern ---------- */
function showSpin(fr,vk,nat,fresh){hint(false);var imgs=[],left=fr.f.length;VIEW.busy=false;stBusy("");
  fr.f.forEach(function(src,i){var im=new Image();im.decoding="async";im.onload=im.onerror=function(){if(--left===0)go()};im.src=src;imgs[i]=im});
  function go(){if(vk!==viewKey())return;VIEW.frames=imgs;VIEW.n=imgs.length;VIEW.nat=nat;VIEW.key=vk;VIEW.mode="spin";VIEW.pos=0;VIEW.vel=0;setMode();spinDraw();
    var st=$("wStage");if(st)st.classList.add("spinready");
    if(fresh||VIEW.tvk!==vk){VIEW.tvk=vk;spinIntro()}}}
function spinStop(){cancelAnimationFrame(VIEW.raf);VIEW.raf=0;VIEW.frames=null;var st=$("wStage");if(st)st.classList.remove("spinready","spinning");if(VIEW.mode==="spin")VIEW.mode="photo"}
function spinIdx(){var n=VIEW.n||1;return((Math.round(VIEW.pos)%n)+n)%n}
function spinDraw(){if(VIEW.mode!=="spin"||!VIEW.frames)return;var im=VIEW.frames[spinIdx()];if(!im||!im.naturalWidth)return;
  if(!VIEW.nat){glDraw(im);return}
  var c=$("wSpin");if(!c)return;var d=Math.min(2.5,window.devicePixelRatio||1),W=Math.round(c.clientWidth*d),H=Math.round(c.clientHeight*d);if(!W||!H)return;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  var g=c.getContext("2d"),sw=im.naturalWidth,sh=im.naturalHeight,s=Math.max(W/sw,H/sh),dw=sw*s,dh=sh*s;g.imageSmoothingQuality="high";g.fillStyle="#050505";g.fillRect(0,0,W,H);g.drawImage(im,(W-dw)/2,(H-dh)*.42,dw,dh)}
function spinIntro(){cancelAnimationFrame(VIEW.raf);var n=VIEW.n,t0=0,dur=2600;
  (function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;VIEW.pos=e*n;spinDraw();
    if(p<1)VIEW.raf=requestAnimationFrame(f);else{VIEW.pos=0;spinDraw();if((ls("lg_spinhint")||0)<3){ls("lg_spinhint",(ls("lg_spinhint")||0)+1);hint(true)}}})(performance.now())}
function spinGestures(st){var d=null,started=false;
  st.addEventListener("pointerdown",function(e){if(e.target.closest("button"))return;cancelAnimationFrame(VIEW.raf);d={x:e.clientX,y:e.clientY,p:VIEW.pos,t:performance.now(),lx:e.clientX,lt:performance.now(),v:0,h:false};started=false});
  st.addEventListener("pointermove",function(e){if(!d)return;var dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.h){if(Math.abs(dx)<8)return;if(Math.abs(dy)>Math.abs(dx)){d=null;return}d.h=true;hint(false);try{st.setPointerCapture(e.pointerId)}catch(_){}}
    if(VIEW.mode==="spin"&&VIEW.frames){var w=Math.max(1,st.clientWidth);VIEW.pos=d.p-dx/w*VIEW.n*.85;var now=performance.now(),dt=Math.max(1,now-d.lt);d.v=-(e.clientX-d.lx)/w*VIEW.n*.85/dt;d.lx=e.clientX;d.lt=now;spinDraw();return}
    if(!started&&Math.abs(dx)>28&&VIEW.mode!=="spin"){started=true;turnOn()}});
  function up(){if(!d)return;var v=d.v;d=null;if(VIEW.mode!=="spin"||!VIEW.frames||Math.abs(v)<.002)return;VIEW.vel=v*16;
    (function f(){VIEW.pos+=VIEW.vel;VIEW.vel*=.93;spinDraw();if(Math.abs(VIEW.vel)>.02)VIEW.raf=requestAnimationFrame(f)})()}
  st.addEventListener("pointerup",up);st.addEventListener("pointercancel",function(){d=null})}
function turnOn(){if(VIEW.busy||TRY.busy)return;var vk=viewKey(),k=tryKey();
  if(!SRV)return info("Drehen braucht den Server","Das Dreh-Video macht die Google-KI über deinen LOOK GOOD Server. Öffne die App über deinen Online-Link und melde dich an.");
  if(!soOn())return say("Melde dich zuerst an.");
  if(!SRV.tryon)return info("Anprobe noch nicht eingerichtet","Auf dem Server fehlt noch der Google-Schlüssel. Sobald er eingetragen ist, funktioniert das Anziehen.");
  if(k&&!TRY.shown)return say("Zieh das Outfit zuerst an.");
  if(bareTop())return info("Ohne Oberteil geht das Drehen nicht","Die Google-KI dreht keine Person mit freiem Oberkörper. Zieh deinem Charakter ein Oberteil an – dann kannst du ihn drehen.");
  VIEW.busy=true;hint(false);mainBtn("");stBusy(k?"Wird zum Drehen vorbereitet … etwa 30 Sekunden":"Wird geladen …");
  var slow=setTimeout(function(){if(VIEW.busy)stBusy("Wird zum Drehen vorbereitet … etwa 30 Sekunden")},2500);
  api("/api/tryon/turn","POST",tryBody()).then(function(j){clearTimeout(slow);
    if(j.status===200&&j.video){stBusy("Gleich fertig …");return tPut(vk,j.video,"v").then(function(){return buildFrames(j.video,vk)}).then(function(f){VIEW.busy=false;stBusy("");
      if(!f){say("Das Drehen hat auf diesem Gerät nicht geklappt.");wdPhotoShow();return}tPut(vk,f,"f");if(vk===viewKey())showSpin(f,vk,isNewLook(),true)})}
    VIEW.busy=false;stBusy("");wdPhotoShow();
    if(j.error==="blocked")return info("Ohne Oberteil geht das Drehen nicht","Die Google-KI dreht keine Person mit freiem Oberkörper. Zieh deinem Charakter ein Oberteil an – dann kannst du ihn drehen.");
    say(j.error==="no_credit"?"Das Guthaben für die Google-KI ist aufgebraucht. Bitte in Google AI Studio aufladen.":j.error==="limit"?"Für heute ist kein weiteres Drehen mehr möglich. Morgen geht es weiter.":j.error==="try_first"?"Zieh das Outfit zuerst an.":j.error==="ai_busy"||j.error==="slow_down"?"Die KI ist gerade ausgelastet. Versuch es gleich noch mal.":"Das Drehen hat nicht geklappt. Versuch es noch mal.")})
  .catch(function(){clearTimeout(slow);VIEW.busy=false;stBusy("");wdPhotoShow();say("Keine Verbindung zum Server. Versuch es gleich noch mal.")})}
/* ---------- Anziehen ---------- */
function tryOn(){if(TRY.busy)return;var L=tryItems(),k=tryKey();if(!L.length)return;
  if(!SRV)return info("Anziehen braucht den Server","Die KI zieht deinem Charakter deine Kleidung über den LOOK GOOD Server an. Öffne die App über deinen Online-Link und melde dich an.");
  if(!soOn())return say("Melde dich zuerst an.");
  if(!SRV.tryon)return info("Anprobe noch nicht eingerichtet","Auf dem Server fehlt noch der Google-Schlüssel. Sobald er eingetragen ist, funktioniert das Anziehen.");
  TRY.busy=true;hint(false);mainBtn("");spinStop();setMode();stBusy("Wird angezogen …");
  api("/api/tryon","POST",tryBody()).then(function(j){TRY.busy=false;stBusy("");
    if(j.status===200&&j.img){tPut(k,j.img).then(function(){if(k===tryKey())wdPhotoShow()});if(!j.cached)say("Fertig angezogen. Wisch zum Drehen.");return}
    wdPhotoShow();say(j.error==="limit"?"Du hast heute schon viele Outfits anprobiert. Morgen geht es weiter.":j.error==="ai_busy"||j.error==="slow_down"?"Die KI ist gerade ausgelastet. Versuch es gleich noch mal.":j.error==="no_ai"?"Auf dem Server fehlt noch der Google-Schlüssel.":j.error==="no_credit"?"Das Guthaben für die Google-KI ist aufgebraucht. Bitte in Google AI Studio aufladen.":"Das Anziehen hat nicht geklappt. Versuch es noch mal.")
  }).catch(function(){TRY.busy=false;stBusy("");wdPhotoShow();say("Keine Verbindung zum Server. Versuch es gleich noch mal.")})}
/* Teil fotografieren und gleich anprobieren */
function quickTry(){menu("Teil anprobieren","Was möchtest du anprobieren? Fotografiere das Teil danach von vorne.",[["Oberteil","tops"],["Jacke","outer"],["Hose","bottoms"],["Schuhe","shoes"],["Accessoire","acc"]].map(function(x){return{t:x[0],fn:function(){TRY.auto=true;addItem(x[1])}}}))}
/* ---------- Hintergrund: schwarzes Studio (alter Look wird davor freigestellt) ---------- */
function bgApply(){var L=$("wBgl");if(!L)return;var k=bgKind();if(L.dataset.k===k)return;L.dataset.k=k;L.textContent="";L.className="wbgl "+k;
  if(k==="plate"&&window.LG_BG_STUDIO){var im=document.createElement("img");im.src=LG_BG_STUDIO;im.alt="";L.appendChild(im)}}
function chrSheet(first){panel.className="panel wsheet chs";sheet.classList.add("wsh");panel.textContent="";
  panel.appendChild(el("h3","",first?"Wähle deinen Charakter":"Charakter wechseln"));
  panel.appendChild(el("p","fine","Ihm wird deine Kleidung angezogen. Du kannst ihn jederzeit wechseln."));
  (fem()?[["Frauen",CHW],["Männer",CHM]]:[["Männer",CHM],["Frauen",CHW]]).forEach(function(g){panel.appendChild(el("small","wlab",g[0]));var gr=el("div","chgrid");
    g[1].forEach(function(id,i){var b=el("button","chc"+(id===chrId()?" on":"")+(isNewLook(id)?" nl":""));b.type="button";b.setAttribute("aria-label",tr(g[0])+" "+(i+1));b.setAttribute("aria-pressed",String(id===chrId()));
      var im=document.createElement("img");im.src=LG_CHARS[id];im.alt="";b.appendChild(im);b.onclick=function(){prof.char=id;saveProf();closeSheet();spinStop();wdPhotoShow()};gr.appendChild(b)});panel.appendChild(gr)});
  var c=el("button","link",first?"Später":"Schließen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")}
