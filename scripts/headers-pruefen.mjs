// Prüft dist/_headers: Cloudflare wertet je Pfad nur einen Block aus; ein zweiter Block für denselben Pfad würde
// die Sicherheits-Header des ersten verdrängen. Darum bricht der Build ab, wenn ein Pfad doppelt vorkommt.
import { readFileSync } from 'node:fs';

const DATEI = 'dist/_headers';
const pfade = readFileSync(DATEI, 'utf8').split('\n').filter((z) => z.startsWith('/'));
const doppelt = pfade.filter((p, i) => pfade.indexOf(p) !== i);
if (doppelt.length) throw new Error(`${DATEI}: Pfad mehrfach (${[...new Set(doppelt)].join(', ')}); Cloudflare wertet nur einen Block je Pfad aus.`);
console.log('Header in Ordnung.');
