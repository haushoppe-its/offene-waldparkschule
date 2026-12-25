# Fotos: Archiv in bester Qualität

Die Fotos dieser Website sind ein Archiv der Schule. Jedes Foto liegt im Repository in der besten Fassung, die es gibt. Was Besucherinnen und Besucher zu sehen bekommen, rechnet der Build daraus selbst aus. Versioniert wird nur das Original, nie eine abgeleitete Fassung.

## Was wo liegt

| Was | Wo | Wer pflegt |
| --- | --- | --- |
| Fotos der Seiten (Rundgang, Mensa, Kollegium …) | `src/design-system/fotos/<name>.jpg` | Maintainer |
| Fotos zu Beiträgen | neben dem Beitrag in `src/content/beitraege/` | Redaktion, im Editor oder per Pull-Request |
| Zeichnungen der Waldparktiere | `src/design-system/tiere/` | niemand: Werke von Mehrdad Zaeri, werden unverändert ausgeliefert |
| Instagram-Beiträge | `public/instagram/`, nicht im Repository | der nächtliche Build (`scripts/instagram-holen.mjs`) |

## Wie ein Foto ins Archiv kommt

1. **Die beste Fassung nehmen:** höchste Auflösung, unbeschnitten, farbecht. Liegen mehrere Fassungen vor, die größte.
2. **Nie hochskalieren:** Ein künstlich vergrößertes Foto erfindet Details. Gibt es nur eine kleine Fassung, ist das in Ordnung: Das Archiv hält den besten Stand fest, nicht mehr.
3. **Kameradaten behalten:** Aufnahmezeit und Kamera sagen später, wann ein Foto entstanden ist. Sie bleiben im Archiv unverändert, auch der Ort, wenn die Kamera ihn speichert. Das Repository ist öffentlich, die Angaben sind dort also lesbar; die Web-Fassungen auf der Website enthalten sie nicht. Soll der Ort eines Fotos nicht öffentlich sein, entfernt `node scripts/foto-bereinigen.mjs <foto.jpg>` alle Kameradaten eines JPEG, ohne das Bild neu zu kodieren.
4. **Aufhellen ist erlaubt:** Ein Foto, auf dem sonst kaum etwas zu erkennen ist, darf aufgehellt und entrauscht werden. Dargestellt wird nur, was die Kamera aufgenommen hat; nichts wird dazugemalt.
5. **Sprechender Dateiname:** klein, mit Bindestrichen, ohne Umlaute, etwa `sommerfest-2027.jpg`.
6. **Bessere Fassungen sind willkommen:** Taucht später ein besseres Foto desselben Motivs auf, ersetzt es das schwächere unter demselben Namen.

## Was der Build daraus macht

- Die Fotowand (`src/components/Fotowand.astro`) rechnet jedes Archivfoto in AVIF und WebP in den Breiten 480, 800, 1200 und 1600 px um, nie breiter als das Original. Der Browser wählt die passende Fassung.
- Für die große Ansicht (Lightbox) entsteht eine WebP-Fassung bis 1600 px.
- `scripts/bilder-aufraeumen.mjs` löscht nach dem Bauen jedes Bild, auf das keine Seite verweist. So liegt kein Original in voller Auflösung öffentlich auf dem Server.
- Die Web-Fassungen landen in `node_modules/.astro`; die CI hebt sie im Bild-Cache auf, damit nur neue Fotos gerechnet werden.

## Rechte und Löschen

- Wer ein Foto einreicht, bestätigt die Rechte daran (Pflichtfeld im Editor, Häkchen im Pull-Request); siehe [Pflegekonzept](pflegekonzept.md).
- Fotos, die die Schule schon auf www.waldparkschule.de veröffentlicht hat, tragen im Beitrag `rechte: "schulfoto"`. Sie stehen nicht unter CC BY 4.0.
- Namen von Kindern im Bild, etwa auf Plakaten oder Namenskärtchen, werden vor dem Einstellen unkenntlich gemacht. Ein solches Foto kommt ohne Kameradaten ins Repository, denn darin steckt oft ein kleines Vorschaubild ohne die Änderung.
- Wird eine Einwilligung zurückgezogen, verschwindet das Foto aus der ganzen Historie: [Foto löschen](loeschen.md).
- Fotos der Schule und Werke Dritter stehen nicht unter der offenen Lizenz der Website (`README.md`).

## Woher die Fotos der Seiten stammen

Die Fotos in `src/design-system/fotos/` sind die Originale, die die Schule auf ihrer bisherigen Website veröffentlicht hat, in voller Auflösung von dort übernommen und mit `scripts/foto-bereinigen.mjs` von Kameradaten befreit. Hat die Schule größere Fassungen, ersetzen sie diese.
