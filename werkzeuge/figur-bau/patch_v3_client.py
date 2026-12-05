# App v3 Garderobe (5.12.2026 Nacht): neuer Look (m1, w1), schwarzes Studio, Drehen mit dem Finger, Teil hinzufügen mit KI-Freistellen.
# Aufruf: python3 patch_v3_client.py <LookGood.html> <ordner mit m1_640.webp, w1_640.webp, plate_640.webp>
import sys, os, base64, json, subprocess
p, A = sys.argv[1], sys.argv[2]; H = os.path.dirname(os.path.abspath(__file__))
s = open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
def b64(f): return 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(A, f), 'rb').read()).decode()
# 1) Bilder: m1/w1 im neuen Look, Studio-Hintergrund, Liste der neuen Charaktere
i = s.index('window.LG_CHARS={'); j = s.index('};', i) + 2
chars = json.loads(s[i + len('window.LG_CHARS='):j - 1])
chars['m1'] = b64('m1_640.webp'); chars['w1'] = b64('w1_640.webp')
s = s[:i] + 'window.LG_CHARS=' + json.dumps(chars) + ';\nwindow.LG_LOOK={"m1":2,"w1":2};\nwindow.LG_BG_STUDIO="' + b64('plate_640.webp') + '";' + s[j:]
# 2) Garderoben-Code ersetzen
old = open(os.path.join(H, 'tryon_client.js'), encoding='utf-8').read().strip()
rep(old, open(os.path.join(H, 'tryon3_client.js'), encoding='utf-8').read().strip())
# 3) Teil hinzufügen ersetzen
a = s.index('/* ---- Teil hinzufügen ---- */'); b = s.index('function colName(h)')
s = s[:a] + open(os.path.join(H, 'additem3.js'), encoding='utf-8').read().strip() + '\n' + s[b:]
# 4) Raster: Nummer statt Name, weiße Karte für freigestellte Teile
rep('''var on=WD.fit[slotOf(it)]===it.id,b=el("button","wit"+(on?" on":""));''', '''var on=WD.fit[slotOf(it)]===it.id,b=el("button","wit"+(on?" on":"")+(it.clean?" cl":""));''')
rep('''im.alt=it.name||tr(it.sub);b.appendChild(im);if(it.name)b.appendChild(el("small","",it.name));''', '''im.alt=itLabel(it);b.appendChild(im);if(it.name||it.no)b.appendChild(el("small","",it.name||"#"+it.no));''')
rep('''menu("Teil löschen?",(it.name||tr(it.sub))+" "+tr("wird aus deiner Garderobe entfernt."),''', '''menu("Teil löschen?",itLabel(it)+" "+tr("wird aus deiner Garderobe entfernt."),''')
rep('''{t:"Hintergrund",fn:bgSheet},''', '')
# 5) CSS
css = open(os.path.join(H, 'tryon3.css'), encoding='utf-8').read()
k = s.index('</style>'); s = s[:k] + css + s[k:]
open(p, 'w', encoding='utf-8').write(s); print('ok', len(s))
