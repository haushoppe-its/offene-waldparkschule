// Hält die Vorschau aus Suchmaschinen heraus, auch für PDFs und Bilder, die kein <meta robots> tragen: Solange
// die Website nicht unter waldparkschule.de läuft (site.mjs), bekommt der Block /* in dist/_headers einen
// X-Robots-Tag. Cloudflare wertet je Pfad nur einen Block aus; ein zweiter Block /* würde die Sicherheits-Header
// des ersten verdrängen. Darum prüft das Skript bei jedem Build, dass kein Pfad doppelt vorkommt.
import { readFileSync, writeFileSync } from 'node:fs';
import { istVorschau } from '../site.mjs';

const DATEI = 'dist/_headers';
let text = readFileSync(DATEI, 'utf8');

if (istVorschau()) {
  if (!/^\/\*$/m.test(text)) throw new Error(`${DATEI}: Block /* fehlt, X-Robots-Tag lässt sich nicht setzen.`);
  text = text.replace(/^\/\*$/m, '/*\n  X-Robots-Tag: noindex, nofollow');
  writeFileSync(DATEI, text);
  console.log('Vorschau: X-Robots-Tag gesetzt.');
}

const pfade = text.split('\n').filter((z) => z.startsWith('/'));
const doppelt = pfade.filter((p, i) => pfade.indexOf(p) !== i);
if (doppelt.length) throw new Error(`${DATEI}: Pfad mehrfach (${[...new Set(doppelt)].join(', ')}); Cloudflare wertet nur einen Block je Pfad aus.`);
