/* ===== Paket 7: Mo – gezeichneter Panda (seit 27.12., vorher Fuchs), Begrüßung mit Vorschlägen, ruhige Fehler mit „Erneut versuchen“,
   neues App-Wissen (Stand Paket 1–6), Sprachregel ===== */
AV={Fuchs:""};prof.skin="Fuchs";
var MOI={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  img:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-4.6-4.6L7 20"/>',
  star:'<path d="M12 3.6l2.5 5.2 5.6.8-4.1 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4.1-3.9 5.6-.8z"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.3-2.6 4"/><path d="M12 17.4h.01"/>',
  cam:'<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.7l1.4-2h4.8l1.4 2h1.7A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.4" r="3.4"/>',
  hang:'<path d="M12 9.2V8.4a2.2 2.2 0 1 0-2.2-2.2"/><path d="M12 9.2l8.3 6.1a1.5 1.5 0 0 1-.9 2.7H4.6a1.5 1.5 0 0 1-.9-2.7z"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.6"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  redo:'<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4.5V11h-6.5"/>'};
function moSvg(k){return'<svg viewBox="0 0 24 24" aria-hidden="true">'+MOI[k]+'</svg>'}
/* Kopfzeile: Panda-Zeichen statt Emoji, keine Bildauswahl mehr */
(function(){var c=$("cav");if(!c)return;c.onclick=null;c.tabIndex=-1;c.setAttribute("aria-hidden","true");c.innerHTML=FOX_SVG})();
chatHead=function(){if(!msgs||!CUR)return;var c=$("cav");if(c&&!c.querySelector("svg"))c.innerHTML=FOX_SVG;$("cnm").textContent="Mo";aiSub();moFresh();if(!msgs.firstChild)aiPaint()};
/* Leerer Chat: Begrüßung + vier Vorschläge (wie bei großen KI-Apps), danach normaler Verlauf */
function moWelcome(){var w=el("div","mwel");var f=el("span","mwfx");f.innerHTML=FOX_SVG;w.appendChild(f);
  var n=(prof.name||"").trim();w.appendChild(el("h2","",n?tr("Hi #, ich bin Mo.").replace("#",n):tr("Hi, ich bin Mo.")));
  if(moNeed()){w.classList.add("mwin");w.appendChild(el("p","","Dein Stylist für jeden Tag."));var I=el("div","mwl");
    [["hang","Outfits aus deiner Garderobe","Mo kennt deine Teile und macht daraus passende Looks."],["cam","Ehrliche Meinung","Schick ein Foto und frag, ob dein Outfit passt."],["lock","Deine Chats bleiben privat","Was du mit Freunden schreibst, sieht Mo nie."]].forEach(function(x){
      var r=el("div","mwr"),i=el("span","msi");i.innerHTML=moSvg(x[0]);r.appendChild(i);var t=el("span","mwt");t.appendChild(el("b","",x[1]));t.appendChild(el("small","",x[2]));r.appendChild(t);I.appendChild(r)});
    w.appendChild(I);msgs.appendChild(w);msgs.scrollTop=0;return}
  w.appendChild(el("p","","Dein Stylist für jeden Tag. Frag mich nach Outfits, Farben oder wie die App funktioniert."));
  var L=el("div","mstart");function opt(ic,t,fn){var b=el("button","");b.type="button";var i=el("span","msi");i.innerHTML=moSvg(ic);b.appendChild(i);b.appendChild(el("span","",t));b.onclick=fn;L.appendChild(b)}
  opt("sun","Was ziehe ich heute an?",function(){send(tr("Was ziehe ich heute an?"))});
  opt("img","Bewerte mein Outfit",function(){moPhoto(tr("Wie findest du dieses Outfit?"))});
  opt("star","Outfit für einen besonderen Anlass",function(){send(tr("Ich brauche ein Outfit für einen besonderen Anlass."))});
  opt("help","Wie funktioniert LOOK GOOD?",function(){send(tr("Wie funktioniert LOOK GOOD?"))});
  w.appendChild(L);msgs.appendChild(w);msgs.scrollTop=0}
function moBubbles(){H.forEach(function(m){var t=m.content.map(function(p){return p.text||""}).join("");
  if(t==="(photo)"){var b=bub(m.role==="user"?"me":"ai","");b.classList.add("mph");var s=el("span","mphi");s.innerHTML=moSvg("cam");b.appendChild(s);b.appendChild(document.createTextNode(tr("Foto")))}
  else bub(m.role==="user"?"me":"ai",t)});moAfter()}
aiPaint=function(){msgs.textContent="";if(!H.length){moWelcome();return}bub("ai",tr(GREET).replace("#","Mo"));moBubbles()};
/* Foto: rundes Auswahlblatt wie im Chat (Galerie / Kamera); Datei-Auswahl startet direkt im Tippen */
var MOPRE="";
function moPhoto(pre){MOPRE=pre||"";panel.className="panel msheet";sheet.classList.remove("wsh");panel.textContent="";panel.appendChild(el("h3","","Foto senden"));
  var g=el("div","pick2");function opt(ic,lab,id){var b=el("button","pick2b");b.type="button";var c=el("span","pick2i");c.innerHTML=moSvg(ic);b.appendChild(c);b.appendChild(el("span","",lab));
    b.onclick=function(){$(id).click();closeSheet()};g.appendChild(b)}
  opt("img","Galerie","cfile");opt("cam","Kamera","ccamf");panel.appendChild(g);
  var c=el("button","link","Abbrechen");c.type="button";c.onclick=function(){MOPRE="";closeSheet()};panel.appendChild(c);sheet.classList.remove("hidden")}
$("cplus").onclick=function(){moPhoto("")};
(function(){var f=function(){setTimeout(function(){if(pend&&MOPRE&&!cin.value.trim()){cin.value=MOPRE}MOPRE="";try{cin.focus({preventScroll:true})}catch(e){}},400)};$("cfile").addEventListener("change",f);$("ccamf").addEventListener("change",f)})();
/* Senden: wie bisher, aber ruhige Fehlermeldungen ohne Technik + „Erneut versuchen“ */
function moErr(k){if(!AI_URL&&k!=="slow")return"Mo ist hier nicht verfügbar. Öffne LOOK GOOD über deinen Link, dann bin ich für dich da.";
  if(k==="noserver")return"Mo ist hier nicht verfügbar. Öffne LOOK GOOD über deinen Link, dann bin ich für dich da.";
  if(navigator.onLine===false)return"Keine Internetverbindung. Versuch es noch mal, wenn du wieder online bist.";
  if(k==="slow")return"Kurz durchatmen – zu viele Nachrichten auf einmal. Versuch es gleich noch mal.";
  if(k==="ai_consent")return"Mo braucht erst deine Erlaubnis.";
  if(k==="photo_blocked")return"Dieses Foto kann ich mir nicht ansehen. Schick mir bitte ein Bild von Kleidung.";
  if(k==="refusal")return"Dabei kann ich dir nicht helfen. Frag mich gern etwas anderes.";
  return"Mo ist gerade nicht erreichbar. Versuch es gleich noch mal."}
function moRun(hh,cc){busy=true;aiSub();var tb=bub("ai typing","");tb.setAttribute("aria-label",tr("Mo schreibt …"));for(var i=0;i<3;i++)tb.appendChild(document.createElement("i"));
  ask(hh).then(function(a){tb.remove();busy=false;aiSub();hh.push({role:"assistant",content:[{type:"text",text:a}]});saveChat(cc);if(cc===CUR){bub("ai",a);moAfter()}})
  .catch(function(e){tb.remove();busy=false;aiSub();var lu=hh.pop();saveChat();if(cc!==CUR)return;var k=e&&e.message,b=bub("ai err",tr(moErr(k)));moAfter(lu);
    if(k==="ai_consent"){prof.aiok=false;saveProf();moMay(function(){b.remove();hh.push(lu);saveChat(cc);moRun(hh,cc)});return}if(k==="photo_blocked"||k==="refusal")return;
    if(AI_URL&&k!=="noserver"){var r=el("button","mretry");r.type="button";r.innerHTML=moSvg("redo");r.appendChild(el("span","","Erneut versuchen"));
      r.onclick=function(){if(busy)return;b.remove();hh.push(lu);saveChat(cc);moRun(hh,cc)};b.appendChild(r)}})}
send=function(txt){
  txt=(txt==null?cin.value:txt).trim();if((!txt&&!pend)||busy)return;
  if(!moMay(function(){send(txt)}))return;
  var hh=H,cc=CUR;if(msgs.querySelector(".mwel")){msgs.textContent="";bub("ai",tr(GREET).replace("#","Mo"))}
  msgs.querySelectorAll(".m.err .mretry").forEach(function(x){x.remove()});
  cin.value="";var im=pend;clrImg();bub("me",txt,im);
  hh.forEach(function(m){m.content=m.content.filter(function(p){return p.type==="text"})});
  var parts=[];if(im)parts.push({type:"image",source:{type:"base64",media_type:"image/jpeg",data:im.split(",")[1]}});
  parts.push({type:"text",text:txt||"(photo)"});hh.push({role:"user",content:parts});saveChat(cc);moRun(hh,cc)};
/*notr*/
/* Was Mo über die App weiß, steht in v4_69_moregeln.js (moFacts) – dort nach JEDER App-Änderung anpassen.
   Knopf-Namen in der App-Sprache, damit Mo genau die Wörter nennt, die man sieht */
function moQ(s){return"'"+tr(s)+"'"}
function moCtx(){var c=cities[sel],w=wdForAI(),g=prof.gender;
  return{name:prof.name||"",age:prof.birth?age(prof.birth):0,gender:g&&g!=="Keine Angabe"?({"Männlich":"male","Weiblich":"female","Nicht-binär":"non-binary"}[g]||""):"",lang:LN[li()],
    style:(prof.style||[]).map(function(x){return tr(x)}).join(", "),now:new Date().toLocaleString("en-GB",{weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}),
    wardrobe:w.all,on:w.on,weather:prof.loc&&c&&LW?LW.slice(LW.indexOf(": now ")+2):""}}
sys=function(){var x=moPrompt(moCtx(),moQ);return x.fixed+x.person};
/* Garderobe für Mo: Teile haben seit dem 5.12. oft keine Farbe mehr – vorher stürzte das ab und Mo antwortete gar nicht */
function moItem(i){var c="";try{if(isHex(i.color))c=colName(i.color,1)}catch(e){c=""}
  return (c?c+" ":"")+(i.sub||i.cat||"piece")+(i.no?" #"+i.no:"")+(i.name?" ('"+i.name+"')":"")}
wdForAI=function(){var R={all:"",on:""};try{if(!WD||!WD.items||!WD.items.length)return R;var on=fitItems()||{};R.all=WD.items.slice(-60).map(moItem).join("; ");R.on=Object.keys(on).filter(function(k){return on[k]}).map(function(k){return moItem(on[k])}).join(", ")}catch(e){}return R};
/*/notr*/
V4LANG.push(function(){if(msgs&&msgs.querySelector(".mwel"))aiPaint()});
