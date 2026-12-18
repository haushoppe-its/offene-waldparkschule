// Legt den Editor (Sveltia CMS) in public/admin/sveltia/ ab, damit er ganz von der eigenen Seite kommt: kein CDN,
// keine Adresse der Redaktion bei Dritten. Was übernommen wird, steht mit Prüfsummen in scripts/editor-version.json;
// nur was dazu passt, landet im Repository. Nichts wird installiert oder ausgeführt.
//
//   node scripts/editor-holen.mjs             die festgelegte Version ablegen
//   node scripts/editor-holen.mjs --neueste   die neueste Version von npm holen und neu festlegen
//
// - Aus dem npm-Paket: das fertige Skript, seine nachgeladenen Teile (chunks/), die Sprachdateien und die Lizenz.
//   Die Prüfsumme des Pakets ist die von npm (dist.integrity).
// - Die Schriften der Oberfläche: Sveltia lädt sie von jsDelivr (Fontsource). Das Skript liest ihre Adressen aus dem
//   Bundle, legt die Dateien ab und hält ihre SHA-256 fest; mit --neueste werden sie neu festgelegt, sonst geprüft.
// - Im Bundle werden die Adressen der Sprachdateien (unpkg.com) und der Schriften auf /admin/sveltia/ umgeschrieben.
//   Kommt eine nicht genau so vor wie erwartet, bricht das Skript ab.
//
// Andere Bibliotheken lädt Sveltia nur für Funktionen, die die Konfiguration nicht nutzt (lokalisierte Datumsformate,
// Übersetzen, eigene Widgets, HEIC und PDF); die CSP unter /admin sperrt sie, ebenso die Abfrage nach einer neueren
// Version. e2e/editor.spec.ts prüft, dass der Editor ohne fremde Server startet.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PINS = 'scripts/editor-version.json';
const ZIEL = 'public/admin/sveltia';
const WEG = '/admin/sveltia';
const SCHRIFTEN_CDN = 'https://cdn.jsdelivr.net/fontsource/fonts/';
/** Lizenzen der Schriftfamilien. Verlangt Sveltia eine neue Familie, bricht das Skript ab, bis sie hier steht. */
const LIZENZEN = {
  'source-sans-3': 'SIL Open Font License 1.1',
  'noto-mono': 'SIL Open Font License 1.1',
  'material-symbols-outlined': 'Apache License 2.0',
};

const neueste = process.argv.includes('--neueste');
const pins = JSON.parse(readFileSync(PINS, 'utf8'));

async function lade(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}
const sha = (art, bytes) => createHash(art).update(bytes).digest(art === 'sha512' ? 'base64' : 'hex');

if (neueste) {
  const neu = JSON.parse((await lade('https://registry.npmjs.org/@sveltia/cms/latest')).toString());
  pins.version = neu.version;
  pins.integrity = neu.dist.integrity;
}
const { version, integrity } = pins;

const ordner = mkdtempSync(join(tmpdir(), 'sveltia-'));
try {
  const paket = await lade(`https://registry.npmjs.org/@sveltia/cms/-/cms-${version}.tgz`);
  if (`sha512-${sha('sha512', paket)}` !== integrity) throw new Error(`Prüfsumme des Pakets ${version} stimmt nicht`);
  writeFileSync(join(ordner, 'cms.tgz'), paket);
  execFileSync('tar', ['-xzf', join(ordner, 'cms.tgz'), '-C', ordner, 'package/dist', 'package/locales', 'package/LICENSE.txt']);
  const quelle = join(ordner, 'package');

  let bundle = readFileSync(join(quelle, 'dist/sveltia-cms.js'), 'utf8');
  const ersetze = (alt, neu) => {
    const anzahl = bundle.split(alt).length - 1;
    if (anzahl !== 1) throw new Error(`${alt}: ${anzahl}-mal statt einmal im Bundle`);
    bundle = bundle.replace(alt, neu);
  };
  ersetze(`https://unpkg.com/@sveltia/cms@${version}/locales`, `${WEG}/locales`);

  // Schriften: Adressen aus dem Bundle, Prüfsummen festlegen oder prüfen.
  const adressen = [...new Set(bundle.match(/https:\/\/cdn\.jsdelivr\.net\/fontsource\/fonts\/[^)'"`\s]+\.woff2/g) ?? [])];
  const pfade = adressen.map((a) => a.slice(SCHRIFTEN_CDN.length)).sort();
  if (!neueste && JSON.stringify(pfade) !== JSON.stringify(Object.keys(pins.schriften).sort())) {
    throw new Error(`Das Bundle verlangt andere Schriften als ${PINS}: ${pfade.join(', ')}. Mit --neueste neu festlegen.`);
  }
  const schriften = {};
  const dateien = {};
  for (const pfad of pfade) {
    const familie = pfad.split(/[:@]/)[0];
    if (!LIZENZEN[familie]) throw new Error(`Neue Schriftfamilie ${familie}: Lizenz bei Fontsource prüfen und in LIZENZEN eintragen.`);
    const bytes = await lade(SCHRIFTEN_CDN + pfad);
    schriften[pfad] = sha('sha256', bytes);
    if (!neueste && schriften[pfad] !== pins.schriften[pfad]) throw new Error(`Prüfsumme der Schrift ${pfad} stimmt nicht`);
    const name = pfad.replace(/[:@]/g, '-').replace(/\//g, '_');
    dateien[name] = bytes;
    ersetze(SCHRIFTEN_CDN + pfad, `${WEG}/fonts/${name}`);
  }
  if (bundle.includes(SCHRIFTEN_CDN)) throw new Error(`Im Bundle sind noch Adressen von ${SCHRIFTEN_CDN}`);

  rmSync(ZIEL, { recursive: true, force: true });
  mkdirSync(join(ZIEL, 'fonts'), { recursive: true });
  cpSync(join(quelle, 'LICENSE.txt'), join(ZIEL, 'LICENSE.txt'));
  cpSync(join(quelle, 'locales'), join(ZIEL, 'locales'), { recursive: true, filter: (p) => !p.endsWith('.map') });
  cpSync(join(quelle, 'dist/chunks'), join(ZIEL, 'chunks'), { recursive: true, filter: (p) => !p.endsWith('.map') });
  writeFileSync(join(ZIEL, 'sveltia-cms.js'), bundle);
  for (const [name, bytes] of Object.entries(dateien)) writeFileSync(join(ZIEL, 'fonts', name), bytes);
  const familien = [...new Set(pfade.map((p) => p.split(/[:@]/)[0]))];
  writeFileSync(join(ZIEL, 'fonts/LIZENZEN.txt'), `${familien.map((f) => `${f}: ${LIZENZEN[f]} (https://fontsource.org/fonts/${f})`).join('\n')}\nBezogen über Fontsource, unverändert.\n`);
  writeFileSync(join(ZIEL, 'VERSION'), `${version}\n`);

  writeFileSync(PINS, `${JSON.stringify({ version, integrity, schriften }, null, 2)}\n`);
  console.log(`Sveltia CMS ${version} in ${ZIEL} abgelegt (${readdirSync(join(ZIEL, 'fonts')).length - 1} Schriften).`);
} finally {
  rmSync(ordner, { recursive: true, force: true });
}
