// Erzeugt die festen Bilder in public/ aus den Vorlagen in vorlagen/: das Standard-Vorschaubild beim Teilen
// (public/og/standard.png) und die Favicons (public/apple-touch-icon.png, public/favicon.ico). Läuft von Hand,
// wenn sich Tier, Name oder Farbe ändern; das Ergebnis wird committet.
// Aufruf: node scripts/bilder-erzeugen.mjs   (braucht Chromium: npm run playwright -- install chromium)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const vorlage = (name) => pathToFileURL(`vorlagen/${name}.html`).href;
const browser = await chromium.launch();

async function aufnahme(name, breite, hoehe, pfad) {
  const seite = await browser.newPage({ viewport: { width: breite, height: hoehe } });
  await seite.goto(vorlage(name));
  await seite.evaluate(() => document.fonts.ready);
  const png = await seite.screenshot({ path: pfad, type: 'png' });
  await seite.close();
  return png;
}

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

mkdirSync('public/og', { recursive: true });
await aufnahme('vorschaubild', 1200, 630, 'public/og/standard.png');
await aufnahme('zeichen', 180, 180, 'public/apple-touch-icon.png');
writeFileSync('public/favicon.ico', ico(await aufnahme('zeichen', 32, 32), 32));
await browser.close();
console.log('Vorschaubild und Favicons erzeugt.');
