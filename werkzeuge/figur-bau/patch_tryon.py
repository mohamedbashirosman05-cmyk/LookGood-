# Garderobe: Foto-Charaktere + Anprobe statt 3D-Figur (5.12.2026)
# Aufruf: python3 patch_tryon.py <LookGood.html> <chars_emb.json> <green_emb.json>
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
src, emb = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    assert n == cnt, (n, old[:140])
    s = s.replace(old, new)

def cut_script(marker):
    global s
    a = s.index('<script>' + marker)
    b = s.index('</script>', a) + len('</script>')
    if s[b:b+1] == '\n': b += 1
    s = s[:a] + s[b:]

# 1) 3D-Motor und 3D-Figuren entfernen (die App wird dadurch viel kleiner)
cut_script('/* three.js r149')
cut_script('/* Realistische Figuren: MakeHuman')

# 2) die 12 Foto-Charaktere einbetten
chars = json.load(open(emb))
gr = json.load(open(sys.argv[3]))
rep('<script>\n(function(){', '<script>/* LOOK GOOD Foto-Charaktere (mit Google Gemini erstellt): normal, vor Grün (zum Freistellen), Straßen-Hintergrund */\nwindow.LG_CHARS=' + json.dumps(chars) + ';\nwindow.LG_CHARS_G=' + json.dumps(gr['g']) + ';\nwindow.LG_BG_STREET=' + json.dumps(gr['street']) + ';\n</script>\n<script>\n(function(){')

# 3) Aussehen
css = open(HERE + '/tryon.css', encoding='utf-8').read()
i = s.rindex('</style>'); s = s[:i] + css + s[i:]

# 4) Code
js = open(HERE + '/tryon_client.js', encoding='utf-8').read()
rep('/* ---- Figur gestalten ---- */', js + '/* ---- Figur gestalten ---- */')

# 5) Garderobe öffnen: Foto statt 3D; beim ersten Mal Charakter wählen
a = s.index('function wdTab(k){var v=V;if(k!=="wardrobe"){if(v)v.stop();return}')
b = s.index('\ndocument.addEventListener("visibilitychange",function(){var v=V;', a)
s = s[:a] + '''function wdTab(k){if(k!=="wardrobe"){if(VIEW.vid)VIEW.vid.pause();var bv=document.querySelector(".wbgl video");if(bv)bv.pause();return}
  var bv2=document.querySelector(".wbgl video");if(bv2){var pp=bv2.play();if(pp&&pp.catch)pp.catch(function(){})}
  if(!W3D){W3D=true;wdLoad().then(function(){wdOutfit();wdPhotoShow();if(!prof.char&&!ls("lg_charasked")){ls("lg_charasked",1);setTimeout(function(){if(cur==="wardrobe")chrSheet(true)},400)}});return}
  wdPhotoShow()}''' + s[b:]
rep('''function saveFit(){ls("lg_outfit",WD.fit);wdOutfit();var v=v3();if(v)v.setOutfit(fitItems())}''',
    '''function saveFit(){ls("lg_outfit",WD.fit);wdOutfit();wdPhotoShow()}''')

# 5b) Neues Teil speichern: beim Schnell-Anprobieren Blatt schließen und gleich anziehen
rep('''WD.items.push(it);WD.fit[slotOf(it)]=it.id;saveFit();wsub="Alle";catSheet(k,true);say("Gespeichert und angezogen")};''',
    '''WD.items.push(it);WD.fit[slotOf(it)]=it.id;saveFit();wsub="Alle";
    if(TRY.auto){TRY.auto=false;closeSheet();if(cur!=="wardrobe")showTab("wardrobe");tGet(tryKey()).then(function(x){if(!x)tryOn()})}else{catSheet(k,true);say("Gespeichert und angezogen")}};''')
rep('''function catSheet(k,keepSub){''', '''function catSheet(k,keepSub){TRY.auto=false;''')
# 6) „Mehr“: Charakter wechseln statt Mann/Frau und Hintergrund
rep('''function wdMore(){var fm=curAv().sex==="f";menu("Mehr","",[{t:fm?"Figur: Mann zeigen":"Figur: Frau zeigen",fn:function(){prof.fig=fm?"m":"f";saveProf();var v=v3();if(v)v.setAvatar(curAv())}},{t:tr("Meine Looks")+" ("+WD.looks.length+")",fn:looksSheet},
  {t:prof.wbg==="studio"?"Hintergrund: Straße mit Wetter":"Hintergrund: Studio",fn:function(){prof.wbg=prof.wbg==="studio"?"":"studio";saveProf();wdWeather()}}])}''',
    '''function wdMore(){menu("Mehr","",[{t:"Charakter wechseln",fn:function(){chrSheet(false)}},{t:"Hintergrund",fn:bgSheet},{t:tr("Meine Looks")+" ("+WD.looks.length+")",fn:looksSheet}])}''')

# 7) Abmelden / Konto löschen: gemerkte Anproben vom Gerät entfernen
rep('var go=function(){SYNC_OFF=true;', 'var go=function(){SYNC_OFF=true;tClear();')
rep('(u?dropAcc(u):Promise.resolve()).then(wipe)', '(tClear(),u?dropAcc(u):Promise.resolve()).then(wipe)')

# 8) Outfit im Chat teilen: wenn das Outfit schon angezogen wurde, das Foto statt der Collage schicken
rep('function soOutfit(){if(!CH.u)return;wdLoad().then(function(){',
    '''function soOutfit(){if(!CH.u)return;wdLoad().then(function(){return tGet(tryKey())}).then(function(ti){if(ti)return soOutfitPhoto(ti);soOutfitCollage()})}
function soOutfitPhoto(src){var im=new Image();im.onload=function(){var W=720,H=Math.round(W*im.height/im.width),c=document.createElement("canvas");c.width=W;c.height=H;c.getContext("2d").drawImage(im,0,0,W,H);
  var L=tryItems(),wx=soWxOk()?{city:$("cName").textContent,temp:$("cTemp").textContent.replace("°","")}:{};soSendMedia("outfit",c.toDataURL("image/jpeg",.86),{names:L.map(function(it){return it.name||it.sub||""}),city:wx.city||"",temp:wx.temp||""})};im.src=src}
function soOutfitCollage(){wdLoad().then(function(){''')

# 9) Übersetzungen
T = {
"Anziehen":"Try on|Essayer|Probar|Experimentar|جرّب|पहनकर देखें|试穿",
"Wird angezogen …":"Dressing up …|Essayage …|Vistiendo …|A vestir …|جارٍ التلبيس …|पहनाया जा रहा है …|正在试穿 …",
"Fertig angezogen":"All dressed|C'est prêt|Listo|Pronto|تم التلبيس|तैयार|试穿完成",
"Charakter wechseln":"Change character|Changer de personnage|Cambiar personaje|Mudar personagem|تغيير الشخصية|किरदार बदलें|更换角色",
"Wähle deinen Charakter":"Choose your character|Choisis ton personnage|Elige tu personaje|Escolhe a tua personagem|اختر شخصيتك|अपना किरदार चुनें|选择你的角色",
"Ihm wird deine Kleidung angezogen. Du kannst ihn jederzeit wechseln.":"Your clothes are put on this character. You can change it any time.|Tes vêtements seront essayés sur ce personnage. Tu peux le changer à tout moment.|Tu ropa se le pondrá a este personaje. Puedes cambiarlo cuando quieras.|A tua roupa é vestida nesta personagem. Podes mudá-la quando quiseres.|ستُلبَس ملابسك لهذه الشخصية. يمكنك تغييرها في أي وقت.|आपके कपड़े इसी किरदार को पहनाए जाएँगे। आप इसे कभी भी बदल सकते हैं।|你的衣服会穿在这个角色身上，随时可以更换。",
"Frauen":"Women|Femmes|Mujeres|Mulheres|نساء|महिलाएँ|女性",
"Männer":"Men|Hommes|Hombres|Homens|رجال|पुरुष|男性",
"Später":"Later|Plus tard|Más tarde|Mais tarde|لاحقًا|बाद में|稍后",
"Anziehen braucht den Server":"Trying on needs the server|L'essayage nécessite le serveur|Probarse requiere el servidor|Experimentar precisa do servidor|التجربة تحتاج إلى الخادم|पहनकर देखने के लिए सर्वर चाहिए|试穿需要服务器",
"Die KI zieht deinem Charakter deine Kleidung über den LOOK GOOD Server an. Öffne die App über deinen Online-Link und melde dich an.":"The AI dresses your character via the LOOK GOOD server. Open the app from your online link and sign in.|L'IA habille ton personnage via le serveur LOOK GOOD. Ouvre l'app depuis ton lien en ligne et connecte-toi.|La IA viste a tu personaje a través del servidor de LOOK GOOD. Abre la app desde tu enlace online e inicia sesión.|A IA veste a tua personagem através do servidor LOOK GOOD. Abre a app pelo teu link online e inicia sessão.|يُلبس الذكاء الاصطناعي شخصيتك عبر خادم LOOK GOOD. افتح التطبيق من رابطك وسجّل الدخول.|AI आपके किरदार को LOOK GOOD सर्वर के ज़रिए कपड़े पहनाता है। अपने ऑनलाइन लिंक से ऐप खोलें और साइन इन करें।|AI 通过 LOOK GOOD 服务器为你的角色试穿。请通过你的在线链接打开应用并登录。",
"Anprobe noch nicht eingerichtet":"Try-on not set up yet|Essayage pas encore configuré|La prueba aún no está configurada|A prova ainda não está configurada|التجربة غير مُعدّة بعد|ट्राई-ऑन अभी सेट नहीं है|试穿尚未设置",
"Auf dem Server fehlt noch der Google-Schlüssel. Sobald er eingetragen ist, funktioniert das Anziehen.":"The Google key is still missing on the server. As soon as it's added, trying on works.|La clé Google manque encore sur le serveur. Dès qu'elle est ajoutée, l'essayage fonctionne.|Aún falta la clave de Google en el servidor. En cuanto se añada, funcionará.|Ainda falta a chave da Google no servidor. Assim que for adicionada, funciona.|مفتاح Google غير موجود على الخادم بعد. بمجرد إضافته ستعمل التجربة.|सर्वर पर Google की कुंजी अभी नहीं है। जोड़ते ही ट्राई-ऑन चलेगा।|服务器上还缺少 Google 密钥，添加后即可试穿。",
"Auf dem Server fehlt noch der Google-Schlüssel.":"The Google key is still missing on the server.|La clé Google manque encore sur le serveur.|Aún falta la clave de Google en el servidor.|Ainda falta a chave da Google no servidor.|مفتاح Google غير موجود على الخادم بعد.|सर्वर पर Google की कुंजी अभी नहीं है।|服务器上还缺少 Google 密钥。",
"Melde dich zuerst an.":"Please sign in first.|Connecte-toi d'abord.|Inicia sesión primero.|Inicia sessão primeiro.|سجّل الدخول أولاً.|पहले साइन इन करें।|请先登录。",
"Du hast heute schon viele Outfits anprobiert. Morgen geht es weiter.":"You've tried on a lot of outfits today. More tomorrow.|Tu as déjà essayé beaucoup de tenues aujourd'hui. On continue demain.|Hoy ya has probado muchos outfits. Mañana más.|Hoje já experimentaste muitos outfits. Amanhã há mais.|جرّبت إطلالات كثيرة اليوم. نكمل غدًا.|आज आपने बहुत से आउटफ़िट आज़मा लिए। कल फिर।|今天你已经试穿了很多套，明天继续。",
"Die KI ist gerade ausgelastet. Versuch es gleich noch mal.":"The AI is busy right now. Please try again in a moment.|L'IA est occupée. Réessaie dans un instant.|La IA está ocupada. Inténtalo de nuevo en un momento.|A IA está ocupada. Tenta de novo daqui a pouco.|الذكاء الاصطناعي مشغول الآن. حاول بعد قليل.|AI अभी व्यस्त है। थोड़ी देर में फिर कोशिश करें।|AI 正忙，请稍后再试。",
"360° ansehen":"View 360°|Voir en 360°|Ver en 360°|Ver em 360°|عرض 360°|360° देखें|360° 查看",
"360° wird erstellt … etwa 30 Sekunden":"Creating 360° … about 30 seconds|Création du 360° … environ 30 secondes|Creando 360° … unos 30 segundos|A criar 360° … cerca de 30 segundos|جارٍ إنشاء 360° … نحو 30 ثانية|360° बन रहा है … लगभग 30 सेकंड|正在生成 360° …约 30 秒",
"Wischen zum Drehen":"Swipe to turn|Glisse pour tourner|Desliza para girar|Desliza para rodar|اسحب للتدوير|घुमाने के लिए स्वाइप करें|滑动旋转",
"Noch einmal drehen":"Turn again|Tourner encore|Girar otra vez|Rodar outra vez|تدوير مرة أخرى|फिर से घुमाएँ|再转一次",
"Wird freigestellt …":"Cutting out …|Détourage …|Recortando …|A recortar …|جارٍ الاقتطاع …|अलग किया जा रहा है …|正在抠图 …",
"360° braucht den Server":"360° needs the server|Le 360° nécessite le serveur|El 360° necesita el servidor|O 360° precisa do servidor|360° يحتاج إلى الخادم|360° के लिए सर्वर चाहिए|360° 需要服务器",
"Das Dreh-Video macht die Google-KI über deinen LOOK GOOD Server. Öffne die App über deinen Online-Link und melde dich an.":"The Google AI creates the turning video via your LOOK GOOD server. Open the app from your online link and sign in.|L'IA de Google crée la vidéo de rotation via ton serveur LOOK GOOD. Ouvre l'app depuis ton lien en ligne et connecte-toi.|La IA de Google crea el vídeo giratorio a través de tu servidor LOOK GOOD. Abre la app desde tu enlace online e inicia sesión.|A IA da Google cria o vídeo de rotação através do teu servidor LOOK GOOD. Abre a app pelo teu link online e inicia sessão.|يصنع ذكاء Google فيديو الدوران عبر خادم LOOK GOOD. افتح التطبيق من رابطك وسجّل الدخول.|घूमने वाला वीडियो Google AI आपके LOOK GOOD सर्वर से बनाता है। अपने ऑनलाइन लिंक से ऐप खोलें और साइन इन करें।|旋转视频由 Google AI 通过你的 LOOK GOOD 服务器生成。请通过在线链接打开应用并登录。",
"Für heute sind keine weiteren 360°-Videos mehr möglich. Morgen geht es weiter.":"No more 360° videos possible today. More tomorrow.|Plus de vidéos 360° possibles aujourd'hui. On continue demain.|Hoy no se pueden hacer más vídeos 360°. Mañana más.|Hoje já não são possíveis mais vídeos 360°. Amanhã há mais.|لا يمكن إنشاء المزيد من فيديوهات 360° اليوم. نكمل غدًا.|आज और 360° वीडियो नहीं बन सकते। कल फिर।|今天无法再生成 360° 视频，明天继续。",
"Zieh das Outfit zuerst an.":"Try the outfit on first.|Essaie d'abord la tenue.|Pruébate primero el outfit.|Experimenta primeiro o outfit.|جرّب الإطلالة أولاً.|पहले आउटफ़िट पहनकर देखें।|请先试穿这套穿搭。",
"Das 360°-Video hat nicht geklappt. Versuch es noch mal.":"The 360° video didn't work. Please try again.|La vidéo 360° n'a pas fonctionné. Réessaie.|El vídeo 360° no funcionó. Inténtalo de nuevo.|O vídeo 360° não resultou. Tenta de novo.|لم ينجح فيديو 360°. حاول مرة أخرى.|360° वीडियो नहीं बन पाया। फिर कोशिश करें।|360° 视频生成失败，请重试。",
"Teil fotografieren und anprobieren":"Photograph an item and try it on|Photographier une pièce et l'essayer|Fotografiar una prenda y probarla|Fotografar uma peça e experimentar|صوّر قطعة وجرّبها|कपड़ा फ़ोटो करें और पहनकर देखें|拍下单品并试穿",
"Teil anprobieren":"Try on an item|Essayer une pièce|Probar una prenda|Experimentar uma peça|جرّب قطعة|कपड़ा पहनकर देखें|试穿单品",
"Was möchtest du anprobieren? Fotografiere das Teil danach von vorne.":"What do you want to try on? Then photograph the item from the front.|Que veux-tu essayer ? Photographie ensuite la pièce de face.|¿Qué quieres probarte? Luego fotografía la prenda de frente.|O que queres experimentar? Depois fotografa a peça de frente.|ماذا تريد أن تجرّب؟ ثم صوّر القطعة من الأمام.|आप क्या पहनकर देखना चाहते हैं? फिर कपड़े की सामने से फ़ोटो लें।|你想试穿什么？然后从正面拍下这件单品。",
"Oberteil":"Top|Haut|Parte de arriba|Parte de cima|قطعة علوية|टॉप|上衣",
"Jacke":"Jacket|Veste|Chaqueta|Casaco|سترة|जैकेट|夹克",
"Hose":"Trousers|Pantalon|Pantalón|Calças|بنطال|पैंट|裤子",
"Accessoire":"Accessory|Accessoire|Accesorio|Acessório|إكسسوار|एक्सेसरी|配饰",
"Hintergrund":"Background|Arrière-plan|Fondo|Fundo|الخلفية|बैकग्राउंड|背景",
"Stell deinen Charakter vor einen Hintergrund – auch vor deine eigene Straße.":"Place your character in front of a background – even your own street.|Place ton personnage devant un arrière-plan – même ta propre rue.|Pon a tu personaje delante de un fondo, incluso de tu propia calle.|Coloca a tua personagem à frente de um fundo – até da tua própria rua.|ضع شخصيتك أمام خلفية – حتى شارعك أنت.|अपने किरदार को किसी बैकग्राउंड के सामने रखें – अपनी गली के सामने भी।|把你的角色放在一个背景前——甚至是你自己的街道。",
"Studio":"Studio|Studio|Estudio|Estúdio|استوديو|स्टूडियो|摄影棚",
"Straße":"Street|Rue|Calle|Rua|شارع|सड़क|街道",
"Eigenes Foto":"Own photo|Ma photo|Foto propia|Foto própria|صورتي|अपनी फ़ोटो|自己的照片",
"Eigenes Video":"Own video|Ma vidéo|Vídeo propio|Vídeo próprio|فيديوي|अपना वीडियो|自己的视频",
"Eigener Hintergrund":"Your own background|Ton arrière-plan|Tu propio fondo|O teu próprio fundo|خلفيتك الخاصة|अपना बैकग्राउंड|自己的背景",
"Fotografiere zum Beispiel deine Straße – hochkant und bei gutem Licht.":"For example, photograph your street – upright and in good light.|Photographie par exemple ta rue – à la verticale et avec une bonne lumière.|Fotografía por ejemplo tu calle, en vertical y con buena luz.|Fotografa, por exemplo, a tua rua – na vertical e com boa luz.|صوّر شارعك مثلاً – بشكل عمودي وبإضاءة جيدة.|जैसे अपनी गली की फ़ोटो लें – खड़ी और अच्छी रोशनी में।|比如拍下你的街道——竖拍，光线要好。",
"Das Video ist zu groß. Nimm ein kürzeres auf (unter 15 Sekunden).":"The video is too large. Record a shorter one (under 15 seconds).|La vidéo est trop lourde. Filme-en une plus courte (moins de 15 secondes).|El vídeo es demasiado grande. Graba uno más corto (menos de 15 segundos).|O vídeo é demasiado grande. Grava um mais curto (menos de 15 segundos).|الفيديو كبير جدًا. صوّر فيديو أقصر (أقل من 15 ثانية).|वीडियो बहुत बड़ा है। छोटा वीडियो (15 सेकंड से कम) रिकॉर्ड करें।|视频太大，请拍摄更短的（15 秒以内）。",
"Das Anziehen hat nicht geklappt. Versuch es noch mal.":"Trying on didn't work. Please try again.|L'essayage n'a pas fonctionné. Réessaie.|No funcionó. Inténtalo de nuevo.|Não resultou. Tenta de novo.|لم تنجح التجربة. حاول مرة أخرى.|ट्राई-ऑन नहीं हो पाया। फिर कोशिश करें।|试穿失败，请重试。",
}
sys.path.insert(0, HERE)
i = s.index('var D={'); j = s.index('\n};', i) + 3
tmp = '/tmp/claude-0/_d3.js' if os.path.isdir('/tmp/claude-0') else '/tmp/_d3.js'
open(tmp, 'w', encoding='utf-8').write(s[i:j] + '\nconsole.log(JSON.stringify(Object.keys(D)));')
have = set(json.loads(subprocess.check_output(['node', tmp])))
add = ['"%s":"%s",' % (k, v.replace('"', '\\"')) for k, v in T.items() if k not in have]
for k, v in T.items(): assert len(v.split('|')) == 7, k
rep('var D={\n', 'var D={\n' + '\n'.join(add) + '\n')
open(src, 'w', encoding='utf-8').write(s)
print('ok', len(s), 'translations', len(add))
