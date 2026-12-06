# -*- coding: utf-8 -*-
"""Profil 3 + Serie (6.12.2026): langes Drücken → Aktions-Blatt (Profil ansehen zuerst), Profil mit zwei klaren Knöpfen,
Drei-Punkte-Menü für den Rest, ruhige Serie (Linien-Flamme + Zahl) in Chat-Liste und Profil, Einstellung "Serien".
Aufruf: python3 patch_profile3.py LookGood.html"""
import sys, os
p = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
s = open(p, encoding="utf-8").read()
def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt: raise SystemExit("Stelle %d-mal gefunden (erwartet %d): %r" % (n, cnt, old[:100]))
    s = s.replace(old, new)
# alte soRowMenu + soProfile raus (neu in profile3.js)
a = s.index('function soRowMenu(f){'); b = s.index('function soMute(u,on,after){', a); s = s[:a] + s[b:]
a = s.index('function soProfile(id,hint,byName){'); b = s.index('/* eigenes Profil bearbeiten:', a); s = s[:a] + s[b:]
# Chat-Zeile: Serie vor der Uhrzeit
rep('''var tm=el("small","ctime");tm.textContent=f.lm?soWhen(f.lm.at):"";tp.appendChild(tm);m.appendChild(tp);''',
    '''if(soStkOn(f)&&f.streak.n>=2)tp.appendChild(soStkEl(f.streak));var tm=el("small","ctime");tm.textContent=f.lm?soWhen(f.lm.at):"";tp.appendChild(tm);m.appendChild(tp);''')
# Einstellung
rep('''{i:"bell",t:"Sende-Ton",s:"Kurzer Ton, wenn deine Nachricht rausgeht",sw:"snd"}]]''',
    '''{i:"bell",t:"Sende-Ton",s:"Kurzer Ton, wenn deine Nachricht rausgeht",sw:"snd"},{i:"flame",t:"Serien",s:"Tage am Stück, an denen ihr euch schreibt",sw:"stk"}]]''')
rep('''globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'};''',
    '''globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'};''')
rep('''if(r.sw==="nF")soPushToggle(prof.nF)};''', '''if(r.sw==="nF")soPushToggle(prof.nF);if(r.sw==="stk"&&typeof soPaint==="function")soPaint()};''')
js = open(os.path.join(here, "profile3.js"), encoding="utf-8").read()
rep('/* ---------- Benachrichtigungen (Web Push) ---------- */', js + '/* ---------- Benachrichtigungen (Web Push) ---------- */')
css = open(os.path.join(here, "profile3.css"), encoding="utf-8").read()
i = s.index('</style>'); s = s[:i] + css + s[i:]
open(p, "w", encoding="utf-8").write(s); print("ok")
