// Erzeugt nach dem Bauen das Vorschaubild jeder Seite, die auf eines unter /og/ zeigt: Es geht durch alle fertigen
// Seiten in dist/, liest Titel, Satz, Tier und Farbe aus ihrer Bühne und rendert vorlagen/vorschaubild.html damit.
// So hat jede Seite ohne weiteres Zutun ihr eigenes Bild, auch ein neuer Beitrag aus dem Editor. Beiträge mit Fotos
// zeigen ihr erstes Foto und brauchen keines. Endet mit einem Fehler, wenn Bühne und Alternativtext nicht zusammenpassen.
// Läuft in npm run build; braucht Chromium: npm run playwright -- install chromium
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STANDARDBILD } from '../src/lib/vorschaubild.mjs';
import { aufnahme, starte, vorlage } from './lib/aufnahme.mjs';
import { alleDateien } from './lib/dateien.mjs';

const DIST = 'dist';
const browser = await starte();
const leser = await browser.newPage();

/** Bildadresse, Alternativtext und Bühne aus dem HTML einer Seite; das Tier steht im Dateinamen seines Bilds. */
const lies = (html) => leser.evaluate((quelle) => {
  const d = new DOMParser().parseFromString(quelle, 'text/html');
  const buehne = d.querySelector('.hero');
  return {
    bild: d.querySelector('meta[property="og:image"]')?.content,
    alt: d.querySelector('meta[property="og:image:alt"]')?.content,
    titel: buehne?.querySelector('h1')?.textContent.trim(),
    satz: buehne?.querySelector('.lead')?.textContent.trim() ?? '',
    tier: buehne?.querySelector('img.tier')?.getAttribute('src').split('/').pop().split('.')[0],
    ton: buehne?.className.match(/\bton-(\w+)/)?.[1],
  };
}, html);

let anzahl = 0;
try {
  mkdirSync(join(DIST, 'og'), { recursive: true });
  for (const datei of alleDateien(DIST).filter((f) => f.endsWith('.html'))) {
    const { bild, alt, ...buehne } = await lies(readFileSync(datei, 'utf8'));
    const pfad = bild && new URL(bild).pathname;
    if (!pfad?.startsWith('/og/') || pfad === STANDARDBILD) continue;
    if (!buehne.titel || !buehne.tier || !buehne.ton) throw new Error(`${datei}: Titel, Tier oder Farbe der Bühne fehlt`);
    if (!existsSync(`src/design-system/tiere/${buehne.tier}.webp`)) throw new Error(`${datei}: unbekanntes Tier ${buehne.tier}`);
    const titel = buehne.titel.replace(/[.?!]$/, '');
    if (!alt.includes(titel) || !alt.toLowerCase().includes(buehne.tier)) throw new Error(`${datei}: Der Alternativtext „${alt}“ passt nicht zur Bühne (${titel}, ${buehne.tier})`);
    await aufnahme(browser, vorlage('vorschaubild', { ...buehne, titel: buehne.titel.replace(/\.$/, '') }), 1200, 630, join(DIST, pfad));
    anzahl++;
  }
} finally {
  await browser.close();
}
console.log(`Vorschaubilder erzeugt (${anzahl}).`);
