# Mitmachen

Die Website der Waldparkschule gehört der ganzen Schulgemeinschaft. Wer etwas verbessern möchte, schlägt es vor; das Schulteam sieht sich jeden Vorschlag an und übernimmt ihn, wenn er passt. Wie das Ganze gedacht ist, steht im [Pflegekonzept](docs/pflegekonzept.md).

## Drei Wege

1. **Im Editor (Schulteam):** Unter `/admin` auf der Website mit dem GitHub-Konto anmelden, Beitrag, Termin oder Person bearbeiten, speichern. Der Editor legt daraus einen Vorschlag an.
2. **Direkt auf GitHub:** Eine Datei unter `src/content/` öffnen, auf den Stift klicken, ändern und „Propose changes“ wählen. GitHub legt dafür eine eigene Kopie des Projekts an.
3. **Mit einem KI-Assistenten:** Schritt für Schritt in [Mit KI mitmachen](docs/mit-ki-mitmachen.md); die Regeln für Assistenten stehen in [`AGENTS.md`](AGENTS.md).

Jeder Vorschlag wird ein Pull-Request. Er wird automatisch geprüft, bekommt eine Vorschau-Adresse und einen Kommentar des Bots, der Beschreibung und Änderung vergleicht.

## Wer was ändern darf

| Wer | Was |
| --- | --- |
| Alle mit GitHub-Konto | Neue Beiträge und Termine; kleine Korrekturen an bestehenden Beiträgen und Terminen; kleine reine Textkorrekturen in den Seiten. Nicht löschen, keine Kontaktangaben, Bankverbindungen oder bestehenden Links ändern. |
| Schulteam (Collaborators) | Alle Inhalte unter `src/content/`, Formulare unter `public/dokumente/`, Texte der Seiten in beliebigem Umfang. |
| Maintainer (`.github/MAINTAINER`) | Alles. |

Die Regeln stehen als Code mit Tests in `scripts/pruefung/stufen.mjs`.

## Was die Prüfung erwartet

- Im Text kein HTML. Formatieren geht mit `**fett**`, `*kursiv*`, Listen und Links.
- Fotos als echte Bilder (`.jpg`, `.png`, `.webp`), ohne Kameradaten und höchstens 8 MB groß.
- Wer Fotos einreicht, bestätigt im Pull-Request, dass er sie verwenden darf und alle erkennbaren Personen einverstanden sind.
- Keine unsichtbaren Zeichen im Text (sie entstehen manchmal beim Einfügen aus anderen Programmen).

Passt etwas nicht, sagt die Prüfung in einfachen Worten, was zu ändern ist:

| Meldung | Was zu tun ist |
| --- | --- |
| „Bitte nur Beiträge und Termine unter src/content/ ändern“ | Seiten, Bausteine und Einstellungen ändern die Maintainer. Beschreiben Sie den Wunsch in einem Issue. |
| „Kontaktangaben und bestehende Links ändert das Schulteam“ | Den Wunsch als Issue beschreiben; das Schulteam prüft die neue Angabe und ändert sie. |
| „Löschen kann nur das Schulteam“ | Den Wunsch als Issue beschreiben. |
| „Zu große Änderung“ | Kleinere Schritte einreichen oder das Schulteam bitten. |
| „Es ändert sich mehr als Text“ | In Seiten nur den Text zwischen den Tags ändern, nichts an Tags, Klassen, Links oder Code. |
| „Bitte kein HTML verwenden“ | Spitze Klammern wie `<br>` entfernen; fett, kursiv, Listen und Links gehen mit Markdown. |
| „Dieser Link ist nicht erlaubt“ | Links beginnen mit `https://`, `mailto:`, `tel:` oder `/` für eine Seite der Website. |
| „Das Foto enthält Kameradaten“ | Mit `node scripts/foto-bereinigen.mjs foto.jpg` bereinigen oder im Bildprogramm ohne Metadaten exportieren. |
| „Das Bild ist größer als 8 MB“ | Das Foto in einem Bildprogramm verkleinern, nicht unter 1600 px Breite. |
| „Bitte in der Beschreibung des Pull-Requests ankreuzen“ | Die beiden Häkchen zu den Rechten an Fotos setzen; die Prüfung läuft dann von selbst neu. |
| „Enthält unsichtbare Zeichen“ | Den Text neu eintippen statt ihn einzufügen. |
| Der Build meldet ein Feld, etwa „Unrecognized key“ | Ein Feld ist falsch geschrieben oder gibt es nicht. Die erlaubten Felder stehen in `src/lib/sammlungen.mjs`. |

Alle Prüfungen im Überblick: [Prüfungen](docs/pruefungen.md).

## Die Beschreibung des Pull-Requests

Schreiben Sie unter „Was ändert sich?“ jede Datei und in einem Satz, was sich daran ändert, und nennen Sie ausdrücklich jede geänderte Kontaktangabe, jeden Link und jedes Datum. Der Bot vergleicht die Beschreibung mit der Änderung und warnt, wenn etwas nicht angekündigt ist.

## Kinder unter 13

GitHub erlaubt Konten erst ab 13 Jahren. Jüngere Kinder schreiben ihre Beiträge mit einer Lehrkraft, etwa in einer AG; die Lehrkraft reicht sie ein.

## Für Entwicklerinnen und Entwickler

```bash
npm ci --ignore-scripts
npm run dev      # http://localhost:4203
npm run check    # Typografie und Tests
npm run build
```

Gestaltung, Bausteine, Layout und Einstellungen ändern die Maintainer über Pull-Requests mit Code-Review.
