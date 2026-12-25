# Pflegekonzept

Wie die Website der Waldparkschule gepflegt wird: Wer was ändern darf, auf welchem Weg, und wie verhindert wird, dass dabei Fehler, fremder Code oder Daten landen, die dort nicht hingehören. Die verbindlichen Regeln für die Umsetzung stehen in [`CLAUDE.md`](../CLAUDE.md) („Lass redaktionelle Inhalte nur aus Markdown und Bildern bestehen“); dieses Dokument erklärt das Ganze und die Gründe.

## Grundidee

Die Website hat keinen Administrationsbereich. Alles liegt öffentlich in einem Git-Repository: Code, Texte, Bilder. Jede Änderung ist ein Pull-Request, den ein Mensch freigibt, bevor sie online geht.

- **Nichts zum Einbrechen:** Ohne Login-Seite, Datenbank und Server gibt es keinen Admin-Zugang, der gehackt werden kann. Cloudflare Pages liefert nur fertige Dateien aus.
- **Alles nachvollziehbar:** Wer wann was geändert und wer es freigegeben hat, steht im Repository.
- **Lernen an echter Zusammenarbeit:** Lehrkräfte und ältere Schülerinnen und Schüler arbeiten wie in Open-Source-Projekten, mit Vorschlag, Vorschau, Review und Freigabe, auf Wunsch mit einem KI-Assistenten.

## Eigentum und Zugänge

- Die GitHub-Organisation und das Cloudflare-Konto gehören der Schule und laufen auf eine Funktionsadresse der Schule, keine persönliche.
- Mindestens zwei Personen sind Eigentümer, etwa die Schulleitung und jemand aus dem Vorstand des Fördervereins. Der Entwickler bekommt die Rechte, die er für die Arbeit braucht.
- Die Domain waldparkschule.de bleibt, wo sie ist; nur die DNS-Einträge zeigen auf Cloudflare Pages.
- Website, Konten und Domain gehören der Schule; Code und Inhalte stehen unter offenen Lizenzen (unten), damit die Schule sie ohne jemanden fragen zu müssen nutzen, ändern und weitergeben kann.

## Offene Lizenzen

- Code: MIT.
- Inhalte, die im Projekt neu entstehen (Texte, Grafiken, Gestaltung): CC0 1.0 Universell. Soweit ein Verzicht gesetzlich nicht möglich ist, gilt ein unentgeltliches, unwiderrufliches und inhaltlich, zeitlich und räumlich unbeschränktes Nutzungsrecht für jedermann.
- Bestehende Inhalte der Schule bleiben davon unberührt.
- Fotos: CC BY 4.0, eingeräumt von der Person, die sie gemacht hat (siehe „Bilder und Rechte“). Die Rechte abgebildeter Personen bleiben davon unberührt. Ausgenommen sind Fotos von www.waldparkschule.de, im Beitrag mit `rechte: "schulfoto"` gekennzeichnet.
- Die Zeichnungen der Waldparktiere und andere Werke Dritter stehen unter den Bedingungen ihrer Urheber, nicht unter einer offenen Lizenz; das Repository nennt sie ausdrücklich als Ausnahme.

## Zwei Stufen der Pflege

| Stufe | Was | Wer | Wie |
| --- | --- | --- | --- |
| 1, Redaktion | News, Termine, Presseberichte, Kollegium, Meilensteine, bei Bedarf weitere Sammlungen | Lehrkräfte, Redaktion, ältere Schülerinnen und Schüler | im Editor (Sveltia CMS), ohne Vorkenntnisse; alternativ direkt auf GitHub oder mit einem KI-Assistenten |
| 2, Entwicklung | Seiten, Bausteine, Layout, Navigation, Funktionen, Konfiguration | Maintainer, also Programmierer oder ein KI-Assistent unter ihrer Aufsicht | über Git mit Code-Review |

Einfaches soll keine Kenntnisse in Git oder KI verlangen und kaum falsch zu bedienen sein. Komplexes verlangt Erfahrung und bleibt bei den Maintainern.

Wer über einen Pull-Request beiträgt, gehört zu einer von drei Stufen: **alle** (jedes GitHub-Konto), **Schulteam** (Collaborators des Repositorys) und **Maintainer** (`.github/MAINTAINER`). Was jede Stufe darf, steht unter „Automatische Prüfung jedes Pull-Requests“.

## Inhalte nur als Markdown und Bilder

- Alles, was die Redaktion pflegt, ist eine `.md`-Datei mit Frontmatter in `src/content/<sammlung>/`, dazu Bilder in erlaubten Formaten.
- **Kein MDX** für redaktionelle Inhalte: MDX kann beliebigen Code importieren und beim Bauen ausführen. MDX bleibt Maintainern vorbehalten.
- **Kein rohes HTML** im Markdown, also kein `<script>`, kein `<iframe>`, kein `<style>`, keine Event-Attribute.
- **Bausteine sind Felder:** Eine Fotowand ist eine Liste von Fotos im Frontmatter, die das Layout als Fotowand rendert. Ein Hinweis ist ein Feld, kein HTML im Text.
- Die Seiten selbst sind Astro-Komponenten (`src/pages/*.astro`) und ziehen sich die Inhalte aus den Sammlungen. So bekommt `src/pages/schulleben/index.astro` die Beiträge aus `src/content/beitraege/`.

## Starres Schema

Jede Sammlung hat ein festes Schema. Eigene Felder kann niemand erfinden, auf keinem Weg.

1. **Im Editor** gibt es nur die festgelegten Felder, mit Pflichtfeldern, Auswahllisten, Längen und Mustern. Der Texteditor kennt nur Fett, Kursiv, Links und Listen.
2. **In Astro** steht dasselbe Schema als Zod-Schema mit `.strict()`. Ein unbekanntes Feld lässt den Build scheitern. Ohne `.strict()` würde Zod es stillschweigend verwerfen.
3. **In der CI** wird jeder Pull-Request gebaut. Verletzt eine Datei das Schema, scheitert der Build mit einer verständlichen Meldung, und der Pull-Request lässt sich nicht mergen. Das gilt auch für Änderungen am Editor vorbei, etwa direkt auf GitHub.

Beide Schemas sind deckungsgleich: Sie entstehen aus einer Quelle, `src/lib/sammlungen.mjs`. Dort steht jede Sammlung mit ihren Feldern, Pflichtangaben, Längen und Auswahllisten.

## Der Editor: Sveltia CMS

- Open Source (MIT), Git-basiert, Oberfläche auf Deutsch, mit Liste, Suche, Formular, Bild-Upload und Vorschau.
- **Jede Änderung wird ein Pull-Request:** `publish_mode: editorial_workflow` legt für jeden Eintrag einen Pull-Request an, statt direkt auf `main` zu schreiben. Die Freigabe durch die Redaktion bleibt erhalten.
- **Anmeldung über GitHub:** Die Anmeldung läuft über `sveltia-cms-auth`, einen kleinen Cloudflare Worker im Konto der Schule.
- **Selbst ausgeliefert:** Das Skript des Editors liegt auf der eigenen Seite und wird nicht von einem CDN geladen.
- **Kein Lock-in:** Sveltia liest das Konfigurationsformat von Decap CMS. Trägt Sveltia nicht, wechselt man ohne Umbau der Inhalte.
- Der Editor liegt unter `/admin` und ist für Suchmaschinen gesperrt.

## Wer was freigibt

- **`CODEOWNERS`:**
  - `src/content/` gehört der Redaktion.
  - Alles andere gehört den Maintainern: Komponenten, Layouts, Konfiguration, `.github/`, `CODEOWNERS` selbst.
- **Ruleset „main schützen“:** Nichts landet ohne Pull-Request, ohne grüne Prüfung („pruefen“) und ohne Freigabe durch jemanden mit Schreibrecht. Eine Freigabe verfällt, sobald neue Commits kommen, und der letzte Stand muss von jemand anderem freigegeben sein als von dem, der ihn hochgeladen hat; offene Kommentare müssen erledigt sein. Force-Pushes und Löschen von `main` sind gesperrt. Admins dürfen das Ruleset umgehen: solange es nur einen Maintainer gibt, für dessen eigene Änderungen, und für den Löschprozess (siehe unten).
- **Verantwortung:** Für die Inhalte haftet die Schule (Impressum). Darum gibt ein Mensch aus der Redaktion jeden Beitrag frei. Die Redaktion braucht klare Zuständigkeiten, sonst bleiben Vorschläge liegen.

## Automatische Prüfung jedes Pull-Requests

Ein Workflow prüft jeden Pull-Request, bevor ein Mensch ihn ansieht. Er läuft ohne Secrets und mit Leserechten. Scheitert eine Prüfung, lässt sich der Pull-Request nicht mergen, und die Meldung sagt in einfachen Worten, was zu tun ist.

Die Stufe ergibt sich aus dem Konto, von dem der Pull-Request kommt; GitHub liefert dazu die Rolle im Repository, die niemand fälschen kann.

| Stufe | Darf |
| --- | --- |
| alle | Neue Beiträge und Termine; kleine Korrekturen an bestehenden Beiträgen und Terminen; reine Textkorrekturen in Seiten (Tags, Attribute, Links und Code bleiben gleich) bis zu einer Grenze; höchstens einige Dateien je Pull-Request. Nicht löschen, keine E-Mail-Adressen, Telefonnummern, Bankverbindungen oder bestehenden Links ändern |
| Schulteam | Alle Inhalte unter `src/content/`, Formulare unter `public/dokumente/`, Texte der Seiten in beliebigem Umfang |
| Maintainer | Alles |

| Prüfung | Bedingung |
| --- | --- |
| Stufe | Die Änderung ist für die Stufe des Autors erlaubt (siehe oben) |
| Für alle Stufen | Keine symbolischen Links oder Submodule; keine unsichtbaren oder die Leserichtung umkehrenden Zeichen („Trojan Source“) |
| Dateitypen | Nur `.md` und Bilder (`.jpg`, `.jpeg`, `.png`, `.webp`) unter `src/content/` |
| Markdown | Kein HTML, keine Skripte, keine `javascript:`-Links, kein Import |
| Schema | Der Build mit `.strict()`-Schemas läuft durch |
| Bilder | Echte Bilder (Inhalt passt zur Endung), unter einer Größengrenze; Kameradaten bleiben erhalten |
| Rechte | Enthält der Pull-Request Bilder, sind die Häkchen zu den Rechten gesetzt (siehe unten) |

Die Prüfungen sind eigener, kleiner Code im Repository, ohne zusätzliche Abhängigkeiten (`scripts/pruefung/`, mit Tests). Sie kommen immer aus dem Basis-Commit: Wer sie im Pull-Request ändert, ändert nicht, wonach geprüft wird. Die Häkchen zu den Rechten verlangt die Prüfung von allen außer den Maintainern; wer im Editor ein Foto einstellt, bestätigt die Rechte an jedem Foto in einem Pflichtfeld.

## Abgleich: Tut die Änderung, was sie ankündigt?

Ein Bot schreibt in jeden Pull-Request einen Kommentar, der die Beschreibung mit der tatsächlichen Änderung vergleicht (`.github/workflows/abgleich.yml`, `scripts/pruefung/abgleich.mjs`):

- **Feste Befunde ohne KI:** Stufe und Regeln, jede geänderte E-Mail-Adresse, Telefonnummer, Bankverbindung und jeder Link mit „vorher“ und „nachher“, neue fremde Domains, geänderte Formulare, alle Dateien. Genau so würde man unbemerkt etwas unterschieben, etwa die Bankverbindung des Freundeskreises tauschen.
- **Nicht erwähnt:** Jede geänderte E-Mail-Adresse, Telefonnummer, Bankverbindung und jeder Link, den Titel und Beschreibung nicht erwähnen, gilt als nicht angekündigt, fest programmiert und ohne KI.
- **Einschätzung der KI:** Cloudflare Workers AI fasst zusammen, was die Änderung tut, und listet, was nicht angekündigt ist; das kostenlose Tageskontingent im Cloudflare-Konto der Schule reicht dafür. Ohne eingerichteten Token entfällt nur dieser Teil.
- **Warnung:** Tut die Änderung mehr als angekündigt oder fehlt die Beschreibung, steht oben im Kommentar „WARNUNG: Diese Änderung macht Dinge, die nicht angekündigt sind“, und der Pull-Request bekommt das Label „nicht angekündigt“. Der Bot sperrt nichts; freigeben darf nur ein Mensch.
- **Gegen Tricks:** Beschreibung und Diff gehen nur als Daten an das Modell, seine Antwort muss einem festen Format folgen, und alles, was im Kommentar aus dem Pull-Request oder vom Modell stammt, wird entschärft (keine Erwähnungen, keine Links, kein HTML). Eine eingeschleuste Anweisung kann höchstens die Einschätzung der KI verfälschen, nie die festen Befunde. Fällt das Modell aus, steht das im Kommentar.

## Vorschau, sicher auch für Forks

Jeder Pull-Request bekommt eine Vorschau-Adresse, damit die Redaktion den Beitrag vor der Freigabe auf der echten Seite sieht.

- Pull-Requests aus Forks bekommen in GitHub Actions bewusst keine Secrets. Die Vorschau läuft darum in zwei getrennten Schritten:
  1. Ein Lauf ohne Rechte und ohne Secrets (`pull_request`) baut die Seite aus dem fremden Code.
  2. Ein zweiter Lauf (`workflow_run`) mit dem Stand aus `main` lädt nur das fertige Ergebnis hoch. Vorher prüft er, dass das Ergebnis zum aktuellen Stand des Pull-Requests gehört, wendet die Regeln aus `main` noch einmal auf den Pull-Request an (ein Pull-Request kann seine eigene `ci.yml` ändern oder einen eigenen Workflow namens „CI“ anlegen; beides verletzt die Regeln, und es gibt keine Vorschau) und entfernt alles, was Cloudflare als Code ausführen würde. Der Cloudflare-Token steht nur im Schritt, der hochlädt.
- **Nie** `pull_request_target` zusammen mit einem Checkout des fremden Codes. Genau dort entstehen bei Open-Source-Projekten die meisten Sicherheitslücken. Der Abgleich nutzt dasselbe Muster wie die Vorschau: Ein Lauf ohne Rechte (`abgleich-anstossen.yml`) meldet nur, dass sich der Pull-Request geändert hat; darauf startet `abgleich.yml` mit dem Stand aus `main`, liest den Pull-Request nur als Git-Objekte und führt nichts aus ihm aus.
- Die Vorschau liegt auf einer eigenen Adresse unter `pages.dev`, getrennt von der Website. Im Editor einer Vorschau meldet sich nur an, wer weiß, von wem der Pull-Request stammt.

## Bilder und Rechte

Die Website sammelt keine Einwilligungen; die Schule holt sie ein, wie bisher, meist bei der Anmeldung. Wer Bilder einreicht, bestätigt im Pull-Request, dass er es darf. Die Freigabe durch die Redaktion ist die zweite Kontrolle.

Die Vorlage jedes Pull-Requests enthält:

```markdown
- [ ] Ich habe die Fotos selbst gemacht oder darf sie verwenden, und ich räume der Waldparkschule
      das Recht ein, sie auf der Website unter CC BY 4.0 zu veröffentlichen.
- [ ] Alle erkennbaren Personen sind mit der Veröffentlichung einverstanden
      (bei Schülerinnen und Schülern über die Einwilligung der Schule).
```

- Der Pull-Request mit Häkchen, Person und Datum ist der Nachweis; ein eigenes Register gibt es nicht.
- Die Fotoeinwilligung der Schule sagt ausdrücklich, dass die Website öffentlich und quelloffen ist.
- Von Schülerinnen und Schülern erscheinen höchstens Vornamen oder Klassen, keine vollen Namen.
- Die Website zeigt bewusst wenige Fotos und kommt eher zeitlos aus; konkrete Fotos von Schülerinnen und Schülern sind die Ausnahme.

## Löschen auf Wunsch

Wird eine Einwilligung zurückgezogen, verschwindet das Foto nicht nur von der Website, sondern aus der ganzen Historie des Repositorys:

1. Das Foto mit `git filter-repo` aus der Historie entfernen und per Force-Push hochladen (das Ruleset erlaubt das nur Eigentümern).
2. Beim GitHub-Support die Bereinigung zwischengespeicherter Ansichten und der Referenzen alter Pull-Requests anfragen.
3. Den Löschwunsch dokumentieren.

`scripts/foto-loeschen.sh` führt Schritt 1 aus, [`docs/loeschen.md`](loeschen.md) beschreibt das Ganze.

- Was andere vorher geklont oder geforkt haben, erreicht der Löschprozess nicht. Das ist bei jeder öffentlichen Website ähnlich, denn auch dort kann jeder ein Foto speichern, und Archive heben alte Fassungen auf. Gelöscht wird, was in der Hand der Schule liegt.
- Optional liegen Fotos in einem eigenen Repository, das als Submodul eingebunden ist. Dann trifft ein Force-Push nur das Foto-Repository; die Historie des Codes und offene Pull-Requests bleiben unberührt.
- Kein Git LFS für Fotos: Einzelne LFS-Dateien lassen sich auf GitHub praktisch nicht löschen, ohne das ganze Repository zu löschen.

## Kinder unter 13

GitHub erlaubt keine Konten unter 13 Jahren. Jüngere Kinder schreiben ihre Beiträge mit einer Lehrkraft, etwa in einer Medien-AG; die Lehrkraft reicht sie ein und bestätigt die Rechte.

## Termine

Die Schule verschickt regelmäßig eine Rundmail mit allen Terminen der nächsten zwei Wochen. Sie ist die Grundlage des Terminbereichs. Wie die Termine aus der Mail auf die Website kommen (von Hand in den Editor, oder halbautomatisch), entscheidet sich an einer Beispielmail.

## Instagram

Die Schule zeigt auf der Website ihre Instagram-Reels als Feed, gebaut wie auf haushoppe-its.de:

- Ein nächtlicher Lauf in der GitHub Action holt die neuesten Beiträge und Reels über die Instagram-API, mit Vorschaubild, und baut die Website damit (`scripts/instagram-holen.mjs`). Antwortet Instagram nicht, übernimmt der Build den zuletzt veröffentlichten Stand der Website; nichts wird ins Repository zurückgeschrieben, `main` bleibt nur über Pull-Requests erreichbar.
- Die Website selbst nimmt beim Aufruf keinen Kontakt zu Instagram auf; es wird nichts eingebettet.
- Der Zugangsschlüssel der API gilt 60 Tage und wird vom Lauf selbst verlängert.

Die Website zeigt nur, was auf Instagram dauerhaft bleibt: Beiträge und Reels. Stories sichern wir nicht.

- Stories verschwinden nach 24 Stunden. Laut Dokumentation liefert die API nur Stories, die gerade online sind, und nur über die Variante mit Facebook-Anmeldung (Konto mit einer Facebook-Seite verbunden), nicht über die Instagram-Anmeldung wie bei haushoppe-its.de. Sie zu sichern hieße, rund um die Uhr abzufragen, und eine verpasste Story wäre verloren.
- Wer einer Story zugestimmt hat, rechnet nicht damit, dass sie dauerhaft auf der Website steht.
- Highlights bleiben dauerhaft, die API liefert sie aber nicht. Die Website zeigt sie darum als kleine Linkreihe unter dem Feed, von der Redaktion im Editor gepflegt: Titel, Titelbild, Link (`instagram.com/stories/highlights/<id>/`). Ein Eintrag entsteht, wenn auf Instagram ein neues Highlight angelegt wird. Ohne Instagram-Konto zeigt Instagram vor Highlights eine Anmeldewand; Beiträge und Reels sind ohne Konto sichtbar.
- Die Regel für die Schule ist einfach: **Was bleiben soll, als Beitrag oder Reel posten.** Stories sind für den Moment. Ein wichtiges Highlight zusätzlich als Reel zu posten, macht es für alle sichtbar.

## Wartung

Ein Maintainer schaut regelmäßig, ob alles läuft, hält Abhängigkeiten aktuell, prüft und mergt Pull-Requests und hilft der Redaktion bei Fragen. Größere Änderungen laufen über Stufe 2.
