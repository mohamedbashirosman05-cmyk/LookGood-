src='/home/claude/lookgood-/LookGood.html'
s=open(src,encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    c=s.count(old); assert c==n,(c,old[:70]); s=s.replace(old,new)
# Gender: exactly four choices -> Man, Woman, Non-binary, Prefer not to say
rep('var GEN=["Männlich","Weiblich","Nicht-binär","Trans Mann","Trans Frau"];','var GEN=["Männlich","Weiblich","Nicht-binär"];')
rep('<button type="button" data-v="Nicht-binär">Nicht-binär</button><button type="button" data-v="Trans Mann">Trans Mann</button><button type="button" data-v="Trans Frau">Trans Frau</button></div>','<button type="button" data-v="Nicht-binär">Nicht-binär</button></div>')
rep('"Männlich":"Male|','"Männlich":"Man|')
rep('"Weiblich":"Female|','"Weiblich":"Woman|')
rep('<html lang="de">','<html lang="en">')
open(src,'w',encoding='utf-8').write(s);print('ok')

# Everything English at first start: missing translations (screen-reader labels, example e-mail)
s=open(src,encoding='utf-8').read()
add='''D["du@beispiel.de"]="you@example.com|vous@exemple.fr|tu@ejemplo.com|tu@exemplo.pt|you@example.com|you@example.com|you@example.com";
D["Willkommen"]="Welcome|Bienvenue|Bienvenido|Bem-vindo|مرحبًا|स्वागत है|欢迎";
D["Über dich"]="About you|À propos de toi|Sobre ti|Sobre ti|عنك|आपके बारे में|关于你";
D["Profil"]="Profile|Profil|Perfil|Perfil|الملف الشخصي|प्रोफ़ाइल|个人资料";
D["Look Good wird gestartet"]="Look Good is starting|Look Good démarre|Look Good se está iniciando|O Look Good está a iniciar|يتم تشغيل Look Good|Look Good शुरू हो रहा है|Look Good 正在启动";
D["Hier sprichst du bald mit deinem Stylisten."]="You'll soon chat with your stylist here.|Tu parleras bientôt à ton styliste ici.|Pronto hablarás aquí con tu estilista.|Em breve vais falar aqui com o teu estilista.|ستتحدث هنا قريبًا مع مصمّمك.|यहाँ जल्द ही आप अपने स्टाइलिस्ट से बात करेंगे।|你很快就能在这里与造型师聊天。";
'''
a='for(var k in D)D[k]=D[k].split("|");'
assert s.count(a)==1
s=s.replace(a,add+a)
open(src,'w',encoding='utf-8').write(s);print('ok2')
