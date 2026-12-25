# Prüfungen

Was automatisch geprüft wird, damit die Website heil bleibt, auch wenn viele mitmachen. Jede Prüfung läuft in der CI (`.github/workflows/ci.yml`) bei jedem Pull-Request und jedem Push auf `main`; schlägt eine fehl, lässt sich der Pull-Request nicht mergen.

Die Regeln für Beiträge laufen als Erstes und aus dem Basis-Commit, nicht aus dem Pull-Request; erst danach werden Pakete installiert, und zwar ohne Install-Skripte. Weil ein Pull-Request seine eigene `ci.yml` ändern kann, laufen dieselben Regeln noch einmal aus `main`, bevor seine Vorschau veröffentlicht wird (`vorschau.yml`), und im Abgleich (`abgleich.yml`). Beide lesen den Pull-Request nur als Git-Objekte und führen nichts aus ihm aus. Die Vorschau prüft außerdem, dass die Nummer des Pull-Requests zum gebauten Commit gehört, und entfernt Dateien, die Cloudflare Pages als Code ausführen würde.

## Vor dem Bauen

| Prüfung | Datei | Was sie verlangt |
| --- | --- | --- |
| Regeln für Beiträge | `scripts/pruefung/pr-pruefen.mjs`, Stufen in `scripts/pruefung/stufen.mjs`, Inhalte in `scripts/pruefung/regeln.mjs` | Was die Stufe des Autors erlaubt (alle, Schulteam, Maintainer): für alle nur neue Beiträge und Termine, kleine Korrekturen und reine Textkorrekturen in Seiten bis zu einer Grenze, nichts löschen, keine Kontaktangaben, Bankverbindungen oder bestehenden Links ändern; für alle Stufen keine symbolischen Links oder Submodule und keine unsichtbaren oder die Leserichtung umkehrenden Zeichen. Dazu unter `src/content/` nur Markdown und Bilder, kein HTML, keine Skript-Links, echte Bilder unter 8 MB, Häkchen zu den Rechten. Läuft auch, wenn nur die Beschreibung geändert wird |
| Typografie | `scripts/typografie-pruefen.mjs` | Kein Geviertstrich (U+2014), kein Mittelpunkt (U+00B7) in Quelltext und Doku |
| Tests | `npm run check`, Dateien `*.test.mjs` | Die Regeln oben, Schema und Editor deckungsgleich, Titel- und Textlängen, sicheres JSON-LD, Bereinigen von Fotos, Instagram-Feed vom Abruf bis zur Ablage (gegen einen eigenen Server), Ordnung nach Jahr und Schuljahr |

## Beim Bauen

| Prüfung | Wo | Was sie verlangt |
| --- | --- | --- |
| Schema | `src/lib/sammlungen.mjs` | Jede Datei einer Sammlung hat genau die festgelegten Felder (Zod mit `.strict()`) |
| Text der Beiträge | `src/lib/html-sicher.mjs` | Vom fertigen HTML bleiben nur die Tags des Editors (Absätze, fett, kursiv, Links, Listen), Links nur zu Seiten der Website, https, Mail und Telefon; alles andere wird Text. Letzte Sicherung, falls etwas an der Prüfung der Pull-Requests vorbeikommt |

## Nach dem Bauen (`npm run build`)

| Schritt | Datei | Was er tut |
| --- | --- | --- |
| Bilder aufräumen | `scripts/bilder-aufraeumen.mjs` | Löscht Bilder ohne Verweis, damit kein Original in voller Auflösung öffentlich liegt (`docs/fotos.md`) |
| Vorschaubilder | `scripts/vorschaubilder.mjs` | Geht durch alle fertigen Seiten und rendert jeder ihr eigenes Bild zum Teilen aus Titel, Satz, Tier und Farbe ihrer Bühne (`vorlagen/vorschaubild.html`), auch jedem neuen Beitrag ohne Foto. Bricht ab, wenn der Alternativtext nicht zur Bühne passt |
| Header | `scripts/headers-pruefen.mjs` | Bricht ab, wenn `_headers` oder `_redirects` ein Zeichen außerhalb von ASCII enthält (Cloudflare ignoriert sonst die Datei) oder ein Pfad in `_headers` doppelt vorkommt (Cloudflare wertet je Pfad nur einen Block aus) |
| Weiterleitungen | `scripts/weiterleitungen-pruefen.mjs` | Jedes Ziel in `_redirects` gibt es als Seite oder Datei, samt Sprungmarke |
| Seiten | `scripts/seiten-pruefen.mjs` | Jede Seite: Deutsch, genau ein h1, Titel, Beschreibung, canonical, ein vorhandenes, eigenes Vorschaubild zum Teilen (`og:image`), Bilder mit alt, keine toten internen Verweise, kein Link ins Leere (`href="#"`), Typografie im fertigen Text. Der Editor unter `/admin/` baut seine Oberfläche selbst; für ihn gelten nur Sprache, Titel, Verweise und `noindex` |

## Im Browser (`npm run e2e`, Playwright)

| Test | Datei | Was er prüft |
| --- | --- | --- |
| Seiten in fünf Breiten | `e2e/seiten.spec.ts` | Alle festen Seiten und alle Beiträge bei 320, 390, 834, 1440 und 2560 px: kein waagerechtes Scrollen, kein Text unter dem Tier der Bühne, der Text der Bühne weder unter dem Kopf noch außerhalb der Bühne, das Tier nie in der Fußzeile, keine Fehler in der Konsole, alle Bilder geladen, jeder Text mit Kontrast nach WCAG AA (`e2e/kontrast-pruefen.js`), keine Verletzung der Content-Security-Policy aus `public/_headers` |
| Editor | `e2e/editor.spec.ts` | `/admin/` mit der CSP für den Editor: startet auf Deutsch, lädt Skript, Sprachdatei und Schriften von der eigenen Seite, fragt außer GitHub keinen fremden Server an, keine fehlende Datei, keine Fehler in der Konsole, `noindex` |
| Bedienung | `e2e/bedienung.spec.ts` | Menü am Telefon samt Escape, Navigation in einer Zeile, Lightbox mit Pfeiltasten und Fokus, Link „Zum Inhalt“ mit der Tastatur, Kopf für Suchmaschinen und Teilen, Gesang des Singvogels an und aus mit gemerkter Wahl |

Lokal: `npm run build`, dann `npm run e2e`. Beide brauchen Chromium; beim ersten Mal holen: `npm run playwright -- install chromium`.

## Im Pull-Request (`abgleich-anstossen.yml`, dann `abgleich.yml`)

| Prüfung | Datei | Was sie tut |
| --- | --- | --- |
| Abgleich | `scripts/pruefung/abgleich.mjs` | Kommentar im Pull-Request: Stufe, Regeln, jede geänderte E-Mail-Adresse, Telefonnummer, Bankverbindung und jeder Link mit „vorher“ und „nachher“, neue fremde Domains, geänderte Formulare, Liste der Dateien; Abweichung ist, was die Beschreibung nicht erwähnt; dazu eine Einschätzung über Cloudflare Workers AI, ob die Änderung zur Beschreibung passt. Bei einer Abweichung oder fehlender Beschreibung ein großer Warnkasten und das Label „nicht angekündigt“. Er warnt nur, er sperrt nichts |

Nach dem Umzug auf die Domain der Schule prüft `npm run weiterleitungen:live -- <Adresse> --hosts` die Weiterleitungen am Server (`scripts/weiterleitungen-live.mjs`).

## Was keine Maschine prüft

Ob eine Seite gut aussieht, ob ein Text stimmt und ob ein Foto passt, sieht ein Mensch: das Schulteam in der Vorschau jedes Pull-Requests. Auch die Einschätzung der KI im Abgleich kann sich irren; freigeben darf nur ein Mensch.
