# -*- coding: utf-8 -*-
# Inhalt des Plans (nur Planung, 27.12.2026)
TAGE = [
 {"id":"tag1","tag":"Tag 1","titel":"Sicherheit: Store-Regeln + Schutz vor Hackern",
  "ziel":"Alles, was Apple und Google bei der Prüfung ablehnen könnten, ist erledigt. Niemand kann Konten oder das System austricksen.",
  "du":"Nichts – das prüfe ich. Danach eine Liste „passt / fehlt“.",
  "punkte":[
   {"t":"Apple-Regeln (App-Prüfung)","k":"Jede Regel einzeln gegen die App prüfen.","u":[
     "Regel 4.8: Gibt es Anmeldung mit Google, muss es eine gleichwertige, datenschutzfreundliche Anmeldung geben (praktisch: „Mit Apple anmelden“).",
     "Regel 5.1.1: Konto löschen direkt in der App (vorhanden – nochmal prüfen, dass wirklich alles gelöscht wird).",
     "Regel 5.1.2: Bevor persönliche Daten an KI-Dienste gehen (Mo, Anprobe, Kleidungsfoto), muss die Person informiert werden und zustimmen.",
     "Regel 1.2 (Inhalte von Nutzern): Melden, Blockieren, Filter gegen schlimme Inhalte, schnelle Reaktion auf Meldungen, Kontakt zu uns.",
     "Regel 4.2: Die App muss mehr sein als eine Webseite in einer Hülle (echte Funktionen: Kamera, Mitteilungen, Face ID, Offline-Hinweis).",
     "Regel 2.1: Nichts Halbfertiges – keine „kommt bald“-Knöpfe, keine toten Knöpfe; Testzugang + kurze Anleitung für den Apple-Prüfer.",
     "Erlaubnis-Texte für Kamera, Fotos, Mikrofon und Mitteilungen sagen klar, wofür.",
     "Altersfreigabe-Fragebogen richtig ausfüllen (Chat mit anderen, KI, Fotos).",
     "Datenschutz-Angaben im App Store („Datenschutz-Etiketten“) passen genau zur App.",
     "Regel 3.1.1: Premium (später) nur über Apples In-App-Kauf.",
     "EU: Angabe als Händler (Name, Adresse, Telefon, E-Mail werden im Store öffentlich gezeigt)."]},
   {"t":"Google-Play-Regeln","k":"Dasselbe für Android.","u":[
     "Neues privates Entwicklerkonto: vor dem Start ein geschlossener Test mit mindestens 12 Testern über 14 Tage.",
     "Formular „Datensicherheit“ genau ausfüllen.",
     "Konto löschen in der App UND über einen Link im Internet (Pflicht bei Google).",
     "Inhaltseinstufung (Fragebogen) und Zielgruppe angeben.",
     "Regeln für Nutzer-Inhalte: Melden, Blockieren, Moderation.",
     "KI-Regel: Man muss beleidigende KI-Antworten (Mo) in der App melden können.",
     "Nur nötige Berechtigungen, aktuelle Android-Version als Ziel.",
     "Link zur Datenschutzerklärung im Store-Eintrag.",
     "Identitätsprüfung des Entwicklerkontos."]},
   {"t":"Schutz vor Hackern","k":"Keine Schwachstelle bei Konten, Passwörtern, Server.","u":[
     "Testmodus aus (STRICT_AUTH=1): Codes erscheinen nie mehr in der App – erst wenn echte SMS/E-Mail laufen.",
     "Deine Konten (GitHub, Render, Neon, Google, Apple, Twilio, Anthropic) mit starkem Passwort + zweiter Sicherung (Code oder Face ID). Wer diese Konten hat, hat die App.",
     "Geheime Schlüssel nur bei Render, nie im Code (nochmal prüfen).",
     "Angriffs-Test wiederholen (bisher 40 von 40 bestanden) und auf neue Teile erweitern (Kontrollzentrum).",
     "Grenzen gegen Missbrauch: Login-Versuche, SMS-Betrug (bei Twilio nur erlaubte Länder), KI-Tagesgrenzen.",
     "Passwort ändern nur mit dem alten Passwort, „Passwort vergessen“ nur mit Code; danach werden die anderen Geräte abgemeldet (vorhanden – nochmal prüfen).",
     "Datensicherung (Backups) einrichten und einmal testen, ob Zurückholen klappt.",
     "Pakete aktuell halten (Sicherheits-Updates), Warnungen im Server-Protokoll."]},
   {"t":"Datenschutz (DSGVO)","k":"Was mit den Daten passiert, ist erklärt und erlaubt.","u":[
     "Datenschutzerklärung nennt alle Dienste: Render, Neon, Anthropic (Mo), Google (Bilder-KI, Anmeldung), Twilio (SMS), Resend (E-Mail), Open-Meteo (Wetter), Apple.",
     "Zustimmung vor KI-Nutzung und vor Standort.",
     "Verträge zur Auftragsverarbeitung (AVV) mit den Diensten abschließen.",
     "„Meine Daten herunterladen“ (vorhanden) und Konto löschen löscht wirklich alles.",
     "Festlegen, wie lange Daten gespeichert werden.",
     "Server möglichst in der EU (Render Frankfurt, Neon EU)."]},
   {"t":"Jugendschutz","k":"Kinder und Jugendliche sind geschützt.","u":[
     "Mindestalter festlegen. Achtung: In Deutschland brauchen unter 16-Jährige für Einwilligungen die Zustimmung der Eltern (DSGVO Art. 8) – mit Anwalt klären.",
     "Minderjährige chatten nie mit Fremden, keine öffentlichen Stories (vorhanden – prüfen).",
     "Alter ist nur Selbstangabe – das ehrlich in den Bedingungen sagen."]},
   {"t":"Stabilität und Qualität","k":"Nichts stürzt ab, nichts ist abgeschnitten.","u":[
     "Keine Abstürze, verständliche Fehlermeldungen, Offline-Hinweis.",
     "Alle 8 Sprachen vollständig.",
     "Kleines und großes iPhone, iPad, Android, hell und dunkel.",
     "Ladezeiten und Bildgrößen.",
     "Google- und Apple-Knöpfe ausblenden, solange sie nicht eingerichtet sind."]},
   {"t":"Store-Eintrag (Apple + Google)","k":"Alles, was im Store sichtbar ist.","u":[
     "Name, Untertitel, Beschreibung, Suchwörter.",
     "Screenshots für jede Gerätegröße, App-Symbol.",
     "Support-Adresse und Datenschutz-Adresse (Website).",
     "Kategorie (Lifestyle), Testzugang für die Prüfer."]}],
  "abend":["Jeden Punkt in der echten App prüfen, nicht nur abhaken.","Liste „passt / fehlt“ mit Bildern an dich."]},
 {"id":"tag2","tag":"Tag 2","titel":"Dein Kontrollsystem (Kontrollzentrum)",
  "ziel":"Eine eigene Seite nur für dich, neben der App: du siehst alles Wichtige und kannst sofort handeln.",
  "du":"Später einmal mit deinem Face ID anmelden.",
  "punkte":[
   {"t":"Zugang nur für dich","k":"Eigene Seite, nicht in der App.","u":[
     "Eigene Adresse auf dem Server, eigenes Symbol auf dem Home-Bildschirm.",
     "Anmeldung nur mit deinem Face ID (Passkey); dein Konto ist bei Render als Besitzer eingetragen.",
     "Jede Aktion im Kontrollzentrum wird protokolliert (wer, wann, was).",
     "Automatisch abmelden nach einer Weile ohne Nutzung."]},
   {"t":"Zahlen auf einen Blick","k":"Wie viele, wie schnell es wächst.","u":[
     "Downloads: kommen aus App Store Connect und Google Play Console (dort zählen Apple/Google).",
     "Konten gesamt, neu heute / diese Woche / diesen Monat.",
     "Aktive Leute pro Tag und pro Monat, gelöschte Konten.",
     "Womit sich Leute anmelden (Telefon, Google, Apple, Face ID)."]},
   {"t":"Wer nutzt die App","k":"Nur Zahlen, keine Namen.","u":[
     "Altersgruppen (z. B. 13–17, 18–24, 25–34, 35+).",
     "Land, Bundesland/Region, Stadt – grob, aus der gewählten Wetter-Stadt, nie genauer Standort.",
     "„Noch nicht erreicht“: Länder und Städte ohne Nutzer.",
     "Sprache, Gerät (iPhone, Android, iPad), Geschlecht nur wenn angegeben."]},
   {"t":"Was wird genutzt","k":"Welche Teile der App beliebt sind.","u":[
     "Garderobe: Teile pro Person, beliebteste Kategorien.",
     "Mo: Anzahl Nachrichten pro Tag (nie der Inhalt).",
     "Anproben, Stories, Chats – nur Anzahl, nie Inhalte.",
     "Welche Tabs am meisten geöffnet werden."]},
   {"t":"Geld","k":"Was rausgeht, was reinkommt.","u":[
     "Ausgaben pro Dienst: Mo (Anthropic), Bilder-KI (Google), SMS (Twilio), Server.",
     "Warnung, wenn ein Tagesbudget erreicht ist.",
     "Später Einnahmen: Premium über Apple/Google, minus 15 % Store-Anteil."]},
   {"t":"Meldungen und Moderation","k":"Sofort sehen und handeln.","u":[
     "Jede neue Meldung sofort als Mitteilung auf dein Handy.",
     "Dringendes oben: Drohung, Gewalt, Selbstverletzung, Minderjährige.",
     "Du siehst genau den gemeldeten Inhalt (Nachricht/Story), nicht den ganzen Chat.",
     "Aktionen: löschen, verwarnen, Konto sperren, wieder entsperren.",
     "Die betroffene Person bekommt eine Begründung und kann widersprechen (EU-Regel DSA).",
     "Wiederholungstäter erkennen."]},
   {"t":"Notfälle","k":"Wenn jemand in Gefahr ist.","u":[
     "Hinweis: Bei Gefahr Polizei 110 / Notruf 112.",
     "Beweise sichern (gemeldeten Inhalt aufbewahren), Konto sofort sperren.",
     "Daten an Behörden nur auf offizielle Anfrage."]},
   {"t":"Konto-Hilfe","k":"Leuten ihr Konto zurückgeben.","u":[
     "Liste der Wiederherstellungs-Anfragen (in der App schon vorhanden).",
     "Prüfen, ob es wirklich die Person ist (z. B. Code an neue Nummer), dann zurückgeben."]},
   {"t":"Feedback und Fehler","k":"Was Leute sagen.","u":[
     "„Problem melden“ aus der App (vorhanden).",
     "Bewertungen aus den Stores, Absturz-Berichte."]},
   {"t":"System","k":"Läuft alles?","u":[
     "Server erreichbar, Fehler, Antwortzeit.",
     "Datenbank-Größe, Speicher, letzte Datensicherung."]},
   {"t":"Datenschutz im Kontrollzentrum","k":"Kontrolle ohne Spionieren.","u":[
     "Keine privaten Chats, keine Namen in Statistiken.",
     "Steht so auch in der Datenschutzerklärung."]}],
  "abend":["Mit Testkonten jede Zahl und jede Aktion ausprobieren.","Vorschau-Bilder an dich, live erst nach deinem Ja."]},
 {"id":"tag3","tag":"Tag 3","titel":"Impressum und Rechtliches",
  "ziel":"Alles, was gesetzlich sichtbar sein muss, steht in der App, auf der Website und in den Stores.",
  "du":"Deine Angaben (du trägst sie selbst bei Render ein), Gewerbeanmeldung, Entscheidung zur Adresse.",
  "punkte":[
   {"t":"Was ins Impressum muss (§ 5 DDG)","k":"Deine Pflichtangaben.","u":[
     "Vor- und Nachname.",
     "Ladungsfähige Anschrift: Straße + Hausnummer, Postleitzahl, Ort, Land (kein Postfach).",
     "E-Mail-Adresse.",
     "Zweiter schneller Kontakt: Telefonnummer oder Kontaktformular.",
     "Umsatzsteuer-ID oder Wirtschafts-ID, falls vorhanden (keine Steuernummer nötig).",
     "Falls nötig: Verantwortlich für Inhalte (Name + Anschrift).",
     "Satz zur Verbraucher-Streitschlichtung (Pflicht erst ab 10 Mitarbeitenden, oft trotzdem drin). Der alte EU-Link zur OS-Plattform ist seit Juli 2025 nicht mehr nötig."]},
   {"t":"Unterlagen und Ämter (Startpapiere)","k":"Was du anmelden musst.","u":[
     "Gewerbeanmeldung beim Gewerbeamt (ca. 20–65 €).",
     "Fragebogen zur steuerlichen Erfassung beim Finanzamt (über ELSTER).",
     "Entscheidung Kleinunternehmer-Regel ja/nein.",
     "Geschäftskonto (empfohlen), Steuerberatung optional."]},
   {"t":"Adresse: eigene oder gemietet","k":"Deine Adresse wird öffentlich.","u":[
     "Eigene Adresse: 0 €, aber öffentlich im Impressum und im App Store sichtbar.",
     "Gemietete ladungsfähige Adresse: ca. 20–70 € im Monat."]},
   {"t":"Wo es stehen muss","k":"Leicht zu finden, überall gleich.","u":[
     "In der App: Einstellungen → Rechtliches (höchstens 2 Klicks).",
     "Auf der Website.",
     "In den Store-Einträgen (Support-Adresse, Datenschutz-Adresse).",
     "Apple EU: Händler-Angaben im App Store."]},
   {"t":"Website","k":"Eine einfache Seite reicht.","u":[
     "Eigene Domain (ca. 10–15 € im Jahr).",
     "Seiten: Start, Impressum, Datenschutz, Nutzungsbedingungen, Support/Kontakt, Konto-löschen-Seite (Google-Pflicht).",
     "Kann auf dem Render-Server mitlaufen (keine Extrakosten)."]},
   {"t":"Datenschutzerklärung","k":"Was, warum, wie lange.","u":[
     "Wer verantwortlich ist, welche Daten, wofür, Rechtsgrundlage.",
     "Alle Dienste und Länder (USA-Dienste mit Schutzgarantien).",
     "Speicherdauer, Rechte der Nutzer, Beschwerde bei der Datenschutz-Behörde."]},
   {"t":"Nutzungsbedingungen","k":"Regeln der App.","u":[
     "Mindestalter, Verhaltensregeln, Sperren.",
     "Hinweis: Mo ist eine KI.",
     "Später: Premium, Preise, Kündigung."]},
   {"t":"EU-Regeln für Plattformen (DSA)","k":"Weil Leute Inhalte teilen.","u":[
     "Kontaktstelle für Nutzer und Behörden (E-Mail).",
     "Meldeweg für illegale Inhalte (vorhanden), Begründung bei Sperren.",
     "Kleine Firmen sind von manchen Pflichten befreit – Anwalt prüfen lassen."]},
   {"t":"Anwalt-Check","k":"Einmal prüfen lassen.","u":[
     "Impressum, Datenschutz, Bedingungen, Mindestalter, KI-Hinweise.",
     "Preis je nach Anwalt (nicht geprüft)."]}],
  "abend":["Impressum in App, Website und Stores identisch?","Alle Links funktionieren, auch ohne Anmeldung."]},
 {"id":"tag4","tag":"Tag 4","titel":"Login und Anbieter (mit Kosten)",
  "ziel":"Echte SMS, echtes Google, echtes Apple, echte E-Mail – und der Testmodus ist aus.",
  "du":"Konten bei Twilio, Google Cloud, Apple Developer, Resend anlegen; Schlüssel bei Render eintragen (ich zeige dir jeden Schritt).",
  "punkte":[
   {"t":"SMS-Codes (Twilio)","k":"ca. 0,13 € pro Code.","u":[
     "Konto anlegen, Verify-Dienst einrichten.",
     "Schlüssel bei Render eintragen (TWILIO_…).",
     "Nur erlaubte Länder freischalten (Schutz vor SMS-Betrug).",
     "Guthaben aufladen, Auto-Aufladen mit Grenze."]},
   {"t":"E-Mail-Codes (Resend)","k":"kostenlos bis ca. 3.000 Mails im Monat (laut Anbieter, vor Start prüfen).","u":[
     "Konto, eigene Domain bestätigen, Absender-Adresse.",
     "Schlüssel bei Render eintragen."]},
   {"t":"Google-Anmeldung","k":"kostenlos.","u":[
     "Google-Cloud-Projekt, Client-ID erstellen.",
     "Erlaubte Adresse = Render-Adresse bzw. eigene Domain.",
     "App in der Google-Auth-Plattform veröffentlichen, Datenschutz-Link angeben.",
     "GOOGLE_CLIENT_ID bei Render eintragen.",
     "Für die echte Handy-App später eigene Client-IDs für iPhone und Android."]},
   {"t":"Apple-Anmeldung","k":"99 € pro Jahr (Apple-Entwicklerkonto).","u":[
     "Apple Developer Program als Einzelperson.",
     "App-ID und Service-ID, Domain bestätigen, Schlüssel erstellen.",
     "APPLE_CLIENT_ID bei Render eintragen.",
     "Dasselbe Konto braucht man für TestFlight und den App Store."]},
   {"t":"Face ID / Passkey","k":"kostenlos, schon gebaut.","u":[
     "Achtung: Passkeys hängen an der Adresse. Wechseln wir von onrender.com auf eine eigene Domain, müssen alle ihr Face ID neu einrichten – deshalb Domain vor dem Start festlegen."]},
   {"t":"Testmodus aus","k":"Erst wenn alles oben läuft.","u":[
     "STRICT_AUTH=1 bei Render.",
     "Test mit 2 Handys: Anmelden, Abmelden, Konto zurückholen, Nummer wechseln."]},
   {"t":"Kleiderschrank (meine Deutung – bitte bestätigen)","k":"Die KI für Kleidung.","u":[
     "Google-Gemini-Guthaben für das KI-Produktfoto (ca. 4 ct pro Teil) und die Anprobe (ca. 6 ct pro neues Outfit).",
     "GEMINI_API_KEY bei Render, Budget-Grenze bei Google einstellen.",
     "Die kostenlose Version der Kleidungsfotos läuft schon (seit heute live)."]},
   {"t":"Mo (Anthropic)","k":"ca. 0,8 ct pro Nachricht mit Zwischenspeicher.","u":[
     "Guthaben aufladen, ANTHROPIC_API_KEY bei Render.",
     "Zwischenspeicher einbauen (macht Mo ca. 3× billiger).",
     "Tagesgrenze pro Person, Budget-Grenze bei Anthropic."]}],
  "abend":["Jede Anmeldeart mit echtem Code/echtem Konto getestet.","Kosten-Grenzen bei jedem Anbieter aktiv."]},
 {"id":"tag5","tag":"Tag 5","titel":"Kontrolle (Abschluss)",
  "ziel":"Alles aus der Tabelle steckt wirklich in der App – nicht nur auf dem Papier.",
  "du":"Am Ende: dein Ja oder Nein.",
  "punkte":[
   {"t":"Tägliche Kontrolle (am Ende von Tag 1–4)","k":"Kein Tag endet ohne Prüfung.","u":[
     "Jeder Punkt des Tages ist in der echten App geprüft, mit Beweis (Bild oder Test).",
     "Alle bisherigen Tests laufen noch (nichts kaputt gemacht).",
     "Fehlende Punkte werden ehrlich genannt, nicht versteckt.",
     "Live erst nach deinem Ja."]},
   {"t":"Gesamtkontrolle","k":"Ein letzter kompletter Durchgang.","u":[
     "Als neuer Nutzer: Anmelden → alle Funktionen → Konto löschen.",
     "Alle Geräte und alle 8 Sprachen, hell und dunkel.",
     "Sicherheitstests komplett.",
     "Apple- und Google-Checkliste ein letztes Mal Punkt für Punkt.",
     "Kosten-Grenzen aktiv, Datensicherung getestet.",
     "Bericht mit Bildern: was fertig ist, was offen ist."]}],
  "abend":["Dein Ja → hochladen."]}
]

VORSCHLAEGE = [
 ("App-Verpackung (echte App statt Webseite)","Aus der Web-App eine echte iPhone- und Android-App machen (Capacitor), bauen ohne Mac über Codemagic (kostenlos), Symbol, Startbild, iPhone-Mitteilungen.","eigener Tag"),
 ("Testen auf echten Handys","TestFlight (braucht Apple 99 €), Google geschlossener Test (12 Tester, 14 Tage – Pflicht vor dem Start).","eigener Tag"),
 ("Farbfilter","Dein Punkt 3 von vorhin: Filter nach Farben im Kleiderschrank (Farben sind schon gespeichert).","halber Tag"),
 ("Kosten-Schutz","Budget-Grenzen bei jedem Anbieter + Tagesgrenzen pro Person, damit nie eine Überraschungs-Rechnung kommt.","in Tag 4"),
 ("Premium / Geld verdienen","Falls gewünscht: was Premium kann, Preis, Kauf nur über Apple/Google (15 % Anteil).","später"),
 ("Kundendienst","Support-E-Mail (z. B. auf deiner Domain), Antwortzeit, häufige Fragen (Mo hilft schon).","in Tag 3"),
 ("Fotos auslagern","Fotos liegen heute in der Datenbank – die wird damit schnell voll. Später in einen günstigen Bilderspeicher verschieben.","später"),
]
