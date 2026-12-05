# Benutzername (Wunsch Besitzer 5.12.2026): Die Person tippt ihren @Benutzernamen selbst (kein automatisches Ausfüllen mehr).
# Ist er vergeben: „Schon vergeben. Füg etwas hinzu, z. B. eine Zahl.“ + bis zu 3 freie Vorschläge (vom Server geprüft), antippen = übernehmen.
# Aufruf: python3 patch_username.py <LookGood.html> | <chat2_head.js> | <chat2.css> | <server/social.js>
import sys, json, subprocess
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b, need=True):
    global s
    n = s.count(a)
    if not need and n == 0: return
    assert n == 1, (n, a[:90]); s = s.replace(a, b)
if p.endswith('social.js'):
    rep('''      const t = (await q("select id from users where lower(username) = $1", [un])).rows[0];
      send(res, 200, { valid: true, available: !t || t.id === me.uid }); return true;''',
'''      const t = (await q("select id from users where lower(username) = $1", [un])).rows[0];
      const available = !t || t.id === me.uid; let alt = [];
      if (!available) {
        // freie Vorschläge: momo2 … momo9, momo_47, momo.318 (nur was es wirklich noch nicht gibt)
        const base = un.replace(/[._]+$/, "").slice(0, 16), rnd = (a, b) => a + Math.floor(Math.random() * (b - a));
        const seq = [2, 3, 4, 5, 6, 7, 8, 9].map(n => base + n), mix = [];
        for (let i = 0; i < 4; i++) { mix.push(base + "_" + rnd(10, 100)); mix.push(base + "." + rnd(100, 1000)); }
        const cand = seq.concat(mix).filter(x => x.length <= 20 && USER_RE.test(x) && !RESERVED.has(x));
        const used = new Set((await q("select lower(username) as u from users where lower(username) = any($1::text[])", [cand])).rows.map(r => r.u));
        const free = cand.filter(x => !used.has(x)), a1 = free.find(x => seq.includes(x));
        const a2 = free.find(x => x.indexOf("_", base.length) >= 0), a3 = free.find(x => x.indexOf(".", base.length) >= 0);
        alt = [a1, a2, a3].filter(Boolean);
      }
      send(res, 200, { valid: true, available, alt }); return true;''')
elif p.endswith('.css'):
    rep('.unst.bad{color:var(--accent)}', '''.unst.bad{color:var(--accent)}
.unalt{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 2px 2px}
.unalt.hidden{display:none}
.unalt small{color:var(--muted);font-size:.8rem;margin-inline-end:2px}
.unalt button{height:32px;padding:0 13px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:.86rem;font-weight:600;cursor:pointer}
.unalt button:active{transform:scale(.97)}''')
else:
    rep('''function unWire(inp,st,onState){var tm=0,stamp=0;function show(t,c){st.textContent=t?tr(t):"";st.className="unst"+(c?" "+c:"")}''',
        '''function unWire(inp,st,onState){var tm=0,stamp=0,al=el("div","unalt hidden");if(st.parentNode)st.parentNode.insertBefore(al,st.nextSibling);
  function show(t,c,alt){st.textContent=t?tr(t):"";st.className="unst"+(c?" "+c:"");al.textContent="";al.classList.toggle("hidden",!(alt&&alt.length));
    if(alt&&alt.length){al.appendChild(el("small","","Noch frei:"));alt.forEach(function(a){var b=el("button","");b.type="button";b.textContent="@"+a;b.onclick=function(){inp.value=a;run();inp.focus()};al.appendChild(b)})}}''')
    rep('''else if(r.available===false)show("Schon vergeben. Versuch einen anderen.","bad");''',
        '''else if(r.available===false)show("Schon vergeben. Füg etwas hinzu, z. B. eine Zahl.","bad",r.alt);''')
    rep('''var f=unField(prof.user||unSuggest());''', '''var f=unField(prof.user||"");''')
    # Onboarding: Benutzername nicht mehr automatisch aus dem Spitznamen füllen
    rep('''$("oNick").addEventListener("input",function(){if(!oUEd){$("oUser").value=unNorm($("oNick").value).replace(/[._]/g,"");oUW()}});''', '', need=p.endswith('.html'))
    if p.endswith('.html'):
        rep('.unst.bad{color:var(--accent)}', '''.unst.bad{color:var(--accent)}
.unalt{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 2px 2px}
.unalt.hidden{display:none}
.unalt small{color:var(--muted);font-size:.8rem;margin-inline-end:2px}
.unalt button{height:32px;padding:0 13px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:.86rem;font-weight:600;cursor:pointer}
.unalt button:active{transform:scale(.97)}''')
        T = {
        "Schon vergeben. Füg etwas hinzu, z. B. eine Zahl.":"Already taken. Add something, e.g. a number.|Déjà pris. Ajoute quelque chose, par ex. un chiffre.|Ya está en uso. Añade algo, p. ej. un número.|Já está em uso. Acrescenta algo, por ex. um número.|مستخدم بالفعل. أضف شيئًا، مثل رقم.|पहले से लिया हुआ है। कुछ जोड़ें, जैसे कोई नंबर।|已被占用。请加点内容，比如一个数字。",
        "Noch frei:":"Available:|Disponibles :|Disponibles:|Disponíveis:|متاح:|उपलब्ध:|可用：",
        }
        i = s.index('var D={'); j = s.index('\n};', i) + 3
        tmp = '/tmp/claude-0/_d5.js'; open(tmp, 'w', encoding='utf-8').write(s[i:j] + '\nconsole.log(JSON.stringify(Object.keys(D)));')
        have = set(json.loads(subprocess.check_output(['node', tmp])))
        add = ['"%s":"%s",' % (k, v) for k, v in T.items() if k not in have]
        if add: rep('var D={\n', 'var D={\n' + '\n'.join(add) + '\n')
open(p, 'w', encoding='utf-8').write(s); print('ok', p)
