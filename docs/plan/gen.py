# -*- coding: utf-8 -*-
import json, html, sys
sys.path.insert(0, '/tmp/claude-0/s/915913595563/scratchpad/plan')
from data import TAGE, VORSCHLAEGE
E = html.escape
FX = 0.9
MO, TRY, PHO, SMS = 0.009, 0.067, 0.045, 0.144

def szen(n, mode):
    if mode == 'A':
        act = 100*n; old = act-100; mo = act*360*MO*FX; tr = act*30*TRY*FX; ph = (100*20+old*5)*PHO*FX
    else:
        old = 0.4*100*(n-1); act = 100+old; mo = act*150*MO*FX; tr = act*13*TRY*FX; ph = (100*20+old*2)*PHO*FX
    sm = (100*3+old*0.5)*SMS*FX
    fix = (15 if act <= 300 else 45) + 30 + 1
    once = 162 if n == 1 else 0
    return dict(act=act, mo=mo, tr=tr, ph=ph, sm=sm, fix=fix, once=once, tot=mo+tr+ph+sm+fix+once)
r5 = lambda x: int(5*round(x/5))
eu = lambda x: f"{r5(x):,}".replace(',', '.')
MON = [1, 2, 3, 4, 5, 6, 12]
SZ = {m: [szen(n, m) for n in MON] for m in 'AB'}

FEST = [
 ("Apple-Entwicklerkonto", "–", "–", "99 €", "Pflicht für TestFlight, App Store und „Mit Apple anmelden“"),
 ("Google-Play-Konto", "25 $ ≈ 23 €", "–", "–", "nur einmal"),
 ("Gewerbeanmeldung", "ca. 20–65 €", "–", "–", "je nach Stadt"),
 ("Domain (eigene Adresse)", "–", "–", "ca. 10–15 €", "für Website, E-Mail, Face ID"),
 ("Server (Render)", "–", "7 $ ≈ 6 €", "–", "kostenloser Tarif schläft nach 15 Min. ein – für echte Nutzer nötig; ab vielen Nutzern 25 $"),
 ("Datenbank", "–", "jetzt 0 € (Neon kostenlos), später ab ca. 6 $", "–", "wird durch Fotos schnell voll; Speicher ca. 0,30 $ pro GB"),
 ("Impressum-Adresse", "–", "0 € (eigene) oder ca. 20–70 €", "–", "eigene Adresse wird öffentlich"),
 ("E-Mail-Codes (Resend)", "–", "0 € bis ca. 3.000 Mails", "–", "laut Anbieter, vor Start prüfen"),
 ("Google-Anmeldung", "–", "0 €", "–", ""),
 ("App bauen ohne Mac (Codemagic)", "–", "0 € (500 Minuten)", "–", "danach ca. 0,095 $ pro Minute"),
 ("Anwalt (Rechtstexte prüfen)", "Preis je nach Anwalt", "–", "–", "nicht geprüft"),
 ("Store-Anteil Apple / Google", "–", "15 % der Einnahmen", "–", "nur wenn Geld reinkommt (Premium)"),
]
NUTZ = [
 ("Mo (KI-Chat)", "ca. 0,8 ct pro Nachricht", "mit Zwischenspeicher (noch nicht eingebaut). Ohne: ca. 2,3 ct. Mit kleinerem Modell: ca. 0,06 ct"),
 ("Anprobe (Figur zieht an)", "ca. 6 ct pro neues Outfit", "danach gespeichert, kostet nichts mehr"),
 ("KI-Kleidungsfoto", "ca. 4 ct pro Teil", "kostenlose Version läuft schon (0 €)"),
 ("SMS-Code", "ca. 13 ct pro Code", "Twilio: 5 ct Prüfgebühr + 9,4 ct SMS (in $)"),
]

# ---------- Markdown (für andere KI) ----------
md = ["# LOOK GOOD – Plan vor dem Hochladen (Stand 27.12.2026, nur Planung)", "",
      "Owner arbeitet allein. Ziel: App besteht die Prüfung von Apple und Google ohne ein einziges Problem, ist sicher vor Hackern, und der Owner hat volle Kontrolle (ohne private Chats zu lesen). Jeder Arbeitstag = ein Thema, am Ende jedes Tages eine Kontrolle, am Schluss eine Gesamtkontrolle.", "",
      "## Tabelle 1 – Arbeitsplan", ""]
for d in TAGE:
    md += [f"### {d['tag']}: {d['titel']}", f"Ziel: {d['ziel']}", f"Was der Owner beitragen muss: {d['du']}", ""]
    for i, p in enumerate(d['punkte'], 1):
        md.append(f"{i}. **{p['t']}** – {p['k']}")
        md += [f"   - {u}" for u in p['u']]
    md += ["", "Kontrolle am Abend: " + " ".join(d['abend']), ""]
md += ["### Vorschläge: Punkte, die in der Liste noch fehlen", ""]
md += [f"- **{a}** ({c}): {b}" for a, b, c in VORSCHLAEGE]
md += ["", "## Tabelle 2 – Kosten", "", "Preise geprüft am 27.12.2026 (Websuche), Schätzungen, nicht gemessen. Umrechnung 1 $ ≈ 0,90 €.", "",
       "| Posten | einmalig | pro Monat | pro Jahr | Hinweis |", "|---|---|---|---|---|"]
md += ["| " + " | ".join(r) + " |" for r in FEST]
md += ["", "| Pro Nutzung | Preis | Hinweis |", "|---|---|---|"]
md += ["| " + " | ".join(r) + " |" for r in NUTZ]
SZT = {'A': "Szenario A – viel Nutzung: jeden Monat 100 neue Leute, alle bleiben aktiv, jede Person 12 Mo-Nachrichten am Tag, 1 neues Outfit am Tag, 20 Teile mit KI-Foto beim Start + 5 pro Monat, 3 SMS-Codes beim Start.",
       'B': "Szenario B – sparsam mit Tagesgrenzen: jeden Monat 100 neue Leute, 40 % der früheren bleiben aktiv, 5 Mo-Nachrichten am Tag, 3 Anproben pro Woche, 20 Teile mit KI-Foto beim Start + 2 pro Monat."}
for m in 'AB':
    md += ["", SZT[m] + " Mo mit Zwischenspeicher. Fest = Server + Datenbank + gemietete Adresse (30 €) + Domain. Einmalig (Monat 1) = Apple 99 € + Google Play 23 € + Gewerbe ca. 40 €.", "",
           "| Monat | aktive Leute | Mo | Anprobe | KI-Fotos | SMS | fest | einmalig | Summe |", "|---|---|---|---|---|---|---|---|---|"]
    for n, s in zip(MON, SZ[m]):
        md.append(f"| {n} | {int(s['act'])} | {eu(s['mo'])} € | {eu(s['tr'])} € | {eu(s['ph'])} € | {eu(s['sm'])} € | {eu(s['fix'])} € | {s['once']} € | **{eu(s['tot'])} €** |")
md += ["", "Einnahmen: 0 €, solange es kein Premium gibt. Die Kosten wachsen mit jeder aktiven Person, weil KI pro Nutzung kostet.", ""]
MD = "\n".join(md)
open('/home/user/LookGood-/docs/plan/plan.md', 'w', encoding='utf-8').write(MD)

# ---------- HTML ----------
def li(items): return "".join(f"<li>{E(u)}</li>" for u in items)
def dayrows(d):
    out = []
    for i, p in enumerate(d['punkte'], 1):
        out.append(f"<tr><td class=n>{i}</td><td><b>{E(p['t'])}</b><span class=k>{E(p['k'])}</span>"
                   f"<details><summary>{len(p['u'])} Unterpunkte</summary><ul>{li(p['u'])}</ul></details></td></tr>")
    out.append(f"<tr class=chk><td class=n>✓</td><td><b>Kontrolle am Abend</b><span class=k>{E(' '.join(d['abend']))}</span></td></tr>")
    return "".join(out)

steps = "".join(f"<a class=st href='#{d['id']}'><span>{E(d['tag'])}</span><b>{E(d['titel'].split(':')[0].split(' (')[0])}</b></a>" for d in TAGE)
over = "".join(f"<tr><td class=name><a href='#{d['id']}'>{E(d['tag'])}</a></td><td><b>{E(d['titel'])}</b><span class=k>{E(d['ziel'])}</span></td><td>{len(d['punkte'])}</td><td>{E(d['du'])}</td></tr>" for d in TAGE)
days = "".join(f"<section id='{d['id']}'><h3><span class=tg>{E(d['tag'])}</span> {E(d['titel'])}</h3><p class=goal>{E(d['ziel'])}</p><p class=you><b>Von dir:</b> {E(d['du'])}</p><table class=plan><tbody>{dayrows(d)}</tbody></table></section>" for d in TAGE)
vor = "".join(f"<tr><td><b>{E(a)}</b></td><td>{E(b)}</td><td>{E(c)}</td></tr>" for a, b, c in VORSCHLAEGE)
fest = "".join("<tr>" + "".join(f"<td>{'<b>'+E(c)+'</b>' if j==0 else ('' if c=='–' else E(c))}</td>" for j, c in enumerate(r)) + "</tr>" for r in FEST)
nutz = "".join(f"<tr><td><b>{E(a)}</b></td><td>{E(b)}</td><td>{E(c)}</td></tr>" for a, b, c in NUTZ)
def sztab(m):
    rows = "".join(f"<tr><td class=name>Monat {n}</td><td>{int(s['act']):,}</td><td>{eu(s['mo'])} €</td><td>{eu(s['tr'])} €</td><td>{eu(s['ph'])} €</td><td>{eu(s['sm'])} €</td><td>{eu(s['fix'])} €</td><td>{s['once']} €</td><td class=sum>{eu(s['tot'])} €</td></tr>".replace(',', '.') for n, s in zip(MON, SZ[m]))
    return f"<div class=scroll><table class=cost><thead><tr><th class=name>Monat</th><th>aktive Leute</th><th>Mo</th><th>Anprobe</th><th>KI-Fotos</th><th>SMS</th><th>fest</th><th>einmalig</th><th>Summe</th></tr></thead><tbody>{rows}</tbody></table></div>"
a1, b1 = r5(SZ['A'][0]['tot']), r5(SZ['B'][0]['tot'])
a12, b12 = r5(SZ['A'][-1]['tot']), r5(SZ['B'][-1]['tot'])

page = f"""<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LOOK GOOD – Plan vor dem Hochladen</title>
<meta name="claude:search" content="Ein Planungsdokument für eine App vor dem Start im App Store: ein Arbeitsplan mit fünf Tagen (Sicherheit, Kontrollsystem, Impressum, Login, Kontrolle) und eine Kostentabelle Monat für Monat. Große Punkte mit aufklappbaren Unterpunkten und ein Knopf, der alles als Text kopiert. Ruhiges Lila-Weiß mit pinkem Akzent, wie eine Checkliste oder ein Projektplan.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#F4F1FA,#0E0B14);--ink:light-dark(#241A38,#F3EEFA);--mut:light-dark(#6E6585,#A99EC0);--card:light-dark(#fff,#1B1625);--line:light-dark(#DDD6EC,#2E2640);--acc:light-dark(#E0275F,#FF6E96);--band:light-dark(#241A38,#1B1625);--bandink:#F3EEFA}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}}
pre,.scroll{{overflow-x:auto}}html{{scroll-padding-top:72px}}
header{{background:var(--band);color:var(--bandink);padding:40px 16px 36px}}
.w{{max-width:1100px;margin:0 auto;padding:0 16px}}header .w{{padding:0}}
h1{{font-size:clamp(30px,6vw,48px);line-height:1.05;margin:0 0 14px;font-weight:800;letter-spacing:-.02em}}
.lead{{font-size:17px;max-width:62ch;margin:0 0 8px;opacity:.92}}.note{{font-size:14px;opacity:.75;margin:0 0 22px}}
.steps{{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:0 0 22px}}
.st{{display:block;background:#ffffff14;border:1px solid #ffffff26;border-radius:14px;padding:12px;color:inherit;text-decoration:none;min-height:84px}}
.st span{{display:block;font-size:13px;opacity:.7}}.st b{{display:block;font-size:15px;line-height:1.25;margin-top:4px}}
.st:last-child{{background:#FF6E96;border-color:#FF6E96;color:#2A0A16}}
.big{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}
.fig{{background:#ffffff10;border-radius:14px;padding:14px}}.fig b{{display:block;font-size:clamp(26px,5vw,36px);line-height:1.1}}.fig span{{font-size:14px;opacity:.8}}
.btns{{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}}
button{{font:600 15px Inter,system-ui,sans-serif;min-height:44px;padding:0 18px;border-radius:12px;border:0;cursor:pointer}}
.b1{{background:#FF6E96;color:#2A0A16}}.b2{{background:transparent;color:inherit;border:1px solid #ffffff55}}
button:focus-visible,a:focus-visible,summary:focus-visible{{outline:3px solid #B7A2FF;outline-offset:2px}}
nav.scroll{{display:flex;gap:6px;padding:10px 16px;background:var(--bg);border-bottom:1px solid var(--line)}}
nav a{{flex:none;color:var(--ink);text-decoration:none;font-size:14px;font-weight:600;padding:8px 12px;border-radius:999px;background:var(--card);border:1px solid var(--line)}}
@media(min-width:900px){{nav.scroll{{position:sticky;top:0;z-index:5}}}}
h2{{font-size:clamp(26px,4.5vw,36px);line-height:1.1;margin:44px 0 6px;letter-spacing:-.01em}}
h2+p{{color:var(--mut);margin:0 0 18px;max-width:70ch}}
h3{{font-size:20px;margin:30px 0 6px;line-height:1.25}}.tg{{color:var(--acc)}}
.goal{{margin:0 0 4px;max-width:70ch}}.you{{margin:0 0 12px;color:var(--mut);font-size:15px}}
table{{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden}}
th,td{{text-align:start;vertical-align:top;padding:12px;border-bottom:1px solid var(--line);font-size:15px}}
th{{font-size:13px;color:var(--mut);font-weight:600}}
td .k{{display:block;color:var(--mut);font-size:14px;margin-top:2px}}
td.n{{width:44px;color:var(--acc);font-weight:800}}
tr.chk td{{background:color-mix(in srgb,var(--acc) 8%,var(--card))}}
details{{margin-top:6px}}summary{{cursor:pointer;color:var(--acc);font-size:14px;font-weight:600;min-height:32px;display:inline-flex;align-items:center}}
details ul{{margin:6px 0 2px;padding-inline-start:20px}}details li{{font-size:14.5px;margin:3px 0}}
.cost td,.cost th{{white-space:nowrap}}.cost td.sum{{font-weight:800;color:var(--acc)}}
.box{{background:var(--card);border:1px solid var(--line);border-inline-start:4px solid var(--acc);border-radius:12px;padding:14px 16px;margin:14px 0;max-width:80ch}}
.box p{{margin:4px 0}}footer{{color:var(--mut);font-size:14px;padding:30px 0 60px}}footer a{{color:var(--acc)}}
#toast{{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:12px;font-weight:600;display:none}}
#fb{{display:none;width:100%;height:180px;margin-top:10px;font:13px monospace}}
@media(max-width:700px){{.steps{{grid-template-columns:repeat(2,minmax(0,1fr))}}.st:last-child{{grid-column:1/-1;min-height:0}}}}
@media(max-width:600px){{table{{font-size:13px}}.scroll .name{{position:sticky;inset-inline-start:0;width:30vw;background:var(--card)}}.stack thead{{display:none}}.stack tr{{display:grid;padding-block:10px}}.stack td{{display:flow-root;border:0;padding:3px 12px;padding-inline-start:8.5em;text-align:start}}.stack td::before{{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-7.8em;color:var(--mut);font-size:13px}}.stack td:empty{{display:none}}.stack tr{{border-bottom:1px solid var(--line)}}}}
</style><script>new MutationObserver(()=>{{for(const c of document.querySelectorAll('.stack td:not([data-l])')){{let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}}}).observe(document,{{childList:true,subtree:true}})</script></head><body>
<header><div class=w>
<h1>Plan vor dem Hochladen</h1>
<p class=lead>Fünf Arbeitstage, jeder mit einem Thema und einer Kontrolle am Abend. Dann eine Gesamtkontrolle, bevor LOOK GOOD in den App Store geht.</p>
<p class=note>Nur Planung, an der App wird dafür nichts geändert. Stand 27.12.2026.</p>
<div class=steps>{steps}</div>
<div class=big><div class=fig><b>{b1}–{a1} €</b><span>Kosten im 1. Monat bei 100 Leuten (inkl. einmalige Kosten)</span></div><div class=fig><b>{b12:,}–{a12:,} €</b><span>pro Monat nach einem Jahr, wenn jeden Monat 100 Leute dazukommen</span></div></div>
<div class=btns><button class=b1 id=copy>Ganzen Plan für eine andere KI kopieren</button><button class=b2 id=open>Alle Unterpunkte aufklappen</button></div>
<textarea id=fb readonly aria-label="Plan als Text"></textarea>
</div></header>
<nav class=scroll><a href="#t1">Tabelle 1 · Arbeitsplan</a>{''.join(f"<a href='#{d['id']}'>{E(d['tag'])}</a>" for d in TAGE)}<a href="#fehlt">Was fehlt</a><a href="#t2">Tabelle 2 · Kosten</a></nav>
<main class=w>
<h2 id=t1>Tabelle 1 · Arbeitsplan</h2>
<p>Pro Tag die großen Punkte. Unter jedem Punkt stecken Unterpunkte, die du aufklappen kannst. Mit dem Knopf oben kopierst du alles als Text, auch die Unterpunkte, zum Beispiel für eine andere KI.</p>
<table class=stack><thead><tr><th>Tag</th><th>Thema</th><th>Große Punkte</th><th>Von dir</th></tr></thead><tbody>{over}</tbody></table>
{days}
<h2 id=fehlt>Was in deiner Liste noch fehlt</h2>
<p>Das sind meine Vorschläge. Sag mir, welche dazukommen sollen.</p>
<table class=stack><thead><tr><th>Punkt</th><th>Worum es geht</th><th>Umfang</th></tr></thead><tbody>{vor}</tbody></table>
<h2 id=t2>Tabelle 2 · Kosten</h2>
<p>Preise im Internet geprüft am 27.12.2026. Es sind Schätzungen, nichts davon ist gemessen. Umgerechnet mit 1 $ ≈ 0,90 €.</p>
<h3>Feste und einmalige Kosten</h3>
<table class=stack><thead><tr><th>Posten</th><th>einmalig</th><th>pro Monat</th><th>pro Jahr</th><th>Hinweis</th></tr></thead><tbody>{fest}</tbody></table>
<h3>Kosten pro Nutzung</h3>
<table class=stack><thead><tr><th>Was</th><th>Preis</th><th>Hinweis</th></tr></thead><tbody>{nutz}</tbody></table>
<h3>Monat für Monat: Szenario A, viel Nutzung</h3>
<p class=you>{E(SZT['A'])} Mo mit Zwischenspeicher.</p>
{sztab('A')}
<h3>Monat für Monat: Szenario B, sparsam mit Tagesgrenzen</h3>
<p class=you>{E(SZT['B'])} Mo mit Zwischenspeicher.</p>
{sztab('B')}
<div class=box><p><b>Wichtig:</b> Die Einnahmen sind 0 €, solange es kein Premium gibt. Die Kosten wachsen mit jeder aktiven Person, weil die KI pro Nutzung kostet. Deine 600–700 € passen also zum <b>ersten</b> Monat, danach wird es mehr.</p>
<p><b>Spar-Hebel:</b> Tagesgrenzen für Mo und die Anprobe, die kostenlose Kleidungsfoto-Version (läuft schon), eine eigene Adresse statt einer gemieteten, ein kleineres Modell für Mo.</p>
<p><b>Ohne Zwischenspeicher</b> kostet Mo etwa 2,8 Mal so viel wie in den Tabellen.</p></div>
<h3>Annahmen</h3>
<p class=you>„Fest“ = Server + Datenbank + gemietete Adresse (30 €) + Domain; ab etwa 300 aktiven Leuten ein größerer Server. „Einmalig“ in Monat 1 = Apple 99 € + Google Play 23 € + Gewerbe ca. 40 €. Apple kostet jedes Jahr wieder 99 €. Der Anwalt ist nicht eingerechnet.</p>
<footer>Quellen (Preise): <a href="https://ai.google.dev/gemini-api/docs/pricing">Google Gemini</a> · <a href="https://www.twilio.com/en-us/user-authentication-identity/pricing/verify">Twilio Verify</a> · <a href="https://www.twilio.com/en-us/sms/pricing/de">Twilio SMS Deutschland</a> · <a href="https://render.com/pricing">Render</a> · <a href="https://developer.apple.com/de/support/enrollment/">Apple Developer</a> · <a href="https://support.google.com/googleplay/android-developer/answer/6112435">Google Play</a> · <a href="https://www.accountable.de/blog/geschaeftsadresse-mieten/">Geschäftsadresse</a> · <a href="https://newly.app/guides/build-an-ios-app-without-a-mac">App ohne Mac</a>. Die Preise für Mo stammen aus der offiziellen Claude-Preisliste.</footer>
</main><div id=toast role=status></div>
<script>{{
const MD={json.dumps(MD, ensure_ascii=False)};
const t=document.getElementById('toast');const say=s=>{{t.textContent=s;t.style.display='block';clearTimeout(say.h);say.h=setTimeout(()=>t.style.display='none',2200)}};
document.getElementById('copy').addEventListener('click',async()=>{{try{{await navigator.clipboard.writeText(MD);say('Kopiert – jetzt einfügen')}}catch(e){{const f=document.getElementById('fb');f.value=MD;f.style.display='block';f.focus();f.select();say('Text markiert – jetzt kopieren')}}}});
let o=false;document.getElementById('open').addEventListener('click',e=>{{o=!o;document.querySelectorAll('details').forEach(d=>d.open=o);e.target.textContent=o?'Unterpunkte zuklappen':'Alle Unterpunkte aufklappen'}});
}}</script></body></html>"""
page = page.replace(f"{b12:,}–{a12:,}", f"{b12:,}–{a12:,}".replace(',', '.'))
open('/home/user/LookGood-/docs/plan/index.html', 'w', encoding='utf-8').write(page)
print(len(page), len(MD), a1, b1, a12, b12)
