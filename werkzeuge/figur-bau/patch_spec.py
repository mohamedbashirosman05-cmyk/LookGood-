import sys
src='/home/claude/lookgood-/LookGood.html'
s=open(src,encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    c=s.count(old); assert c==n,(c,old[:70]); s=s.replace(old,new)

# 1. Geschlecht: fünf Optionen + "Keine Angabe" darunter
rep('var GEN=["Männlich","Weiblich","Nicht-binär","Eigene Angabe"];','var GEN=["Männlich","Weiblich","Nicht-binär","Trans Mann","Trans Frau"];')
rep('<button type="button" data-v="Eigene Angabe">Eigene Angabe</button></div>\n      <input id="oGC"','<button type="button" data-v="Trans Mann">Trans Mann</button><button type="button" data-v="Trans Frau">Trans Frau</button></div>\n      <input id="oGC"')
rep(',other:{id:"gc",opt:"Eigene Angabe",label:"Dein Geschlecht",val:prof.gcustom}}],',' }],')

# 2. Profil nur für Freunde oder niemanden
rep('vis:"Alle",nW:true','vis:"Nur Freunde",nW:true')
rep('if(!prof.langSet)prof.lang="English";','if(!prof.langSet)prof.lang="English";if(prof.vis!=="Niemand")prof.vis="Nur Freunde";')
rep('choose("Wer sieht dein Profil","vis",["Alle","Nur Freunde","Niemand"])','choose("Wer sieht dein Profil","vis",["Nur Freunde","Niemand"])')

# 3. Chatverlauf: bleibt erhalten, aber einstellbar
rep('function saveChat(){ls("lg_aichat",H.slice(-60)','function saveChat(){if(prof.hist===false){ls("lg_aichat",[]);return}ls("lg_aichat",H.slice(-60)')
rep('go:function(){info("Chat-Verlauf","Noch keine Chats mit der KI. Hier erscheinen später deine Gespräche.")}',
 'go:function(){var on=prof.hist!==false;menu("Chat-Verlauf",on?"Gespräche werden gespeichert":"Gespräche werden nicht gespeichert",[{t:(on?"✓ ":"")+tr("Verlauf speichern"),fn:function(){prof.hist=!on;saveProf();saveChat();say(prof.hist?"Verlauf speichern":"Gespräche werden nicht gespeichert")}},{t:tr("Verlauf löschen"),fn:function(){H.length=0;msgs.textContent="";ls("lg_aichat",[]);chatHead();say("Verlauf gelöscht")}}])}')
rep('for(var k in D)D[k]=D[k].split("|");','''D["Verlauf speichern"]="Save history|Enregistrer l'historique|Guardar historial|Guardar histórico|حفظ السجل|इतिहास सहेजें|保存记录";
D["Verlauf löschen"]="Delete history|Supprimer l'historique|Borrar historial|Apagar histórico|حذف السجل|इतिहास हटाएँ|删除记录";
D["Verlauf gelöscht"]="History deleted|Historique supprimé|Historial borrado|Histórico apagado|تم حذف السجل|इतिहास हटा दिया गया|记录已删除";
D["Gespräche werden gespeichert"]="Conversations are saved|Les conversations sont enregistrées|Las conversaciones se guardan|As conversas são guardadas|يتم حفظ المحادثات|बातचीत सहेजी जाती है|对话会被保存";
D["Gespräche werden nicht gespeichert"]="Conversations are not saved|Les conversations ne sont pas enregistrées|Las conversaciones no se guardan|As conversas não são guardadas|لا يتم حفظ المحادثات|बातचीत सहेजी नहीं जाती|对话不会被保存";
for(var k in D)D[k]=D[k].split("|");''')

# 4. Städteliste mit X zum Löschen
rep('if(cities.length>1)cities.forEach(function(x,n){var b=el("button","chip",x.n);b.type="button";b.setAttribute("aria-pressed",String(n===sel));b.onclick=function(){sel=n;save();render()};C.appendChild(b)});',
 'cities.forEach(function(x,n){var w=el("div","cw"+(n===sel?" on":"")),b=el("button","",x.n);b.type="button";b.setAttribute("aria-pressed",String(n===sel));b.onclick=function(){sel=n;save();render()};var rx=el("button","x","×");rx.type="button";rx.setAttribute("aria-label",tr("Stadt entfernen")+": "+x.n);rx.onclick=function(e){e.stopPropagation();cities.splice(n,1);if(sel>=cities.length)sel=Math.max(0,cities.length-1);else if(n<sel)sel--;save();render()};w.appendChild(b);w.appendChild(rx);C.appendChild(w)});')
rep('.chip[aria-pressed="true"]{background:#fff;color:#14203A;border-color:#fff}',
 '.chip[aria-pressed="true"]{background:#fff;color:#14203A;border-color:#fff}\n.cw{flex:none;display:inline-flex;align-items:center;min-height:40px;border-radius:999px;border:1.5px solid rgba(255,255,255,.4);background:rgba(15,25,45,.3);color:#fff;backdrop-filter:blur(10px)}\n.cw button{background:none;border:0;color:inherit;font:inherit;font-weight:600;cursor:pointer;min-height:40px;padding:0;padding-inline-start:16px;padding-inline-end:4px}\n.cw .x{padding-inline-start:4px;padding-inline-end:13px;font-size:1.15rem;opacity:.85}\n.cw.on{background:#fff;color:#14203A;border-color:#fff}')
open(src,'w',encoding='utf-8').write(s)
print('patched',len(s))
