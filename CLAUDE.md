# CLAUDE.md

Regeln für die Website der Waldparkschule. Nur Anweisungen, die man befolgen oder verletzen kann. Sie gelten für Menschen und KI-Assistenten gleichermaßen.

## RULE: Lass redaktionelle Inhalte nur aus Markdown und Bildern bestehen

- Leg alles, was die Redaktion pflegt, als `.md` mit Frontmatter unter `src/content/<sammlung>/` ab, dazu Bilder (`.jpg`, `.png`, `.webp`); kein MDX, kein HTML, kein Skript.
- Ändere Felder nur in `src/lib/sammlungen.mjs`: daraus entstehen das Zod-Schema (mit `.strict()`) und die Konfiguration des Editors.
- Bau Bausteine wie die Fotowand als Felder im Frontmatter, die das Layout rendert, nie als Code im Text.
- Halte `scripts/pruefung/regeln.mjs` und seine Tests grün; ein roter Test heißt: Code reparieren, nicht die Regel aufweichen.

Why: Die Website ist öffentlich und offen für Beiträge; über den Inhalt darf kein Code in den Build oder in die Seite gelangen.

## RULE: Halte Secrets aus dem Repository

- Schreib nie ein Token, Passwort oder einen Schlüssel in eine Datei; sie liegen nur als Secrets bei GitHub.
- Führ in einem Workflow mit Secrets nie Code aus einem Pull-Request aus: gebaut wird ohne Rechte in `ci.yml`, hochgeladen in `vorschau.yml`. Nie `pull_request_target` mit einem Checkout des fremden Codes; ein Workflow mit Rechten liest einen Pull-Request nur als Git-Objekte (`scripts/pruefung/aenderungen.mjs`).
- Gib ein Secret nur dem Schritt, der es braucht, nie dem ganzen Job.
- Pinne jede Action auf einen Commit-SHA.

## RULE: Zeig nie mehr als fünf

- Teil die Website in fünf Bereiche, jeder mit seinem Waldparktier (`src/lib/seiten.ts`).
- Setz höchstens fünf Sektionen auf eine Seite und höchstens fünf Einträge in jede Liste, Spaltenreihe, Navigation oder Fragengruppe; teil weiter auf, statt einen sechsten anzuhängen.
- Ausnahme sind Verzeichnisse: Das Kollegium zeigt alle, im Register nach Anfangsbuchstaben; Beiträge, bisherige Termine und Presse zeigen alle, nach Jahren geordnet und mit Sprungmarken.
- Bau genau eine Navigation, in einer Zeile, ohne Untermenüs.

## RULE: Gestalte nur mit dem Designsystem

- Nimm die Bausteine und Tokens aus `src/design-system/` (`waldpark.css`); schreib keine eigenen Farben, Abstände oder Schriftgrößen in eine Seite.
- Gib keinem Baustein einen äußeren Abstand (`margin`); Abstände kommen aus `base.css`.
- Ändere `src/design-system/` nur als Maintainer und nur zusammen mit dem Designsystem der Schule.
- Setz Farbe als Fläche nur auf die Bühne; jede Inhaltssektion darunter ist weiß.
- Setz keine Dachzeile (Eyebrow) über eine Überschrift.

## RULE: Behandle Tiere und Fotos als Originale

- Zeig die Waldparktiere nie verzerrt, gespiegelt, umgefärbt oder vom Fensterrand beschnitten, immer mit `.tier`.
- Leg jedes Foto in der besten verfügbaren Fassung ab, mit ihren Kameradaten, nie hochskaliert; Web-Fassungen erzeugt nur der Build (`docs/fotos.md`).
- Zeig Fotos in der Fotowand, höchstens drei je Stelle, nie beschnitten.
- Zeig Lehrkräfte und andere Beschäftigte nie einzeln im Foto.
- Von Schülerinnen und Schülern erscheinen höchstens Vornamen oder Klassen.

## RULE: Lade nichts aus dem Netz nach

- Schriften, Bilder und Skripte liegen im Repository und werden selbst ausgeliefert.
- Kein CDN, kein eingebettetes Video, keine eingebettete Karte; verlinken statt einbetten.
- Installiere kein Paket ohne Zustimmung eines Maintainers; Versionen exakt pinnen, Lockfile committen.

Why: Ein Fremd-Request überträgt IP und User-Agent an Dritte; auf einer Schulseite lesen Kinder mit.

## RULE: Halte jeden Kontrast und prüf fünf Breiten

- Lass jeden Text WCAG AA einhalten: 4,5:1, große Schrift 3:1.
- Sieh jede Änderung auf 320, 390, 834, 1440 und 2560 px an: kein waagerechtes Scrollen, nichts angeschnitten, Menü und Aufklapper auch geöffnet.
- Geh mit der Tastatur durch: jeder Fokus sichtbar.

## RULE: Schreib Texte für die Schule

- Echte Umlaute, keine Geviertstriche (U+2014), kein Mittelpunkt (U+00B7) als Trenner; `npm run check` prüft das.
- Sieze Erwachsene; was Kinder lesen, im du.
- Übernimm Fakten von waldparkschule.de unverändert; erfinde keine Fakten, Daten oder Namen.
- Verlinke Presseberichte immer im Original und fass sie in eigenen Worten zusammen; stell nie einen Scan oder den Text eines Artikels ein. Verlinke keine Seiten von Parteien, Fraktionen oder Wählergruppen.
- Formuliere aktiv, freundlich und zugewandt, ohne Amtsdeutsch und ohne Unterton, als wäre Schule eine Last: „der Ganztag endet um 16 Uhr“, nie „um 16 Uhr ist Schluss“; „wer unseren Unterricht erleben möchte“, nie „wie bei uns wirklich gearbeitet wird“.
- Kennzeichne Fehlendes: ein Hinweis mit „Entwurf:“, ein Eintrag mit „Platzhalter:“.
- Beschreibe in Code, Kommentaren und Doku nur den Ist-Zustand.
