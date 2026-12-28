# Server und Datenbank nach Frankfurt umziehen

**Warum:** Render legt neue Server normalerweise in den USA an, und die Region lässt sich danach nicht mehr ändern ([Render](https://render.com/docs/blueprint-spec)). Mit einem Server in Frankfurt liegen die Daten in der EU, und die App reagiert in Deutschland schneller.
**Wann:** Am besten **vor** den ersten echten Nutzern. Dauer etwa 30 Minuten, kurz ist die App nicht erreichbar.

## Zuerst nachsehen
Render → dein Dienst → **Settings** → **Region**. Und Neon → dein Projekt → **Settings** → **Region**. Steht bei beiden „Frankfurt“, bist du fertig.

## Umzug
1. **Sicherung holen:** Kontrollzentrum (`/admin`) → Mehr → Sicherung → herunterladen. Passwort gut aufschreiben, ohne das Passwort ist die Datei wertlos
2. **Neon:** neues Projekt anlegen, Region **Europe (Frankfurt)**. Die neue Datenbank-Adresse kopieren
3. **Render:** New → **Web Service** → dasselbe GitHub-Projekt, Zweig `claude/wardrobe-feature-planning-m0w8o1`, Root Directory `server`, Build Command `npm install`, Start Command `npm start`, Region **Frankfurt**
4. **Environment:** alle Einträge vom alten Dienst übernehmen, nur `DATABASE_URL` ist die neue Adresse
5. Warten, bis der neue Dienst läuft, dann `/admin` auf der neuen Adresse öffnen → Mehr → Sicherung → **Sicherung zurückholen**. Das geht nur, solange die neue Datenbank leer ist, also **vorher niemanden registrieren**
6. Prüfen: anmelden, Garderobe und Chats ansehen
7. Erst wenn alles da ist, den alten Dienst in Render **anhalten** (Suspend), nicht löschen. Nach 2 Wochen darf er weg

## Wichtig
- Die Internet-Adresse ändert sich. **Face ID (Passkeys) gehört immer zu einer Adresse** und muss neu eingerichtet werden. Mit Telefonnummer kommt jeder weiter in sein Konto
- Deshalb der beste Zeitpunkt: zusammen mit deiner **eigenen Adresse** (zum Beispiel `lookgood-app.de`, etwa 15 € im Jahr). Danach ändert sie sich nie wieder
- Bei Google-Anmeldung und Apple muss die neue Adresse ebenfalls eingetragen werden
- Geprüft habe ich das Sichern und Zurückholen mit einer Testdatenbank auf zwei Servern. Bei Render und Neon selbst habe ich keinen Zugang
