# Mitmachen

Die Website der Waldparkschule gehört der ganzen Schulgemeinschaft. Wer etwas verbessern möchte, schlägt es vor; die Redaktion der Schule sieht sich jeden Vorschlag an und übernimmt ihn, wenn er passt. Wie das Ganze gedacht ist, steht im [Pflegekonzept](docs/pflegekonzept.md).

## Drei Wege

1. **Im Editor (für die Redaktion):** Unter `/admin` auf der Website mit dem GitHub-Konto anmelden, Beitrag, Termin oder Person bearbeiten, speichern. Der Editor legt daraus einen Vorschlag an.
2. **Direkt auf GitHub:** Eine Datei unter `src/content/` öffnen, auf den Stift klicken, ändern und „Propose changes“ wählen. GitHub legt dafür eine eigene Kopie des Projekts an.
3. **Mit einem KI-Assistenten:** Das Projekt herunterladen und den Assistenten bitten, etwa einen Beitrag anzulegen. Die Regeln für Assistenten stehen in [`CLAUDE.md`](CLAUDE.md).

Jeder Vorschlag wird ein Pull-Request. Er wird automatisch geprüft und bekommt eine Vorschau-Adresse, unter der man die Website mit der Änderung ansehen kann.

## Was die Prüfung erwartet

- Von außen ändert ein Pull-Request nur Dateien unter `src/content/`: Markdown (`.md`) und Fotos (`.jpg`, `.png`, `.webp`).
- Im Text kein HTML. Formatieren geht mit `**fett**`, `*kursiv*`, Listen und Links.
- Fotos ohne Kameradaten (der Editor entfernt sie beim Hochladen) und höchstens 8 MB groß.
- Wer Fotos einreicht, bestätigt im Pull-Request, dass er sie verwenden darf und alle erkennbaren Personen einverstanden sind.

Passt etwas nicht, sagt die Prüfung in einfachen Worten, was zu ändern ist:

| Meldung | Was zu tun ist |
| --- | --- |
| „Bitte nur Dateien unter src/content/ ändern“ | Seiten und Bausteine ändern die Maintainer. Beschreiben Sie den Wunsch in einem Issue. |
| „Bitte kein HTML verwenden“ | Spitze Klammern wie `<br>` entfernen; fett, kursiv, Listen und Links gehen mit Markdown. |
| „Dieser Link ist nicht erlaubt“ | Links beginnen mit `https://`, `mailto:`, `tel:` oder `/` für eine Seite der Website. |
| „Das Foto enthält Kameradaten“ | Das Foto über den Editor hochladen oder vorher mit `node scripts/foto-bereinigen.mjs foto.jpg` bereinigen. |
| „Das Bild ist größer als 8 MB“ | Das Foto in einem Bildprogramm verkleinern, nicht unter 1600 px Breite. |
| „Bitte in der Beschreibung des Pull-Requests ankreuzen“ | Die beiden Häkchen zu den Rechten an Fotos setzen. |
| Der Build meldet ein Feld, etwa „Unrecognized key“ | Ein Feld ist falsch geschrieben oder gibt es nicht. Die erlaubten Felder stehen in `src/lib/sammlungen.mjs`. |

Alle Prüfungen im Überblick: [Prüfungen](docs/pruefungen.md).

## Kinder unter 13

GitHub erlaubt Konten erst ab 13 Jahren. Jüngere Kinder schreiben ihre Beiträge mit einer Lehrkraft, etwa in einer AG; die Lehrkraft reicht sie ein.

## Für Entwicklerinnen und Entwickler

```bash
npm ci
npm run dev      # http://localhost:4203
npm run check    # Typografie und Tests
npm run build
```

Seiten, Bausteine, Layout und Einstellungen ändern die Maintainer über Pull-Requests mit Code-Review.
