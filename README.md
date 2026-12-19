# Offene Waldparkschule

Die Website der Gemeinschaftsschule Waldparkschule Heidelberg, gebaut mit [Astro](https://astro.build) als statische Seite. Der Quelltext ist offen: Schülerinnen und Schüler, Lehrkräfte und Eltern können Änderungen als Pull-Request vorschlagen, die Redaktion der Schule sichtet und übernimmt sie.

## Loslegen

```bash
npm ci
npm run dev      # http://localhost:4203
npm run check    # Typografie und Tests
npm run build    # statische Seite nach dist/, mit Prüfungen
npm run e2e      # Tests im Browser gegen dist/
```

## Mehr dazu

- [Mitmachen](CONTRIBUTING.md): wie man Änderungen vorschlägt
- [Pflegekonzept](docs/pflegekonzept.md): wer was ändert und wie die Website geschützt ist
- [Einrichtung](docs/einrichtung.md): Hosting, Editor, Instagram, Regeln auf GitHub
- [Prüfungen](docs/pruefungen.md): was automatisch geprüft wird
- [Fotos](docs/fotos.md): Archiv in bester Qualität, wie die Web-Fassungen entstehen
- [Foto löschen](docs/loeschen.md): wenn eine Einwilligung zurückgezogen wird

## Lizenzen

- **Quelltext:** MIT (siehe [`LICENSE`](LICENSE)).
- **Inhalte, die im Projekt neu entstehen** (Texte, Grafiken, Gestaltung): [CC0 1.0 Universell](https://creativecommons.org/publicdomain/zero/1.0/deed.de). Soweit ein Verzicht auf Urheber- und Leistungsschutzrechte gesetzlich nicht möglich ist, räumt der Urheber jedermann ein unentgeltliches, unwiderrufliches und inhaltlich, zeitlich und räumlich unbeschränktes Nutzungsrecht ein.
- **Ausgenommen** sind bestehende Inhalte der Schule und Werke Dritter. Sie stehen unter den Bedingungen ihrer Urheber:
  - die Zeichnungen der Waldparktiere von Mehrdad Zaeri (`src/design-system/tiere/`),
  - die Fotos der Schule (`src/design-system/fotos/` und Fotos in `src/content/`),
  - die Logos von IServ und Untis (`src/design-system/logos/`),
  - der Vogelgesang auf der Seite „Neu bei uns“, eine Aufnahme von duck37fm (Freesound), gemeinfrei unter CC0 1.0 (`public/audio/LIZENZ.txt`),
  - die Schriften Inter und Patrick Hand (SIL Open Font License, `src/design-system/fonts/LIZENZEN.txt`),
  - der Editor Sveltia CMS (MIT, `public/admin/sveltia/LICENSE.txt`) mit seinen Schriften (SIL Open Font License und Apache 2.0, `public/admin/sveltia/fonts/LIZENZEN.txt`).
