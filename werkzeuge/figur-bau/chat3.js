/* ===== Chat 3 (6.12.2026): sofort senden + eigener Sende-Ton, Live-Leitung, Plus-Menü, Sprachnachricht mit Live-Wellenform ===== */
if(prof.snd===undefined)prof.snd=true;
/* ---------- eigener Sende-Ton (kein fremder Klang): zwei weiche, kurze Töne, leise ---------- */
var SND=null;
function soSentSound(){if(prof.snd===false)return;try{var A=window.AudioContext||window.webkitAudioContext;if(!A)return;SND=SND||new A();var c=SND;if(c.state==="suspended")c.resume();
  var t=c.currentTime+.015;
  function tone(f0,f1,at,len,vol){var o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+len*.55);
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.012);g.gain.exponentialRampToValueAtTime(.0006,at+len);o.connect(g);g.connect(c.destination);o.start(at);o.stop(at+len+.02)}
  tone(622,880,t,.14,.12);tone(1244,1760,t,.08,.025);tone(988,1046,t+.075,.16,.07)}catch(e){}}
/* ---------- Live-Leitung: der Server antwortet, sobald es etwas Neues gibt (Nachricht, schreibt, gesehen …) ---------- */
var LIVE={on:false,v:0,last:0,fail:0};
function soLive(){if(LIVE.on||!soOn()||document.hidden)return;LIVE.on=true;
  (function loop(){if(!soOn()||document.hidden){LIVE.on=false;return}
    soApi("/api/live?v="+LIVE.v).then(function(j){
      if(j.status===200&&j.v){var ch=LIVE.v&&j.v!==LIVE.v;LIVE.v=j.v;LIVE.last=Date.now();if(ch)soLiveHit();setTimeout(loop,40)}
      else{LIVE.on=false;LIVE.fail=Date.now()}})})()}
function soLiveOk(){return LIVE.on&&Date.now()-LIVE.last<40000}
function soLiveHit(){if(CH.u){CH.sig="";soChatPoll(true)}soInbox()}
/* ---------- Senden: Blase erscheint sofort, Bestätigung im Hintergrund ---------- */
function soPostMsg(u,tmp,body){tmp.pending=true;tmp.failed=false;tmp.body0=body;
  soApi("/api/chat/"+u.id,"POST",body).then(function(j){tmp.pending=false;
    if(j.status===200&&j.id){tmp.sid=String(j.id);if(body.media)SOMED[tmp.sid]=body.media;if(CH.u&&CH.u.id===u.id){CH.sig="";soChatPoll(true)}}
    else{tmp.failed=true;if(CH.u&&CH.u.id===u.id)soChatPaint()}})}
function soRetry(m){if(!CH.u||!m.body0)return;soPostMsg(CH.u,m,m.body0);soChatPaint()}
/* ---------- Datei wählen / Foto aufnehmen (Eingabefeld im Dokument, damit es auch auf dem iPhone öffnet) ---------- */
function soPickFile(acc,cb,cap){var i=document.createElement("input");i.type="file";i.accept=acc;if(cap)i.setAttribute("capture",cap);i.style.cssText="position:fixed;left:-9999px;top:0;opacity:0";
  i.onchange=function(){var f=i.files&&i.files[0];i.remove();if(f)cb(f)};document.body.appendChild(i);i.click();setTimeout(function(){if(!i.files||!i.files.length){}},0)}
/* ---------- Sprachnachricht: einmal tippen = Aufnahme. Unten: links Löschen, Mitte Stopp, rechts Senden ---------- */
var VREC=null,VMAX=120;
var VSVG={stop:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>',play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',
  mic:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'};
function soVoice(btn){btn.innerHTML=VSVG.mic;btn.setAttribute("aria-label",tr("Sprachnachricht aufnehmen"));btn.onclick=function(e){e.preventDefault();if(!VREC)soRecStart()}}
function vLev(r){var db=20*Math.log10(Math.max(r,1e-5));return Math.max(.06,Math.min(1,(db+52)/40))}
function soRecStart(){var A=window.AudioContext||window.webkitAudioContext;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!A){say("Sprachnachricht wird hier nicht unterstützt.");return}
  var ctx;try{ctx=new A()}catch(e){say("Sprachnachricht wird hier nicht unterstützt.");return}
  var R=VREC={ctx:ctx,pcm:[],lv:[],n:0,t0:0,sec:0,state:"wait",rate:ctx.sampleRate,au:null,url:""};soRecUI();
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}}).then(function(st){
    if(VREC!==R){st.getTracks().forEach(function(t){t.stop()});return}
    R.stream=st;var src=ctx.createMediaStreamSource(st),pr=ctx.createScriptProcessor(4096,1,1);R.src=src;R.pr=pr;
    pr.onaudioprocess=function(e){if(R.state!=="rec")return;var d=e.inputBuffer.getChannelData(0),c=new Float32Array(d);R.pcm.push(c);R.n+=c.length;
      var s=0;for(var i=0;i<c.length;i+=2)s+=c[i]*c[i];R.lv.push(vLev(Math.sqrt(s/(c.length/2))));
      if(R.n/R.rate>=VMAX){soRecStop();say("Maximal 2 Minuten pro Sprachnachricht.")}};
    src.connect(pr);pr.connect(ctx.destination);
    (ctx.state==="suspended"?ctx.resume():Promise.resolve()).then(function(){if(VREC!==R)return;R.state="rec";R.t0=Date.now();var w=$("vrec");if(w)w.classList.add("live");R.tk=setInterval(soRecTick,100);soRecLoop()})
  }).catch(function(){soRecEnd();say("Mikrofon nicht erlaubt. Erlaube es in den Einstellungen deines Handys.")})}
function soRecUI(){var o=$("schat");if(!o)return;var bar=o.querySelector(".cbar2");if(bar)bar.classList.add("hidden");var old=$("vrec");if(old)old.remove();
  var w=el("div","vrec");w.id="vrec";var top=el("div","vrtop"),dot=el("span","vrdot"),tm=el("span","vrtime");tm.id="vrtime";tm.textContent="0:00";
  var cv=document.createElement("canvas");cv.className="vrwave";cv.id="vrwave";cv.setAttribute("aria-hidden","true");top.appendChild(dot);top.appendChild(tm);top.appendChild(cv);w.appendChild(top);
  var row=el("div","vrrow");
  function b(cls,lab,svg,fn){var x=el("button","vrb "+cls);x.type="button";x.setAttribute("aria-label",tr(lab));x.innerHTML=svg;x.onclick=fn;row.appendChild(x);return x}
  b("del","Löschen",soSvg(SOI.trash),function(){soRecEnd()});var m=b("mid","Aufnahme stoppen",VSVG.stop,soRecMid);m.id="vrmid";b("send","Senden",soSvg(SOI.send),soRecSend);
  w.appendChild(row);o.appendChild(w)}
function soRecTick(){var R=VREC;if(!R)return;var t=$("vrtime");if(t)t.textContent=soDur(R.state==="rec"?R.n/R.rate:R.sec)}
function soRecLoop(){var R=VREC;if(!R)return;soRecDraw();if(R.state==="rec"||(R.au&&!R.au.paused))R.raf=requestAnimationFrame(soRecLoop)}
function soRecDraw(){var R=VREC,c=$("vrwave");if(!R||!c)return;var d=Math.min(2,window.devicePixelRatio||1),W=Math.round(c.clientWidth*d),H=Math.round(c.clientHeight*d);if(!W||!H)return;
  if(c.width!==W||c.height!==H){c.width=W;c.height=H}var g=c.getContext("2d"),cs=getComputedStyle(c),on=cs.color||"#241A38";g.clearRect(0,0,W,H);
  var bw=3*d,gap=2*d,n=Math.floor((W+gap)/(bw+gap)),L=R.lv,vals=[],i;
  if(R.state==="rec"){for(i=0;i<n;i++){var k=L.length-n+i;vals.push(k>=0?L[k]:0)}}
  else{for(i=0;i<n;i++){var a=Math.floor(i*L.length/n),z=Math.max(a+1,Math.floor((i+1)*L.length/n)),mx=0;for(var j=a;j<z&&j<L.length;j++)mx=Math.max(mx,L[j]);vals.push(mx)}}
  var p=R.au&&R.sec?Math.min(1,R.au.currentTime/R.sec):-1,rtl=document.documentElement.dir==="rtl";
  vals.forEach(function(v,i){var h=Math.max(2*d,v*H*.92),x=rtl?W-(i+1)*(bw+gap)+gap:i*(bw+gap);g.globalAlpha=R.state==="rec"?(v?1:.25):(p<0||i/n<=p?1:.32);g.fillStyle=on;
    var y=(H-h)/2,r=bw/2;g.beginPath();if(g.roundRect)g.roundRect(x,y,bw,h,r);else g.rect(x,y,bw,h);g.fill()});g.globalAlpha=1}
function soRecStop(){var R=VREC;if(!R||R.state!=="rec")return;R.state="done";R.sec=R.n/R.rate;clearInterval(R.tk);soRecTick();
  try{R.src.disconnect();R.pr.disconnect()}catch(e){}if(R.stream)R.stream.getTracks().forEach(function(t){t.stop()});
  var w=$("vrec");if(w){w.classList.remove("live");w.classList.add("done")}var m=$("vrmid");if(m){m.innerHTML=VSVG.play;m.setAttribute("aria-label",tr("Anhören"))}soRecDraw()}
function soRecMid(){var R=VREC;if(!R)return;if(R.state==="rec"){if(R.n/R.rate<.6){soRecEnd();say("Zu kurz. Tippe aufs Mikrofon und sprich.");return}soRecStop();return}
  if(R.state!=="done")return;var m=$("vrmid");
  if(R.au&&!R.au.paused){R.au.pause();return}
  if(!R.au){R.wav=R.wav||soWav(R);R.url=URL.createObjectURL(R.wav);R.au=new Audio(R.url);
    R.au.onpause=R.au.onended=function(){if(m){m.innerHTML=VSVG.play;m.setAttribute("aria-label",tr("Anhören"))}soRecDraw()};
    R.au.onplay=function(){if(m){m.innerHTML=VSVG.pause;m.setAttribute("aria-label",tr("Pause"))}soRecLoop()}}
  if(R.au.ended)R.au.currentTime=0;R.au.play().catch(function(){})}
function soRecSend(){var R=VREC;if(!R)return;if(R.state==="wait"){soRecEnd();return}if(R.state==="rec"){if(R.n/R.rate<.6){soRecEnd();say("Zu kurz. Tippe aufs Mikrofon und sprich.");return}soRecStop()}
  var wav=R.wav||soWav(R),sec=R.sec,L=R.lv,wave=[];for(var i=0;i<48;i++){var a=Math.floor(i*L.length/48),z=Math.max(a+1,Math.floor((i+1)*L.length/48)),mx=0;for(var j=a;j<z&&j<L.length;j++)mx=Math.max(mx,L[j]);wave.push(Math.round(mx*100))}
  soRecEnd();var r=new FileReader();r.onload=function(){soSendMedia("voice",r.result,{sec:Math.round(sec*10)/10,wave:wave})};r.readAsDataURL(wav)}
function soRecEnd(){var R=VREC;VREC=null;if(R){clearInterval(R.tk);cancelAnimationFrame(R.raf);try{R.src&&R.src.disconnect();R.pr&&R.pr.disconnect()}catch(e){}
  if(R.stream)R.stream.getTracks().forEach(function(t){t.stop()});if(R.au)R.au.pause();if(R.url)URL.revokeObjectURL(R.url);try{R.ctx.close()}catch(e){}}
  var w=$("vrec");if(w)w.remove();var o=$("schat"),bar=o&&o.querySelector(".cbar2");if(bar)bar.classList.remove("hidden")}
/* 16 kHz Mono-WAV: spielt auf iPhone, Android und PC gleich ab. Leise Aufnahmen werden etwas angehoben. */
function soWav(R){var n=R.n,all=new Float32Array(n),o=0;R.pcm.forEach(function(a){all.set(a,o);o+=a.length});
  var ratio=R.rate/16000,len=Math.max(1,Math.floor(n/ratio)),out=new Float32Array(len),pk=0,i,k;
  for(i=0;i<len;i++){var s0=Math.floor(i*ratio),s1=Math.min(n,Math.max(s0+1,Math.floor((i+1)*ratio))),sum=0;for(k=s0;k<s1;k++)sum+=all[k];var v=sum/(s1-s0);out[i]=v;if(Math.abs(v)>pk)pk=Math.abs(v)}
  var gain=pk>0?Math.min(4,.9/pk):1;if(gain<1)gain=1;
  var buf=new ArrayBuffer(44+len*2),dv=new DataView(buf);function w4(p,str){for(var q=0;q<4;q++)dv.setUint8(p+q,str.charCodeAt(q))}
  w4(0,"RIFF");dv.setUint32(4,36+len*2,true);w4(8,"WAVE");w4(12,"fmt ");dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,16000,true);dv.setUint32(28,32000,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w4(36,"data");dv.setUint32(40,len*2,true);
  for(i=0;i<len;i++){var x=Math.max(-1,Math.min(1,out[i]*gain));dv.setInt16(44+i*2,x<0?x*32768:x*32767,true)}
  return new Blob([buf],{type:"audio/wav"})}
/* ---------- Sprachnachricht in der Blase: Wellenform mit Fortschritt, Tippen auf die Welle = springen ---------- */
var VP={au:null,id:null,ui:null,raf:0},VURL={};
function soVoiceBubble(b,row,m){b.classList.add("voice","v3");var meta=m.meta||{},W=meta.wave&&meta.wave.length?meta.wave:null,N=W?W.length:40;
  var pb=el("button","vplay");pb.type="button";pb.setAttribute("aria-label",tr("Abspielen"));pb.innerHTML=VSVG.play;
  var wv=el("span","vwave");for(var k=0;k<N;k++){var bi=document.createElement("i");var h=W?W[k]:22+Math.abs(Math.sin(k*1.7+(+m.id||1)))*56;bi.style.height=Math.max(12,Math.min(100,h))+"%";wv.appendChild(bi)}
  var sc=el("small","vdur");sc.textContent=soDur(meta.sec||0);b.appendChild(pb);b.appendChild(wv);b.appendChild(sc);
  var ui={row:row,pb:pb,wv:wv,sc:sc,sec:meta.sec||0};
  if(VP.id===m.id&&VP.au){VP.ui=ui;soVUi()}
  pb.onclick=function(e){e.stopPropagation();soPlayVoice(m,ui)};
  wv.onclick=function(e){e.stopPropagation();var r=wv.getBoundingClientRect(),f=(e.clientX-r.left)/r.width;if(document.documentElement.dir==="rtl")f=1-f;soPlayVoice(m,ui,Math.max(0,Math.min(1,f)))}}
function soVUrl(id,cb){if(VURL[id])return cb(VURL[id]);soMedia(id,function(d){fetch(d).then(function(r){return r.blob()}).then(function(bl){VURL[id]=URL.createObjectURL(bl);cb(VURL[id])}).catch(function(){cb(d)})})}
function soVDur(){var a=VP.au,u=VP.ui;return a&&isFinite(a.duration)&&a.duration>0?a.duration:(u&&u.sec)||1}
function soVUi(){var u=VP.ui,a=VP.au;if(!u||!a)return;var playing=!a.paused&&!a.ended;u.row.classList.toggle("playing",playing);u.pb.innerHTML=playing?VSVG.pause:VSVG.play;u.pb.setAttribute("aria-label",tr(playing?"Pause":"Abspielen"));
  var p=a.ended?0:Math.min(1,a.currentTime/soVDur()),bars=u.wv.children,n=bars.length;for(var i=0;i<n;i++)bars[i].classList.toggle("on",(i+.5)/n<=p);
  u.sc.textContent=soDur(playing||a.currentTime>0&&!a.ended?a.currentTime:u.sec||soVDur())}
function soVLoop(){soVUi();if(VP.au&&!VP.au.paused)VP.raf=requestAnimationFrame(soVLoop)}
function soPlayVoice(m,ui,seek){
  if(VP.id===m.id&&VP.au){VP.ui=ui;var a=VP.au;if(seek!=null){a.currentTime=seek*soVDur();if(a.paused)a.play().catch(function(){});soVUi();return}if(a.paused||a.ended){if(a.ended)a.currentTime=0;a.play().catch(function(){})}else a.pause();return}
  if(VP.au){VP.au.pause();var old=VP.ui;VP.au=null;if(old){old.row.classList.remove("playing");old.pb.innerHTML=VSVG.play;Array.prototype.forEach.call(old.wv.children,function(x){x.classList.remove("on")});old.sc.textContent=soDur(old.sec)}}
  VP.id=m.id;VP.ui=ui;ui.row.classList.add("loading");
  soVUrl(m.media,function(url){if(VP.id!==m.id)return;ui.row.classList.remove("loading");var a=new Audio();a.preload="auto";a.src=url;VP.au=a;
    a.onplay=function(){soVLoop()};a.onpause=a.onended=function(){soVUi()};a.onerror=function(){ui.row.classList.remove("playing");say("Die Sprachnachricht kann auf diesem Gerät nicht abgespielt werden.")};
    function go(){if(seek!=null)try{a.currentTime=seek*soVDur()}catch(e){}a.play().catch(function(){soVUi()})}
    if(seek!=null&&!(a.readyState>=1))a.addEventListener("loadedmetadata",go,{once:true});else go()})}
