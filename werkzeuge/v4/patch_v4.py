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

# ---------- 4) CSS + JS anhängen ----------
css = ''.join(open(f, encoding='utf-8').read() + '\n' for f in sorted(glob.glob(os.path.join(HERE, 'v4_*.css'))))
must('</style>', css + '</style>')
js = ''.join(open(f, encoding='utf-8').read() + '\n' for f in sorted(glob.glob(os.path.join(HERE, 'v4_*.js'))))
must('\napplyLang();\n})();\n</script>', '\n/* ===== LOOK GOOD v4 (24.12.2026) ===== */\n' + js + '\napplyLang();\n})();\n</script>')

# ---------- 5) Markenname überall gleich ----------
s = s.replace('L<span class="o">oo</span>k G<span class="o">oo</span>d', 'L<span class="o">OO</span>K G<span class="o">OO</span>D')
s = s.replace('Look Good', 'LOOK GOOD')

for out in ['LookGood.html', 'index.html', 'server/index.html']:
    open(os.path.join(ROOT, out), 'w', encoding='utf-8').write(s)
print('OK', len(s), 'Zeichen,', len(T), 'neue Übersetzungen')
