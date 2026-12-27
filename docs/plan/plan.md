# LOOK GOOD – Plan vor dem Hochladen (Stand 27.12.2026, nur Planung)

Owner arbeitet allein. Ziel: App besteht die Prüfung von Apple und Google ohne ein einziges Problem, ist sicher vor Hackern, und der Owner hat volle Kontrolle (ohne private Chats zu lesen). Jeder Arbeitstag = ein Thema, am Ende jedes Tages eine Kontrolle, am Schluss eine Gesamtkontrolle.

## Tabelle 1 – Arbeitsplan

### Tag 1: Sicherheit: Store-Regeln + Schutz vor Hackern
Ziel: Alles, was Apple und Google bei der Prüfung ablehnen könnten, ist erledigt. Niemand kann Konten oder das System austricksen.
Was der Owner beitragen muss: Nichts – das prüfe ich. Danach eine Liste „passt / fehlt“.

1. **Apple-Regeln (App-Prüfung)** – Jede Regel einzeln gegen die App prüfen.
   - Regel 4.8: Gibt es Anmeldung mit Google, muss es eine gleichwertige, datenschutzfreundliche Anmeldung geben (praktisch: „Mit Apple anmelden“).
   - Regel 5.1.1: Konto löschen direkt in der App (vorhanden – nochmal prüfen, dass wirklich alles gelöscht wird).
   - Regel 5.1.2: Bevor persönliche Daten an KI-Dienste gehen (Mo, Anprobe, Kleidungsfoto), muss die Person informiert werden und zustimmen.
   - Regel 1.2 (Inhalte von Nutzern): Melden, Blockieren, Filter gegen schlimme Inhalte, schnelle Reaktion auf Meldungen, Kontakt zu uns.
   - Regel 4.2: Die App muss mehr sein als eine Webseite in einer Hülle (echte Funktionen: Kamera, Mitteilungen, Face ID, Offline-Hinweis).
   - Regel 2.1: Nichts Halbfertiges – keine „kommt bald“-Knöpfe, keine toten Knöpfe; Testzugang + kurze Anleitung für den Apple-Prüfer.
   - Erlaubnis-Texte für Kamera, Fotos, Mikrofon und Mitteilungen sagen klar, wofür.
   - Altersfreigabe-Fragebogen richtig ausfüllen (Chat mit anderen, KI, Fotos).
   - Datenschutz-Angaben im App Store („Datenschutz-Etiketten“) passen genau zur App.
   - Regel 3.1.1: Premium (später) nur über Apples In-App-Kauf.
   - EU: Angabe als Händler (Name, Adresse, Telefon, E-Mail werden im Store öffentlich gezeigt).
2. **Google-Play-Regeln** – Dasselbe für Android.
   - Neues privates Entwicklerkonto: vor dem Start ein geschlossener Test mit mindestens 12 Testern über 14 Tage.
   - Formular „Datensicherheit“ genau ausfüllen.
   - Konto löschen in der App UND über einen Link im Internet (Pflicht bei Google).
   - Inhaltseinstufung (Fragebogen) und Zielgruppe angeben.
   - Regeln für Nutzer-Inhalte: Melden, Blockieren, Moderation.
   - KI-Regel: Man muss beleidigende KI-Antworten (Mo) in der App melden können.
   - Nur nötige Berechtigungen, aktuelle Android-Version als Ziel.
   - Link zur Datenschutzerklärung im Store-Eintrag.
   - Identitätsprüfung des Entwicklerkontos.
3. **Schutz vor Hackern** – Keine Schwachstelle bei Konten, Passwörtern, Server.
   - Testmodus aus (STRICT_AUTH=1): Codes erscheinen nie mehr in der App – erst wenn echte SMS/E-Mail laufen.
   - Deine Konten (GitHub, Render, Neon, Google, Apple, Twilio, Anthropic) mit starkem Passwort + zweiter Sicherung (Code oder Face ID). Wer diese Konten hat, hat die App.
   - Geheime Schlüssel nur bei Render, nie im Code (nochmal prüfen).
   - Angriffs-Test wiederholen (bisher 40 von 40 bestanden) und auf neue Teile erweitern (Kontrollzentrum).
   - Grenzen gegen Missbrauch: Login-Versuche, SMS-Betrug (bei Twilio nur erlaubte Länder), KI-Tagesgrenzen.
   - Passwort ändern nur mit dem alten Passwort, „Passwort vergessen“ nur mit Code; danach werden die anderen Geräte abgemeldet (vorhanden – nochmal prüfen).
   - Datensicherung (Backups) einrichten und einmal testen, ob Zurückholen klappt.
   - Pakete aktuell halten (Sicherheits-Updates), Warnungen im Server-Protokoll.
4. **Datenschutz (DSGVO)** – Was mit den Daten passiert, ist erklärt und erlaubt.
   - Datenschutzerklärung nennt alle Dienste: Render, Neon, Anthropic (Mo), Google (Bilder-KI, Anmeldung), Twilio (SMS), Resend (E-Mail), Open-Meteo (Wetter), Apple.
   - Zustimmung vor KI-Nutzung und vor Standort.
   - Verträge zur Auftragsverarbeitung (AVV) mit den Diensten abschließen.
   - „Meine Daten herunterladen“ (vorhanden) und Konto löschen löscht wirklich alles.
   - Festlegen, wie lange Daten gespeichert werden.
   - Server möglichst in der EU (Render Frankfurt, Neon EU).
5. **Jugendschutz** – Kinder und Jugendliche sind geschützt.
   - Mindestalter festlegen. Achtung: In Deutschland brauchen unter 16-Jährige für Einwilligungen die Zustimmung der Eltern (DSGVO Art. 8) – mit Anwalt klären.
   - Minderjährige chatten nie mit Fremden, keine öffentlichen Stories (vorhanden – prüfen).
   - Alter ist nur Selbstangabe – das ehrlich in den Bedingungen sagen.
6. **Stabilität und Qualität** – Nichts stürzt ab, nichts ist abgeschnitten.
   - Keine Abstürze, verständliche Fehlermeldungen, Offline-Hinweis.
   - Alle 8 Sprachen vollständig.
   - Kleines und großes iPhone, iPad, Android, hell und dunkel.
   - Ladezeiten und Bildgrößen.
   - Google- und Apple-Knöpfe ausblenden, solange sie nicht eingerichtet sind.
7. **Store-Eintrag (Apple + Google)** – Alles, was im Store sichtbar ist.
   - Name, Untertitel, Beschreibung, Suchwörter.
   - Screenshots für jede Gerätegröße, App-Symbol.
   - Support-Adresse und Datenschutz-Adresse (Website).
   - Kategorie (Lifestyle), Testzugang für die Prüfer.

Kontrolle am Abend: Jeden Punkt in der echten App prüfen, nicht nur abhaken. Liste „passt / fehlt“ mit Bildern an dich.

### Tag 2: Dein Kontrollsystem (Kontrollzentrum)
Ziel: Eine eigene Seite nur für dich, neben der App: du siehst alles Wichtige und kannst sofort handeln.
Was der Owner beitragen muss: Später einmal mit deinem Face ID anmelden.

1. **Zugang nur für dich** – Eigene Seite, nicht in der App.
   - Eigene Adresse auf dem Server, eigenes Symbol auf dem Home-Bildschirm.
   - Anmeldung nur mit deinem Face ID (Passkey); dein Konto ist bei Render als Besitzer eingetragen.
   - Jede Aktion im Kontrollzentrum wird protokolliert (wer, wann, was).
   - Automatisch abmelden nach einer Weile ohne Nutzung.
2. **Zahlen auf einen Blick** – Wie viele, wie schnell es wächst.
   - Downloads: kommen aus App Store Connect und Google Play Console (dort zählen Apple/Google).
   - Konten gesamt, neu heute / diese Woche / diesen Monat.
   - Aktive Leute pro Tag und pro Monat, gelöschte Konten.
   - Womit sich Leute anmelden (Telefon, Google, Apple, Face ID).
3. **Wer nutzt die App** – Nur Zahlen, keine Namen.
   - Altersgruppen (z. B. 13–17, 18–24, 25–34, 35+).
   - Land, Bundesland/Region, Stadt – grob, aus der gewählten Wetter-Stadt, nie genauer Standort.
   - „Noch nicht erreicht“: Länder und Städte ohne Nutzer.
   - Sprache, Gerät (iPhone, Android, iPad), Geschlecht nur wenn angegeben.
4. **Was wird genutzt** – Welche Teile der App beliebt sind.
   - Garderobe: Teile pro Person, beliebteste Kategorien.
   - Mo: Anzahl Nachrichten pro Tag (nie der Inhalt).
   - Anproben, Stories, Chats – nur Anzahl, nie Inhalte.
   - Welche Tabs am meisten geöffnet werden.
5. **Geld** – Was rausgeht, was reinkommt.
   - Ausgaben pro Dienst: Mo (Anthropic), Bilder-KI (Google), SMS (Twilio), Server.
   - Warnung, wenn ein Tagesbudget erreicht ist.
   - Später Einnahmen: Premium über Apple/Google, minus 15 % Store-Anteil.
6. **Meldungen und Moderation** – Sofort sehen und handeln.
   - Jede neue Meldung sofort als Mitteilung auf dein Handy.
   - Dringendes oben: Drohung, Gewalt, Selbstverletzung, Minderjährige.
   - Du siehst genau den gemeldeten Inhalt (Nachricht/Story), nicht den ganzen Chat.
   - Aktionen: löschen, verwarnen, Konto sperren, wieder entsperren.
   - Die betroffene Person bekommt eine Begründung und kann widersprechen (EU-Regel DSA).
   - Wiederholungstäter erkennen.
7. **Notfälle** – Wenn jemand in Gefahr ist.
   - Hinweis: Bei Gefahr Polizei 110 / Notruf 112.
   - Beweise sichern (gemeldeten Inhalt aufbewahren), Konto sofort sperren.
   - Daten an Behörden nur auf offizielle Anfrage.
8. **Konto-Hilfe** – Leuten ihr Konto zurückgeben.
   - Liste der Wiederherstellungs-Anfragen (in der App schon vorhanden).
   - Prüfen, ob es wirklich die Person ist (z. B. Code an neue Nummer), dann zurückgeben.
9. **Feedback und Fehler** – Was Leute sagen.
   - „Problem melden“ aus der App (vorhanden).
   - Bewertungen aus den Stores, Absturz-Berichte.
10. **System** – Läuft alles?
   - Server erreichbar, Fehler, Antwortzeit.
   - Datenbank-Größe, Speicher, letzte Datensicherung.
11. **Datenschutz im Kontrollzentrum** – Kontrolle ohne Spionieren.
   - Keine privaten Chats, keine Namen in Statistiken.
   - Steht so auch in der Datenschutzerklärung.

Kontrolle am Abend: Mit Testkonten jede Zahl und jede Aktion ausprobieren. Vorschau-Bilder an dich, live erst nach deinem Ja.

### Tag 3: Impressum und Rechtliches
Ziel: Alles, was gesetzlich sichtbar sein muss, steht in der App, auf der Website und in den Stores.
Was der Owner beitragen muss: Deine Angaben (du trägst sie selbst bei Render ein), Gewerbeanmeldung, Entscheidung zur Adresse.

1. **Was ins Impressum muss (§ 5 DDG)** – Deine Pflichtangaben.
   - Vor- und Nachname.
   - Ladungsfähige Anschrift: Straße + Hausnummer, Postleitzahl, Ort, Land (kein Postfach).
   - E-Mail-Adresse.
   - Zweiter schneller Kontakt: Telefonnummer oder Kontaktformular.
   - Umsatzsteuer-ID oder Wirtschafts-ID, falls vorhanden (keine Steuernummer nötig).
   - Falls nötig: Verantwortlich für Inhalte (Name + Anschrift).
   - Satz zur Verbraucher-Streitschlichtung (Pflicht erst ab 10 Mitarbeitenden, oft trotzdem drin). Der alte EU-Link zur OS-Plattform ist seit Juli 2025 nicht mehr nötig.
2. **Unterlagen und Ämter (Startpapiere)** – Was du anmelden musst.
   - Gewerbeanmeldung beim Gewerbeamt (ca. 20–65 €).
   - Fragebogen zur steuerlichen Erfassung beim Finanzamt (über ELSTER).
   - Entscheidung Kleinunternehmer-Regel ja/nein.
   - Geschäftskonto (empfohlen), Steuerberatung optional.
3. **Adresse: eigene oder gemietet** – Deine Adresse wird öffentlich.
   - Eigene Adresse: 0 €, aber öffentlich im Impressum und im App Store sichtbar.
   - Gemietete ladungsfähige Adresse: ca. 20–70 € im Monat.
4. **Wo es stehen muss** – Leicht zu finden, überall gleich.
   - In der App: Einstellungen → Rechtliches (höchstens 2 Klicks).
   - Auf der Website.
   - In den Store-Einträgen (Support-Adresse, Datenschutz-Adresse).
   - Apple EU: Händler-Angaben im App Store.
5. **Website** – Eine einfache Seite reicht.
   - Eigene Domain (ca. 10–15 € im Jahr).
   - Seiten: Start, Impressum, Datenschutz, Nutzungsbedingungen, Support/Kontakt, Konto-löschen-Seite (Google-Pflicht).
   - Kann auf dem Render-Server mitlaufen (keine Extrakosten).
6. **Datenschutzerklärung** – Was, warum, wie lange.
   - Wer verantwortlich ist, welche Daten, wofür, Rechtsgrundlage.
   - Alle Dienste und Länder (USA-Dienste mit Schutzgarantien).
   - Speicherdauer, Rechte der Nutzer, Beschwerde bei der Datenschutz-Behörde.
7. **Nutzungsbedingungen** – Regeln der App.
   - Mindestalter, Verhaltensregeln, Sperren.
   - Hinweis: Mo ist eine KI.
   - Später: Premium, Preise, Kündigung.
8. **EU-Regeln für Plattformen (DSA)** – Weil Leute Inhalte teilen.
   - Kontaktstelle für Nutzer und Behörden (E-Mail).
   - Meldeweg für illegale Inhalte (vorhanden), Begründung bei Sperren.
   - Kleine Firmen sind von manchen Pflichten befreit – Anwalt prüfen lassen.
9. **Anwalt-Check** – Einmal prüfen lassen.
   - Impressum, Datenschutz, Bedingungen, Mindestalter, KI-Hinweise.
   - Preis je nach Anwalt (nicht geprüft).

Kontrolle am Abend: Impressum in App, Website und Stores identisch? Alle Links funktionieren, auch ohne Anmeldung.

### Tag 4: Login und Anbieter (mit Kosten)
Ziel: Echte SMS, echtes Google, echtes Apple, echte E-Mail – und der Testmodus ist aus.
Was der Owner beitragen muss: Konten bei Twilio, Google Cloud, Apple Developer, Resend anlegen; Schlüssel bei Render eintragen (ich zeige dir jeden Schritt).

1. **SMS-Codes (Twilio)** – ca. 0,13 € pro Code.
   - Konto anlegen, Verify-Dienst einrichten.
   - Schlüssel bei Render eintragen (TWILIO_…).
   - Nur erlaubte Länder freischalten (Schutz vor SMS-Betrug).
   - Guthaben aufladen, Auto-Aufladen mit Grenze.
2. **E-Mail-Codes (Resend)** – kostenlos bis ca. 3.000 Mails im Monat (laut Anbieter, vor Start prüfen).
   - Konto, eigene Domain bestätigen, Absender-Adresse.
   - Schlüssel bei Render eintragen.
3. **Google-Anmeldung** – kostenlos.
   - Google-Cloud-Projekt, Client-ID erstellen.
   - Erlaubte Adresse = Render-Adresse bzw. eigene Domain.
   - App in der Google-Auth-Plattform veröffentlichen, Datenschutz-Link angeben.
   - GOOGLE_CLIENT_ID bei Render eintragen.
   - Für die echte Handy-App später eigene Client-IDs für iPhone und Android.
4. **Apple-Anmeldung** – 99 € pro Jahr (Apple-Entwicklerkonto).
   - Apple Developer Program als Einzelperson.
   - App-ID und Service-ID, Domain bestätigen, Schlüssel erstellen.
   - APPLE_CLIENT_ID bei Render eintragen.
   - Dasselbe Konto braucht man für TestFlight und den App Store.
5. **Face ID / Passkey** – kostenlos, schon gebaut.
   - Achtung: Passkeys hängen an der Adresse. Wechseln wir von onrender.com auf eine eigene Domain, müssen alle ihr Face ID neu einrichten – deshalb Domain vor dem Start festlegen.
6. **Testmodus aus** – Erst wenn alles oben läuft.
   - STRICT_AUTH=1 bei Render.
   - Test mit 2 Handys: Anmelden, Abmelden, Konto zurückholen, Nummer wechseln.
7. **Kleiderschrank (meine Deutung – bitte bestätigen)** – Die KI für Kleidung.
   - Google-Gemini-Guthaben für das KI-Produktfoto (ca. 4 ct pro Teil) und die Anprobe (ca. 6 ct pro neues Outfit).
   - GEMINI_API_KEY bei Render, Budget-Grenze bei Google einstellen.
   - Die kostenlose Version der Kleidungsfotos läuft schon (seit heute live).
8. **Mo (Anthropic)** – ca. 0,8 ct pro Nachricht mit Zwischenspeicher.
   - Guthaben aufladen, ANTHROPIC_API_KEY bei Render.
   - Zwischenspeicher einbauen (macht Mo ca. 3× billiger).
   - Tagesgrenze pro Person, Budget-Grenze bei Anthropic.

Kontrolle am Abend: Jede Anmeldeart mit echtem Code/echtem Konto getestet. Kosten-Grenzen bei jedem Anbieter aktiv.

### Tag 5: Kontrolle (Abschluss)
Ziel: Alles aus der Tabelle steckt wirklich in der App – nicht nur auf dem Papier.
Was der Owner beitragen muss: Am Ende: dein Ja oder Nein.

1. **Tägliche Kontrolle (am Ende von Tag 1–4)** – Kein Tag endet ohne Prüfung.
   - Jeder Punkt des Tages ist in der echten App geprüft, mit Beweis (Bild oder Test).
   - Alle bisherigen Tests laufen noch (nichts kaputt gemacht).
   - Fehlende Punkte werden ehrlich genannt, nicht versteckt.
   - Live erst nach deinem Ja.
2. **Gesamtkontrolle** – Ein letzter kompletter Durchgang.
   - Als neuer Nutzer: Anmelden → alle Funktionen → Konto löschen.
   - Alle Geräte und alle 8 Sprachen, hell und dunkel.
   - Sicherheitstests komplett.
   - Apple- und Google-Checkliste ein letztes Mal Punkt für Punkt.
   - Kosten-Grenzen aktiv, Datensicherung getestet.
   - Bericht mit Bildern: was fertig ist, was offen ist.

Kontrolle am Abend: Dein Ja → hochladen.

### Vorschläge: Punkte, die in der Liste noch fehlen

- **App-Verpackung (echte App statt Webseite)** (eigener Tag): Aus der Web-App eine echte iPhone- und Android-App machen (Capacitor), bauen ohne Mac über Codemagic (kostenlos), Symbol, Startbild, iPhone-Mitteilungen.
- **Testen auf echten Handys** (eigener Tag): TestFlight (braucht Apple 99 €), Google geschlossener Test (12 Tester, 14 Tage – Pflicht vor dem Start).
- **Farbfilter** (halber Tag): Dein Punkt 3 von vorhin: Filter nach Farben im Kleiderschrank (Farben sind schon gespeichert).
- **Kosten-Schutz** (in Tag 4): Budget-Grenzen bei jedem Anbieter + Tagesgrenzen pro Person, damit nie eine Überraschungs-Rechnung kommt.
- **Premium / Geld verdienen** (später): Falls gewünscht: was Premium kann, Preis, Kauf nur über Apple/Google (15 % Anteil).
- **Kundendienst** (in Tag 3): Support-E-Mail (z. B. auf deiner Domain), Antwortzeit, häufige Fragen (Mo hilft schon).
- **Fotos auslagern** (später): Fotos liegen heute in der Datenbank – die wird damit schnell voll. Später in einen günstigen Bilderspeicher verschieben.

## Tabelle 2 – Kosten

Preise geprüft am 27.12.2026 (Websuche), Schätzungen, nicht gemessen. Umrechnung 1 $ ≈ 0,90 €.

| Posten | einmalig | pro Monat | pro Jahr | Hinweis |
|---|---|---|---|---|
| Apple-Entwicklerkonto | – | – | 99 € | Pflicht für TestFlight, App Store und „Mit Apple anmelden“ |
| Google-Play-Konto | 25 $ ≈ 23 € | – | – | nur einmal |
| Gewerbeanmeldung | ca. 20–65 € | – | – | je nach Stadt |
| Domain (eigene Adresse) | – | – | ca. 10–15 € | für Website, E-Mail, Face ID |
| Server (Render) | – | 7 $ ≈ 6 € | – | kostenloser Tarif schläft nach 15 Min. ein – für echte Nutzer nötig; ab vielen Nutzern 25 $ |
| Datenbank | – | jetzt 0 € (Neon kostenlos), später ab ca. 6 $ | – | wird durch Fotos schnell voll; Speicher ca. 0,30 $ pro GB |
| Impressum-Adresse | – | 0 € (eigene) oder ca. 20–70 € | – | eigene Adresse wird öffentlich |
| E-Mail-Codes (Resend) | – | 0 € bis ca. 3.000 Mails | – | laut Anbieter, vor Start prüfen |
| Google-Anmeldung | – | 0 € | – |  |
| App bauen ohne Mac (Codemagic) | – | 0 € (500 Minuten) | – | danach ca. 0,095 $ pro Minute |
| Anwalt (Rechtstexte prüfen) | Preis je nach Anwalt | – | – | nicht geprüft |
| Store-Anteil Apple / Google | – | 15 % der Einnahmen | – | nur wenn Geld reinkommt (Premium) |

| Pro Nutzung | Preis | Hinweis |
|---|---|---|
| Mo (KI-Chat) | ca. 0,8 ct pro Nachricht | mit Zwischenspeicher (noch nicht eingebaut). Ohne: ca. 2,3 ct. Mit kleinerem Modell: ca. 0,06 ct |
| Anprobe (Figur zieht an) | ca. 6 ct pro neues Outfit | danach gespeichert, kostet nichts mehr |
| KI-Kleidungsfoto | ca. 4 ct pro Teil | kostenlose Version läuft schon (0 €) |
| SMS-Code | ca. 13 ct pro Code | Twilio: 5 ct Prüfgebühr + 9,4 ct SMS (in $) |

Szenario A – viel Nutzung: jeden Monat 100 neue Leute, alle bleiben aktiv, jede Person 12 Mo-Nachrichten am Tag, 1 neues Outfit am Tag, 20 Teile mit KI-Foto beim Start + 5 pro Monat, 3 SMS-Codes beim Start. Mo mit Zwischenspeicher. Fest = Server + Datenbank + gemietete Adresse (30 €) + Domain. Einmalig (Monat 1) = Apple 99 € + Google Play 23 € + Gewerbe ca. 40 €.

| Monat | aktive Leute | Mo | Anprobe | KI-Fotos | SMS | fest | einmalig | Summe |
|---|---|---|---|---|---|---|---|---|
| 1 | 100 | 290 € | 180 € | 80 € | 40 € | 45 € | 162 € | **800 €** |
| 2 | 200 | 585 € | 360 € | 100 € | 45 € | 45 € | 0 € | **1.140 €** |
| 3 | 300 | 875 € | 545 € | 120 € | 50 € | 45 € | 0 € | **1.635 €** |
| 4 | 400 | 1.165 € | 725 € | 140 € | 60 € | 75 € | 0 € | **2.165 €** |
| 5 | 500 | 1.460 € | 905 € | 160 € | 65 € | 75 € | 0 € | **2.665 €** |
| 6 | 600 | 1.750 € | 1.085 € | 180 € | 70 € | 75 € | 0 € | **3.165 €** |
| 12 | 1200 | 3.500 € | 2.170 € | 305 € | 110 € | 75 € | 0 € | **6.160 €** |

Szenario B – sparsam mit Tagesgrenzen: jeden Monat 100 neue Leute, 40 % der früheren bleiben aktiv, 5 Mo-Nachrichten am Tag, 3 Anproben pro Woche, 20 Teile mit KI-Foto beim Start + 2 pro Monat. Mo mit Zwischenspeicher. Fest = Server + Datenbank + gemietete Adresse (30 €) + Domain. Einmalig (Monat 1) = Apple 99 € + Google Play 23 € + Gewerbe ca. 40 €.

| Monat | aktive Leute | Mo | Anprobe | KI-Fotos | SMS | fest | einmalig | Summe |
|---|---|---|---|---|---|---|---|---|
| 1 | 100 | 120 € | 80 € | 80 € | 40 € | 45 € | 162 € | **530 €** |
| 2 | 140 | 170 € | 110 € | 85 € | 40 € | 45 € | 0 € | **450 €** |
| 3 | 180 | 220 € | 140 € | 85 € | 45 € | 45 € | 0 € | **535 €** |
| 4 | 220 | 265 € | 170 € | 90 € | 45 € | 45 € | 0 € | **625 €** |
| 5 | 260 | 315 € | 205 € | 95 € | 50 € | 45 € | 0 € | **710 €** |
| 6 | 300 | 365 € | 235 € | 95 € | 50 € | 45 € | 0 € | **795 €** |
| 12 | 540 | 655 € | 425 € | 115 € | 65 € | 75 € | 0 € | **1.340 €** |

Einnahmen: 0 €, solange es kein Premium gibt. Die Kosten wachsen mit jeder aktiven Person, weil KI pro Nutzung kostet.
