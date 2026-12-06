# -*- coding: utf-8 -*-
"""Chat 3 (6.12.2026): sofort senden + Sende-Ton, Live-Leitung, nur + Knopf (Galerie / Foto aufnehmen),
Sprachnachricht: einmal tippen, Live-Wellenform, links Löschen / Mitte Stopp / rechts Senden, WAV (läuft überall).
Aufruf: python3 patch_chat3.py LookGood.html"""
import sys, os, re
p = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
s = open(p, encoding="utf-8").read()
def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt: raise SystemExit("Stelle %d-mal gefunden (erwartet %d): %r" % (n, cnt, old[:100]))
    s = s.replace(old, new)
def cut(start, end_marker):
    """entfernt ab start bis vor end_marker"""
    global s
    a = s.index(start); b = s.index(end_marker, a)
    s = s[:a] + s[b:]

# alte Fassungen entfernen (neue stehen in chat3.js)
rep('function soPickFile(acc,cb){var i=document.createElement("input");i.type="file";i.accept=acc;i.onchange=function(){if(i.files[0])cb(i.files[0])};i.click()}\n', '')
a = s.index('function soVoice(btn){var rec=null,chunks=[],t0=0;'); b = s.index('\n', s.index('["pointercancel","pointerleave"].forEach', a)) + 1
s = s[:a] + s[b:]

# Eingabezeile: kein Kamera-Knopf mehr, nur + / Text / Mikro oder Senden
rep('  var cam=el("button","cround cam");cam.type="button";cam.setAttribute("aria-label",tr("Flash senden"));cam.innerHTML=soSvg(SOI.cam);cam.onclick=function(){soCam(u)};bar.appendChild(cam);\n', '')
rep('pl.setAttribute("aria-label",tr("Anhang"));', 'pl.setAttribute("aria-label",tr("Foto senden"));pl.setAttribute("aria-haspopup","menu");')
rep('mic.setAttribute("aria-label",tr("Sprachnachricht: gedrückt halten"));mic.innerHTML=soSvg(SOI.mic);', '')
rep('  soChatPoll(true);clearInterval(CH.tm);CH.tm=setInterval(function(){soChatPoll(false)},1400)}',
    '  soChatPoll(true);soLive();clearInterval(CH.tm);CH.tm=setInterval(function(){if(soLiveOk()&&Date.now()-(CH.pt||0)<6000)return;soChatPoll(false)},1400)}')
# Chat-Menü: "Outfit teilen" raus (Owner: erst mal weg)
rep('  {t:"Outfit teilen",fn:soOutfit},{t:"Chat leeren"', '  {t:"Chat leeren"')
rep('function soChatClose(){clearInterval(CH.tm);', 'function soChatClose(){clearInterval(CH.tm);if(VREC)soRecEnd();if(VP.au){VP.au.pause();VP.au=null;VP.id=null}')
# Abfrage: lokale (noch sendende / fehlgeschlagene) Nachrichten behalten
rep('function soChatPoll(first){if(!CH.u||!soOn()||document.hidden&&!first)return;var id=CH.u.id;',
    'function soChatPoll(first){if(!CH.u||!soOn()||document.hidden&&!first)return;var id=CH.u.id;CH.pt=Date.now();')
rep('    if(sg===CH.sig)return;CH.sig=sg;CH.msgs=j.messages;soChatPaint()})}',
    '    if(sg===CH.sig)return;CH.sig=sg;var loc=CH.msgs.filter(function(x){return(x.pending||x.failed||x.sid)&&!j.messages.some(function(y){return y.id===x.sid})});CH.msgs=j.messages.concat(loc);soChatPaint()})}')
# Blase: Sprachnachricht neu, Status "wird gesendet" / "nicht gesendet"
a = s.index('  else if(m.kind==="voice"){b.classList.add("voice");var pb=el("button","vplay");')
b = s.index('\n  else if(m.kind==="weather")', a) + 1
s = s[:a] + '  else if(m.kind==="voice"){soVoiceBubble(b,row,m)}\n' + s[b:]
rep('  if(m.mine&&isLast&&m.kind!=="flash"){var se=el("small","mseen");se.textContent=tr(m.read?"gesehen":"gesendet");row.appendChild(se)}\n  if(m.kind!=="deleted"){soLong(b,function(){soMsgActions(m)});soSwipe(row,b,m)}',
    '  if(m.failed){row.classList.add("failed");var fe=el("button","mfail");fe.type="button";fe.textContent=tr("Nicht gesendet · Tippen zum Wiederholen");fe.onclick=function(){soRetry(m)};row.appendChild(fe)}\n'
    '  else if(m.mine&&isLast&&m.kind!=="flash"){var se=el("small","mseen");se.textContent=tr(m.pending||m.sid?"wird gesendet …":m.read?"gesehen":"gesendet");row.appendChild(se)}\n'
    '  if(m.pending||m.failed||m.sid)row.classList.add("local");\n'
    '  if(m.kind!=="deleted"&&!m.pending&&!m.failed&&!m.sid){soLong(b,function(){soMsgActions(m)});soSwipe(row,b,m)}')
# Senden: sofort zeigen + Ton
a = s.index('function soSendText(v){'); b = s.index('/* Outfit-Karte:', a)
s = s[:a] + r'''function soSendText(v){if(!CH.u)return;var u=CH.u,rp=CH.reply,meta=rp?{reply:{id:rp.id,kind:rp.kind,text:rp.kind==="text"?rp.body:"",from:rp.mine?prof.uid:u.id}}:{};soNoReply();
  var tmp={id:"t"+Date.now()+Math.random().toString(36).slice(2,5),mine:true,kind:"text",body:v,at:new Date().toISOString(),read:false,saved:false,meta:meta,rx:[]};CH.msgs.push(tmp);CH.stick=true;soPostMsg(u,tmp,{kind:"text",body:v,meta:rp?{reply:{id:rp.id}}:{}});soChatPaint();soSentSound()}
function soSendMedia(kind,data,meta){if(!CH.u)return;var u=CH.u,rp=CH.reply;meta=meta||{};var lm=JSON.parse(JSON.stringify(meta));
  if(rp){meta.reply={id:rp.id};lm.reply={id:rp.id,kind:rp.kind,text:rp.kind==="text"?rp.body:"",from:rp.mine?prof.uid:u.id}}soNoReply();
  var id="t"+Date.now()+Math.random().toString(36).slice(2,5);SOMED[id]=data;if(kind==="outfit")lm={o:lm,reply:lm.reply};
  var tmp={id:id,mine:true,kind:kind,body:"",media:id,at:new Date().toISOString(),read:false,saved:false,meta:lm,rx:[]};CH.msgs.push(tmp);CH.stick=true;soPostMsg(u,tmp,{kind:kind,media:data,meta:meta});soChatPaint();soSentSound()}
function soPlus(){menu(tr("Foto senden"),"",[{t:tr("Foto aus Galerie"),fn:function(){soPickFile("image/*",function(f){soCompress(f,1600).then(function(d){soSendMedia("photo",d)})})}},
  {t:tr("Foto aufnehmen"),fn:function(){soPickFile("image/*",function(f){soCompress(f,1600).then(function(d){soSendMedia("photo",d)})},"environment")}}])}
''' + s[b:]
rep('c.getContext("2d").drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.82)})}',
    'var g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.88)})}')
# Live-Leitung im Hintergrund, Liste seltener abfragen wenn live
rep('setInterval(function(){if(document.hidden||!soOn())return;soN++;if(soN%3===0){soInbox();soPending()}',
    'setInterval(function(){if(document.hidden||!soOn())return;soN++;if(!LIVE.on&&Date.now()-LIVE.fail>8000)soLive();if(soN%(soLiveOk()?10:3)===0){soInbox();soPending()}')
rep('document.addEventListener("visibilitychange",function(){if(!document.hidden&&soOn())soInbox()});',
    'document.addEventListener("visibilitychange",function(){if(!document.hidden&&soOn()){soInbox();soLive();if(CH.u){CH.sig="";soChatPoll(true)}}});')
# Einstellung: Sende-Ton
rep('{i:"bell",t:"Freunde und Nachrichten",s:"Wenn dir jemand schreibt",sw:"nF"}]]',
    '{i:"bell",t:"Freunde und Nachrichten",s:"Wenn dir jemand schreibt",sw:"nF"},{i:"bell",t:"Sende-Ton",s:"Kurzer Ton, wenn deine Nachricht rausgeht",sw:"snd"}]]')
# neuer Code vor dem Einbau
js = open(os.path.join(here, "chat3.js"), encoding="utf-8").read()
rep('/* ---------- Einbau in die App ---------- */', js + '/* ---------- Einbau in die App ---------- */')
css = open(os.path.join(here, "chat3.css"), encoding="utf-8").read()
i = s.index('</style>'); s = s[:i] + css + s[i:]
open(p, "w", encoding="utf-8").write(s); print("ok")
