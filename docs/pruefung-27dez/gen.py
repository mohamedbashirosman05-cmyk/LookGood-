# Baut index.html (alle Karten) und liste.md aus daten.py
import html
from daten import *
e=html.escape
CSS="""*{box-sizing:border-box}body{margin:0;background:#fff;color:#1E1930;font:400 18px/1.45 'Bricolage Grotesque',Inter,Arial,sans-serif}
.pg{width:600px;margin:0 auto;padding:30px 28px 34px;background:#fff}h1{font-size:30px;line-height:1.15;margin:0 0 6px}h1+p{margin:0 0 20px;color:#5D5870}
.c{border:1.5px solid #E3DFEC;border-radius:18px;padding:16px 18px;margin:0 0 14px}.h{display:flex;gap:11px;align-items:flex-start}.n{flex:none;min-width:34px;height:34px;border-radius:17px;display:grid;place-items:center;font-weight:700;font-size:17px;color:#fff}
.h b{font-size:20px;line-height:1.25;padding-top:4px}.c p{margin:9px 0 0}.l{background:#F4F2F8;border-radius:12px;padding:9px 12px}.l b{font-weight:700}
.r .n{background:#B3261E}.o .n{background:#A85A00}.y .n{background:#6B5E00}.g .n{background:#1F6B3A}
.im{display:flex;gap:10px;margin-top:12px;align-items:flex-start}.im img{width:0;flex:1;min-width:0;border:1.5px solid #D5D0E0;border-radius:12px;display:block}.im.one img{flex:none;width:72%;margin:0 auto}
table{border-collapse:collapse;width:100%;font-size:18px}td,th{text-align:left;padding:10px 8px;border-bottom:1.5px solid #E3DFEC;vertical-align:top}th{font-size:15px;color:#5D5870}
.sum{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 22px}.sum div{border-radius:18px;padding:14px 16px;border:1.5px solid #E3DFEC}.sum b{display:block;font-size:40px;line-height:1}.sum span{font-size:17px}
.ja{color:#1F6B3A;font-weight:700}.nein{color:#B3261E;font-weight:700}ul{margin:0;padding:0;list-style:none}li{padding:10px 0 10px 32px;border-bottom:1.5px solid #E3DFEC;position:relative}li:before{content:"✓";position:absolute;left:4px;color:#1F6B3A;font-weight:700}
h2{font-size:22px;margin:22px 0 6px}.q p{margin:4px 0 0}"""
def card(n,t,w,l,im,k):
    s=f'<div class="c {k}"><div class="h"><span class="n">{n}</span><b>{e(t)}</b></div><p>{e(w)}</p>'
    if im:s+=f'<div class="im{" one" if len(im)==1 else ""}">'+''.join(f'<img src="b/{i}" alt="">' for i in im)+'</div>'
    if l:s+=f'<p class="l"><b>Lösung:</b> {e(l)}</p>'
    return s+'</div>'
P=[]
def pg(h,sub,body):P.append(f'<section class="pg"><h1>{e(h)}</h1><p>{e(sub)}</p>{body}</section>')
T=[("Fremder Erwachsener schreibt Kind","Gesperrt",1),("Kind schreibt fremdem Erwachsenen","Gesperrt",1),("Kind schreibt fremdem Kind","Gesperrt",1),("Kind und Kind als Freunde","Geht",1),("Erwachsener sucht Kind und findet es","Geht",0),("Erwachsener schickt Kind eine Freundschaftsanfrage","Geht",0),("Kind nimmt an, dann Texte und Fotos","Geht, ohne Warnung",0),("Kind macht sich im Profil älter","Gesperrt",1),("Kind löscht Konto und kommt als 25 zurück","Geht",0),("11-Jähriger tippt einfach ein anderes Datum","Geht",0)]
pg("Ergebnis der Prüfung","27. Dezember 2026. An der App wurde nichts geändert.",
 f'<div class="sum"><div class="nein"><b>{len(ROT)}</b><span>Rot: damit werden wir abgelehnt oder es ist verboten</span></div><div style="color:#A85A00;font-weight:700"><b>{len(ORANGE)}</b><span>Orange: Risiko, vor dem Hochladen lösen</span></div><div style="color:#6B5E00;font-weight:700"><b>{len(GELB)}</b><span>Gelb: kleine Fehler</span></div><div class="ja"><b>{len(GRUEN)}</b><span>Grün: geprüft und gut</span></div></div>'
 '<h2>Alterstest mit Bots</h2><table><tr><th>Versuch</th><th>Ergebnis</th></tr>'+''.join(f'<tr><td>{e(a)}</td><td class="{"ja" if g else "nein"}">{"✓" if g else "✗"} {e(b)}</td></tr>' for a,b,g in T)+'</table><p style="margin:14px 0 0;color:#5D5870">Rot ✗ heißt: Das darf so nicht bleiben.</p>')
for a,b,t in [(0,3,"Rot, Teil 1"),(3,7,"Rot, Teil 2"),(7,11,"Rot, Teil 3")]:pg(t,"Das muss weg, bevor wir hochladen.",''.join(card(*x,'r') for x in ROT[a:b]))
for a,b,t in [(0,4,"Orange, Teil 1"),(4,9,"Orange, Teil 2"),(9,13,"Orange, Teil 3")]:pg(t,"Nicht immer sofort eine Ablehnung, aber ein Risiko.",''.join(card(n,h,w,l,[],'o') for n,h,w,l in ORANGE[a:b]))
pg("Gelb, Teil 1","Kleine Fehler, die man sieht.",''.join(card(n,h,w,'',[i] if i else [],'y') for n,h,w,i in GELB[:4]))
pg("Gelb, Teil 2","Kleine Dinge zum Aufräumen.",''.join(card(n,h,w,'',[],'y') for n,h,w,i in GELB[4:]))
pg("Grün: das ist gut","Getestet, kein Problem gefunden.",'<ul>'+''.join(f'<li>{e(x)}</li>' for x in GRUEN)+'</ul>')
open('index.html','w',encoding='utf-8').write('<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=600"><title>LOOK GOOD – Prüfung 27.12.</title><style>'+CSS+'</style></head><body>'+''.join(P)+'</body></html>')
m='# LOOK GOOD – Prüfung vom 27.12.2026 (nur geprüft, nichts geändert)\n\n## Alterstest\n'+''.join(f'- {"OK" if g else "PROBLEM"}: {a}: {b}\n' for a,b,g in T)
m+='\n## Rot – Ablehnung oder verboten\n'+''.join(f'{n}. **{t}** {w} *Lösung:* {l}\n' for n,t,w,l,_ in ROT)+'\n## Orange – Risiko\n'+''.join(f'{n}. **{t}** {w} *Lösung:* {l}\n' for n,t,w,l in ORANGE)+'\n## Gelb – kleine Fehler\n'+''.join(f'{n}. **{t}** {w}\n' for n,t,w,_ in GELB)+'\n## Grün – geprüft und gut\n'+''.join(f'- {x}\n' for x in GRUEN)
m+='''
## Nicht geprüft
Echte iPhones/Android-Handys, der Render-Server selbst, echte SMS, echte Google-/Apple-Anmeldung, echte Antworten von Mo (kein Guthaben), Marken-Register, Rechtsberatung.

## Quellen
- Apple App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Apple, neue Regeln (KI-Weitergabe 5.1.2): https://developer.apple.com/news/?id=ey6d8onl
- Google Gemini API, Bedingungen (18+): https://ai.google.dev/gemini-api/terms
- Google Play, Kinderschutz-Standards: https://support.google.com/googleplay/android-developer/answer/14747720
- Google Play, KI-Inhalte melden: https://support.google.com/googleplay/android-developer/answer/13985936
- Google Play, Konto löschen im Web: https://support.google.com/googleplay/android-developer/answer/13327111
- Google-Anmeldung in eingebetteten Web-Ansichten: https://support.google.com/faqs/answer/12284343
- Open-Meteo Preise/Bedingungen: https://open-meteo.com/en/pricing
- Unsplash API-Regeln: https://help.unsplash.com/en/articles/2511245
- DSGVO Art. 8: https://www.it-recht-kanzlei.de/datenverarbeitung-minderjaehrige-dsgvo.html
- Anthropic, Apps für Minderjährige: https://support.claude.com/en/articles/9307344
'''
open('liste.md','w',encoding='utf-8').write(m)
