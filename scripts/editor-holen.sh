#!/usr/bin/env bash
# Legt den Editor (Sveltia CMS) in public/admin/sveltia/ ab, damit er ganz von der eigenen Seite kommt: kein CDN,
# keine Adresse der Redaktion bei Dritten. Version und Prüfsummen stehen fest; übernommen wird nur, was stimmt.
#
# - Aus dem npm-Paket: das fertige Skript, seine nachgeladenen Teile (chunks/), die Sprachdateien und die Lizenz.
#   Nichts wird installiert oder ausgeführt.
# - Die vier Schriften der Oberfläche (Fontsource, dieselben Dateien, die Sveltia sonst von jsDelivr lädt).
# - Im Skript stehen zwei Adressen fest: Sprachdateien (unpkg.com) und Schriften (cdn.jsdelivr.net). Beide werden auf
#   /admin/sveltia/ umgeschrieben; das Skript bricht ab, wenn sie nicht genau so oft vorkommen wie erwartet.
#
# Andere Bibliotheken lädt Sveltia nur für Funktionen, die die Konfiguration nicht nutzt (lokalisierte Datumsformate,
# Übersetzen, eigene Widgets, HEIC und PDF); die CSP unter /admin sperrt sie. Die Abfrage nach einer neueren Version
# (unpkg.com) sperrt sie ebenso.
#
# Update: VERSION und INTEGRITY anpassen (npm view @sveltia/cms@<v> dist.integrity), Skript laufen lassen, den
# Editor im Browser prüfen (e2e/editor.spec.ts) und die Schriften vergleichen, falls Sveltia neue verlangt.
set -euo pipefail

VERSION=5.2.0
INTEGRITY=sha512-b56JUC1x5pxkGah7ahxv+yUU3rOrUXu6Aij2TlHUnLvjZmc6Ci4/xFkLSZ9zPCP5scTTjWzEq3v+5+169UJ87w==
SCHRIFTEN_CDN=https://cdn.jsdelivr.net/fontsource/fonts
# Pfad bei Fontsource, SHA-256
SCHRIFTEN=(
  "source-sans-3:vf@5.3.1/latin-wght-normal.woff2 19143dca075972bc84e3fd9eab7416dd40cc565dccb2435a044bdfabe060c7d5"
  "source-sans-3:vf@5.3.1/latin-wght-italic.woff2 5fbc14d56cea35e60596c72ca969b349443c6a536f74e11748eed8b3a396e61d"
  "noto-mono@5.3.0/latin-400-normal.woff2 2787a2983d94072a2c6262b1992a2642519800a889bd90ca1042d04a89852d58"
  "material-symbols-outlined:vf@5.3.9/latin-wght-normal.woff2 4c3d64af8aaefc068020112f7c84f00a9f567c6059aeb539d74417cfaccbccaf"
)
ZIEL=public/admin/sveltia
WEG=/admin/sveltia

cd "$(dirname "$0")/.."
ordner=$(mktemp -d)
trap 'rm -rf "$ordner"' EXIT

curl -fsSL -o "$ordner/cms.tgz" "https://registry.npmjs.org/@sveltia/cms/-/cms-$VERSION.tgz"
ist="sha512-$(openssl dgst -sha512 -binary "$ordner/cms.tgz" | base64 | tr -d '\n')"
[ "$ist" = "$INTEGRITY" ] || { echo "Prüfsumme des Pakets stimmt nicht: $ist"; exit 1; }

tar -xzf "$ordner/cms.tgz" -C "$ordner" package/dist package/locales package/LICENSE.txt
rm -rf "$ZIEL"
mkdir -p "$ZIEL/fonts" "$ZIEL/locales"
cp "$ordner/package/LICENSE.txt" "$ZIEL/LICENSE.txt"
cp "$ordner/package/locales/"*.json "$ZIEL/locales/"
(cd "$ordner/package/dist" && find chunks -name '*.js' -type f) | while read -r datei; do
  mkdir -p "$ZIEL/$(dirname "$datei")"
  cp "$ordner/package/dist/$datei" "$ZIEL/$datei"
done

for eintrag in "${SCHRIFTEN[@]}"; do
  read -r pfad summe <<< "$eintrag"
  name=$(echo "$pfad" | sed 's/[:@]/-/g; s#/#_#g')
  curl -fsSL -o "$ZIEL/fonts/$name" "$SCHRIFTEN_CDN/$pfad"
  [ "$(shasum -a 256 "$ZIEL/fonts/$name" | cut -d' ' -f1)" = "$summe" ] || { echo "Prüfsumme stimmt nicht: $pfad"; exit 1; }
done

# Adressen im Skript umschreiben, mit Zählung vorher und nachher.
node - "$ordner/package/dist/sveltia-cms.js" "$ZIEL/sveltia-cms.js" "$VERSION" "$SCHRIFTEN_CDN" "$WEG" <<'JS'
const fs = require('node:fs');
const [quelle, ziel, version, cdn, weg] = process.argv.slice(2);
let text = fs.readFileSync(quelle, 'utf8');
const ersetze = (alt, neu, anzahl) => {
  const gefunden = text.split(alt).length - 1;
  if (gefunden !== anzahl) throw new Error(`${alt}: ${gefunden}-mal statt ${anzahl}-mal im Skript`);
  text = text.split(alt).join(neu);
};
ersetze(`https://unpkg.com/@sveltia/cms@${version}/locales`, `${weg}/locales`, 1);
for (const pfad of ['source-sans-3:vf@5.3.1/latin-wght-normal.woff2', 'source-sans-3:vf@5.3.1/latin-wght-italic.woff2',
  'noto-mono@5.3.0/latin-400-normal.woff2', 'material-symbols-outlined:vf@5.3.9/latin-wght-normal.woff2']) {
  ersetze(`${cdn}/${pfad}`, `${weg}/fonts/${pfad.replace(/:/g, '-').replace(/@/g, '-').replace(/\//g, '_')}`, 1);
}
if (text.includes(cdn)) throw new Error(`Das Skript verlangt weitere Schriften von ${cdn}; bitte SCHRIFTEN ergänzen.`);
fs.writeFileSync(ziel, text);
JS

cat > "$ZIEL/fonts/LIZENZEN.txt" <<'TXT'
Source Sans 3 und Noto Mono: SIL Open Font License 1.1 (https://openfontlicense.org)
Material Symbols Outlined: Apache License 2.0 (https://www.apache.org/licenses/LICENSE-2.0)
Bezogen über Fontsource (https://fontsource.org), unverändert.
TXT
echo "$VERSION" > "$ZIEL/VERSION"
echo "Sveltia CMS $VERSION in $ZIEL abgelegt."
