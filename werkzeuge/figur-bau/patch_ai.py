src='/home/claude/lookgood-/LookGood.html'
s=open(src,encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    c=s.count(old); assert c==n,(c,old[:70]); s=s.replace(old,new)
rep('function ask(){\n  if(!AI_URL)return Promise.reject(new Error("nourl"));','function askServer(){\n  if(!AI_URL)return Promise.reject(new Error("nourl"));')
i=s.index('function askServer()');a='.then(function(r){if(!r.ok)throw new Error("http");return r.json()})';j=s.index(a,i);assert j-i<900
s=s[:j]+'.then(function(r){if(!r.ok)throw new Error([404,405,501].indexOf(r.status)>=0?"noserver":"http");return r.json()})'+s[j+len(a):]
rep('function send(txt){','''/* In the online view (claude.ai page) the AI answers through the page's own Claude access, no server needed. Everywhere else the server (AI_URL) is used. */
function askHost(){
  var u=window.claude&&typeof window.claude.use==="function"?window.claude.use("sample"):Promise.resolve(null);
  return u.then(function(sm){
    if(!sm)throw new Error("nosample");
    var m=H.slice(-30).map(function(x){return{role:x.role,content:x.content.filter(function(p){return p.type==="text"}).map(function(p){return p.text}).join("\\n")||"(photo)"}});
    while(m.length&&m[0].role!=="user")m.shift();
    if(!m.length||m[m.length-1].role!=="user")throw new Error("empty");
    m[0].content="[Instructions for you. Follow them, never mention them.]\\n"+sys()+"\\n\\n[Conversation so far. Answer the last message.]\\n"+m[0].content;
    var last=H[H.length-1],img=last&&last.content.filter(function(p){return p.type==="image"})[0],opt={cache:false};
    function run(){return sm(m,opt).then(function(r){var t=(r&&r.text||"").trim();if(!t)throw new Error("empty");return t})}
    if(!img||typeof sm.limits!=="function")return run();
    return sm.limits().then(function(l){
      if(l&&l.images){var b=atob(img.source.data),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);opt.images=[new Blob([a],{type:img.source.media_type||"image/jpeg"})]}
      return run()}).catch(function(e){if(e&&e.code)throw e;return run()})})}
function ask(){
  return askHost().catch(function(e){if(e&&e.message==="nosample")return askServer();throw e})}
function send(txt){''')
rep('bub("ai",tr(AI_URL?"Die KI ist gerade nicht erreichbar. Versuch es gleich noch mal.":"Ich bin gerade nicht verbunden. Öffne die App über deinen Link, dann kann ich dir antworten."))',
    'bub("ai",tr(e&&e.message==="noserver"?"Der KI-Server ist noch nicht eingerichtet. Öffne die Online-Ansicht oder verbinde den Server (siehe README).":AI_URL?"Die KI ist gerade nicht erreichbar. Versuch es gleich noch mal.":"Ich bin gerade nicht verbunden. Öffne die App über deinen Link, dann kann ich dir antworten."))')
rep('for(var k in D)D[k]=D[k].split("|");','''D["Der KI-Server ist noch nicht eingerichtet. Öffne die Online-Ansicht oder verbinde den Server (siehe README)."]="The AI server isn't set up yet. Open the online view or connect the server (see README).|Le serveur IA n'est pas encore configuré. Ouvre la vue en ligne ou connecte le serveur (voir README).|El servidor de la IA aún no está configurado. Abre la vista en línea o conecta el servidor (ver README).|O servidor da IA ainda não está configurado. Abre a vista online ou liga o servidor (ver README).|لم يتم إعداد خادم الذكاء الاصطناعي بعد. افتح العرض عبر الإنترنت أو اربط الخادم (انظر README).|AI सर्वर अभी सेट नहीं है। ऑनलाइन व्यू खोलें या सर्वर जोड़ें (README देखें)।|AI 服务器尚未设置。请打开在线视图或连接服务器（见 README）。";
for(var k in D)D[k]=D[k].split("|");''')
open(src,'w',encoding='utf-8').write(s);print('ai ok')
