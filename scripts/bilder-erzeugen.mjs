// Erzeugt die festen Bilder in public/ aus den Vorlagen in vorlagen/: die Vorschaubilder beim Teilen
// (public/og/standard.png und je Seite eines mit Tier, Farbe, Titel und Satz ihrer Bühne) und die Favicons
// (public/apple-touch-icon.png, public/favicon.ico). Titel, Satz, Tier und Farbe liest es aus der Bühne jeder Seite,
// es gibt sie also nur an einer Stelle. Läuft von Hand, wenn sich eine Bühne, ein Tier oder eine Farbe ändert; das
// Ergebnis wird committet. Welche Seite welches Bild zeigt, steht in src/lib/vorschaubild.mjs.
// Aufruf: node scripts/bilder-erzeugen.mjs   (braucht Chromium: npm run playwright -- install chromium)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { SEITEN_MIT_BILD } from '../src/lib/vorschaubild.mjs';

const vorlage = (name, parameter = {}) => `${pathToFileURL(`vorlagen/${name}.html`).href}?${new URLSearchParams(parameter)}`;
const browser = await chromium.launch();

async function aufnahme(url, breite, hoehe, pfad) {
  const seite = await browser.newPage({ viewport: { width: breite, height: hoehe } });
  await seite.goto(url);
  await seite.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
  const png = await seite.screenshot({ path: pfad, type: 'png' });
  await seite.close();
  return png;
}

/** Titel, Satz, Tier und Farbe aus <Buehne … /> einer Seite. */
function buehne(datei) {
  const quelle = readFileSync(`src/pages/${datei}`, 'utf8');
  const teil = quelle.match(/<Buehne([\s\S]*?)\/>/)?.[1];
  if (!teil) throw new Error(`${datei}: keine Bühne gefunden`);
  const wert = (name) => teil.match(new RegExp(`${name}="([^"]*)"`))?.[1];
  const angaben = { titel: wert('titel'), satz: wert('satz') ?? '', tier: wert('tier'), ton: wert('ton') };
  if (!angaben.titel || !angaben.tier || !angaben.ton) throw new Error(`${datei}: Titel, Tier oder Ton der Bühne fehlt`);
  return angaben;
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
await aufnahme(vorlage('vorschaubild'), 1200, 630, 'public/og/standard.png');
for (const { datei, bild } of SEITEN_MIT_BILD) await aufnahme(vorlage('vorschaubild', buehne(datei)), 1200, 630, `public/og/${bild}.png`);
await aufnahme(vorlage('zeichen'), 180, 180, 'public/apple-touch-icon.png');
writeFileSync('public/favicon.ico', ico(await aufnahme(vorlage('zeichen'), 32, 32), 32));
await browser.close();
console.log(`Vorschaubilder (${SEITEN_MIT_BILD.length + 1}) und Favicons erzeugt.`);
