#!/usr/bin/env python3
"""LOOK GOOD v4 (24.12.2026): baut die App aus dem Stand d62987e + den v4-Dateien.

Aufruf (im Repo-Ordner):  python3 werkzeuge/v4/patch_v4.py
Eingabe:  git d62987e:LookGood.html (App vor v4) und 8973884^:LookGood.html (Figuren-Fotos im T-Shirt)
Ausgabe:  LookGood.html, index.html, server/index.html

Bausteine in diesem Ordner:
  v4_*.css        → vor </style> angehängt (Reihenfolge nach Dateiname)
  v4_*.js         → ans Ende des Haupt-Skripts (in derselben Funktion, vor applyLang())
  tr_*.json       → Übersetzungen {"deutscher Text": ["en","fr","es","pt","ar","hi","zh"]}
  REPL (unten)    → gezielte Ersetzungen im alten Code (jede muss genau einmal passen)
"""
import json, os, re, subprocess, sys, glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))

def git_show(spec):
    return subprocess.check_output(['git', 'show', spec], cwd=ROOT).decode('utf-8')

s = git_show('d62987e:LookGood.html')
pre = git_show('8973884^:LookGood.html')

def must(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit('Ersetzung passt %dx statt %dx: %r' % (n, count, old[:120]))
    s = s.replace(old, new)

# ---------- 1) Figuren: alle 12 im weißen T-Shirt + grauer Hose (Fotos vor v3) ----------
def line_of(src, name):
    i = src.index('window.' + name + '=')
    j = src.index('\n', i)
    return src[i:j]
old_chars = line_of(s, 'LG_CHARS')
must(old_chars, line_of(pre, 'LG_CHARS'))
must('window.LG_LOOK={"m1":2,"w1":2};', 'window.LG_LOOK={};')
# das schwarze Studio wird nicht mehr gebraucht (spart 8 KB)
st = line_of(s, 'LG_BG_STUDIO')
must(st, 'window.LG_BG_STUDIO="";')

# ---------- 2) Ersetzungen im alten Code ----------
exec(open(os.path.join(HERE, 'repl.py'), encoding='utf-8').read())

# ---------- 3) Übersetzungen ----------
T = {}
for f in sorted(glob.glob(os.path.join(HERE, 'tr_*.json'))):
    d = json.load(open(f, encoding='utf-8'))
    for k, v in d.items():
        if not isinstance(v, list) or len(v) != 7 or any(not isinstance(x, str) or not x.strip() for x in v):
            sys.exit('Übersetzung unvollständig in %s: %r' % (os.path.basename(f), k))
        if any('|' in x for x in v):
            sys.exit('Senkrechter Strich in Übersetzung: %r' % k)
        T[k] = v
js_t = ''.join('D[%s]=%s;\n' % (json.dumps(k, ensure_ascii=False), json.dumps('|'.join(v), ensure_ascii=False)) for k, v in T.items())
must('for(var k in D)D[k]=D[k].split("|");', '/* v4-Übersetzungen */\n' + js_t + 'for(var k in D)D[k]=D[k].split("|");')

# ---------- 3b) Kleidungsarten der Welt (types.tsv) ----------
WT = []
for line in open(os.path.join(HERE, 'types.tsv'), encoding='utf-8'):
    line = line.rstrip('\n')
    if not line.strip() or line.startswith('#'): continue
    c = line.split('\t')
    if len(c) != 13: sys.exit('types.tsv: %d Spalten in %r' % (len(c), line[:60]))
    tid, base, icon, de = c[0], c[1], c[2], c[3]
    names = c[3:11]
    alias = [a.strip() for a in c[12].split(',') if a.strip()]
    import unicodedata
    def norm(x):
        x = unicodedata.normalize('NFD', x.lower())
        x = ''.join(ch for ch in x if unicodedata.category(ch) != 'Mn')
        return re.sub(r'\s+', ' ', re.sub(r"[’'`´\-]", '', x)).strip()
    WT.append([tid, base, icon, de, c[11], '|'.join(norm(x) for x in names + alias)])
    if de not in T and ('"%s":"' % de) not in s[:s.index('for(var k in D)D[k]=D[k].split("|");')]:
        T[de] = names[1:]
wt_js = 'var WTYPES=' + json.dumps(WT, ensure_ascii=False) + ';\n'
js_t2 = ''.join('D[%s]=%s;\n' % (json.dumps(k, ensure_ascii=False), json.dumps('|'.join(v), ensure_ascii=False)) for k, v in T.items() if k in [w[3] for w in WT])
must('for(var k in D)D[k]=D[k].split("|");', '/* v4-Kleidungsarten */\n' + js_t2 + 'for(var k in D)D[k]=D[k].split("|");')

# ---------- 4) CSS + JS anhängen ----------
css = ''.join(open(f, encoding='utf-8').read() + '\n' for f in sorted(glob.glob(os.path.join(HERE, 'v4_*.css'))))
must('</style>', css + '</style>')
js = ''.join(open(f, encoding='utf-8').read() + '\n' for f in sorted(glob.glob(os.path.join(HERE, 'v4_*.js'))))
must('\napplyLang();\n})();\n</script>', '\n/* ===== LOOK GOOD v4 (24.12.2026) ===== */\n' + wt_js + js + '\napplyLang();\n})();\n</script>')

# ---------- 5) Markenname überall gleich ----------
s = s.replace('L<span class="o">oo</span>k G<span class="o">oo</span>d', 'L<span class="o">OO</span>K G<span class="o">OO</span>D')
s = s.replace('Look Good', 'LOOK GOOD')

# ---------- 6) Mos Regeln und Rechtstexte auch für den Server (eine Quelle) ----------
def lese(name): return open(os.path.join(HERE, name), encoding='utf-8').read()
regeln = lese('v4_69_moregeln.js')
D8 = {}
blk = s[s.index('var D={'):s.index('for(var k in D)D[k]=D[k].split("|");')]
for m in list(re.finditer(r'^"((?:[^"\\]|\\.)*)":"((?:[^"\\]|\\.)*)"', blk, re.M)) + list(re.finditer(r'D\["((?:[^"\\]|\\.)*)"\]="((?:[^"\\]|\\.)*)"', blk)):
    D8[json.loads('"' + m.group(1) + '"')] = json.loads('"' + m.group(2).replace("\\'", "'") + '"').split('|')
namen = sorted(set(re.findall(r'q\("([^"]+)"\)', regeln)))
fehlt = [n for n in namen if n not in D8]
if fehlt: sys.exit('Knopf-Name für Mo ohne Übersetzung: %r' % fehlt)
kopf = '// Automatisch erzeugt von werkzeuge/v4/patch_v4.py – nicht von Hand ändern.\n"use strict";\n'
SPR = ["Deutsch", "English", "Français", "Español", "Português", "العربية", "हिन्दी", "中文"]
open(os.path.join(ROOT, 'server/mo_regeln.js'), 'w', encoding='utf-8').write(kopf + regeln
    + 'const NAMEN=' + json.dumps({n: [n] + D8[n] for n in namen}, ensure_ascii=False) + ';\nconst SPR=' + json.dumps(SPR, ensure_ascii=False) + ';\n'
    + 'module.exports={SPR,prompt:c=>{const l=Math.max(0,SPR.indexOf(c.lang));return moPrompt(c,s=>"\'"+((NAMEN[s]&&NAMEN[s][l])||s)+"\'")}};\n')
recht = lese('v4_51_legal.js')
i = recht.index('var LEGAL='); j = recht.index('/*/notr*/', i)
open(os.path.join(ROOT, 'server/recht.js'), 'w', encoding='utf-8').write(kopf + recht[i:j].replace('var LEGAL=', 'const LEGAL=', 1).replace('var LEGALPH=', 'const LEGALPH=', 1) + 'module.exports={LEGAL,LEGALPH};\n')

for out in ['LookGood.html', 'index.html', 'server/index.html']:
    open(os.path.join(ROOT, out), 'w', encoding='utf-8').write(s)
print('OK', len(s), 'Zeichen,', len(T), 'neue Übersetzungen')
