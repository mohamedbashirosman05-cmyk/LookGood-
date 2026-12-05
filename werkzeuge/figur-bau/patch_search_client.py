# App: Suche zeigt @Benutzername + gemeinsame Freunde, Tipp zum @Benutzernamen, „Leute, die du kennen könntest“ (5.12.2026)
# Aufruf: python3 patch_search_client.py <LookGood.html oder chat2_head.js>
import sys, os, json, subprocess
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
rep('''var sm=el("small");sm.textContent=u.user?"@"+u.user:(u.nick||"");t.appendChild(sm);t.onclick=function(){soProfile(u.id,u)};''',
    '''var sm=el("small");sm.textContent=(u.user?"@"+u.user:(u.nick||""))+(u.mutual?" · "+(u.mutual===1?tr("1 gemeinsamer Freund"):tr("# gemeinsame Freunde").replace("#",u.mutual)):"");t.appendChild(sm);t.onclick=function(){soProfile(u.id,u)};''')
rep('''    SOS.res.forEach(function(u){b.appendChild(soUserRow(u,function(){soAddPaint()}))});return}''',
    '''    if(SOS.res.length>3&&!/^@/.test(q))b.appendChild(el("p","fine snote stip","Tipp: Mit dem @Benutzernamen findest du genau die richtige Person."));
    SOS.res.forEach(function(u){b.appendChild(soUserRow(u,function(){soAddPaint()}))});return}''')
rep('''    if(L.blocked.length){b.appendChild(el("h4","sh2","Blockiert"));L.blocked.forEach(function(u){u.rel="blocked";b.appendChild(soUserRow(u,soAddPaint))})}})}''',
    '''    if(L.blocked.length){b.appendChild(el("h4","sh2","Blockiert"));L.blocked.forEach(function(u){u.rel="blocked";b.appendChild(soUserRow(u,soAddPaint))})}
    soApi("/api/users/suggest").then(function(G){if(G.status!==200||!(G.users||[]).length||!$("sfrl")||SOS.q.trim().replace(/^@/,"").length>=2)return;
      var bl=b.querySelector(".sh2.blk");var h=el("h4","sh2","Leute, die du kennen könntest");var box=el("div","");G.users.forEach(function(u){box.appendChild(soUserRow(u,soAddPaint))});
      if(bl){b.insertBefore(h,bl);b.insertBefore(box,bl)}else{b.appendChild(h);b.appendChild(box)}})})}''')
rep('''b.appendChild(el("h4","sh2","Blockiert"));''', '''b.appendChild(el("h4","sh2 blk","Blockiert"));''')
if p.endswith('.html'):
    T = {
    "1 gemeinsamer Freund":"1 mutual friend|1 ami en commun|1 amigo en común|1 amigo em comum|صديق مشترك واحد|1 साझा दोस्त|1 位共同好友",
    "# gemeinsame Freunde":"# mutual friends|# amis en commun|# amigos en común|# amigos em comum|# أصدقاء مشتركين|# साझा दोस्त|# 位共同好友",
    "Tipp: Mit dem @Benutzernamen findest du genau die richtige Person.":"Tip: Search with the @username to find exactly the right person.|Astuce : avec le @nom d'utilisateur, tu trouves exactement la bonne personne.|Consejo: con el @usuario encuentras exactamente a la persona correcta.|Dica: com o @nome de utilizador encontras exatamente a pessoa certa.|نصيحة: ابحث باسم @المستخدم لتجد الشخص الصحيح تمامًا.|टिप: @यूज़रनेम से आपको बिल्कुल सही व्यक्ति मिलेगा।|提示：用 @用户名 搜索，就能准确找到对的人。",
    "Leute, die du kennen könntest":"People you may know|Personnes que tu pourrais connaître|Personas que quizá conozcas|Pessoas que talvez conheças|أشخاص قد تعرفهم|ऐसे लोग जिन्हें आप जानते होंगे|你可能认识的人",
    }
    i = s.index('var D={'); j = s.index('\n};', i) + 3
    tmp = '/tmp/claude-0/_d4.js'; open(tmp, 'w', encoding='utf-8').write(s[i:j] + '\nconsole.log(JSON.stringify(Object.keys(D)));')
    have = set(json.loads(subprocess.check_output(['node', tmp])))
    add = ['"%s":"%s",' % (k, v) for k, v in T.items() if k not in have]
    rep('var D={\n', 'var D={\n' + '\n'.join(add) + '\n')
open(p, 'w', encoding='utf-8').write(s); print('ok', p)
