// Erzeugt die festen Bilder in public/ aus den Vorlagen in vorlagen/: das Vorschaubild der Schule (public/og/standard.png,
// für strukturierte Daten und die Fehlerseite) und die Favicons (public/apple-touch-icon.png, public/favicon.ico).
// Läuft von Hand, wenn sich eine Vorlage ändert; das Ergebnis wird committet. Die Vorschaubilder der Seiten entstehen
// bei jedem Bauen (scripts/vorschaubilder.mjs).
// Aufruf: node scripts/bilder-erzeugen.mjs   (braucht Chromium: npm run playwright -- install chromium)
import { mkdirSync, writeFileSync } from 'node:fs';
import { aufnahme, starte, vorlage } from './lib/aufnahme.mjs';

/** ICO mit einem eingebetteten PNG (von allen Browsern unterstützt). */
function ico(png, groesse) {
  const kopf = Buffer.alloc(22);
  kopf.writeUInt16LE(0, 0);
  kopf.writeUInt16LE(1, 2);
  kopf.writeUInt16LE(1, 4);
  kopf.writeUInt8(groesse, 6);
  kopf.writeUInt8(groesse, 7);
  kopf.writeUInt16LE(1, 10);
  kopf.writeUInt16LE(32, 12);
  kopf.writeUInt32LE(png.length, 14);
  kopf.writeUInt32LE(22, 18);
  return Buffer.concat([kopf, png]);
}

const browser = await starte();
mkdirSync('public/og', { recursive: true });
await aufnahme(browser, vorlage('vorschaubild'), 1200, 630, 'public/og/standard.png');
await aufnahme(browser, vorlage('zeichen'), 180, 180, 'public/apple-touch-icon.png');
writeFileSync('public/favicon.ico', ico(await aufnahme(browser, vorlage('zeichen'), 32, 32), 32));
await browser.close();
console.log('Vorschaubild der Schule und Favicons erzeugt.');
