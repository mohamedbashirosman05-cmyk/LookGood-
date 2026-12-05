/* ===== Garderobe: Foto-Charaktere, Anprobe, 360° und eigener Hintergrund (5.12.2026) =====
   12 Foto-Charaktere (Google Gemini) in window.LG_CHARS, grüne Fassungen in window.LG_CHARS_G (zum Freistellen),
   Straßen-Hintergrund in window.LG_BG_STREET.
   - „Anziehen“: Server /api/tryon → Foto des Charakters in genau diesen Sachen.
   - „360°“: Server /api/tryon/turn → 6-Sekunden-Video (Google Gemini Omni), der Charakter dreht sich einmal, die Kleidung bewegt sich mit.
     In der App: einmal abspielen, dann mit dem Finger drehen (das Video wird mit dem Wischen vor- und zurückgespult).
   - Hintergrund: Studio, Straße, eigenes Foto oder eigenes Video; die Person wird über den grünen Hintergrund freigestellt (WebGL).
   Alles Fertige wird auf dem Gerät gemerkt (IndexedDB lookgood_try) und kostet beim nächsten Mal nichts. */
var CHM=["m1","m2","m3","m4","m5","m6"],CHW=["w1","w2","w3","w4","w5","w6"],TRY={busy:false,shown:"",auto:false},wpFront="wpa";
var VIEW={mode:"photo",key:"",vid:null,still:null,bgEl:null,raf:0,drag:null,auto:false};
function chrId(){var c=prof.char;return c&&window.LG_CHARS&&LG_CHARS[c]?c:(fem()?"w1":"m1")}
function tryItems(){var its=fitItems();return Object.keys(its).map(function(k){return its[k]}).filter(function(it){return it&&it.img&&it.cat!=="under"})}
function tryKey(){var L=tryItems();return L.length?(prof.uid||"")+"|"+chrId()+"|"+L.map(function(it){return it.id}).sort().join(","):""}
function viewKey(){return tryKey()||(prof.uid||"")+"|"+chrId()+"|base"}
function bgKind(){return prof.wbg2||"studio"}
function tdb(){return new Promise(function(res){try{var r=indexedDB.open("lookgood_try",2);r.onupgradeneeded=function(){var d=r.result;["t","v","g","b"].forEach(function(s){if(!d.objectStoreNames.contains(s))d.createObjectStore(s)})};r.onsuccess=function(){res(r.result)};r.onerror=function(){res(null)}}catch(e){res(null)}})}
function tGet(k,s){if(!k)return Promise.resolve(null);return tdb().then(function(db){if(!db)return null;return new Promise(function(res){try{var q=db.transaction(s||"t").objectStore(s||"t").get(k);q.onsuccess=function(){res(q.result||null);db.close()};q.onerror=function(){res(null)}}catch(e){res(null)}})})}
function tPut(k,v,s){return tdb().then(function(db){if(!db)return;return new Promise(function(res){try{var t=db.transaction(s||"t","readwrite");t.objectStore(s||"t").put(v,k);t.oncomplete=function(){db.close();res()};t.onerror=function(){res()}}catch(e){res()}})})}
function tClear(){try{indexedDB.deleteDatabase("lookgood_try")}catch(e){}}
var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>',
  R360='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12c0 2.2-4 4-9 4s-9-1.8-9-4 4-4 9-4c2.3 0 4.4.4 6 1"/><path d="M15 6.5 18 9l-3 2.5"/></svg>',
  BGI='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/></svg>',
  ADD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M12 10.5v5M9.5 13h5"/></svg>',
  PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5l12 7.5-12 7.5z"/></svg>';
function wIco(svg,lab,cls,fn){var b=el("button",cls);b.type="button";b.setAttribute("aria-label",tr(lab));b.innerHTML=svg;b.onclick=fn;return b}
/* ---------- Bühne aufbauen ---------- */
function wdPhoto(){var st=$("wStage");if(!st)return null;var box=$("wPh");if(box)return box;
  var bgl=el("div","wbgl");bgl.id="wBgl";st.insertBefore(bgl,st.firstChild);
  box=el("div","wph");box.id="wPh";var bg=document.createElement("img");bg.className="wpbg";bg.alt="";bg.setAttribute("aria-hidden","true");box.appendChild(bg);
  ["wpa","wpb"].forEach(function(c){var i=document.createElement("img");i.className="wpi "+c;i.alt="";i.draggable=false;box.appendChild(i)});
  box.appendChild(el("div","wpshim"));st.insertBefore(box,bgl.nextSibling);
  var sh=el("div","wshadow");sh.id="wShadow";st.insertBefore(sh,box);
  var cv=document.createElement("canvas");cv.className="wgl";cv.id="wGl";st.insertBefore(cv,box.nextSibling);
  var tl=el("div","wtools");tl.appendChild(wIco(wico("user"),"Charakter wechseln","wpchar",function(){chrSheet(false)}));tl.appendChild(wIco(BGI,"Hintergrund","wpchar",bgSheet));tl.appendChild(wIco(ADD,"Teil fotografieren und anprobieren","wpchar",quickTry));st.appendChild(tl);
  var go=el("button","wptry hidden");go.id="wTry";go.type="button";go.onclick=function(){if(go.dataset.act==="turn")turnOn();else tryOn()};st.appendChild(go);
  var rp=wIco(PLAY,"Noch einmal drehen","wpplay hidden",function(){turnPlay()});rp.id="wReplay";st.appendChild(rp);
  var hint=el("div","wphint hidden","Wischen zum Drehen");hint.id="wHint";st.appendChild(hint);
  var bz=el("div","wpbusy hidden");bz.id="wBusy";bz.setAttribute("role","status");bz.appendChild(el("span","spin"));var bt=el("span","");bt.id="wBusyT";bz.appendChild(bt);st.appendChild(bz);
  // Halten zeigt den Charakter ohne Outfit (nur Foto-Ansicht)
  var ht=null;box.addEventListener("pointerdown",function(){if(!TRY.shown||VIEW.mode!=="photo")return;ht=setTimeout(function(){box.classList.add("peek")},350)});
  ["pointerup","pointerleave","pointercancel"].forEach(function(e){box.addEventListener(e,function(){clearTimeout(ht);box.classList.remove("peek")})});
  turnGestures(cv);window.addEventListener("resize",function(){wpFit();glDraw()});bgApply();return box}
function wpFit(){var st=$("wStage"),box=$("wPh");if(!st||!box)return;box.classList.toggle("wide",st.clientWidth/Math.max(1,st.clientHeight)>.62)}
function wdSet(src){var box=wdPhoto();if(!box)return;wpFit();var front=box.querySelector("."+wpFront);if(front.getAttribute("src")===src&&front.classList.contains("on"))return;
  var nx=box.querySelector(wpFront==="wpa"?".wpb":".wpa"),done=false;box.style.setProperty("--peek","url("+LG_CHARS[chrId()]+")");
  nx.onload=function(){if(done)return;done=true;nx.classList.add("on");front.classList.remove("on");wpFront=wpFront==="wpa"?"wpb":"wpa";box.querySelector(".wpbg").src=src};nx.src=src;if(nx.complete&&nx.naturalWidth)nx.onload()}
function busy(t){var z=$("wBusy");if(!z)return;z.classList.toggle("hidden",!t);if(t)$("wBusyT").textContent=tr(t);var p=$("wPh");if(p)p.classList.toggle("busy",!!t&&VIEW.mode==="photo")}
function mainBtn(act){var b=$("wTry");if(!b)return;if(!act||TRY.busy||VIEW.busy){b.classList.add("hidden");return}b.dataset.act=act;b.innerHTML=act==="turn"?R360:SPK;b.appendChild(el("span","",act==="turn"?"360° ansehen":"Anziehen"));b.classList.remove("hidden")}
/* ---------- was zeigen? ---------- */
function wdPhotoShow(){var box=wdPhoto();if(!box)return;var k=tryKey(),vk=viewKey(),custom=bgKind()!=="studio";
  Promise.all([k?tGet(k,"t"):Promise.resolve(null),tGet(vk,"v"),custom?tGet(vk,"g"):Promise.resolve(null)]).then(function(r){if(vk!==viewKey())return;
    var still=r[0],vid=r[1],green=r[2];TRY.shown=k&&still?k:"";
    if(!green&&custom&&!k&&window.LG_CHARS_G&&LG_CHARS_G[chrId()])green=LG_CHARS_G[chrId()];
    if(k&&!still)mainBtn("try");else if(!vid)mainBtn("turn");else mainBtn("");
    if(vid)return showVideo(vid,vk);
    stopVideo();
    if(custom&&green)return showKeyed(green);
    if(custom&&(!k||still))needGreen(vk);
    showPhoto(still||LG_CHARS[chrId()])})}
function showPhoto(src){VIEW.mode="photo";setMode();wdSet(src)}
function setMode(){var st=$("wStage");if(!st)return;var keyed=VIEW.mode!=="photo";st.classList.toggle("keyed",keyed);$("wReplay").classList.toggle("hidden",VIEW.mode!=="video");st.classList.toggle("custombg",bgKind()!=="studio")}
/* ---------- Freistellen (grüner Hintergrund → durchsichtig), WebGL ---------- */
var GLK=null;
function glk(){if(GLK!==null)return GLK;var c=$("wGl");if(!c)return null;var gl=null;try{gl=c.getContext("webgl",{premultipliedAlpha:true,alpha:true,antialias:false})}catch(e){}
  if(!gl){GLK=false;return GLK}
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
  var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,"attribute vec2 a;varying vec2 v;void main(){v=vec2((a.x+1.)*.5,1.-(a.y+1.)*.5);gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,"precision mediump float;varying vec2 v;uniform sampler2D t;uniform float k;void main(){vec4 c=texture2D(t,v);float m=max(c.r,c.b);float d=c.g-m;float a=1.-smoothstep(.07*k,.2*k,d);vec3 o=c.rgb;o.g=min(o.g,m+.03);gl_FragColor=vec4(o*a,a);}"));
  gl.linkProgram(p);gl.useProgram(p);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var a=gl.getAttribLocation(p,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(w){gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE)});
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.uniform1f(gl.getUniformLocation(p,"k"),1);
  GLK={c:c,gl:gl};return GLK}
function glDraw(){var g=glk(),src=VIEW.mode==="video"?VIEW.vid:VIEW.mode==="keyed"?VIEW.still:null;if(!g||!src)return;
  var sw=src.videoWidth||src.naturalWidth,sh=src.videoHeight||src.naturalHeight;if(!sw||!sh)return;var c=g.c,gl=g.gl,d=Math.min(2,window.devicePixelRatio||1),W=Math.round(c.clientWidth*d),H=Math.round(c.clientHeight*d);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  var dh=H*.97,dw=sw*dh/sh,x=(W-dw)/2,y=H-dh;gl.viewport(Math.round(x),0,Math.round(dw),Math.round(dh));gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}catch(e){}}
function showKeyed(src){stopVideo();if(!glk()){showPhoto(LG_CHARS[chrId()]);return}var im=new Image();im.onload=function(){VIEW.still=im;VIEW.mode="keyed";setMode();glDraw()};im.src=src}
function needGreen(vk){if(!SRV||!soOn()||!SRV.tryon||VIEW.busy)return;VIEW.busy=true;busy("Wird freigestellt …");mainBtn("");
  api("/api/tryon/green","POST",tryBody()).then(function(j){VIEW.busy=false;busy("");if(j.status===200&&j.img){tPut(vk,j.img,"g").then(wdPhotoShow)}else{wdPhotoShow();if(j.error==="limit")say("Du hast heute schon viele Outfits anprobiert. Morgen geht es weiter.")}})
  .catch(function(){VIEW.busy=false;busy("");wdPhotoShow()})}
function tryBody(){return{char:chrId(),items:tryItems().map(function(it){return{id:it.id,cat:it.cat,sub:it.sub,name:it.name||"",img:it.img}})}}
/* ---------- 360° ---------- */
function showVideo(data,vk){if(!glk()){showPhoto(LG_CHARS[chrId()]);return}
  if(VIEW.vid&&VIEW.key===vk){VIEW.mode="video";setMode();glDraw();return}stopVideo();
  var v=document.createElement("video");v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.crossOrigin="anonymous";
  fetch(data).then(function(r){return r.blob()}).then(function(b){v.src=URL.createObjectURL(b);VIEW.vid=v;VIEW.key=vk;VIEW.mode="video";setMode();
    v.addEventListener("loadeddata",function(){glDraw();turnPlay()},{once:true});v.addEventListener("seeked",glDraw);v.load()})}
function stopVideo(){cancelAnimationFrame(VIEW.raf);if(VIEW.vid){try{VIEW.vid.pause();URL.revokeObjectURL(VIEW.vid.src)}catch(e){}VIEW.vid=null;VIEW.key=""}}
function turnLoop(){cancelAnimationFrame(VIEW.raf);var v=VIEW.vid;if(!v)return;(function f(){glDraw();if(!v.paused&&!v.ended)VIEW.raf=requestAnimationFrame(f)})()}
function turnPlay(){var v=VIEW.vid;if(!v)return;try{v.currentTime=0}catch(e){}var p=v.play();if(p&&p.catch)p.catch(function(){});turnLoop();
  v.onended=function(){glDraw();var h=$("wHint");if(h&&!ls("lg_turnhint")){h.classList.remove("hidden");setTimeout(function(){h.classList.add("hidden")},2600);ls("lg_turnhint",1)}}}
function turnGestures(cv){var d=null;
  cv.addEventListener("pointerdown",function(e){var v=VIEW.vid;if(VIEW.mode!=="video"||!v||!v.duration)return;v.pause();cancelAnimationFrame(VIEW.raf);d={x:e.clientX,t:v.currentTime};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener("pointermove",function(e){var v=VIEW.vid;if(!d||!v)return;var dur=v.duration,dx=(e.clientX-d.x)/Math.max(1,cv.clientWidth),t=d.t-dx*dur*1.15;t=((t%dur)+dur)%dur;if(t>dur-.05)t=dur-.05;
    if(v.fastSeek)try{v.fastSeek(t)}catch(_){v.currentTime=t}else v.currentTime=t});
  ["pointerup","pointercancel"].forEach(function(n){cv.addEventListener(n,function(){d=null})})}
function turnOn(){if(VIEW.busy||TRY.busy)return;var vk=viewKey();
  if(!SRV)return info("360° braucht den Server","Das Dreh-Video macht die Google-KI über deinen LOOK GOOD Server. Öffne die App über deinen Online-Link und melde dich an.");
  if(!soOn())return say("Melde dich zuerst an.");
  if(!SRV.tryon)return info("Anprobe noch nicht eingerichtet","Auf dem Server fehlt noch der Google-Schlüssel. Sobald er eingetragen ist, funktioniert das Anziehen.");
  VIEW.busy=true;mainBtn("");busy("360° wird erstellt … etwa 30 Sekunden");
  api("/api/tryon/turn","POST",tryBody()).then(function(j){VIEW.busy=false;busy("");
    if(j.status===200&&j.video){tPut(vk,j.video,"v").then(function(){if(vk===viewKey())wdPhotoShow()});return}
    wdPhotoShow();say(j.error==="limit"?"Für heute sind keine weiteren 360°-Videos mehr möglich. Morgen geht es weiter.":j.error==="try_first"?"Zieh das Outfit zuerst an.":j.error==="ai_busy"||j.error==="slow_down"?"Die KI ist gerade ausgelastet. Versuch es gleich noch mal.":"Das 360°-Video hat nicht geklappt. Versuch es noch mal.")})
  .catch(function(){VIEW.busy=false;busy("");wdPhotoShow();say("Keine Verbindung zum Server. Versuch es gleich noch mal.")})}
/* ---------- Anziehen ---------- */
function tryOn(){if(TRY.busy)return;var L=tryItems(),k=tryKey();if(!L.length)return;
  if(!SRV)return info("Anziehen braucht den Server","Die KI zieht deinem Charakter deine Kleidung über den LOOK GOOD Server an. Öffne die App über deinen Online-Link und melde dich an.");
  if(!soOn())return say("Melde dich zuerst an.");
  if(!SRV.tryon)return info("Anprobe noch nicht eingerichtet","Auf dem Server fehlt noch der Google-Schlüssel. Sobald er eingetragen ist, funktioniert das Anziehen.");
  TRY.busy=true;mainBtn("");VIEW.mode="photo";stopVideo();setMode();busy("Wird angezogen …");
  api("/api/tryon","POST",tryBody()).then(function(j){TRY.busy=false;busy("");
    if(j.status===200&&j.img){tPut(k,j.img).then(function(){if(k===tryKey())wdPhotoShow()});if(!j.cached)say("Fertig angezogen");return}
    wdPhotoShow();say(j.error==="limit"?"Du hast heute schon viele Outfits anprobiert. Morgen geht es weiter.":j.error==="ai_busy"||j.error==="slow_down"?"Die KI ist gerade ausgelastet. Versuch es gleich noch mal.":j.error==="no_ai"?"Auf dem Server fehlt noch der Google-Schlüssel.":"Das Anziehen hat nicht geklappt. Versuch es noch mal.")
  }).catch(function(){TRY.busy=false;busy("");wdPhotoShow();say("Keine Verbindung zum Server. Versuch es gleich noch mal.")})}
/* Teil fotografieren und gleich anprobieren */
function quickTry(){menu("Teil anprobieren","Was möchtest du anprobieren? Fotografiere das Teil danach von vorne.",[["Oberteil","tops"],["Jacke","outer"],["Hose","bottoms"],["Schuhe","shoes"],["Accessoire","acc"]].map(function(x){return{t:x[0],fn:function(){TRY.auto=true;addItem(x[1])}}}))}
/* ---------- Hintergrund ---------- */
function bgSheet(){panel.className="panel wsheet";sheet.classList.add("wsh");panel.textContent="";panel.appendChild(el("h3","","Hintergrund"));
  panel.appendChild(el("p","fine","Stell deinen Charakter vor einen Hintergrund – auch vor deine eigene Straße."));
  var g=el("div","bggrid");function card(kind,lab,prev,fn){var b=el("button","bgc"+(bgKind()===kind?" on":""));b.type="button";var p=el("span","bgp");if(prev)p.style.backgroundImage="url("+prev+")";else p.classList.add(kind);
    if(kind==="own")p.innerHTML=BGI;if(kind==="ownv")p.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3"/></svg>';b.appendChild(p);b.appendChild(el("small","",lab));b.onclick=fn;g.appendChild(b)}
  card("studio","Studio",null,function(){setBg("studio")});
  card("street","Straße",window.LG_BG_STREET,function(){setBg("street")});
  card("own","Eigenes Foto",null,function(){pickPhoto("Eigener Hintergrund","Fotografiere zum Beispiel deine Straße – hochkant und bei gutem Licht.",function(f){ownBg(f,"img")})});
  card("ownv","Eigenes Video",null,function(){var i=document.createElement("input");i.type="file";i.accept="video/*";i.setAttribute("capture","environment");i.onchange=function(){if(i.files[0])ownBg(i.files[0],"vid")};i.click()});
  panel.appendChild(g);var c=el("button","link","Schließen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")}
function ownBg(f,t){if(t==="vid"&&f.size>40e6){say("Das Video ist zu groß. Nimm ein kürzeres auf (unter 15 Sekunden).");return}
  var go=function(blob){tPut("bg",{t:t,b:blob},"b").then(function(){setBg(t==="vid"?"ownv":"own")})};
  if(t==="img")loadImg(f).then(function(im){var s=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*s;c.height=im.height*s;c.getContext("2d").drawImage(im,0,0,c.width,c.height);c.toBlob(go,"image/jpeg",.86)}).catch(function(){say("Das Foto konnte nicht geöffnet werden.")});else go(f)}
function setBg(k){closeSheet();prof.wbg2=k;saveProf();bgApply();wdPhotoShow()}
function bgApply(){var L=$("wBgl");if(!L)return;var k=bgKind();L.textContent="";L.className="wbgl "+k;var st=$("wStage");if(st)st.classList.toggle("custombg",k!=="studio");
  if(k==="street"&&window.LG_BG_STREET){var im=document.createElement("img");im.src=LG_BG_STREET;im.alt="";L.appendChild(im);shade(im)}
  if(k==="own"||k==="ownv")tGet("bg","b").then(function(r){if(!r||!r.b){prof.wbg2="studio";saveProf();bgApply();return}var u=URL.createObjectURL(r.b);
    if(r.t==="vid"){var v=document.createElement("video");v.src=u;v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.setAttribute("playsinline","");L.appendChild(v);var p=v.play();if(p&&p.catch)p.catch(function(){});v.addEventListener("loadeddata",function(){shade(v)},{once:true})}
    else{var i=document.createElement("img");i.src=u;i.alt="";L.appendChild(i);shade(i)}})}
/* Helligkeit des Hintergrunds → Person leicht anpassen, damit sie hineinpasst */
function shade(m){var f=function(){try{var c=document.createElement("canvas");c.width=c.height=16;var g=c.getContext("2d");g.drawImage(m,0,0,16,16);var d=g.getImageData(0,0,16,16).data,s=0;for(var i=0;i<d.length;i+=4)s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;
    var l=s/(d.length/4)/255,b=Math.max(.82,Math.min(1.04,.8+l*.45));var cv=$("wGl");if(cv)cv.style.filter="brightness("+b.toFixed(2)+") saturate("+(l<.35?.92:1)+")"}catch(e){}};if(m.complete||m.readyState>=2)f();else m.addEventListener("load",f,{once:true})}
function chrSheet(first){panel.className="panel wsheet chs";sheet.classList.add("wsh");panel.textContent="";
  panel.appendChild(el("h3","",first?"Wähle deinen Charakter":"Charakter wechseln"));
  panel.appendChild(el("p","fine","Ihm wird deine Kleidung angezogen. Du kannst ihn jederzeit wechseln."));
  (fem()?[["Frauen",CHW],["Männer",CHM]]:[["Männer",CHM],["Frauen",CHW]]).forEach(function(g){panel.appendChild(el("small","wlab",g[0]));var gr=el("div","chgrid");
    g[1].forEach(function(id,i){var b=el("button","chc"+(id===chrId()?" on":""));b.type="button";b.setAttribute("aria-label",tr(g[0])+" "+(i+1));b.setAttribute("aria-pressed",String(id===chrId()));
      var im=document.createElement("img");im.src=LG_CHARS[id];im.alt="";b.appendChild(im);b.onclick=function(){prof.char=id;saveProf();closeSheet();wdPhotoShow()};gr.appendChild(b)});panel.appendChild(gr)});
  var c=el("button","link",first?"Später":"Schließen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")}
