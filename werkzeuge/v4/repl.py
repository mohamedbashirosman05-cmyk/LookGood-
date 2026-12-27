# Gezielte Ersetzungen im alten Code (wird von patch_v4.py ausgeführt; must(alt, neu[, anzahl]))

# ---- Paket 1: Farben ----
must('<title>Look Good</title>', '<title>LOOK GOOD</title>')
must('var DEF={name:"",last:"",nick:"",user:"",photo:"",email:"",ai:"Mo",loc:true,theme:"",',
     'var DEF={name:"",last:"",nick:"",user:"",photo:"",email:"",ai:"Mo",loc:true,theme:"",scheme:"color",')
must('theme:prof.theme,langSet:prof.langSet}', 'theme:prof.theme,scheme:prof.scheme,langSet:prof.langSet}', 3)
must('''if(prof.theme&&prof.theme!=="light"&&prof.theme!=="dark")prof.theme="";
if(prof.theme)document.documentElement.setAttribute("data-theme",prof.theme);''',
'''if(prof.theme&&prof.theme!=="light"&&prof.theme!=="dark")prof.theme="";
if(prof.scheme!=="bw")prof.scheme="color";
/* v4: Darstellung = Farben (Farbig / Schwarz-Weiß) × Modus (Hell / Dunkel / Wie das Handy). data-theme ist immer gesetzt. */
var MQD=window.matchMedia?matchMedia("(prefers-color-scheme: dark)"):null;
function themeNow(){return prof.theme||(MQD&&MQD.matches?"dark":"light")}
function applyTheme(){var r=document.documentElement,t=themeNow();r.setAttribute("data-theme",t);r.setAttribute("data-scheme",prof.scheme==="bw"?"bw":"color");
  var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",(getComputedStyle(r).getPropertyValue("--bg")||"").trim()||"#F4F1FA");
  var sb=document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');if(sb)sb.setAttribute("content",t==="dark"?"black":"default")}
applyTheme();
if(MQD){var mqf=function(){if(!prof.theme)applyTheme()};try{MQD.addEventListener("change",mqf)}catch(e){try{MQD.addListener(mqf)}catch(e2){}}}''')

# ---- Paket 2: Navigation ----
import re as _re
_m = _re.search(r'    <button class="tab flash" id="t-flash"[^\n]*\n', s)
must(_m.group(0), '')
must('$("t-flash").onclick=function(){soCam(null,false)};', '')
must('<path d="M8 10h8"/></svg>Chat<span class="tbadge hidden" id="sbadge"></span></button>',
     '<path d="M8 10h8"/></svg>Chats<span class="tbadge hidden" id="sbadge"></span></button>')
must('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>AI</button>',
     '<ellipse cx="12" cy="13.3" rx="7.7" ry="7.0"/><path class="pf pe" d="M5.57 9.45A2.55 2.55 0 1 1 8.13 7.25A7.7 7.0 0 0 0 5.57 9.45zM15.87 7.25A2.55 2.55 0 1 1 18.43 9.45A7.7 7.0 0 0 0 15.87 7.25z"/><path class="pf" fill-rule="evenodd" d="M10.57 14.21A1.85 2.55 35 0 1 7.59 15.24A1.85 2.55 35 0 1 7.53 12.09A1.85 2.55 35 0 1 10.51 11.06A1.85 2.55 35 0 1 10.57 14.21zM8.35 13.4Q9.2 11.9 10.05 13.4Q9.2 13 8.35 13.4zM16.47 12.09A1.85 2.55 -35 0 1 16.41 15.24A1.85 2.55 -35 0 1 13.43 14.21A1.85 2.55 -35 0 1 13.49 11.06A1.85 2.55 -35 0 1 16.47 12.09zM13.95 13.4Q14.8 11.9 15.65 13.4Q14.8 13 13.95 13.4z"/><path class="pf" d="M13.15 16.35A1.15 0.78 0 0 1 12 17.13A1.15 0.78 0 0 1 10.85 16.35A1.15 0.78 0 0 1 12 15.57A1.15 0.78 0 0 1 13.15 16.35z"/><path d="M10.7 17.75q.65.7 1.3 0q.65.7 1.3 0"/></svg>Mo</button>')
# Start-Animation: lang nur beim allerersten Start auf diesem Gerät, danach kurz (Logo steht, kein Knopf)
must('''if(QUICK)splash.classList.add("quick");
setTimeout(finish,QUICK?40:matchMedia("(prefers-reduced-motion: reduce)").matches?900:2900);''',
'''var FIRST=false;try{FIRST=!localStorage.getItem("lg_seen");localStorage.setItem("lg_seen","1")}catch(e){}
if(QUICK)splash.classList.add("quick");else if(!FIRST)splash.classList.add("short");
setTimeout(finish,QUICK?40:!FIRST?650:matchMedia("(prefers-reduced-motion: reduce)").matches?900:2900);''')

# ---- Paket 3: Garderobe ----
must(' {k:"bottoms",n:"Hosen",s:["Jeans","Jogginghosen","Stoffhosen","Shorts","Röcke"]},',
     ' {k:"bottoms",n:"Hosen & Röcke",s:["Jeans","Jogginghosen","Stoffhosen","Shorts","Röcke"]},\n {k:"dresses",n:"Kleider",s:["Kleider","Jumpsuits"]},')
must('var left=["tops","bottoms","shoes","outer","acc","socks"],right=["jewelry","watch","glasses","bags","under","more"];',
     'var left=["tops","bottoms","dresses","outer","shoes","bags"],right=["acc","jewelry","watch","glasses","socks","more"];')
must('var sv=el("button","wsave");sv.type="button";sv.innerHTML=wico("hanger");sv.appendChild(el("span","","Look speichern"));sv.onclick=saveLook;row.appendChild(sv);', '')
must('b.onclick=function(){if(WD.edit){delItem(it);return}var s=slotOf(it);if(WD.fit[s]===it.id)delete WD.fit[s];else WD.fit[s]=it.id;saveFit();catSheet(k,true)};gr.appendChild(b)',
     'b.onclick=function(){if(WD.edit){delItem(it);return}wearTap(it,k)};gr.appendChild(b)')
# eigene Kleidungsarten: die KI-Erkennung wechselt die Kategorie nicht
must('if(j.cat!==st.k){st.k=j.cat;st.sub=j.sub}', 'if(st.k.indexOf("x:")===0){}else if(j.cat!==st.k){st.k=j.cat;st.sub=j.sub}')
must('api("/api/tryon/item","POST",{img:r.big,cat:k})', 'api("/api/tryon/item","POST",{img:r.big,cat:catBase({cat:k})})')
must('''ai.textContent=tr(j.error==="no_credit"?"Das Guthaben für die Google-KI ist aufgebraucht. Das Teil wird auf dem Gerät ausgeschnitten.":j.error==="limit"?"Für heute ist das Freistellen aufgebraucht. Das Teil wird auf dem Gerät ausgeschnitten.":"Das Freistellen hat gerade nicht geklappt. Das Teil wird auf dem Gerät ausgeschnitten.");return}''',
     '''ai.textContent=tr("Das automatische Freistellen ist gerade nicht verfügbar. Das Teil wird auf dem Gerät ausgeschnitten.");return}''')
# Anprobe: Unterwäsche/Bademode nie schicken; eigene Arten mit Grundkategorie + englischem Namen
must('return Object.keys(its).map(function(k){return its[k]}).filter(function(it){return it&&it.img&&it.cat!=="under"})',
     'return Object.keys(its).map(function(k){return its[k]}).filter(function(it){return it&&it.img&&catBase(it)!=="under"})')
must('function tryBody(){return{char:chrId(),items:tryItems().map(function(it){return{id:it.id,cat:it.cat,sub:it.sub,name:it.name||"",img:it.img}})}}',
     'function tryBody(){return{char:chrId(),items:tryItems().map(function(it){var x=wtOf(it.cat);return{id:it.id,cat:catBase(it),sub:x?"":it.sub,kind:x?x.kind:"",name:it.name||"",img:it.img}})}}')
# 360° vorerst aus (kostet Guthaben): gespeicherte Dreh-Bilder nicht zeigen
must('if(fr&&fr.f&&fr.f.length)return showSpin(fr,vk,nat);', 'if(TURN_ON&&fr&&fr.f&&fr.f.length)return showSpin(fr,vk,nat);')
must('if(vid&&(!k||still))return buildFrames(', 'if(TURN_ON&&vid&&(!k||still))return buildFrames(')
# Anziehen: ruhige Meldungen ohne Technik-Wörter, Fehler merken (kein Endlos-Versuch)
must('''  if(!SRV)return info("Anziehen braucht den Server","Die KI zieht deinem Charakter deine Kleidung über den LOOK GOOD Server an. Öffne die App über deinen Online-Link und melde dich an.");
  if(!soOn())return say("Melde dich zuerst an.");
  if(!SRV.tryon)return info("Anprobe noch nicht eingerichtet","Auf dem Server fehlt noch der Google-Schlüssel. Sobald er eingetragen ist, funktioniert das Anziehen.");
  TRY.busy=true;''', '''  if(!tryReady()){tryNote();return}
  TRY.busy=true;''')
must('''    wdPhotoShow();say(j.error==="limit"?"Du hast heute schon viele Outfits anprobiert. Morgen geht es weiter.":j.error==="ai_busy"||j.error==="slow_down"?"Die KI ist gerade ausgelastet. Versuch es gleich noch mal.":j.error==="no_ai"?"Auf dem Server fehlt noch der Google-Schlüssel.":j.error==="no_credit"?"Das Guthaben für die Google-KI ist aufgebraucht. Bitte in Google AI Studio aufladen.":"Das Anziehen hat nicht geklappt. Versuch es noch mal.")''',
     '''    TRY.fail=k;if(j.error==="no_ai"||j.error==="no_credit"||j.error==="ai_failed"||j.status===503||j.status===502)TRY.down=true;wdPhotoShow();
    say(j.error==="limit"?"Du hast heute schon viele Outfits anprobiert. Morgen geht es weiter.":j.error==="ai_busy"||j.error==="slow_down"?"Die Anprobe ist gerade sehr gefragt. Versuch es gleich noch mal.":"Die Anprobe am Charakter ist gerade nicht verfügbar. Dein Outfit ist gespeichert.")''')
must('''}).catch(function(){TRY.busy=false;stBusy("");wdPhotoShow();say("Keine Verbindung zum Server. Versuch es gleich noch mal.")})}
/* Teil fotografieren und gleich anprobieren */''', '''}).catch(function(){TRY.busy=false;TRY.fail=k;stBusy("");wdPhotoShow();say("Keine Verbindung. Versuch es gleich noch mal.")})}
/* Teil fotografieren und gleich anprobieren */''')
must('if(!j.cached)say("Fertig angezogen. Wisch zum Drehen.");return}', 'return}')
must('tGet(tryKey()).then(function(x){if(!x)tryOn()})}', 'tGet(tryKey()).then(function(x){if(!x&&tryReady())tryOn();else if(!x)tryNote()})}')

# ---- Paket 4: Home/Wetter, Städte, Uhrzeit ----
must('[["wind",tr("Wind")+" "+Math.round(cur.wind_speed_10m)+" km/h"],["drop",tr("Feuchte")+',
     '[["wind",tr("Wind")+" "+Math.round(cur.wind_speed_10m)+" km/h"],["drop",tr("Luftfeuchte")+')
must('H.appendChild(slot(j===0?"Jetzt":t.slice(11,16),wmo(d.hourly.weather_code[i0+j],isD).i,Math.round(d.hourly.temperature_2m[i0+j])+"°",j===0?"now1":""))',
     'H.appendChild(slot(j===0?"Jetzt":hourLbl(t),wmo(j===0?cur.weather_code:d.hourly.weather_code[i0+j],j===0?day:isD).i,Math.round(j===0?cur.temperature_2m:d.hourly.temperature_2m[i0+j])+"°",j===0?"now1":""))')
must('r.appendChild(el("b","",["Heute","Morgen","Übermorgen"][n]));', 'r.appendChild(el("b","",dayLbl(x,n)));')
must('["Heute","Morgen","Übermorgen"].forEach(function(n){var r=el("div","day");r.appendChild(el("b","",n));',
     '[0,1,2].forEach(function(q){var n=dayLbl(new Date(Date.now()+q*864e5).toISOString().slice(0,10),q);var r=el("div","day");r.appendChild(el("b","",n));')
must('$("cName").textContent=c.n;$("cReg").textContent=c.region||"";', '$("cName").textContent=cityName(c);$("cReg").textContent=cityRegion(c);')
must('tipsRender("Schön, dass du da bist 😉",care());return}', 'tipsRender(err?"Das Wetter ist gerade nicht erreichbar.":"Gleich siehst du, was heute zum Wetter passt.","");return}')
must('tipsRender(wtips(d,cur,w,day,i0),care())}', 'tipsRender(wtips(d,cur,w,day,i0),wtip2(d))}')
must('b=el("button","",x.n);b.type="button";b.setAttribute("aria-pressed",String(n===sel));', 'b=el("button","",cityName(x));b.type="button";b.setAttribute("aria-pressed",String(n===sel));')
must('rx.setAttribute("aria-label",tr("Stadt entfernen")+": "+x.n);rx.onclick=function(e){e.stopPropagation();cities.splice(n,1);if(sel>=cities.length)sel=Math.max(0,cities.length-1);else if(n<sel)sel--;save();render()};',
     'rx.setAttribute("aria-label",tr("Stadt entfernen")+": "+cityName(x));rx.onclick=function(e){e.stopPropagation();cityRemove(n)};')
must('if(cities.length){var rm=el("button","btn",tr("Stadt entfernen")+": "+cities[sel].n);rm.type="button";rm.onclick=function(){cities.splice(sel,1);sel=0;save();closeSheet();render()};panel.appendChild(rm)}',
     'if(cities.length){var rm=el("button","btn",tr("Stadt entfernen")+": "+cityName(cities[sel]));rm.type="button";rm.onclick=function(){cityRemove(sel)};panel.appendChild(rm)}')
must('list.forEach(function(x){var b=el("button","btn",x.n+(x.region?" – "+x.region:""));', 'list.forEach(function(x){var b=el("button","btn",cityName(x)+(cityRegion(x)?" – "+cityRegion(x):""));')
must('out.push({n:p.name,region:[p.state,p.country].filter(Boolean).join(", "),lat:g[1],lon:g[0]})',
     'out.push({n:p.name,region:[p.state,p.country].filter(Boolean).join(", "),lat:g[1],lon:g[0],cc:String(p.countrycode||"").toUpperCase(),adm:p.state||"",al:pl()})')
must('return(j.results||[]).map(function(x){return{n:x.name,region:[x.admin1,x.country].filter(Boolean).join(", "),lat:x.latitude,lon:x.longitude}})',
     'return(j.results||[]).map(function(x){return{n:x.name,region:[x.admin1,x.country].filter(Boolean).join(", "),lat:x.latitude,lon:x.longitude,cc:String(x.country_code||"").toUpperCase(),adm:x.admin1||"",al:LC[li()]}})')
must('return a.sort(byName).concat(b.sort(byName)).slice(0,10)}', 'return a.concat(b).slice(0,10)}')
must('{i:"bell",t:"Tägliche Wetter-Nachricht",s:"Morgens ein kurzer Hinweis",sw:"nW"},', '')
must('<div class="glass"><h3>Heute, morgen, übermorgen</h3>', '<div class="glass"><h3>Nächste 3 Tage</h3>')
must('w.toLocaleTimeString(LC[li()]||"en",{hour:"2-digit",minute:"2-digit"})', 'w.toLocaleTimeString(LC[li()]||"en",hFmt(LC[li()]||"en"))')
must('function soTime(t){return new Date(t).toLocaleTimeString(SOL[li()]||undefined,{hour:"2-digit",minute:"2-digit"})}', 'function soTime(t){return new Date(t).toLocaleTimeString(SOL[li()]||undefined,hFmt(SOL[li()]))}')

# ---- Paket 5: Schrift ohne Google Fonts (eingebettet in v4_00_font.css) ----
must('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&display=swap">','')

# ---- Paket 5: „Über mich“ im Profil bearbeiten (mehrzeiliges Feld im Formular) ----
must('else{var i=el("input");i.type=f.type||"text";i.value=f.val||"";',
     'else{var i=el(f.type==="area"?"textarea":"input");if(f.type==="area"){i.rows=3;i.maxLength=f.max||150;i.className="pbioin"}else i.type=f.type||"text";i.value=f.val||"";')
must('''    {id:"user",label:"Benutzername",val:prof.user},
    {id:"birth",label:"Geburtsdatum",type:"date",val:prof.birth},''','''    {id:"user",label:"Benutzername",val:prof.user},
    {id:"bio",label:"Über mich",type:"area",val:prof.bio},
    {id:"birth",label:"Geburtsdatum",type:"date",val:prof.birth},''')
must('prof.nick="";prof.name=v.name;prof.last=v.last;prof.user=unNorm(v.user);','prof.nick="";prof.name=v.name;prof.last=v.last;prof.user=unNorm(v.user);prof.bio=String(v.bio||"").slice(0,150);')

# ---- Paket 6: „Mein Stil“ (bis zu 3 Wörter aus einer Liste) im Profil bearbeiten; Alter nicht nachträglich erhöhen ----
must('''    if(f.opts){var g=el("div","opts");vals[f.id]=f.val||"";''','''    if(f.multi){var gm=el("div","opts multi");vals[f.id]=(f.val||[]).slice();var fid=f.id,mx=f.max||3;
      f.multi.forEach(function(o){var b=el("button","",o);b.type="button";b.dataset.v=o;b.setAttribute("aria-pressed",String(vals[fid].indexOf(o)>=0));
        b.onclick=function(){var a=vals[fid],k=a.indexOf(o);if(k>=0)a.splice(k,1);else{if(a.length>=mx){say(tr("Höchstens # auswählen.").replace("#",mx));return}a.push(o)}b.setAttribute("aria-pressed",String(a.indexOf(o)>=0))};gm.appendChild(b)});
      w.appendChild(gm);if(f.hint)w.appendChild(el("p","fine fhint",f.hint))}
    else if(f.opts){var g=el("div","opts");vals[f.id]=f.val||"";''')
must('''    {id:"bio",label:"Über mich",type:"area",val:prof.bio},
    {id:"birth",label:"Geburtsdatum",type:"date",val:prof.birth},''','''    {id:"bio",label:"Über mich",type:"area",val:prof.bio},
    {id:"style",label:"Mein Stil",multi:STYLES,max:3,val:prof.style||[],hint:"Bis zu 3 – Freunde und andere sehen es in deinem Profil."},
    {id:"birth",label:"Geburtsdatum",type:"date",val:prof.birth},''')
must('''    var a=age(v.birth);if(isNaN(a)||a>110)return"Bitte prüfe dein Geburtsdatum.";if(a<13)return"Du musst mindestens 13 Jahre alt sein.";''',
'''    var a=age(v.birth);if(isNaN(a)||a>110)return"Bitte prüfe dein Geburtsdatum.";if(a<13)return"Du musst mindestens 13 Jahre alt sein.";
    if(prof.birth&&age(prof.birth)<18&&a>=18)return"Dein Alter kann nicht nachträglich erhöht werden. Ist es falsch, schreib uns über „Problem melden“.";''')
must('prof.nick="";prof.name=v.name;prof.last=v.last;prof.user=unNorm(v.user);prof.bio=String(v.bio||"").slice(0,150);',
     'prof.nick="";prof.name=v.name;prof.last=v.last;prof.user=unNorm(v.user);prof.bio=String(v.bio||"").slice(0,150);prof.style=(v.style||[]).slice(0,3);')

# ---- Paket 6: Wortwahl ohne Flash; „Senden an“ aus der eigenen Story = Foto/Video im Chat; Story-Antwort nur wenn erlaubt ----
must('c.appendChild(el("b","","Chat und Flash brauchen den Server"));c.appendChild(el("p","","Öffne die App über deinen Online-Link und melde dich an. Dann kannst du Freunde finden, schreiben und Flashes schicken."));',
     'c.appendChild(el("b","","Chats sind hier nicht verfügbar"));c.appendChild(el("p","","Öffne LOOK GOOD über deinen Online-Link und melde dich an. Dann kannst du Freunde finden und ihnen schreiben."));')
must('function soCam(toU,story){if(!soOn()){say("Chat und Flash brauchen den Server");return}',
     'function soCam(toU,story){if(!soOn()){say("Storys sind hier nicht verfügbar. Öffne LOOK GOOD über deinen Online-Link und melde dich an.");return}')
must('e.appendChild(el("p","","Schreib die erste Nachricht oder schick einen Flash."));','e.appendChild(el("p","",CH.req?"Deine Nachricht landet bei den Anfragen. Bis zur Antwort geht nur Text.":"Schreib die erste Nachricht."));')
must('soPickFriends("Story senden an",function(ids){soApi("/api/flash","POST",{to:ids,story:false,media:cur.data,ov:cur.meta.ov,filter:cur.meta.filter,mirror:cur.meta.mirror,timer:5}).then(function(j){say(j.status===200?(ids.length>1?tr("An # Freunde gesendet").replace("#",ids.length):"Gesendet"):"Nicht gesendet. Versuch es noch mal.")})})',
     'soPickFriends("Story senden an",function(ids){var c=cur;Promise.all(ids.map(function(id){return soSendAsChat(id,{media:c.data,ov:c.meta.ov,filter:c.meta.filter,mirror:c.meta.mirror},true)})).then(function(rs){var ok=rs.every(function(j){return j.status===200});say(ok?(ids.length>1?tr("An # Freunde gesendet").replace("#",ids.length):"Gesendet"):"Nicht gesendet. Versuch es noch mal.")})})')
must('if(it.story&&!it.mine)friendFoot(it);','if(it.story&&!it.mine){if(!it.noReply)friendFoot(it)}')

# ---- Paket 6: Profil sofort zum Server (Mein Stil, Über mich), nicht erst beim nächsten Abgleich ----
must('prof.style=(v.style||[]).slice(0,3);','prof.style=(v.style||[]).slice(0,3);setTimeout(function(){if(soOn())soProfSync()},50);')

# ---- 26.12.: Garderobe – Kamera-Knopf auf der Figur weg; neues Teil öffnet seine Art und ist sofort sichtbar ----
must('tl.appendChild(wIco(ADD,"Teil fotografieren und anprobieren","wpchar",quickTry));', '')
must('''      idbDo("readwrite",function(s){return s.put(it)}).then(function(ok){if(!ok)say("Auf diesem Gerät kann gerade nichts dauerhaft gespeichert werden.")});
      WD.items.push(it);WD.fit[slotOf(it)]=it.id;saveFit();wsub="Alle";''',
'''      idbDo("readwrite",function(s){return s.put(it)}).then(function(ok){if(!ok)say("Auf diesem Gerät kann gerade nichts dauerhaft gespeichert werden.")});
      WD.items.push(it);WD.fit[slotOf(it)]=it.id;saveFit();wsub=it.sub;WSUB[it.cat]=it.sub;WNEW=it.id;''')

# ---- 27.12.: Kleidungsfotos kostenlos auf dem Gerät schön machen (v4_92_kleid.js) ----
must('loadImg(f).then(function(im){var r=cutout(im);r.big=bigJpg(im);itemForm(k,r,sub||null)})',
     'loadImg(f).then(function(im){var r=cutout(im);r.big=bigJpg(im);r.im=im;itemForm(k,r,sub||null)})')
must('color:r.color,color2:r.color2,img:img,clean:st.clean,at:Date.now()};',
     'color:r.color,color2:r.color2,img:img,clean:st.clean,at:Date.now()};if(st.stu){it.stu=1;if(r.photo)it.photo=r.photo}')
must('sv.onclick=function(){if(st.busy)return;', 'sv.onclick=function(){if(st.busy||st.kbusy)return;')
must('if(!(SRV&&SRV.tryon&&soOn())){if(!r.cut)ai.textContent=tr("Tipp: Mit einem ruhigen, hellen Hintergrund wird das Teil sauber ausgeschnitten.");return}',
     'var kl=kldForm(st,pv,im,ai,r,sv);if(!(SRV&&SRV.tryon&&soOn())){if(!r.cut&&!kl)ai.textContent=tr("Tipp: Mit einem ruhigen, hellen Hintergrund wird das Teil sauber ausgeschnitten.");return}')
must('if(j.status!==200){ai.textContent=tr("Das automatische Freistellen ist gerade nicht verfügbar. Das Teil wird auf dem Gerät ausgeschnitten.");return}',
     'if(j.status!==200){if(!kl)ai.textContent=tr("Das automatische Freistellen ist gerade nicht verfügbar. Das Teil wird auf dem Gerät ausgeschnitten.");else if(st.kbusy)ai.textContent=tr("Dein Foto wird aufbereitet …");return}')
must('if(j.img){st.img=j.img;st.clean=true;im.src=j.img;pv.classList.add("clean")}',
     'if(j.img){st.img=j.img;st.clean=true;st.stu=false;st.srv=true;im.src=j.img;pv.classList.remove("stu");pv.classList.add("clean")}')
must('function setBusy(b){st.busy=b;pv.classList.toggle("busy",b);sv.disabled=b;sv.textContent=tr(b?"Wird freigestellt …":"Speichern")}',
     'function setBusy(b){st.busy=b;pv.classList.toggle("busy",b||!!st.kbusy);sv.disabled=b||!!st.kbusy;sv.textContent=tr(b?"Wird freigestellt …":st.kbusy?"Wird aufbereitet …":"Speichern")}')
must('b=el("button","wit"+(on?" on":"")+(it.clean?" cl":""));', 'b=el("button","wit"+(on?" on":"")+(it.clean?" cl":"")+(it.stu?" stu":""));')

# ---- 27.12.: Alters- und Kontaktregeln wie TikTok (v4_93_tiktok.js) ----
must('if(!it.noReply)friendFoot(it)}','if(!it.noReply||it.frd){friendFoot(it);if(it.noReply)foot.classList.add("lonly")}}')
must('b.onclick=function(){closeO();var ast=astep;showAuth("signup");if(ast==="ae")openMail();if(go)go()}','b.onclick=function(){closeO();var ast=astep;ageThen(function(){showAuth("signup");if(ast==="ae")openMail();if(go)go()})}')
must('closeO();showAuth("signup");gAuth(tok,u,"signup")','closeO();ageThen(function(){showAuth("signup");gAuth(tok,u,"signup")})')
must('closeO();showAuth("signup");aAuth(tok,u,"signup")','closeO();ageThen(function(){showAuth("signup");aAuth(tok,u,"signup")})')
must('closeO();showAuth("signup");submitPhone()','closeO();ageThen(function(){showAuth("signup");submitPhone()})')
must('{id:"birth",label:"Geburtsdatum",type:"date",val:prof.birth},','prof.birth?{id:"birth",label:"Geburtsdatum",ro:birthTxt(prof.birth),val:prof.birth,hint:"Lässt sich nicht selbst ändern. Ist es falsch, schreib uns über „Problem melden“."}:{id:"birth",label:"Geburtsdatum",type:"date",val:prof.birth},')
must('    else if(f.opts){var g=el("div","opts");vals[f.id]=f.val||"";','    else if(f.ro){vals[f.id]=f.val;var rb=el("div","robirth");rb.textContent=f.ro;w.appendChild(rb);if(f.hint)w.appendChild(el("p","fine fhint",f.hint))}\n    else if(f.opts){var g=el("div","opts");vals[f.id]=f.val||"";')
must('''    if(prof.birth&&age(prof.birth)<18&&a>=18)return"Dein Alter kann nicht nachträglich erhöht werden. Ist es falsch, schreib uns über „Problem melden“.";''','')
must('if(a<13)return"Du musst mindestens 13 Jahre alt sein.";','if(a<13)return"Du kannst LOOK GOOD gerade nicht nutzen";')
must('if(a<13)return oerr("Du musst mindestens 13 Jahre alt sein.");','if(a<13)return oerr("Du kannst LOOK GOOD gerade nicht nutzen");')
