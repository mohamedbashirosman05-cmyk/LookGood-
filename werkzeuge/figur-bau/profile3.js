/* ---------- Profil 3 + Serie (6.12.2026) ---------- */
SOI.flame="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z";
SOI.cal="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z";
if(prof.stk===undefined)prof.stk=true;
/* Serie: Stunden bis zum Ende (nur wenn heute noch nicht beide geschrieben haben) */
function soStkLeft(st){if(!st||st.done)return 99;return Math.max(0,(Date.parse(st.ends)-Date.now())/36e5)}
function soStkLevel(n){return n>=30?3:n>=7?2:1}
/* kleines Zeichen: Linien-Flamme + Zahl; wärmer mit mehr Tagen, wird in den letzten Stunden kleiner und blasser */
function soStkEl(st,big){var h=soStkLeft(st),s=el("span","stk l"+soStkLevel(st.n)+(big?" stkl":""));
  if(h<=2)s.classList.add("w3");else if(h<=3)s.classList.add("w2");else if(h<=5)s.classList.add("w1");
  s.innerHTML=soSvg(SOI.flame);var b=el("b");b.textContent=st.n;s.appendChild(b);
  s.setAttribute("aria-label",tr(st.n===1?"Serie: 1 Tag":"Serie: # Tage").replace("#",st.n));s.title=s.getAttribute("aria-label");return s}
function soStkOn(f){return prof.stk!==false&&f&&f.streak&&f.streak.n>0}
/* Aktions-Blatt wie in großen Apps: Kopf mit Bild + Name, Gruppen, Abbrechen */
function soSheet(u,groups){panel.className="panel msheet psheet";sheet.classList.remove("wsh");panel.textContent="";
  if(u){var hd=el("div","pshd");hd.appendChild(soAv(u,46));var t=el("div","sti");var b=el("b");b.textContent=soFull(u);t.appendChild(b);
    var sm=el("small");sm.textContent=u.user?"@"+u.user:soNm(u);t.appendChild(sm);hd.appendChild(t);if(soStkOn(u))hd.appendChild(soStkEl(u.streak));panel.appendChild(hd)}
  groups.forEach(function(G){if(!G.length)return;var L=el("div","mlist2");G.forEach(function(it){var x=el("button","mact"+(it.warn?" warn":""));x.type="button";x.innerHTML=soSvg(SOI[it.i]);x.appendChild(el("span","",it.t));
    x.onclick=function(){closeSheet();setTimeout(it.fn,60)};L.appendChild(x)});panel.appendChild(L)});
  var c=el("button","link","Abbrechen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")}
/* langes Drücken auf einen Freund in der Chat-Liste */
function soRowMenu(f){soSheet(f,[[{i:"user",t:"Profil ansehen",fn:function(){soProfile(f.id,f)}},{i:"msg",t:"Nachricht schreiben",fn:function(){soChat(f)}},
    {i:f.muted?"bell":"bellOff",t:f.muted?"Stummschaltung aufheben":"Stummschalten",fn:function(){soMute(f,!f.muted)}}],
  [{i:"trash",t:"Chat leeren",fn:function(){soClear(f)}}],
  [{i:"block",t:"Blockieren",fn:function(){soBlock(f)},warn:1},{i:"flag",t:"Melden",fn:function(){soReport(f)},warn:1}]])}
function soShareUser(u){if(!u.user)return;var url=location.origin+location.pathname+"?add="+encodeURIComponent(u.user),txt="@"+u.user+" · LOOK GOOD";
  if(navigator.share)navigator.share({title:"LOOK GOOD",text:txt,url:url}).catch(function(){});else soCopy(url,"Link kopiert")}
/* Profil: Bild, Name, @, Spitzname, Bio, zwei klare Knöpfe, Infos (Serie, befreundet seit), Rest im Drei-Punkte-Menü */
function soProfile(id,hint,byName){var o=soOver("sprof"),top=el("div","otop clear");top.appendChild(soBack(function(){o.remove()}));top.appendChild(el("b",""));o.appendChild(top);
  var mb=el("button","hico pmore");mb.type="button";mb.setAttribute("aria-label",tr("Mehr"));mb.innerHTML=soSvg(SOI.more);mb.style.visibility="hidden";top.appendChild(mb);
  var box=el("div","pv2");o.appendChild(box);var cur=null;
  mb.onclick=function(){var u=cur;if(!u)return;var G1=[],G2=[];
    if(u.user)G1.push({i:"share",t:"Profil teilen",fn:function(){soShareUser(u)}});
    if(u.rel==="friend"){G1.push({i:"trash",t:"Chat leeren",fn:function(){soClear(u)}});G1.push({i:"user",t:"Freund entfernen",fn:function(){soRemove(u,function(){var p=$("sprof");if(p)p.remove()})}})}
    if(u.rel!=="blocked")G2.push({i:"block",t:"Blockieren",fn:function(){soBlock(u)},warn:1});
    G2.push({i:"flag",t:"Melden",fn:function(){soReport(u)},warn:1});soSheet(u,[G1,G2])};
  function pbtn(A,lab,ic,fn,ink,dis){var b=el("button","btn pbtn"+(ink?" ink":""));b.type="button";if(ic)b.innerHTML=soSvg(SOI[ic]);b.appendChild(el("span","",lab));b.onclick=fn;if(dis)b.disabled=true;A.appendChild(b);return b}
  function info(L,ic,txt,sub,cls){var r=el("div","pinf"+(cls?" "+cls:""));var i=el("span","pinic");if(ic==="stk")i.appendChild(soStkEl(cur.streak,true));else i.innerHTML=soSvg(SOI[ic]);r.appendChild(i);
    var t=el("div","sti");var b=el("b");b.textContent=txt;t.appendChild(b);if(sub){var s=el("small");s.textContent=sub;t.appendChild(s)}r.appendChild(t);L.appendChild(r)}
  function paint(u){cur=u;box.textContent="";var me=u.rel==="me";mb.style.visibility=!me&&u.rel?"visible":"hidden";
    var av=soAv(me?soMe():u,112);box.appendChild(av);
    var nm=el("h2");nm.textContent=soFull(me?soMe():u);box.appendChild(nm);if(u.user){var un=el("p","puser2");un.textContent="@"+u.user;box.appendChild(un)}
    if(u.nick&&u.first&&u.nick!==u.first){var nk=el("p","pnick");nk.textContent=tr("Spitzname")+": "+u.nick;box.appendChild(nk)}
    if(u.bio){var bi=el("p","pbio");bi.textContent=u.bio;box.appendChild(bi)}
    var A=el("div","pacts");
    var rq=function(){soApi("/api/friends/request","POST",{to:u.id}).then(function(j){if(j.status===200){u.rel=j.rel;if(j.rel==="friend")u.since=new Date().toISOString();paint(u);soInbox()}})};
    if(me){pbtn(A,"Profil bearbeiten","pen",function(){soEditMe(function(){paint(Object.assign(soMe(),{}))})},true);pbtn(A,"Profil teilen","share",soShareMe)}
    else if(u.rel==="friend"){pbtn(A,"Nachricht","msg",function(){o.remove();soChat(u)},true);
      pbtn(A,u.muted?"Stumm":"Stummschalten",u.muted?"bellOff":"bell",function(){soMute(u,!u.muted,function(){paint(u)})}).setAttribute("aria-pressed",String(!!u.muted))}
    else if(u.rel==="sent"){pbtn(A,"Angefragt","addUser",null,false,true);pbtn(A,"Zurückziehen","x",function(){soApi("/api/friends/"+u.id,"DELETE").then(function(){u.rel="none";paint(u)})})}
    else if(u.rel==="incoming"){pbtn(A,"Annehmen","addUser",function(){soApi("/api/friends/accept","POST",{from:u.id}).then(function(){u.rel="friend";u.since=new Date().toISOString();paint(u);soInbox()})},true);pbtn(A,"Ablehnen","x",function(){soApi("/api/friends/decline","POST",{from:u.id}).then(function(){u.rel="none";paint(u);soInbox()})})}
    else if(u.rel==="blocked"){pbtn(A,"Entblocken","block",function(){soApi("/api/blocks/"+u.id,"DELETE").then(function(){u.rel="none";paint(u)})})}
    else if(u.rel==="none"){pbtn(A,"Als Freund hinzufügen","addUser",rq,true)}
    if(u.rel)box.appendChild(A);
    if(u.rel==="friend"){var L=el("div","pinfo");
      if(soStkOn(u)){var st=u.streak,h=soStkLeft(st);
        info(L,"stk",st.n===1?tr("Serie · Tag 1"):tr("Serie · # Tage").replace("#",st.n),
          h<=5?tr("Endet heute um Mitternacht. Schreibt euch kurz, dann läuft sie weiter."):st.n===1?tr("Ihr habt euch heute beide geschrieben. Morgen wieder, dann läuft eure Serie weiter."):tr("So viele Tage am Stück habt ihr euch beide geschrieben."),h<=5?"warn":"")}
      if(u.since)info(L,"cal",tr("Befreundet seit #").replace("#",new Date(u.since).toLocaleDateString(SOL[li()]||undefined,{month:"long",year:"numeric"})));
      if(L.children.length)box.appendChild(L)}}
  if(id==="me"){paint(soMe());return}
  if(hint)paint(Object.assign({},hint,{rel:hint.rel||""}));
  soApi(byName?"/api/users/by/"+encodeURIComponent(id):"/api/users/"+id+"/profile").then(function(j){if(!$("sprof"))return;if(j.status===200)paint(j.user);else{box.textContent="";mb.style.visibility="hidden";var e=el("div","cempty2");e.appendChild(el("b","","Profil nicht gefunden"));e.appendChild(el("p","","Vielleicht hat die Person ihren Benutzernamen geändert."));box.appendChild(e)}})}
