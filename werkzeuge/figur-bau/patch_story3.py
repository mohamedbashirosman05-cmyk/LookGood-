# -*- coding: utf-8 -*-
"""Storys + Kamera (6.12.2026): neuer Story-Viewer (story3.js), Story-Likes, eigene Story mit Auge + drei Punkten,
Kamera: Aufnahme-Ring mit Zeit, bessere Qualität, klare Meldungen, Story bearbeiten (ersetzt die alte).
Aufruf: python3 patch_story3.py LookGood.html"""
import sys, os
p = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
s = open(p, encoding="utf-8").read()
def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt: raise SystemExit("Stelle %d-mal gefunden (erwartet %d): %r" % (n, cnt, old[:100]))
    s = s.replace(old, new)

# alte soStory + soPlayer entfernen (neu in story3.js)
a = s.index('function soStory(u,mine){'); b = s.index('/* ---------- Benachrichtigungen (Web Push) ---------- */', a)
s = s[:a] + s[b:]

# Kamera starten: hohe Auflösung, Ersatz bei Problemen, klare Meldung
a = s.index('function camStart(){camStop();'); b = s.index('function applyTorch(){', a)
s = s[:a] + r'''function camStart(){camStop();var v=$("fvid");if(!v)return;
  if(!window.isSecureContext||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){camFail(!window.isSecureContext?"Die Kamera braucht eine sichere Verbindung (https). Öffne LOOK GOOD über deinen Link.":"In diesem Browser gibt es keine Live-Kamera. Öffne LOOK GOOD in Safari oder Chrome (nicht in einer anderen App).");return}
  var face=CAM.face;
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:face},width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}},audio:false})
  .catch(function(e){if(e&&e.name==="NotAllowedError")throw e;return navigator.mediaDevices.getUserMedia({video:{facingMode:face},audio:false})})
  .catch(function(e){if(e&&e.name==="NotAllowedError")throw e;return navigator.mediaDevices.getUserMedia({video:true,audio:false})})
  .then(function(s){var vv=$("fvid");if(!vv||CAM.face!==face){s.getTracks().forEach(function(t){t.stop()});return}CAM.stream=s;vv.muted=true;vv.setAttribute("playsinline","");vv.srcObject=s;var pp=vv.play();if(pp&&pp.catch)pp.catch(function(){});
    vv.classList.toggle("mirror",CAM.face==="user");var f=$("cfall");if(f)f.classList.add("hidden");applyTorch()})
  .catch(function(e){var n=e&&e.name;camFail(n==="NotAllowedError"?"Der Zugriff auf die Kamera ist blockiert. Erlaube ihn in den Einstellungen deines Handys (iPhone: Einstellungen → Safari → Kamera → Erlauben) und öffne die Kamera noch mal.":n==="NotReadableError"?"Die Kamera wird gerade von einer anderen App benutzt. Schließe sie und versuch es noch mal.":"Die Live-Kamera ist hier nicht verfügbar. Nimm ein Foto oder Video mit der Kamera deines Handys auf.")})}
function camFail(msg){var f=$("cfall");if(!f)return;var p=f.querySelector("p");if(p)p.textContent=tr(msg);f.classList.remove("hidden")}
function camMime(){if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)return"";var L=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];for(var i=0;i<L.length;i++)if(MediaRecorder.isTypeSupported(L[i]))return L[i];return""}
''' + s[b:]
# Auslöser: weißer Punkt, beim Halten roter Ring läuft rundherum + Zeit
rep('''sh.innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="sring"/><circle cx="50" cy="50" r="44" class="sprog" id="fprog"/></svg>';bot.appendChild(sh);''',
    '''sh.innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="sring"/><circle cx="50" cy="50" r="44" class="sprog" id="fprog"/></svg><i class="sdot"></i>';bot.appendChild(sh);var ctm=el("span","crtime");ctm.id="ctime";bot.appendChild(ctm);''')
rep('''var go=function(stream){chunks=[];try{rec=new MediaRecorder(stream,{videoBitsPerSecond:1500000})}catch(e){''',
    '''var go=function(stream){chunks=[];var mt=camMime();try{rec=new MediaRecorder(stream,mt?{mimeType:mt,videoBitsPerSecond:2500000,audioBitsPerSecond:96000}:{videoBitsPerSecond:2500000})}catch(e){''')
rep('''rec.onstop=function(){clearInterval(tick);b.classList.remove("rec");$("fprog").style.strokeDashoffset="";''',
    '''rec.onstop=function(){clearInterval(tick);b.classList.remove("rec");var fc=$("fcam");if(fc)fc.classList.remove("recording");$("fprog").style.strokeDashoffset="";''')
rep('''var bl=new Blob(chunks,{type:rec.mimeType||"video/webm"});rec=null;''', '''var bl=new Blob(chunks,{type:(rec.mimeType||"video/webm").split(";")[0]});rec=null;''')
rep('''rec.start();b.classList.add("rec");var t0=Date.now();tick=setInterval(function(){var p=Math.min(1,(Date.now()-t0)/10000);$("fprog").style.strokeDashoffset=String(277*(1-p));''',
    '''rec.start(250);b.classList.add("rec");var fc=$("fcam");if(fc)fc.classList.add("recording");if(navigator.vibrate)try{navigator.vibrate(12)}catch(_){}var t0=Date.now();tick=setInterval(function(){var p=Math.min(1,(Date.now()-t0)/10000);$("fprog").style.strokeDashoffset=String(277*(1-p));var ct=$("ctime");if(ct)ct.textContent="0:"+String(Math.min(10,Math.floor((Date.now()-t0)/1000))).padStart(2,"0");''')
rep('''soEditor({type:"photo",url:c.toDataURL("image/jpeg",.9)})};''', '''soEditor({type:"photo",url:c.toDataURL("image/jpeg",.93)})};''')
# Bearbeiten: Fotos schärfer speichern
rep('''function edFinish(cb){var src=ED.src,st=$("estage").getBoundingClientRect(),W=1080,''', '''function edFinish(cb){var src=ED.src,st=$("estage").getBoundingClientRect(),W=1280,''')
rep('''      cb({media:c.toDataURL("image/jpeg",.82),timer:ED.timer})};im.src=src.url;return}''', '''      cb({media:c.toDataURL("image/jpeg",.9),timer:ED.timer})};im.src=src.url;return}''')
# Story bearbeiten: Editor speichert als Story und ersetzt die alte
rep('''x.setAttribute("aria-label",tr("Verwerfen"));x.onclick=function(){o.remove();soCam(CAM.to,CAM.story)};''',
    '''x.setAttribute("aria-label",tr("Verwerfen"));x.onclick=function(){o.remove();if(ED_REPL){ED_REPL=null;return}soCam(CAM.to,CAM.story)};''')
rep('''  if(CAM.to){bot.appendChild(el("span"))}else bot.appendChild(sto);bot.appendChild(snd);o.appendChild(bot)}''',
    '''  if(ED_REPL){sto.firstChild.textContent=tr("Story speichern");sto.classList.add("main");bot.appendChild(el("span"));bot.appendChild(sto)}else{if(CAM.to){bot.appendChild(el("span"))}else bot.appendChild(sto);bot.appendChild(snd)}o.appendChild(bot)}''')
rep('''    if(j.status===200){say(story&&!ids.length?"Zu deiner Story hinzugefügt":ids.length>1?tr("An # Freunde gesendet").replace("#",ids.length):"Gesendet");soEdDone()}''',
    '''    if(j.status===200){var rp=ED_REPL;ED_REPL=null;if(rp&&story){soApi("/api/stories/item/"+rp,"DELETE");say("Story aktualisiert")}else say(story&&!ids.length?"Zu deiner Story hinzugefügt":ids.length>1?tr("An # Freunde gesendet").replace("#",ids.length):"Gesendet");soEdDone()}''')
js = open(os.path.join(here, "story3.js"), encoding="utf-8").read()
rep('/* ---------- Benachrichtigungen (Web Push) ---------- */', js + '/* ---------- Benachrichtigungen (Web Push) ---------- */')
css = open(os.path.join(here, "story3.css"), encoding="utf-8").read()
i = s.index('</style>'); s = s[:i] + css + s[i:]
open(p, "w", encoding="utf-8").write(s); print("ok")
