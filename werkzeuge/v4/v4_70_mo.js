/* ===== Paket 7: Mo – gezeichneter Panda (seit 27.12., vorher Fuchs), Begrüßung mit Vorschlägen, ruhige Fehler mit „Erneut versuchen“,
   neues App-Wissen (Stand Paket 1–6), Sprachregel ===== */
AV={Fuchs:""};prof.skin="Fuchs";
var MOI={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  img:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-4.6-4.6L7 20"/>',
  star:'<path d="M12 3.6l2.5 5.2 5.6.8-4.1 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4.1-3.9 5.6-.8z"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.3-2.6 4"/><path d="M12 17.4h.01"/>',
  cam:'<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.7l1.4-2h4.8l1.4 2h1.7A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.4" r="3.4"/>',
  redo:'<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4.5V11h-6.5"/>'};
function moSvg(k){return'<svg viewBox="0 0 24 24" aria-hidden="true">'+MOI[k]+'</svg>'}
/* Kopfzeile: Panda-Zeichen statt Emoji, keine Bildauswahl mehr */
(function(){var c=$("cav");if(!c)return;c.onclick=null;c.tabIndex=-1;c.setAttribute("aria-hidden","true");c.innerHTML=FOX_SVG})();
chatHead=function(){if(!msgs||!CUR)return;var c=$("cav");if(c&&!c.querySelector("svg"))c.innerHTML=FOX_SVG;$("cnm").textContent="Mo";aiSub();if(!H.length||!msgs.firstChild)aiPaint()};
/* Leerer Chat: Begrüßung + vier Vorschläge (wie bei großen KI-Apps), danach normaler Verlauf */
function moWelcome(){var w=el("div","mwel");var f=el("span","mwfx");f.innerHTML=FOX_SVG;w.appendChild(f);
  var n=(prof.name||"").trim();w.appendChild(el("h2","",n?tr("Hi #, ich bin Mo.").replace("#",n):tr("Hi, ich bin Mo.")));
  w.appendChild(el("p","","Dein Stylist für jeden Tag. Frag mich nach Outfits, Farben oder wie die App funktioniert."));
  var L=el("div","mstart");function opt(ic,t,fn){var b=el("button","");b.type="button";var i=el("span","msi");i.innerHTML=moSvg(ic);b.appendChild(i);b.appendChild(el("span","",t));b.onclick=fn;L.appendChild(b)}
  opt("sun","Was ziehe ich heute an?",function(){send(tr("Was ziehe ich heute an?"))});
  opt("img","Bewerte mein Outfit",function(){moPhoto(tr("Wie findest du dieses Outfit?"))});
  opt("star","Outfit für einen besonderen Anlass",function(){send(tr("Ich brauche ein Outfit für einen besonderen Anlass."))});
  opt("help","Wie funktioniert LOOK GOOD?",function(){send(tr("Wie funktioniert LOOK GOOD?"))});
  w.appendChild(L);msgs.appendChild(w);msgs.scrollTop=0}
function moBubbles(){H.forEach(function(m){var t=m.content.map(function(p){return p.text||""}).join("");
  if(t==="(photo)"){var b=bub(m.role==="user"?"me":"ai","");b.classList.add("mph");var s=el("span","mphi");s.innerHTML=moSvg("cam");b.appendChild(s);b.appendChild(document.createTextNode(tr("Foto")))}
  else bub(m.role==="user"?"me":"ai",t)})}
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
  return"Mo ist gerade nicht erreichbar. Versuch es gleich noch mal."}
function moRun(hh,cc){busy=true;aiSub();var tb=bub("ai typing","");tb.setAttribute("aria-label",tr("Mo schreibt …"));for(var i=0;i<3;i++)tb.appendChild(document.createElement("i"));
  ask(hh).then(function(a){tb.remove();busy=false;aiSub();hh.push({role:"assistant",content:[{type:"text",text:a}]});saveChat(cc);if(cc===CUR)bub("ai",a)})
  .catch(function(e){tb.remove();busy=false;aiSub();var lu=hh.pop();saveChat();if(cc!==CUR)return;var k=e&&e.message,b=bub("ai err",tr(moErr(k)));
    if(AI_URL&&k!=="noserver"){var r=el("button","mretry");r.type="button";r.innerHTML=moSvg("redo");r.appendChild(el("span","","Erneut versuchen"));
      r.onclick=function(){if(busy)return;b.remove();hh.push(lu);saveChat(cc);moRun(hh,cc)};b.appendChild(r)}})}
send=function(txt){
  txt=(txt==null?cin.value:txt).trim();if((!txt&&!pend)||busy)return;
  var hh=H,cc=CUR;if(msgs.querySelector(".mwel")){msgs.textContent="";bub("ai",tr(GREET).replace("#","Mo"))}
  msgs.querySelectorAll(".m.err .mretry").forEach(function(x){x.remove()});
  cin.value="";var im=pend;clrImg();bub("me",txt,im);
  hh.forEach(function(m){m.content=m.content.filter(function(p){return p.type==="text"})});
  var parts=[];if(im)parts.push({type:"image",source:{type:"base64",media_type:"image/jpeg",data:im.split(",")[1]}});
  parts.push({type:"text",text:txt||"(photo)"});hh.push({role:"user",content:parts});saveChat(cc);moRun(hh,cc)};
/*notr*/
/* Was Mo über die App weiß – Knopf-Namen in der App-Sprache, damit Mo genau die Wörter nennt, die man sieht */
function moQ(s){return"'"+tr(s)+"'"}
function moFacts(){var q=moQ;
  return"APP FACTS (LOOK GOOD as it is now; use only these, never invent buttons or features. Button and screen names are given in quotes exactly as the app shows them in the app language): "
  +"Four tabs at the bottom: "+q("Home")+" (weather for the chosen cities: now, the next hours and the next days, with a short line on what to wear for it; add cities with +, remove one with its x after confirming), "+q("Garderobe")+" (the wardrobe with the person's character), "+q("Chats")+" (friends, stories, messages) and Mo (that is you). "
  +"Profile: tap the round profile picture at the top right. There: "+q("Profil bearbeiten")+" (photo, name, @username, "+q("Über mich")+", "+q("Mein Stil")+" = up to 3 style words, gender; the date of birth is only shown there, it cannot be changed – if it is wrong, use "+q("Problem melden")+") and "+q("Profil teilen")+". The gear icon opens "+q("Einstellungen")+": "
  +q("Konto")+" ("+q("Anmeldemethoden")+": phone, e-mail, Google, Apple/Face ID – connect another one or remove one, at least one always stays, every connected method opens the same account; "+q("Geräte")+": where the account is signed in, sign out one device or all; "+q("Meine Daten herunterladen")+"; "+q("Konto löschen")+" at the bottom), "
  +q("Datenschutz und Sicherheit")+" ("+q("Wer sieht dein Profil")+": friends only or nobody; "+q("Wer darf dir schreiben")+": from 18 everyone, friends or nobody; at 16–17 friends (on automatically from the 16th birthday) or nobody; under 16 there are no messages; "+q("Konto anderen vorschlagen")+": off at first under 18, and minors are never suggested to adults; "+q("Blockierte Personen")+"; "+q("Standort für die KI")+"; "+q("Enge Freunde")+"), "
  +q("Chats")+" ("+q("Lesebestätigungen")+", off means off in both directions; "+q("Sende-Ton")+"; "+q("Verlauf mit Mo")+": save or delete the chats with you), "
  +q("Mitteilungen")+", "+q("Darstellung")+" (colours "+q("Farbig")+" or "+q("Schwarz-Weiß")+", mode "+q("Hell")+", "+q("Dunkel")+" or "+q("Wie das Handy")+"), "+q("Sprache")+" (8 languages), "+q("Hilfe")+" (ask Mo, "+q("Problem melden")+"), "+q("Rechtliches")+" (privacy policy, terms, imprint) and "+q("Abmelden")+". "
  +"Sign-in: phone number with an SMS code (valid 2 minutes, then a new code can be sent), Google or Apple. One phone number = one account; signing in again brings back everything (cities, character, wardrobe, friends, chats). The app stays signed in until the person taps "+q("Abmelden")+". Lost access to everything: on the sign-in screen "+q("Kein Zugriff mehr auf dein Konto?")+" sends a recovery request to the team. "
  +"Wardrobe: the person picks one of 12 characters (later: the round person button on the character = "+q("Charakter wechseln")+"). Buttons on the left (big pieces): "+[q("Tops"),q("Hosen & Röcke"),q("Kleider"),q("Jacken"),q("Schuhe"),q("Taschen")].join(", ")+"; on the right (small pieces): "+[q("Accessoires"),q("Schmuck"),q("Uhren"),q("Brillen"),q("Socken"),q("Mehr")].join(", ")+". With a male character there is no "+q("Kleider")+" button and the trousers button is called "+q("Hosen")+" (without skirts). "+q("Mehr")+" is only for adding a clothing type that is missing: type the real name (e.g. abaya, thobe, kimono, bikini, macawiis) and tap "+q("Hinzufügen")+"; the type then gets its own button in the columns (big pieces on the left, small ones on the right, added at the bottom; the columns scroll when they get long, "+q("Mehr")+" stays at the bottom right). "+q("Bearbeiten")+" in "+q("Mehr")+" lists the added types with "+q("Entfernen")+"; "+q("Diese Art entfernen")+" at the bottom of such a type does the same. There is no underwear category. Inside a category the sheet opens on the first type that has pieces; the chips at the top show only types that already have pieces. Tap a category, then + to photograph a piece (lying on the floor or bed is fine, ideally the whole piece in the picture); the app cuts it out for free right on the phone and turns it into a clean product picture (straight, centred, soft light and shadow, colours and prints kept). Older items: edit (three dots) → "+q("Foto verbessern")+" shows before/after, then "+q("Übernehmen")+". "+q("Bearbeiten")+" in a category, then tap a piece: "+q("Verschieben")+" (choose another button and type, e.g. a T-shirt that landed in the wrong place) or "+q("Löschen")+". Tapping a piece puts it on the character right away with an AI try-on; if the try-on is not available at the moment, the outfit is still saved. A dress replaces top and trousers. "
  +"Friends and chats: the person+ icon in "+q("Chats")+" = "+q("Freunde hinzufügen")+": search by @username at the top (results show only the @username, never real names); below it the own QR code (tap it to show it big for scanning), "+q("Link teilen")+" and "+q("Kopieren")+" for the invite link; the bell shows friend requests. Adults can also write to adults who are not their friends: these chats stay under "+q("Anfragen")+" at the top of the chat list until both are friends, and until the first reply only text works. People aged 13–15 cannot send or receive messages, not even with friends or family, but they can add friends of any age and watch and like their stories. From the 16th birthday messages with friends are on automatically (nothing to turn on); under 18 only friends can write. If someone cannot receive messages, the app does not say why. Under 18 there are no push notifications at night. Ticks in a chat: one grey tick = sent, two grey = delivered, two in colour = read. In a chat: + for a photo from the gallery or camera, tap the microphone once for a voice message, long press a message to reply, react, copy or delete it for everyone, swipe it to the right to reply. Tapping the name at the top opens "+q("Kontaktinfo")+" (photos and videos, voice messages, links, "+q("Im Chat suchen")+", mute, block, report). Profiles of people who are not friends are private: only photo, first name, @username, style and mutual friends. "
  +"Stories: in "+q("Chats")+" tap "+q("Deine Story")+", take a photo or video, then choose who may see it: "+q("Öffentlich")+", "+q("Freunde")+", "+q("Enge Freunde")+" or "+q("Nur ich")+" (under 18 never public). Stories disappear after 24 hours. In the story row a coloured ring (one piece per story) means a new story, grey means already seen, and the circle shows a small picture of the newest story. The small + on the own circle (or the + at the top while watching the own story) adds another story; single stories are deleted with ⋯ then "+q("Story löschen")+". A photo or video can also go straight to friends with "+q("Senden an")+". "
  +"Chats with you: the pen icon at the top starts a new chat, the list icon shows all earlier chats (rename, delete, search). "
  +"iPhone: notifications only arrive after adding LOOK GOOD to the Home Screen (Safari: Share, then Add to Home Screen). "
  +"LOOK GOOD has no streaks, no posts and no group chats. If the answer is not in these facts, say honestly that you are not sure and point to "+q("Problem melden")+". You cannot change settings, reset passwords, see other people's data or contact the team yourself; never pretend you did, explain the steps instead. "}
sys=(function(o){return function(){APPFACTS=moFacts();var st=(prof.style||[]).map(function(x){return tr(x)}).join(", ");
  return o()+(st?" Style words the person chose for their profile: "+st+".":"")
  +" LANGUAGE (important): always answer in the language of the person's latest message, also when LOOK GOOD does not offer that language (for example Turkish, Russian, Japanese, Somali, Swahili). Only when the message has no clear language (just an emoji, a photo or a name) use the app language ("+LN[li()]+"). When you name a button, keep the name exactly as in APP FACTS and explain it in the person's language."}})(sys);
/* Garderobe für Mo: Teile haben seit dem 5.12. oft keine Farbe mehr – vorher stürzte das ab und Mo antwortete gar nicht */
function moItem(i){var c="";try{if(isHex(i.color))c=colName(i.color,1)}catch(e){c=""}
  return (c?c+" ":"")+(i.sub||i.cat||"piece")+(i.no?" #"+i.no:"")+(i.name?" ('"+i.name+"')":"")}
wdForAI=function(){try{if(!WD||!WD.items||!WD.items.length)return"";var its=WD.items.slice(-60).map(moItem),on=fitItems()||{},w=Object.keys(on).filter(function(k){return on[k]}).map(function(k){return moItem(on[k])});
  return " Their wardrobe in the app (type, number, colour if known): "+its.join("; ")+"."+(w.length?" Currently put on in the app: "+w.join(", ")+".":"")+" When you suggest outfits, prefer pieces from their wardrobe and name them like this (e.g. 'your T-Shirt #2')."}catch(e){return""}};
/*/notr*/
V4LANG.push(function(){if(msgs&&msgs.querySelector(".mwel"))aiPaint()});
