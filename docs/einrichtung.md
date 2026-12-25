# Einrichtung

Was einmal eingerichtet wird, damit Website, Vorschau, Editor und Instagram laufen. Secrets stehen nur bei GitHub, nie im Repository.

## Cloudflare Pages

- Pages-Projekt `offene-waldparkschule` (Direct Upload), eigene Adresse per CNAME auf `offene-waldparkschule.pages.dev`.
- Secrets im Repository: `CLOUDFLARE_API_TOKEN` (nur Account > Cloudflare Pages > Edit) und `CLOUDFLARE_ACCOUNT_ID`.
- Ohne diese Secrets bauen `deploy.yml` und `vorschau.yml` nur und laden nichts hoch.

## Editor (Sveltia CMS)

- Anmeldung über GitHub: eine GitHub-OAuth-App der Schule und der Worker `sveltia-cms-auth` im Cloudflare-Konto der Schule.
- Die Adresse des Workers steht in der Variable `EDITOR_AUTH_URL` des Builds (keine geheime Angabe). Ohne sie meldet man sich im Editor mit einem persönlichen GitHub-Token an.
- Wer im Editor arbeitet, braucht Schreibrechte im Repository: Das Schulteam wird als Collaborator eingeladen (Settings > Collaborators). Collaborators gehören für die Prüfung zur Stufe „Schulteam“.
- Der Editor liegt fertig im Repository unter `public/admin/sveltia/`: Skript, nachgeladene Teile, Sprachdateien und Schriften, geholt von `scripts/editor-holen.mjs`. Version und Prüfsummen stehen in `scripts/editor-version.json`; das Skript übernimmt nur, was dazu passt, und schreibt die beiden Adressen um, unter denen Sveltia Sprachdateien und Schriften sonst bei unpkg.com und jsDelivr holt. So verlässt beim Arbeiten im Editor nur der Verkehr mit GitHub die Seite.
- Update: unter Actions den Workflow „Editor aktualisieren“ starten. Er holt die neueste Version, baut, prüft den Editor im Browser und schiebt einen Branch; den Pull-Request legt man über den Link in der Zusammenfassung des Laufs an. Nach CI und Vorschau einmal unter `/admin` der Vorschau mit einem Zugriffstoken anmelden und einen Eintrag öffnen, dann mergen. Lokal geht dasselbe mit `node scripts/editor-holen.mjs --neueste`.
- Verlangt eine neue Version eine neue Schriftfamilie, bricht das Skript ab, bis ihre Lizenz in `LIZENZEN` im Skript steht.

## Instagram

Die Website zeigt die drei neuesten Beiträge und Reels im Schulleben. Sie holt sie beim nächtlichen Bauen; ohne Token fehlt der Bereich einfach.

**Einmal einrichten** (etwa eine halbe Stunde, am Rechner, mit Zugriff auf das Instagram-Konto der Schule):

1. In der Instagram-App das Konto der Schule auf ein professionelles Konto umstellen: Einstellungen, „Kontotyp und Tools“. Eine Facebook-Seite braucht es nicht.
2. Auf https://developers.facebook.com mit dem Konto der Person anmelden, die das künftig betreut, und eine neue App anlegen, Anwendungsfall „Messaging und Content auf Instagram verwalten“. Die Schule bekommt ihre eigene App; nie die App oder den Token eines anderen Projekts mitbenutzen.
3. In der App unter „App-Rollen“ das Konto der Schule als Instagram-Tester eintragen. Die Einladung danach auf instagram.com annehmen: Einstellungen, „Apps und Websites“, „Tester-Einladungen“.
4. Im Anwendungsfall den Bereich „API-Einrichtung mit Instagram-Login“ öffnen und nur die Berechtigung `instagram_business_basic` hinzufügen. Sie erlaubt Lesen, sonst nichts. Eine App-Prüfung durch Meta ist für das eigene Konto nicht nötig.
5. Unter „Zugriffstokens generieren“ das Konto der Schule verbinden und den Token erzeugen. Er gilt 60 Tage.
6. Den Token direkt bei GitHub eintragen, nie per Mail oder Chat verschicken: Settings, „Secrets and variables“, „Actions“, „New repository secret“, Name `INSTAGRAM_TOKEN`.
7. Für die Verlängerung ein zweites Secret `GH_SECRETS_TOKEN` anlegen (unten beschrieben).
8. Unter „Actions“ den Workflow „Deploy“ von Hand starten. Danach steht der Bereich „Auf Instagram“ im Schulleben.

**Danach läuft es von selbst:** Der nächtliche Lauf verlängert den Token und speichert ihn. Fällt das länger als 60 Tage aus oder ändert sich das Passwort des Kontos, die Schritte 5 und 6 wiederholen. Bis dahin zeigt die Website den zuletzt veröffentlichten Stand.

**Für die Schule:** Was auf Instagram als Beitrag oder Reel erscheint, steht in der nächsten Nacht auch auf der Website, die ersten Wörter des Textes als Bildunterschrift. Die Einwilligungen für Fotos müssen darum auch die Website umfassen.

**Die beiden Secrets:**

- `INSTAGRAM_TOKEN`: Token der Instagram-API mit Instagram-Login für das Konto der Schule.
- `GH_SECRETS_TOKEN`: fine-grained Token nur für dieses Repository mit „Secrets: Read and write“, damit der nächtliche Lauf den verlängerten Instagram-Token zurückschreiben kann. Der eingebaute Token der Workflows kann keine Secrets schreiben; für alles andere auf GitHub (Kommentare, Labels, Vorschau-Link) reicht er.

## Regeln auf GitHub

- Ruleset „main schützen“ (eingerichtet): Pull-Request nötig, Prüfung „pruefen“ grün, eine Freigabe durch jemanden mit Schreibrecht, Freigabe verfällt bei neuen Commits und muss für den letzten Stand von jemand anderem kommen, offene Kommentare erledigt, kein Force-Push, kein Löschen von `main`. Admins dürfen es umgehen (eigene Änderungen, solange es nur einen Maintainer gibt, und der Löschprozess, `docs/loeschen.md`).
- Maintainer stehen in `.github/MAINTAINER`, ein GitHub-Login je Zeile. Die Prüfung liest die Datei aus dem Basis-Commit.
- Wenn die Schule eine eigene Organisation hat: Team „redaktion“ anlegen und in `.github/CODEOWNERS` für `/src/content/` eintragen.
- Actions: Workflows aus Forks laufen beim ersten Beitrag eines Kontos erst nach Freigabe durch einen Maintainer (GitHubs Voreinstellung).
- Sicherheit (eingeschaltet): Secret Scanning mit Push-Schutz, vertrauliche Meldung von Sicherheitslücken (`SECURITY.md`).
- KI im Abgleich (`abgleich.yml`): Secret `KI_TOKEN`, ein Cloudflare-Token nur mit „Account > Workers AI > Read“. Er nutzt das kostenlose Tageskontingent von Workers AI im selben Konto (`CLOUDFLARE_ACCOUNT_ID`). Ohne ihn zeigt der Abgleich nur die festen Befunde.

## Umzug auf waldparkschule.de

1. In `site.mjs` die Adresse auf `https://waldparkschule.de` setzen (ohne `www`). Damit zeigen canonical, Sitemap, `robots.txt` und der Instagram-Fallback auf die neue Adresse.
2. Die Domain im Pages-Projekt hinzufügen, DNS auf Cloudflare Pages zeigen lassen.
3. `www.waldparkschule.de` per Redirect Rule der Zone auf die Adresse ohne `www` leiten, mit 301, Pfad und Parametern; `_redirects` kann nicht nach Host unterscheiden. „Always Use HTTPS“ einschalten, damit `http` ebenfalls weiterleitet.
4. In der Zone ausschalten: „Email Address Obfuscation“ und „Rocket Loader“. Beide fügen eigene Skripte in die Seiten ein; das verletzt die Content-Security-Policy, und Rocket Loader bricht Skripte.
5. Die Weiterleitungen am Server prüfen: `npm run weiterleitungen:live -- https://waldparkschule.de --hosts`. Es ruft jede alte Adresse aus `public/_redirects` auf und prüft, dass `http`, `https`, mit und ohne `www` in einem Schritt auf `https://waldparkschule.de` leiten.
6. Die bisherige Vorschau-Adresse `waldparkschule-live.haushoppe-its.de` auf die neue Domain weiterleiten.
7. In der Google Search Console die Domain bestätigen und die Sitemap einreichen.
