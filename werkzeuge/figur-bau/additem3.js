/* ---- Teil hinzufügen (v3, 5.12.2026 Nacht): kein Farbfeld, kein Namensfeld.
   Die KI (Server /api/tryon/item, Google Gemini) stellt das Teil als sauberes Produktfoto frei und erkennt Kategorie und Art.
   Name = Nummer pro Art (#1, #2 …). Ohne Server: Ausschneiden auf dem Gerät wie bisher. ---- */
function itLabel(it){return it.name||(tr(it.sub)+(it.no?" #"+it.no:""))}
function nextNo(sub){var n=0;WD.items.forEach(function(i){if(i.sub===sub&&i.no>n)n=i.no});return n+1}
function bigJpg(im){var s=Math.min(1,1024/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.9)}
function shrinkTo(src,px,cb){var im=new Image();im.onload=function(){var s=Math.min(1,px/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality="high";g.drawImage(im,0,0,c.width,c.height);cb(c.toDataURL("image/jpeg",.9))};im.onerror=function(){cb("")};im.src=src}
function addItem(k,sub){var c=CATS.filter(function(q){return q.k===k})[0];
  pickPhoto(tr(c.n)+": "+tr("Teil hinzufügen"),"Fotografiere das Teil von vorne. Die KI stellt es frei und erkennt, was es ist.",function(f){
    loadImg(f).then(function(im){var r=cutout(im);r.big=bigJpg(im);itemForm(k,r,sub||null)}).catch(function(){say("Das Foto konnte nicht geöffnet werden.")})})}
function itemForm(k,r,sub){var st={k:k,sub:sub,img:r.img,clean:false,busy:false,touched:false};panel.textContent="";
  var h=el("div","wsh-h");h.appendChild(el("h3","","Neues Teil"));var x=el("button","wclose");x.type="button";x.innerHTML=wico("x");x.onclick=function(){TRY.auto=false;catSheet(st.k,true)};h.appendChild(x);panel.appendChild(h);
  var pv=el("div","wprev"),im=document.createElement("img");im.src=r.img;im.alt="";pv.appendChild(im);pv.appendChild(el("div","wpvshim"));panel.appendChild(pv);
  var ai=el("p","fine wai","");panel.appendChild(ai);
  var lab=el("small","wlab","Art"),subs=el("div","wchips");panel.appendChild(lab);panel.appendChild(subs);
  function cat(){return CATS.filter(function(q){return q.k===st.k})[0]}
  function paintSubs(){var c=cat();if(!st.sub||c.s.indexOf(st.sub)<0)st.sub=c.s[0];subs.textContent="";lab.classList.toggle("hidden",c.s.length<2);subs.classList.toggle("hidden",c.s.length<2);
    c.s.forEach(function(s){var b=el("button","",s);b.type="button";b.setAttribute("aria-pressed",String(s===st.sub));b.onclick=function(){st.sub=s;st.touched=true;paintSubs()};subs.appendChild(b)})}
  paintSubs();
  var sv=el("button","btn primary","Speichern");sv.type="button";
  function setBusy(b){st.busy=b;pv.classList.toggle("busy",b);sv.disabled=b;sv.textContent=tr(b?"Wird freigestellt …":"Speichern")}
  sv.onclick=function(){if(st.busy)return;var c=cat(),fin=function(img){
      var it={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),cat:st.k,sub:st.sub,name:"",no:nextNo(st.sub),color:r.color,color2:r.color2,img:img,clean:st.clean,at:Date.now()};
      idbDo("readwrite",function(s){return s.put(it)}).then(function(ok){if(!ok)say("Auf diesem Gerät kann gerade nichts dauerhaft gespeichert werden.")});
      WD.items.push(it);WD.fit[slotOf(it)]=it.id;saveFit();wsub="Alle";
      if(TRY.auto){TRY.auto=false;closeSheet();if(cur!=="wardrobe")showTab("wardrobe");tGet(tryKey()).then(function(x){if(!x)tryOn()})}else{catSheet(st.k,true);say(tr("Gespeichert und angezogen")+" · "+itLabel(it))}};
    if(st.clean)shrinkTo(st.img,640,function(d){fin(d||st.img)});else fin(st.img)};
  panel.appendChild(sv);var cn=el("button","link","Abbrechen");cn.type="button";cn.onclick=function(){TRY.auto=false;catSheet(st.k,true)};panel.appendChild(cn);wSheet();
  if(!(SRV&&SRV.tryon&&soOn())){if(!r.cut)ai.textContent=tr("Tipp: Mit einem ruhigen, hellen Hintergrund wird das Teil sauber ausgeschnitten.");return}
  setBusy(true);ai.textContent=tr("Die KI stellt dein Teil frei und erkennt, was es ist …");
  var tm=setTimeout(function(){if(st.busy){setBusy(false);ai.textContent=""}},45000);
  api("/api/tryon/item","POST",{img:r.big,cat:k}).then(function(j){clearTimeout(tm);if(!panel.contains(ai))return;setBusy(false);
    if(j.status!==200){ai.textContent=tr(j.error==="no_credit"?"Das Guthaben für die Google-KI ist aufgebraucht. Das Teil wird auf dem Gerät ausgeschnitten.":j.error==="limit"?"Für heute ist das Freistellen aufgebraucht. Das Teil wird auf dem Gerät ausgeschnitten.":"Das Freistellen hat gerade nicht geklappt. Das Teil wird auf dem Gerät ausgeschnitten.");return}
    if(j.img){st.img=j.img;st.clean=true;im.src=j.img;pv.classList.add("clean")}
    var txt="";if(j.cat&&j.cat!=="under"&&CATS.some(function(q){return q.k===j.cat})){if(j.cat!==st.k){st.k=j.cat;st.sub=j.sub}else if(!st.touched&&j.sub)st.sub=j.sub;paintSubs();
      txt=tr("Erkannt")+": "+tr(cat().n)+(cat().s.length>1&&st.sub!==cat().n?" · "+tr(st.sub):"")}
    if(j.ok===false)txt=tr("Das sieht nicht nach Kleidung aus. Du kannst es trotzdem speichern.");ai.textContent=txt})
  .catch(function(){clearTimeout(tm);if(panel.contains(ai)){setBusy(false);ai.textContent=""}})}
