# -*- coding: utf-8 -*-
"""KI Mo (5.12.2026): nur Mo, Tierbild (Fuchs/Panda/Hase), Chat-Liste rechts (ein-/ausblendbar),
neue Persönlichkeit + App-Hilfe, + Knopf für Fotos, Tipp-Punkte, klare Fehlermeldungen.
Aufruf: python3 patch_mo.py LookGood.html"""
import sys, re, os
p = sys.argv[1]
s = open(p, encoding="utf-8").read()
here = os.path.dirname(os.path.abspath(__file__))
def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit("Stelle %d-mal gefunden (erwartet %d): %r" % (n, cnt, old[:90]))
    s = s.replace(old, new)

# 1) Kopf der KI-Seite + Seitenliste
old_head = s[s.index('<div class="chead">'):s.index('<div class="msgs" id="msgs"')]
SVG_LIST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h11M4 17h14"/></svg>'
SVG_NEW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><path d="M17.6 3.4a2 2 0 0 1 2.9 2.9L12.2 14.6 8.8 15.3l.7-3.4z"/></svg>'
new_head = ('<div class="chead"><button class="cav" id="cav" type="button" aria-label="Bild von Mo wählen"></button>'
  '<div class="cht"><b class="cnm" id="cnm">Mo</b><small id="csub">Dein KI-Stylist</small></div>'
  '<button class="chb" id="cnew" type="button" aria-label="Neuer Chat">' + SVG_NEW + '</button>'
  '<button class="chb" id="chist" type="button" aria-label="Alle Chats mit Mo" aria-expanded="false" aria-controls="chdr">' + SVG_LIST + '</button></div>\n'
  '      <div class="chdr hidden" id="chdr"><div class="chdr-bg" id="chdrbg"></div>'
  '<aside class="chdr-p" aria-label="Chats mit Mo"><div class="chdr-h"><b>Chats mit Mo</b>'
  '<button class="chb" id="chdrx" type="button" aria-label="Schließen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
  '<button class="chdr-new" id="chdrnew" type="button">' + SVG_NEW + '<span>Neuer Chat</span></button>'
  '<label class="chdr-s"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="chs" type="search" placeholder="Chats durchsuchen" aria-label="Chats durchsuchen" autocomplete="off"></label>'
  '<div class="chdr-l" id="chdrl"></div></aside></div>\n      ')
s = s.replace(old_head, new_head, 1)

# 2) Eingabezeile: nur noch ein + Knopf (Foto aus Galerie / Foto aufnehmen)
a = s.index('<button class="ib" id="cph"'); b = s.index('<input id="cin"')
s = s[:a] + ('<button class="ib cplus" id="cplus" type="button" aria-label="Foto senden" aria-haspopup="menu">'
             '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>\n        ') + s[b:]

# 3) Skript: Mo-Block ersetzen
a = s.index('var GREET="Hi, ich bin #. Wie kann ich dir helfen?";')
b = s.index('function bub(cls,txt,im)')
s = s[:a] + open(os.path.join(here, "mo_client.js"), encoding="utf-8").read() + s[b:]
a = s.index('function chatRefresh(){chatHead()}'); b = s.index('function askServer(){')
# alte sys() entfernen (steht jetzt in mo_client.js)
seg = s[a:b]
i = seg.index('function sys(){')
s = s[:a] + seg[:i] + s[b:]

rep('function askServer(){\n  if(!AI_URL)return Promise.reject(new Error("nourl"));\n  return fetch(AI_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({max_tokens:400,system:sys(),messages:H.slice(-30)})})\n    .then(function(r){if(!r.ok)throw new Error([404,405,501].indexOf(r.status)>=0?"noserver":"http");return r.json()})',
    'function askServer(hh){\n  if(!AI_URL)return Promise.reject(new Error("nourl"));\n  return fetch(AI_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({max_tokens:400,system:sys(),messages:(hh||H).slice(-30)})})\n    .then(function(r){if(!r.ok){if([404,405,501].indexOf(r.status)>=0)throw new Error("noserver");return r.json().catch(function(){return{}}).then(function(j){throw new Error(j&&j.error==="no_key"?"nokey":j&&j.error==="no_credit"?"nocredit":r.status===429?"slow":"http")})}return r.json()})')
rep('function askHost(){', 'function askHost(hh){hh=hh||H;')
rep('var m=H.slice(-30).map(function(x){', 'var m=hh.slice(-30).map(function(x){')
rep('var last=H[H.length-1],img=', 'var last=hh[hh.length-1],img=')
rep('function ask(){\n  return askHost().catch(function(e){if(e&&e.message==="nosample")return askServer();throw e})}',
    'function ask(hh){\n  return askHost(hh).catch(function(e){if(e&&e.message==="nosample")return askServer(hh);throw e})}')

a = s.index('function send(txt){'); b = s.index('/* Foto */\nfunction clrImg()')
s = s[:a] + r'''function send(txt){
  txt=(txt==null?cin.value:txt).trim();if((!txt&&!pend)||busy)return;
  var hh=H,cc=CUR;cin.value="";var im=pend;clrImg();bub("me",txt,im);
  hh.forEach(function(m){m.content=m.content.filter(function(p){return p.type==="text"})});
  var parts=[];if(im)parts.push({type:"image",source:{type:"base64",media_type:"image/jpeg",data:im.split(",")[1]}});
  parts.push({type:"text",text:txt||"(photo)"});hh.push({role:"user",content:parts});saveChat(cc);
  busy=true;aiSub();var tb=bub("ai typing","");tb.setAttribute("aria-label",tr("Mo schreibt …"));for(var i=0;i<3;i++)tb.appendChild(document.createElement("i"));
  ask(hh).then(function(a){tb.remove();busy=false;aiSub();hh.push({role:"assistant",content:[{type:"text",text:a}]});saveChat(cc);if(cc===CUR)bub("ai",a)})
  .catch(function(e){tb.remove();busy=false;aiSub();hh.pop();saveChat();if(cc!==CUR)return;var k=e&&e.message;
    bub("ai err",tr(k==="noserver"?"Der KI-Server ist noch nicht eingerichtet. Öffne die Online-Ansicht oder verbinde den Server (siehe README).":k==="nokey"?"Mo ist auf dem Server noch nicht eingerichtet: Es fehlt der KI-Schlüssel (siehe README).":k==="nocredit"?"Mo macht gerade Pause: Das KI-Guthaben ist aufgebraucht.":k==="slow"?"Kurz durchatmen – zu viele Nachrichten auf einmal. Versuch es gleich noch mal.":AI_URL?"Die KI ist gerade nicht erreichbar. Versuch es gleich noch mal.":"Ich bin gerade nicht verbunden. Öffne die App über deinen Link, dann kann ich dir antworten."))})}
''' + s[b:]

rep('$("cph").onclick=function(){$("cfile").click()};', '$("cplus").onclick=function(){menu("Foto senden","",[{t:tr("Foto aus Galerie"),fn:function(){$("cfile").click()}},{t:tr("Foto aufnehmen"),fn:function(){$("ccamf").click()}}])};')
rep('$("ccam").onclick=function(){$("ccamf").click()};\n', '')
a = s.index('/* Profilbild der KI: Mo, Sarah, Panda, Fuchs, Hase */')
b = s.index('/* ===== Garderobe: 3D-Figur', a)
s = s[:a] + r'''/* Bild von Mo: Fuchs, Panda oder Hase; Liste der Gespräche */
$("cav").onclick=function(){
  menu("Bild von Mo","",["Fuchs","Panda","Hase"].map(function(n){
    return{t:AV[n]+"  "+tr(n)+(skin()===n?"  ✓":""),fn:function(){prof.skin=n;prof.ai="Mo";saveProf();chatHead()}}}))};
app.appendChild($("chdr"));
$("chist").onclick=function(){aiDrawer($("chdr").classList.contains("hidden"))};
$("chdrx").onclick=$("chdrbg").onclick=function(){aiDrawer(false)};
$("cnew").onclick=$("chdrnew").onclick=aiNewChat;
$("chs").addEventListener("input",aiListPaint);
document.addEventListener("keydown",function(e){if(e.key==="Escape")aiDrawer(false)});

''' + s[b:]

# 4) Einstellungen: Verlauf löschen = alle Chats mit Mo
rep('{t:tr("Verlauf löschen"),fn:function(){H.length=0;msgs.textContent="";ls("lg_aichat",[]);chatHead();say("Verlauf gelöscht")}}',
    '{t:tr("Verlauf löschen"),fn:function(){lgSure("Alle Chats mit Mo löschen?","Das kann nicht rückgängig gemacht werden.","Alle löschen",function(){aiWipe();say("Verlauf gelöscht")})}}')
rep('{t:(on?"✓ ":"")+tr("Verlauf speichern"),fn:function(){prof.hist=!on;saveProf();saveChat();',
    '{t:(on?"✓ ":"")+tr("Verlauf speichern"),fn:function(){prof.hist=!on;saveProf();saveChat();')
# 5) Konto-Daten: neue Chat-Liste mitspeichern / mitsynchronisieren
rep('var DK=["lg_prof","lg_cities","lg_avatar","lg_outfit","lg_looks","lg_aichat"];',
    'var DK=["lg_prof","lg_cities","lg_avatar","lg_outfit","lg_looks","lg_aichat","lg_aichats"];')

# 6) CSS
css = open(os.path.join(here, "mo.css"), encoding="utf-8").read()
i = s.index('</style>')
s = s[:i] + css + s[i:]
open(p, "w", encoding="utf-8").write(s)
print("ok")
