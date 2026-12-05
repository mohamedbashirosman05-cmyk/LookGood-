# Übersetzungen in D einfügen: python3 add_trans.py <LookGood.html> <trans.json>  (json: {"Deutsch": "en|fr|es|pt|ar|hi|zh"})
import sys, json, subprocess
p = sys.argv[1]; s = open(p, encoding='utf-8').read(); T = json.load(open(sys.argv[2], encoding='utf-8'))
i = s.index('var D={'); j = s.index('\n};', i) + 3
tmp = '/tmp/claude-0/_dk.js'; open(tmp, 'w', encoding='utf-8').write(s[i:j] + '\nconsole.log(JSON.stringify(Object.keys(D)));')
have = set(json.loads(subprocess.check_output(['node', tmp])))
add = []
for k, v in T.items():
    assert len(v.split('|')) == 7, k
    if k not in have: add.append(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v, ensure_ascii=False) + ',')
s = s.replace('var D={\n', 'var D={\n' + '\n'.join(add) + ('\n' if add else ''), 1)
open(p, 'w', encoding='utf-8').write(s); print('added', len(add))
