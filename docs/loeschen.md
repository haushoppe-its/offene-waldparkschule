# Ein Foto auf Wunsch löschen

Wird eine Einwilligung zurückgezogen, verschwindet das Foto nicht nur von der Website, sondern aus der ganzen Historie des Repositorys. Das darf nur, wer Eigentümer des Repositorys ist; das Ruleset erlaubt den Force-Push nur ihnen.

1. **Beitrag anpassen:** Den Beitrag, der das Foto zeigt, über einen normalen Pull-Request ohne das Foto speichern und mergen.
2. **Aus der Historie entfernen:** `scripts/foto-loeschen.sh src/content/<sammlung>/<datei>` ausführen. Das Skript arbeitet in einem frischen Klon, entfernt die Datei aus allen Commits aller Branches und Tags (auch aus Entwürfen des Editors) und lädt nach Rückfrage per Force-Push hoch.
3. **GitHub-Support:** Über https://support.github.com/contact um das Entfernen zwischengespeicherter Ansichten und der Referenzen alter Pull-Requests bitten, mit dem Pfad der Datei und den Nummern der betroffenen Pull-Requests.
4. **Kopien bei Cloudflare löschen:** In Cloudflare Pages die Vorschau-Deployments der betroffenen Pull-Requests löschen und jedes frühere Produktions-Deployment, das das Foto enthielt; jedes Deployment bleibt sonst unter seiner eigenen Adresse erreichbar.
5. **Kopien bei GitHub Actions löschen:** den Bild-Cache (`gh cache delete --all --repo <repository>`; er enthält die Web-Fassungen) und die Läufe mit den Artefakten der Vorschau der betroffenen Pull-Requests (`gh run delete <lauf>`).
6. **Festhalten:** Wer wann um Löschung gebeten hat und wann sie erledigt war, notiert die Schule in ihren Unterlagen, nicht im Repository.

Was andere vorher geklont oder geforkt haben, erreicht der Löschprozess nicht. Gelöscht wird, was in der Hand der Schule liegt.
