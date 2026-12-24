#!/usr/bin/env python3
"""Prüft: Hat jeder sichtbare deutsche Text in den v4-Dateien eine Übersetzung in D?
Aufruf: python3 werkzeuge/v4/check_tr.py   (nach patch_v4.py)"""
import re, os, glob, json, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
app = open(os.path.join(ROOT, 'LookGood.html'), encoding='utf-8').read()
keys = set()
i = app.index('var D={'); j = app.index('for(var k in D)D[k]=D[k].split("|");')
blk = app[i:j]
for m in re.finditer(r'^"((?:[^"\\]|\\.)*)":"', blk, re.M): keys.add(json.loads('"' + m.group(1) + '"'))
for m in re.finditer(r'D\["((?:[^"\\]|\\.)*)"\]=', blk): keys.add(json.loads('"' + m.group(1) + '"'))
def lits(src):
    out = []; k = 0; n = len(src)
    while k < n:
        c = src[k]
        if c == '/' and src[k+1:k+2] == '/': k = src.find('\n', k); k = n if k < 0 else k; continue
        if c == '/' and src[k+1:k+2] == '*': k = src.find('*/', k+2) + 2; continue
        if c == '/':
            p = k - 1
            while p >= 0 and src[p] in ' \t\n': p -= 1
            if p < 0 or src[p] in '(,=:[!&|?{};+' or src[max(0,p-5):p+1] == 'return':
                e = k + 1; cls = False
                while e < n and src[e] != '\n':
                    ch = src[e]
                    if ch == '\\': e += 2; continue
                    if ch == '[': cls = True
                    elif ch == ']': cls = False
                    elif ch == '/' and not cls: break
                    e += 1
                k = e + 1; continue
        if c in '"\'':
            e = k + 1; b = ''
            while e < n and src[e] != c:
                if src[e] == '\\': b += src[e+1]; e += 2
                else: b += src[e]; e += 1
            out.append(b); k = e + 1; continue
        if c == '`': e = src.find('`', k+1); k = e + 1; continue
        k += 1
    return out
UMLAUT = re.compile('[äöüßÄÖÜ„“…–]')
def ui(t):
    if not t or len(t) < 2 or not re.search('[A-Za-zÄÖÜäöü]', t): return False
    if re.search(r'[<>{};=\\]|^[.#/]|https?:|^[a-z0-9_.\-]+$|^[a-z]+[A-Z]\w*$|\(|\)', t): return False
    if re.match(r'^[A-Z]{2,4}$', t) or re.match(r'^[Mm][0-9]', t): return False
    if re.match(r'^(data:|image/|video/|audio/|application/|[a-z]+:)', t): return False
    if re.match(r'^[a-z0-9\- ]+$', t): return False
    return t[0].isupper() or UMLAUT.search(t) or ' ' in t
skip = set(json.load(open(os.path.join(HERE, 'skip_tr.json'), encoding='utf-8'))) if os.path.exists(os.path.join(HERE, 'skip_tr.json')) else set()
miss = []
for f in sorted(glob.glob(os.path.join(HERE, 'v4_*.js'))):
    src = re.sub(r'/\*notr\*/.*?/\*/notr\*/', '', open(f, encoding='utf-8').read(), flags=re.S)
    for t in lits(src):
        if ui(t) and t not in keys and t not in skip and t not in miss: miss.append(t)
print(json.dumps(miss, ensure_ascii=False, indent=0))
print(len(miss), 'fehlen', file=sys.stderr)
# Doppelte Funktionsnamen: eine zweite „function x(“ überschreibt still die alte (so ging am 24.12. sendCode kaputt)
dup = []
for f in sorted(glob.glob(os.path.join(HERE, 'v4_*.js'))):
    for n in re.findall(r'^function (\w+)\(', open(f, encoding='utf-8').read(), re.M):
        if len(re.findall(r'function ' + n + r'\(', app)) > 1 and n not in dup: dup.append(n)
print('DOPPELTE FUNKTIONEN:', dup if dup else 'keine', file=sys.stderr)
