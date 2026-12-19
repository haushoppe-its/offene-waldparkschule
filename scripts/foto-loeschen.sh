#!/usr/bin/env bash
# Entfernt ein Foto aus der ganzen Historie des Repositorys, wenn eine Einwilligung zurückgezogen wird
# (docs/loeschen.md). Arbeitet in einem frischen Klon, nie im Arbeitsordner, und lädt erst nach Rückfrage hoch.
# Braucht git-filter-repo. Aufruf: scripts/foto-loeschen.sh src/content/beitraege/foto.jpg [weitere Pfade …]
set -euo pipefail

[ $# -ge 1 ] || { echo "Aufruf: $0 <pfad> [pfad …]"; exit 1; }
command -v git-filter-repo > /dev/null || { echo "git-filter-repo fehlt (https://github.com/newren/git-filter-repo)."; exit 1; }

quelle=$(git remote get-url origin)
ordner=$(mktemp -d)
echo "Klone $quelle nach $ordner …"
git clone --quiet "$quelle" "$ordner/repo"
cd "$ordner/repo"
# Alle Branches und Tags lokal, damit das Foto aus jedem verschwindet (auch Entwürfe des Editors), nicht nur aus main.
git fetch --quiet --update-head-ok origin '+refs/heads/*:refs/heads/*' '+refs/tags/*:refs/tags/*'

argumente=()
for pfad in "$@"; do
  [[ "$pfad" == src/content/* ]] || { echo "Nur Dateien unter src/content/ (nicht: $pfad)."; exit 1; }
  git log --all --format=%h -- "$pfad" | grep -q . || { echo "$pfad kommt in der Historie nicht vor."; exit 1; }
  argumente+=(--path "$pfad")
done

git filter-repo --invert-paths "${argumente[@]}" --force
git remote add origin "$quelle"
echo
echo "Entfernt aus der Historie: $*"
echo "Verweist noch ein Beitrag auf das Foto, schlägt der Build fehl: vorher den Beitrag anpassen."
echo "Branches: $(git branch --format='%(refname:short)' | tr '\n' ' ')"
read -r -p "Jetzt alle Branches und Tags mit Force-Push hochladen? (ja/nein) " antwort
[ "$antwort" = "ja" ] || { echo "Nichts hochgeladen. Der bereinigte Klon liegt in $ordner/repo."; exit 0; }
git push --force --all origin
git push --force --tags origin
echo "Hochgeladen (alle Branches und Tags). Weiter mit Schritt 3 in docs/loeschen.md (GitHub-Support)."
