// Hält die Vorschau aus Suchmaschinen heraus, auch für PDFs und Bilder, die kein <meta robots> tragen: Solange
// die Website nicht unter waldparkschule.de läuft (site.mjs), bekommt dist/_headers einen X-Robots-Tag.
import { appendFileSync } from 'node:fs';
import { istVorschau } from '../site.mjs';

if (istVorschau()) {
  appendFileSync('dist/_headers', '\n# Preview: keep everything out of search engines.\n/*\n  X-Robots-Tag: noindex, nofollow\n');
  console.log('Vorschau: X-Robots-Tag gesetzt.');
}
