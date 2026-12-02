# Freunde, Chat, Flash (Server) in die App einbauen. Basis: aktuelle LookGood.html (nach patch_ai.py).
import re,glob,json,os
HERE=os.path.dirname(os.path.abspath(__file__))
src='/home/claude/lookgood-/LookGood.html'
s=open(src,encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    c=s.count(old); assert c==n,(c,old[:80]); s=s.replace(old,new)
# 1) CSS: alte, geprüfte Teile + neue Regeln
css=open(HERE+'/social.css',encoding='utf-8').read()
i=css.index('/* ---- LOOK-GOOD-Stil')
head,tail=css[:i],css[i:]
for bad in ['.savi{background:var(--card)!important;','.savi.ph{','.sav.ring{','.sav.ring.new{','.sav.ring.seen{']:
    tail='\n'.join(l for l in tail.split('\n') if not l.startswith(bad))
tail=tail.replace('.tab.flash .fb{background:var(--ink);box-shadow:0 6px 16px rgba(36,26,56,.22)}\n.tab.flash .fb svg{stroke:var(--bg)}','')
tail=tail.replace('.cround.cam{background:var(--ink);color:var(--bg)}','')
extra=open(HERE+'/freunde.css',encoding='utf-8').read()
rep('</style>','\n'+head+tail+'\n'+extra+'\n</style>')
# 2) Leiste: Home · Garderobe · Flash · Chat · AI
a=s.index('<button class="tab" id="t-friends"');b=s.index('</nav>',a)
s=s[:a]+'''<button class="tab flash" id="t-flash" type="button" aria-label="Flash"><span class="fb"><svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span><span>Flash</span></button>
    <button class="tab" id="t-friends" role="tab" type="button"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/></svg>Chat<span class="tbadge hidden" id="sbadge"></span></button>
    <button class="tab" id="t-chat" role="tab" type="button"><svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>AI</button>
      '''+s[b:]
rep('<section id="v-chat" class="view hidden noswipe">','<section id="v-friends" class="view hidden social"></section>\n    <section id="v-chat" class="view hidden noswipe">')
rep('function emptyViews(){["friends"].forEach(','function emptyViews(){[].forEach(')
rep('chatTab(k);wdTab(k)}','chatTab(k);wdTab(k);socTab(k)}')
rep('emptyViews();paintProf();chatRefresh();wdLang();','emptyViews();socLang();paintProf();chatRefresh();wdLang();')
# 3) Code
js=open(HERE+'/freunde.js',encoding='utf-8').read()
rep('\napplyLang();\n})();\n</script>','\n'+js+'\napplyLang();\n})();\n</script>')
# 4) Übersetzungen
T={}
for f in sorted(glob.glob(HERE+'/patch_tr*.py'))+[HERE+'/trans_chat.py']:
    if not os.path.exists(f): continue
    t=open(f,encoding='utf-8').read()
    for m in re.finditer(r'"((?:[^"\\\n]|\\.)+)":"((?:[^"\\\n]|\\.)*\|(?:[^"\\\n]|\\.)*)"',t):
        if m.group(2).count('|')==6: T[m.group(1)]=m.group(2)
import subprocess
def node_json(code_path,*args): return json.loads(subprocess.check_output(['node',code_path,*args]))
tmp='/tmp/_d.js'; i=s.index('var D={'); j=s.index('\n};',i)+3
open(tmp,'w',encoding='utf-8').write(s[i:j]+'\nconsole.log(JSON.stringify(Object.keys(D)));')
have=set(node_json(tmp))
open('/tmp/_js.js','w',encoding='utf-8').write(js)
lits=set(node_json(HERE+'/lits.js','/tmp/_js.js'))
need=[k for k in lits if k not in have]
add=[];missing=[]
for k in sorted(need):
    if k in T: add.append('"%s":"%s",'%(k,T[k]))
if add: rep('var D={\n','var D={\n'+'\n'.join(add)+'\n')
open('/tmp/lits.json','w').write(json.dumps(sorted(k for k in need if k not in T),ensure_ascii=False,indent=0))
open(src,'w',encoding='utf-8').write(s)
print('ok, translations added from old files:',len(add))
