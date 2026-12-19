// Prüft dist/_headers und dist/_redirects: Ein einziges Zeichen außerhalb von ASCII kann Cloudflare die ganze Datei
// ignorieren lassen. Und Cloudflare wertet in _headers je Pfad nur einen Block aus; ein zweiter Block für denselben
// Pfad würde die Sicherheits-Header des ersten verdrängen. Darum bricht der Build in beiden Fällen ab.
import { readFileSync } from 'node:fs';

for (const datei of ['dist/_headers', 'dist/_redirects']) {
  const zeilen = readFileSync(datei, 'utf8').split('\n');
  const fremd = zeilen.findIndex((z) => /[^\x00-\x7f]/.test(z));
  if (fremd >= 0) throw new Error(`${datei}, Zeile ${fremd + 1}: nur ASCII erlaubt (etwa ae statt ä), sonst ignoriert Cloudflare die Datei.`);
}

const DATEI = 'dist/_headers';
const pfade = readFileSync(DATEI, 'utf8').split('\n').filter((z) => z.startsWith('/'));
const doppelt = pfade.filter((p, i) => pfade.indexOf(p) !== i);
if (doppelt.length) throw new Error(`${DATEI}: Pfad mehrfach (${[...new Set(doppelt)].join(', ')}); Cloudflare wertet nur einen Block je Pfad aus.`);
console.log('Header in Ordnung.');
