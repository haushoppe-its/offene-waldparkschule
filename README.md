# Offene Waldparkschule

Die Website der Gemeinschaftsschule Waldparkschule Heidelberg, offen für die ganze Schulgemeinschaft. Der Quelltext liegt hier öffentlich, und alle können Verbesserungen vorschlagen: das Schulteam im Redaktionssystem, Lehrkräfte direkt auf GitHub, Eltern, Schülerinnen und Schüler auch mit einem KI-Assistenten. Jeder Vorschlag bekommt eine Vorschau und wird automatisch geprüft; online geht er erst, wenn ein Mensch aus dem Schulteam ihn freigibt.

**Website:** [waldparkschule-live.haushoppe-its.de](https://waldparkschule-live.haushoppe-its.de) (zieht später auf waldparkschule.de um)

## Mitmachen

### Für das Schulteam: im Redaktionssystem

Neuigkeiten, Termine, das Kollegium und die Meilensteine pflegt das Schulteam im Browser, ohne Vorkenntnisse:

1. Auf der Website `/admin` aufrufen und mit dem GitHub-Konto anmelden.
2. Einen Beitrag, Termin oder eine Person anlegen oder ändern und speichern.
3. Aus jedem gespeicherten Eintrag wird ein Vorschlag mit eigener Vorschau-Adresse. Erst die Freigabe bringt ihn auf die Website.

Wer zum Schulteam gehört, ist im Repository als Collaborator eingetragen.

### Für Lehrkräfte mit GitHub-Konto: direkt auf GitHub

Eine Datei unter [`src/content/`](src/content/) öffnen, auf den Stift klicken, ändern und „Propose changes“ wählen. Für Texte der Seiten gilt dasselbe unter [`src/pages/`](src/pages/), dort sind kleine Textkorrekturen möglich. Ein KI-Assistent hilft auch hier, siehe unten.

### Für Eltern, Schülerinnen und Schüler: mit KI mitmachen

Einen Tippfehler gefunden, einen Bericht vom Sportfest geschrieben, einen Termin, der fehlt? Ein KI-Assistent mit Zugang zu GitHub (etwa Claude Code im Web, GitHub Copilot oder Codex) setzt das für Sie um, Sie beschreiben nur auf Deutsch, was sich ändern soll. Die Anleitung Schritt für Schritt mit Vorlagen zum Kopieren: **[Mit KI mitmachen](docs/mit-ki-mitmachen.md)**.

Ein Beispiel für den Auftrag an den Assistenten:

> Lies AGENTS.md in diesem Repository und halte dich daran. Lege einen Beitrag über unser Sportfest am 12. Juni an: Alle Klassen waren dabei, die 7b hat die Staffel gewonnen. Ändere nur diesen einen Beitrag. Schreib in die Beschreibung des Pull-Requests genau, welche Datei du angelegt hast und was darin steht.

Ein Konto bei GitHub gibt es ab 13 Jahren. Jüngere Kinder schreiben ihre Beiträge mit einer Lehrkraft, die sie einreicht.

## Wer was ändern darf

| Wer | Was |
| --- | --- |
| **Alle** mit GitHub-Konto | Neue Beiträge und Termine, kleine Korrekturen an bestehenden Beiträgen und Terminen, kleine Textkorrekturen in den Seiten. Nichts löschen, keine Kontaktangaben, Bankverbindungen oder bestehenden Links ändern. |
| **Schulteam** (Collaborators) | Alle Inhalte, auch Kollegium und Meilensteine, die Formulare unter `public/dokumente/` und die Texte der Seiten. |
| **Maintainer** (in [`.github/MAINTAINER`](.github/MAINTAINER)) | Alles, auch Gestaltung, Code und Einstellungen, immer mit Prüfung und Freigabe. |

## Wie jeder Vorschlag geprüft wird

- **Prüfung:** Ein Workflow prüft jeden Pull-Request, bevor ein Mensch ihn ansieht: Ist die Änderung für die Stufe erlaubt, ist der Text frei von HTML und Skripten, sind Fotos echte Bilder, läuft der Build, stimmt die Darstellung in fünf Bildschirmbreiten? Was nicht passt, steht in einfachen Worten in der Meldung.
- **Vorschau:** Jeder Pull-Request bekommt eine eigene Adresse, unter der die Website mit der Änderung zu sehen ist. Der Bot schreibt den Link in den Pull-Request.
- **Abgleich:** Der Bot vergleicht die Beschreibung des Pull-Requests mit dem, was die Änderung tatsächlich tut. Er zeigt jede geänderte E-Mail-Adresse, Telefonnummer, Bankverbindung und jeden neuen Link mit „vorher“ und „nachher“, und eine KI fasst die Änderung zusammen. Tut die Änderung mehr, als angekündigt ist, oder erwähnt die Beschreibung eine solche Angabe nicht, steht oben eine große Warnung.
- **Freigabe:** Online geht nur, was ein Mensch aus dem Schulteam oder ein Maintainer freigegeben hat.

Alle Prüfungen im Einzelnen: [Prüfungen](docs/pruefungen.md).

## Für Entwicklerinnen und Entwickler

```bash
npm ci --ignore-scripts
npm run playwright -- install chromium   # einmalig, für Vorschaubilder und Tests
npm run dev      # http://localhost:4203
npm run check    # Typografie und Tests
npm run build    # statische Seite nach dist/, mit Prüfungen
npm run e2e      # Tests im Browser gegen dist/
```

Die Regeln für Menschen und KI-Assistenten stehen in [`CLAUDE.md`](CLAUDE.md), die Kurzfassung für Assistenten in [`AGENTS.md`](AGENTS.md).

## Mehr dazu

- [Mitmachen](CONTRIBUTING.md): Wege, Regeln und Meldungen der Prüfung
- [Mit KI mitmachen](docs/mit-ki-mitmachen.md): Schritt für Schritt, mit Vorlagen für den Assistenten
- [Pflegekonzept](docs/pflegekonzept.md): wer was ändert und wie die Website geschützt ist
- [Einrichtung](docs/einrichtung.md): Hosting, Editor, Instagram, Regeln auf GitHub
- [Prüfungen](docs/pruefungen.md): was automatisch geprüft wird
- [Fotos](docs/fotos.md): Archiv in bester Qualität, wie die Web-Fassungen entstehen
- [Foto löschen](docs/loeschen.md): wenn eine Einwilligung zurückgezogen wird

## Lizenzen

- **Quelltext:** MIT (siehe [`LICENSE`](LICENSE)).
- **Inhalte, die im Projekt neu entstehen** (Texte, Grafiken, Gestaltung): [CC0 1.0 Universell](https://creativecommons.org/publicdomain/zero/1.0/deed.de). Soweit ein Verzicht auf Urheber- und Leistungsschutzrechte gesetzlich nicht möglich ist, räumt der Urheber jedermann ein unentgeltliches, unwiderrufliches und inhaltlich, zeitlich und räumlich unbeschränktes Nutzungsrecht ein.
- **Fotos in Beiträgen** (`src/content/`): CC BY 4.0, eingeräumt von der Person, die sie gemacht hat (Häkchen im Pull-Request oder Pflichtfeld im Editor). Die Rechte abgebildeter Personen bleiben davon unberührt.
- **Ausgenommen** sind bestehende Inhalte der Schule und Werke Dritter. Sie stehen unter den Bedingungen ihrer Urheber:
  - die Zeichnungen der Waldparktiere von Mehrdad Zaeri (`src/design-system/tiere/`), auch im Vorschaubild beim Teilen und in den Favicons (`public/og/`, `public/favicon.ico`, `public/apple-touch-icon.png`),
  - die Fotos der Schule (`src/design-system/fotos/`, dazu jedes Foto in `src/content/`, bei dem im Beitrag `rechte: "schulfoto"` steht) und ihre Formulare (`public/dokumente/`),
  - die Logos von IServ und Untis (`src/design-system/logos/`),
  - der Vogelgesang auf der Seite „Neu bei uns“, eine Aufnahme von duck37fm (Freesound), gemeinfrei unter CC0 1.0 (`public/audio/LIZENZ.txt`),
  - die Schriften Inter und Patrick Hand (SIL Open Font License, `src/design-system/fonts/LIZENZEN.txt`),
  - der Editor Sveltia CMS (MIT, `public/admin/sveltia/LICENSE.txt`) mit seinen Schriften (SIL Open Font License und Apache 2.0, `public/admin/sveltia/fonts/LIZENZEN.txt`).
