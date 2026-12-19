# Mit KI mitmachen

Für Eltern, Schülerinnen und Schüler und alle, die die Website verbessern möchten, ohne zu programmieren. Ein KI-Assistent mit Zugang zu GitHub macht die Änderung, Sie beschreiben auf Deutsch, was sich ändern soll. Danach prüft ein Bot den Vorschlag, und das Schulteam entscheidet, ob er online geht.

## Was Sie brauchen

- Ein Konto bei [GitHub](https://github.com), kostenlos, ab 13 Jahren. Jüngere Kinder schreiben ihren Beitrag mit einer Lehrkraft, die ihn einreicht.
- Einen KI-Assistenten, der mit GitHub arbeiten kann, etwa Claude Code im Web, GitHub Copilot oder Codex. Welche Ihnen zur Verfügung stehen, hängt von Ihren Konten ab.

## Schritt für Schritt

1. **Eigene Kopie anlegen:** Auf der Seite des Repositorys oben rechts auf „Fork“ klicken. Sie bekommen eine Kopie in Ihrem Konto, in der Sie und Ihr Assistent arbeiten. Wer zum Schulteam gehört, braucht keine Kopie.
2. **Assistent öffnen:** Im Assistenten Ihre Kopie auswählen.
3. **Auftrag geben:** Eine der Vorlagen unten kopieren und anpassen.
4. **Vorschlag einreichen:** Der Assistent legt die Änderung auf einem eigenen Zweig an. Auf GitHub in Ihrer Kopie erscheint dann „Contribute“ mit „Open pull request“; damit geht der Vorschlag an die Schule. Manche Assistenten öffnen den Pull-Request auch selbst.
5. **Rückmeldung abwarten:** Im Pull-Request erscheinen nach wenigen Minuten
   - das Ergebnis der Prüfung (grün oder eine Meldung, was zu ändern ist),
   - ein Link zur Vorschau der Website mit Ihrer Änderung,
   - der Abgleich des Bots: was die Änderung tut und ob das zur Beschreibung passt.
6. **Freigabe:** Das Schulteam sieht sich den Vorschlag an und übernimmt ihn oder fragt nach.

Meldet die Prüfung etwas, sagen Sie dem Assistenten einfach: „Die Prüfung im Pull-Request meldet …, bitte behebe das.“

## Vorlagen für den Auftrag

Jede Vorlage beginnt mit dem Hinweis auf `AGENTS.md`. Dort stehen die Regeln, die der Assistent einhalten muss.

**Einen Beitrag schreiben**

> Lies AGENTS.md in diesem Repository und halte dich daran. Lege einen neuen Beitrag in src/content/beitraege/ an. Thema: [worum geht es]. Das ist passiert: [zwei, drei Sätze in eigenen Worten]. Datum: [TT.MM.JJJJ]. Erfinde nichts dazu. Ändere keine andere Datei. Schreib in die Beschreibung des Pull-Requests, welche Datei du angelegt hast und was darin steht.

**Einen Tippfehler korrigieren**

> Lies AGENTS.md in diesem Repository und halte dich daran. Auf der Seite [Adresse der Seite] steht „[falscher Text]“, richtig ist „[richtiger Text]“. Korrigiere nur diese Stelle, sonst nichts. Schreib in die Beschreibung des Pull-Requests, in welcher Datei du welche Stelle geändert hast.

**Einen Termin eintragen**

> Lies AGENTS.md in diesem Repository und halte dich daran. Trag einen Termin in src/content/termine/ ein: [Titel], am [TT.MM.JJJJ], [Uhrzeit, wenn bekannt]. Ändere keine andere Datei. Schreib in die Beschreibung des Pull-Requests, welche Datei du angelegt hast.

## Was von außen nicht geht

Damit niemand unbemerkt etwas Falsches auf die Website bringt, sind einige Änderungen dem Schulteam vorbehalten. Die Prüfung hält sie auf und sagt, warum:

- Inhalte löschen,
- E-Mail-Adressen, Telefonnummern, Bankverbindungen oder bestehende Links ändern,
- Kollegium, Meilensteine und Formulare ändern,
- an Gestaltung, Code oder Einstellungen etwas ändern,
- große Änderungen an bestehenden Texten.

Für so einen Wunsch schreiben Sie ein [Issue](https://github.com/haushoppe-its/offene-waldparkschule/issues): kurz beschreiben, was sich ändern soll, das Schulteam kümmert sich darum.

## Warum der Bot so genau hinschaut

Die Website ist die offizielle Seite der Schule, und viele Menschen arbeiten an ihr mit. Der Bot vergleicht darum jede Beschreibung mit der tatsächlichen Änderung und zeigt jede geänderte Kontaktangabe und jeden neuen Link ausdrücklich. So sieht das Schulteam auf einen Blick, ob ein Vorschlag genau das tut, was er sagt. Eine ehrliche, vollständige Beschreibung macht die Freigabe schnell.
