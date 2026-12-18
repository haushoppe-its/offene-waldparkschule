# Prüfungen

Was automatisch geprüft wird, damit die Website heil bleibt, auch wenn viele mitmachen. Jede Prüfung läuft in der CI (`.github/workflows/ci.yml`) bei jedem Pull-Request und jedem Push auf `main`; schlägt eine fehl, lässt sich der Pull-Request nicht mergen.

Die Regeln für Beiträge laufen als Erstes und aus dem Basis-Commit, nicht aus dem Pull-Request; erst danach werden Pakete installiert, und zwar ohne Install-Skripte. Die Vorschau (`vorschau.yml`) prüft, dass die Nummer des Pull-Requests zum gebauten Commit gehört, und entfernt Dateien, die Cloudflare Pages als Code ausführen würde.

## Vor dem Bauen

| Prüfung | Datei | Was sie verlangt |
| --- | --- | --- |
| Regeln für Beiträge | `scripts/pruefung/pr-pruefen.mjs`, Regeln in `scripts/pruefung/regeln.mjs` | Von außen nur Dateien unter `src/content/`, nur Markdown und Bilder, kein HTML, keine Skript-Links, echte Bilder ohne Kameradaten und unter 8 MB, Häkchen zu den Rechten |
| Typografie | `scripts/typografie-pruefen.mjs` | Kein Geviertstrich (U+2014), kein Mittelpunkt (U+00B7) in Quelltext und Doku |
| Tests | `npm run check`, Dateien `*.test.mjs` | Die Regeln oben, Schema und Editor deckungsgleich, Titel- und Textlängen, sicheres JSON-LD, Bereinigen von Fotos, Instagram-Hilfen |

## Beim Bauen

| Prüfung | Wo | Was sie verlangt |
| --- | --- | --- |
| Schema | `src/lib/sammlungen.mjs` | Jede Datei einer Sammlung hat genau die festgelegten Felder (Zod mit `.strict()`) |
| Text der Beiträge | `src/lib/html-sicher.mjs` | Vom fertigen HTML bleiben nur die Tags des Editors (Absätze, fett, kursiv, Links, Listen), Links nur zu Seiten der Website, https, Mail und Telefon; alles andere wird Text. Letzte Sicherung, falls etwas an der Prüfung der Pull-Requests vorbeikommt |

## Nach dem Bauen (`npm run build`)

| Schritt | Datei | Was er tut |
| --- | --- | --- |
| Bilder aufräumen | `scripts/bilder-aufraeumen.mjs` | Löscht Bilder ohne Verweis, damit kein Original in voller Auflösung öffentlich liegt (`docs/fotos.md`) |
| Vorschau kennzeichnen | `scripts/vorschau-kennzeichnen.mjs` | Hält die Vorschau aus Suchmaschinen heraus, solange die Adresse nicht waldparkschule.de ist (`site.mjs`), und bricht ab, wenn ein Pfad in `_headers` doppelt vorkommt (Cloudflare wertet je Pfad nur einen Block aus) |
| Weiterleitungen | `scripts/weiterleitungen-pruefen.mjs` | Jedes Ziel in `_redirects` gibt es, samt Sprungmarke |
| Seiten | `scripts/seiten-pruefen.mjs` | Jede Seite: Deutsch, genau ein h1, Titel, Beschreibung, canonical, Bilder mit alt, keine toten internen Verweise, Typografie im fertigen Text. Der Editor unter `/admin/` baut seine Oberfläche selbst; für ihn gelten nur Sprache, Titel, Verweise und `noindex` |

## Im Browser (`npm run e2e`, Playwright)

| Test | Datei | Was er prüft |
| --- | --- | --- |
| Seiten in fünf Breiten | `e2e/seiten.spec.ts` | Alle festen Seiten und alle Beiträge bei 320, 390, 834, 1440 und 2560 px: kein waagerechtes Scrollen, kein Text unter dem Tier der Bühne, keine Fehler in der Konsole, alle Bilder geladen, jeder Text mit Kontrast nach WCAG AA (`e2e/kontrast-pruefen.js`), keine Verletzung der Content-Security-Policy aus `public/_headers` |
| Editor | `e2e/editor.spec.ts` | `/admin/` mit der CSP für den Editor: startet auf Deutsch, lädt Skript, Sprachdatei und Schriften von der eigenen Seite, fragt außer GitHub keinen fremden Server an, keine fehlende Datei, keine Fehler in der Konsole, `noindex` |
| Bedienung | `e2e/bedienung.spec.ts` | Menü am Telefon samt Escape, Navigation in einer Zeile, Lightbox mit Pfeiltasten und Fokus, Link „Zum Inhalt“ mit der Tastatur, Kopf für Suchmaschinen und Teilen |

Lokal: `npm run build`, dann `npm run e2e`. Beim ersten Mal den Browser holen: `npm run playwright -- install chromium`.

## Was keine Maschine prüft

Ob eine Seite gut aussieht, ob ein Text stimmt und ob ein Foto passt, sieht ein Mensch: die Redaktion in der Vorschau jedes Pull-Requests.
