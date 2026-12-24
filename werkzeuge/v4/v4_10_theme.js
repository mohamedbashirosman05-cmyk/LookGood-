/* ---------- Darstellung: Farben (Farbig / Schwarz-Weiß) + Modus (Hell / Dunkel / Wie das Handy) ---------- */
var THEMES=[["","Wie das Handy"],["light","Hell"],["dark","Dunkel"]];
function themeLabel(){var a=prof.scheme==="bw"?"Schwarz-Weiß":"Farbig",b=(THEMES.filter(function(t){return t[0]===(prof.theme||"")})[0]||THEMES[0])[1];return tr(a)+" · "+tr(b)}
/* kleine Vorschau eines Handys in einem Farbschema (zeigt immer den aktuellen Modus hell/dunkel) */
function schemeMock(sc){var m=el("span","scm");m.setAttribute("data-sc",sc);m.setAttribute("aria-hidden","true");
  m.innerHTML='<i class="scm-bar"></i><i class="scm-card"><b></b><b></b></i><i class="scm-in"></i><i class="scm-me"></i><i class="scm-btn"></i>';return m}
/* Auswahl der Farben + des Modus; wird im Blatt „Darstellung“ und im Start-Schritt benutzt */
function appearPicker(box,onPick){box.textContent="";
  var row=el("div","scrow");row.setAttribute("role","radiogroup");row.setAttribute("aria-label",tr("Farben"));
  [["color","Farbig"],["bw","Schwarz-Weiß"]].forEach(function(o){var b=el("button","scopt");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-checked",String((prof.scheme||"color")===o[0]));
    b.appendChild(schemeMock(o[0]));var l=el("span","scl");l.appendChild(el("span","sctick"));l.appendChild(el("b","",o[1]));b.appendChild(l);
    b.onclick=function(){prof.scheme=o[0];saveProf();applyTheme();appearPicker(box,onPick);if(onPick)onPick()};row.appendChild(b)});
  box.appendChild(row);
  box.appendChild(el("p","schd","Modus"));
  var sg=el("div","seg seg3");THEMES.forEach(function(t){var b=el("button","",t[1]);b.type="button";b.setAttribute("aria-pressed",String((prof.theme||"")===t[0]));
    b.onclick=function(){prof.theme=t[0];saveProf();applyTheme();appearPicker(box,onPick);if(onPick)onPick()};sg.appendChild(b)});
  box.appendChild(sg);
  box.appendChild(el("p","fine schint",(prof.theme||"")===""?"Hell oder dunkel – so wie dein Handy gerade eingestellt ist.":"Gilt nur für LOOK GOOD."))}
function appearSheet(){osheet(function(P){P.appendChild(el("h3","","Darstellung"));var b=el("div","apbox");P.appendChild(b);appearPicker(b,function(){try{renderSets()}catch(e){}})},"Fertig")}
