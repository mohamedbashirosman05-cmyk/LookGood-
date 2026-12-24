/* ===== Paket 4: Home/Wetter, Städte in der App-Sprache, Uhrzeit, Onboarding in 7 Schritten ===== */
/* Uhrzeit: 12-Stunden-Sprachen ohne führende Null („4:21 PM“), 24-Stunden-Sprachen wie gewohnt („09:05“) */
function hFmt(loc){var h12=false;try{var o=new Intl.DateTimeFormat(loc||undefined,{hour:"numeric"}).resolvedOptions();h12=o.hour12===true||o.hourCycle==="h11"||o.hourCycle==="h12"}catch(e){}
  return{hour:h12?"numeric":"2-digit",minute:"2-digit"}}
/* Stunden-Leiste wie bei Wetter-Apps: 12-Stunden-Sprachen nur „9 PM“, sonst „21:00“ */
function hourLbl(t){var d=new Date(t);if(isNaN(d))return t.slice(11,16);var L=LC[li()]||"en",f=hFmt(L);if(f.hour==="numeric"&&d.getMinutes()===0)f={hour:"numeric"};return d.toLocaleTimeString(L,f)}
/* Tage: Heute, Morgen, danach der Wochentag (statt „Übermorgen“) */
function dayLbl(iso,n){if(n===0)return tr("Heute");if(n===1)return tr("Morgen");var d=new Date(iso+"T12:00:00");if(isNaN(d))return"";var s=d.toLocaleDateString(LC[li()]||"en",{weekday:"long"});return s.charAt(0).toUpperCase()+s.slice(1)}
/* ---------- Wetter-Sätze: ruhig, konkret, ohne Emojis ---------- */
function fmt2(s,a,b){return tr(s).replace("#",a).replace("#",b)}
wtips=function(d,cur,w,day,i0){var t=Math.round(cur.temperature_2m),uv=(d.daily.uv_index_max||[])[0]||0,wind=cur.wind_speed_10m,ri=-1,rt="",j,
    mx=d.daily.temperature_2m_max[0],mn=d.daily.temperature_2m_min[0];
  for(j=1;j<5;j++){if((d.hourly.precipitation_probability[i0+j]||0)>=50){ri=j;rt=d.hourly.time[i0+j];break}}
  if(cur.weather_code>=95)return"Gewitter angesagt. Eine wasserfeste Jacke und ein Plan für drinnen sind heute sinnvoll.";
  if(w.k==="rain")return"Es regnet. Eine wasserfeste Jacke und geschlossene Schuhe sind heute die richtige Wahl.";
  if(ri>0)return tr("Ab # wird Regen erwartet. Nimm eine wasserfeste Jacke mit.").replace("#",hourLbl(rt));
  if(w.k==="snow")return"Es schneit. Warme Schichten und Schuhe mit gutem Profil sind heute wichtig.";
  if(wind>=40)return"Kräftiger Wind. Eine winddichte Jacke ist heute die beste Wahl.";
  if(t>=28)return"Sehr warm heute. Leichte, helle Stoffe wie Leinen oder Baumwolle sind angenehm.";
  if(t<=0)return"Frost heute. Warme Schichten, Mütze und Handschuhe halten dich warm.";
  if(t<=7)return"Kalt heute. Eine warme Jacke und eine zusätzliche Schicht sind sinnvoll.";
  if(mx-mn>=10)return"Morgens kühl, später deutlich wärmer. Zieh dich in Schichten an.";
  if(day&&uv>=5)return"Starke Sonne heute. Sonnenbrille und Sonnenschutz gehören dazu.";
  if(t<=17)return"Mild heute. Ein Pullover oder eine leichte Jacke reichen.";
  return"Angenehm warm. Ein leichtes Outfit passt heute gut."};
function wtip2(d){if(!d.daily.time[1])return"";var a=Math.round(d.daily.temperature_2m_min[1]),b=Math.round(d.daily.temperature_2m_max[1]),p=d.daily.precipitation_probability_max[1]||0;
  return fmt2(p>=50?"Morgen # bis #°, Regen wahrscheinlich.":"Morgen # bis #°.",a,b)}
tipsRender=function(a,b){var T=$("tips");T.textContent="";var c=el("div","daily");c.appendChild(el("div","dl","Heute für dich"));c.appendChild(el("p","d1",a));if(b)c.appendChild(el("p","d2",b));T.appendChild(c)};
/* ---------- Städte: Name und Land in der App-Sprache ---------- */
var CCDE=/*notr*/{"Deutschland":"DE","Österreich":"AT","Schweiz":"CH","Vereinigtes Königreich":"GB","Irland":"IE","Frankreich":"FR","Spanien":"ES","Portugal":"PT","Italien":"IT","Niederlande":"NL","Belgien":"BE","Luxemburg":"LU","Dänemark":"DK","Schweden":"SE","Norwegen":"NO","Finnland":"FI","Polen":"PL","Tschechien":"CZ","Ungarn":"HU","Rumänien":"RO","Bulgarien":"BG","Serbien":"RS","Kroatien":"HR","Bosnien und Herzegowina":"BA","Kosovo":"XK","Nordmazedonien":"MK","Albanien":"AL","Griechenland":"GR","Türkei":"TR","Russland":"RU","Ukraine":"UA","Vereinigte Arabische Emirate":"AE","Katar":"QA","Saudi-Arabien":"SA","Ägypten":"EG","Libanon":"LB","Syrien":"SY","Jordanien":"JO","Irak":"IQ","Iran":"IR","Israel":"IL","Afghanistan":"AF","Somalia":"SO","Kenia":"KE","Äthiopien":"ET","Nigeria":"NG","Marokko":"MA","Tunesien":"TN","Algerien":"DZ","Südafrika":"ZA","USA":"US","Kanada":"CA","Mexiko":"MX","Brasilien":"BR","Argentinien":"AR","Kolumbien":"CO","Peru":"PE","Chile":"CL","Japan":"JP","Südkorea":"KR","China":"CN","Singapur":"SG","Thailand":"TH","Indien":"IN","Pakistan":"PK","Bangladesch":"BD","Indonesien":"ID","Philippinen":"PH","Usbekistan":"UZ","Australien":"AU","Neuseeland":"NZ","Taiwan":"TW","Vietnam":"VN","Malaysia":"MY","Sri Lanka":"LK","Nepal":"NP","Kasachstan":"KZ","Aserbaidschan":"AZ","Georgien":"GE","Armenien":"AM","Belarus":"BY","Lettland":"LV","Estland":"EE","Litauen":"LT","Island":"IS","Slowakei":"SK","Slowenien":"SI","Oman":"OM","Kuwait":"KW","Bahrain":"BH","Jemen":"YE","Sudan":"SD","Senegal":"SN","Ghana":"GH","Elfenbeinküste":"CI","DR Kongo":"CD","Angola":"AO","Tansania":"TZ","Uganda":"UG","Kuba":"CU","Panama":"PA","Venezuela":"VE","Ecuador":"EC","Uruguay":"UY"}/*/notr*/;
function lcode(){return LC[li()]||"en"}
function cityCC(c){if(c.cc)return c.cc;var p=String(c.region||"").split(", "),last=p[p.length-1];return CCDE[last]||""}
function countryName(cc){if(!cc)return"";try{return new Intl.DisplayNames([lcode()],{type:"region"}).of(cc)||""}catch(e){return""}}
function cityName(c){var L=lcode();if(c.ln&&c.ln[L])return c.ln[L];return c.n}
function cityRegion(c){var L=lcode(),cc=cityCC(c),cn=countryName(cc);
  if(!cc)return c.region||"";
  var adm=c.adm2&&c.adm2[L]?c.adm2[L]:(c.al===L&&c.adm)?c.adm:"";
  if(!adm&&L==="de"&&!c.al){var p=String(c.region||"").split(", ");if(p.length>1)adm=p[0]}
  if(adm&&norm(adm)===norm(cityName(c)))adm="";
  if(cc==="DE"&&L==="de"&&!adm)return cn;
  return[adm,cn].filter(Boolean).join(L==="ar"?"، ":L==="zh"?"，":", ")}
/* gespeicherte Städte einmal in der aktuellen Sprache nachschlagen (Open-Meteo, mehrsprachige Ortsnamen) */
var CLQ={};
function cityLocalize(){var L=lcode(),todo=cities.filter(function(c){return!(c.al===L)&&!(c.ln&&c.ln[L])&&!CLQ[L+"|"+c.lat+"|"+c.lon]});
  todo.slice(0,6).forEach(function(c){CLQ[L+"|"+c.lat+"|"+c.lon]=1;
    function pick(list){var best=null,bd=1e9;list.forEach(function(x){var dd=Math.abs(x.lat-c.lat)+Math.abs(x.lon-c.lon);if(dd<bd){bd=dd;best=x}});return bd<=.6?best:null}
    geoOM(c.n,L).catch(function(){return[]}).then(function(r){var b=pick(r);if(b||pl()!==L)return b;return _online(c.n).then(pick).catch(function(){return null})}).then(function(best){
      if(!best)return;c.ln=c.ln||{};c.ln[L]=best.n;c.adm2=c.adm2||{};c.adm2[L]=best.adm||"";if(!c.cc&&best.cc)c.cc=best.cc;save();
      if($("cName")&&cities[sel]===c){$("cName").textContent=cityName(c);$("cReg").textContent=cityRegion(c)}
      var ch=document.querySelectorAll("#cities .cw > button:first-child");cities.forEach(function(x,n){if(ch[n])ch[n].textContent=cityName(x)})}).catch(function(){})})}
/* Ortssuche: Photon kann nur Deutsch/Englisch/Französisch – für andere Sprachen zuerst Open-Meteo (mehrsprachige Namen) */
function geoOM(q,L){return fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(q)+"&count=10&language="+L+"&format=json").then(function(r){if(!r.ok)throw new Error("http");return r.json()})
  .then(function(j){return(j.results||[]).map(function(x){return{n:x.name,region:[x.admin1,x.country].filter(Boolean).join(", "),lat:x.latitude,lon:x.longitude,cc:String(x.country_code||"").toUpperCase(),adm:x.admin1||"",al:L}})})}
var _online=online;online=function(q){var L=lcode();if(pl()===L||q.length<2)return _online(q);return geoOM(q,L).then(function(r){return r.length?r:_online(q)}).catch(function(){return _online(q)})};
/* Städte-Reihe: weicher Rand nur, wenn sie wirklich weiterscrollt */
function cityFade(){var C=$("cities");if(!C)return;var rtl=document.documentElement.dir==="rtl",max=C.scrollWidth-C.clientWidth,x=Math.abs(C.scrollLeft);
  C.classList.toggle("fadeE",max>4&&x<max-4);C.classList.toggle("fadeS",max>4&&x>4)}
$("cities").addEventListener("scroll",cityFade,{passive:true});addEventListener("resize",cityFade);
var _render=render;render=function(){_render();setTimeout(cityFade,30);setTimeout(cityLocalize,600)};
var _addCity=addCity;addCity=function(c){if(c.al){c.ln={};c.ln[c.al]=c.n}_addCity(c)};
/* Stadt entfernen: erst fragen */
function cityRemove(n){var c=cities[n];if(!c)return;lgSure(tr("# entfernen?").replace("#",cityName(c)),"","Entfernen",function(){
  cities.splice(n,1);if(sel>=cities.length)sel=Math.max(0,cities.length-1);else if(n<sel)sel--;save();render()})}
V4LANG.push(function(){if(cur==="home"&&cities.length)render()});

/* ---------- Onboarding: 7 kurze Schritte (3 Pflicht, 4 mit „Überspringen“) ---------- */
(function(){var wrap=$("onb").querySelector(".wrap"),err=$("oerr");
  [3,4,5,6].forEach(function(n){var d=el("div","step hidden obx");d.dataset.s=n;d.id="oS"+n;wrap.insertBefore(d,err)});
  var sk=el("button","link oskip hidden","Überspringen");sk.type="button";sk.id="oskip";sk.onclick=function(){obSkip()};$("onb").querySelector(".foot").appendChild(sk)})();
function obPush(){return !!(SRV&&soOn()&&soPushOk()&&Notification.permission==="default"&&!(soIOS()&&!soStandalone()))}
function obLast(){return obPush()?6:5}
function obDone(){prof.done=true;saveProf();paintProf();goHome()}
function obHead(box,t,s){box.textContent="";box.appendChild(el("h2","",t));if(s)box.appendChild(el("p","sub",s))}
var _showStep=showStep;showStep=function(i){_showStep(i);var L=obLast();
  $("pbar").style.width=Math.round((i+1)/(L+1)*100)+"%";
  $("onext").textContent=tr(i<L?"Weiter":i===6?"Mitteilungen erlauben":"Los geht’s");
  var sk=$("oskip");sk.classList.toggle("hidden",i<3);sk.textContent=tr(i===6?"Jetzt nicht":"Überspringen");
  if(i===3)obAppear();else if(i===4)obCity();else if(i===5)obChar();else if(i===6)obNote()};
nextStep=function(){if(step<=2){if(!valid(step))return;saveProf()}
  if(step>=obLast()){if(step===6){$("onext").disabled=true;soPushOn(true).then(function(){$("onext").disabled=false;obDone()})}else obDone();return}
  showStep(step+1)};
$("onext").onclick=function(){nextStep()};
function obSkip(){if(step===3){prof.scheme="color";saveProf();applyTheme()}if(step===6)ls("lg_pushhide",1);if(step>=obLast()){obDone();return}showStep(step+1)}
function obAppear(){var b=$("oS3");obHead(b,"Wie soll deine App aussehen?","Du kannst es später in den Einstellungen ändern.");var ap=el("div","apbox onbap");b.appendChild(ap);appearPicker(ap)}
function obCity(){var b=$("oS4");obHead(b,"Wo bist du meistens?","Dann zeigt dir LOOK GOOD das Wetter und was dazu passt.");
  var chosen=el("div","obcity");b.appendChild(chosen);
  function paintChosen(){chosen.textContent="";cities.forEach(function(c){var r=el("div","obc");r.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';var t=el("span");t.textContent=cityName(c)+(cityRegion(c)?" – "+cityRegion(c):"");r.appendChild(t);chosen.appendChild(r)})}
  paintChosen();
  var sb=el("label","ssearch");sb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';var inp=document.createElement("input");inp.type="search";inp.autocomplete="off";
  inp.placeholder=tr("Stadt eingeben");inp.setAttribute("aria-label",tr("Stadt"));sb.appendChild(inp);b.appendChild(sb);var res=el("div","obres");b.appendChild(res);var tm,seq=0;
  function show(list){res.textContent="";list.slice(0,6).forEach(function(x){var r=el("button","obr");r.type="button";var n=el("b");n.textContent=cityName(x);r.appendChild(n);var g=cityRegion(x);if(g){var s=el("small");s.textContent=g;r.appendChild(s)}
    r.onclick=function(){addCity(x);inp.value="";res.textContent="";paintChosen()};res.appendChild(r)})}
  inp.addEventListener("input",function(){var q=inp.value.trim(),my=++seq;clearTimeout(tm);if(!q){res.textContent="";return}var Lc=local(q);show(Lc);
    tm=setTimeout(function(){online(q).then(function(O){if(my!==seq)return;var out=O.slice();Lc.forEach(function(c){if(!out.some(function(o){return near(o,c)}))out.push(c)});if(out.length)show(out)}).catch(function(){})},250)});
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();e.stopPropagation();var f=res.querySelector("button");if(f)f.click()}})}
function obChar(){var b=$("oS5");obHead(b,"Wähle deine Figur","Ihr ziehst du deine Kleidung an. Du kannst sie jederzeit wechseln.");ls("lg_charasked",1);
  (fem()?[["Frauen",CHW],["Männer",CHM]]:[["Männer",CHM],["Frauen",CHW]]).forEach(function(g){b.appendChild(el("small","wlab",g[0]));var gr=el("div","chgrid");
    g[1].forEach(function(id,i){var on=id===chrId(),c=el("button","chc nl"+(on?" on":""));c.type="button";c.setAttribute("aria-label",tr(g[0])+" "+(i+1));c.setAttribute("aria-pressed",String(on));
      var im=document.createElement("img");im.src=LG_CHARS[id];im.alt="";c.appendChild(im);c.onclick=function(){prof.char=id;saveProf();obChar()};gr.appendChild(c)});b.appendChild(gr)})}
function obNote(){var b=$("oS6");b.textContent="";var ic=el("div","obbell");ic.innerHTML=soSvg(SOI.bell);b.appendChild(ic);
  b.appendChild(el("h2","","Keine Nachricht verpassen"));b.appendChild(el("p","sub","LOOK GOOD meldet sich nur, wenn dir jemand schreibt oder dich als Freund hinzufügt."))}
V4LANG.push(function(){if(!$("onb").classList.contains("hidden"))showStep(step)});
