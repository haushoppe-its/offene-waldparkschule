// Prüft nach dem Bauen jede Seite in dist/: Sprache Deutsch, genau ein h1, Titel, Beschreibung und canonical
// gesetzt, jedes Bild mit alt, jeder interne Link und jede eingebundene Datei vorhanden, keine Geviertstriche
// (U+2014) oder Mittelpunkte (U+00B7) in Titeln und Texten. Endet mit Code 1 bei einem Fund.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const alle = (ordner) => readdirSync(ordner, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? alle(join(ordner, e.name)) : [join(ordner, e.name)]));
const seiten = alle(DIST).filter((f) => f.endsWith('.html'));

/** Gibt es zu einem internen Pfad eine Datei in dist/? */
function vorhanden(pfad) {
  const ohne = decodeURIComponent(pfad.split(/[?#]/)[0]);
  if (!ohne || ohne === '/') return true;
  const ziel = join(DIST, ohne);
  if (existsSync(ziel) && statSync(ziel).isFile()) return true;
  return existsSync(join(ziel, 'index.html'));
}

const fehler = [];
for (const datei of seiten) {
  const html = readFileSync(datei, 'utf8');
  const name = datei.slice(DIST.length);
  const melde = (text) => fehler.push(`${name}: ${text}`);

  if (!/<html lang="de">/.test(html)) melde('lang="de" fehlt');
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) melde(`${h1} Überschriften h1 statt einer`);
  if (!/<title>[^<]{3,}<\/title>/.test(html)) melde('Titel fehlt');
  if (!/<meta name="description" content="[^"]{20,}">/.test(html)) melde('Beschreibung fehlt oder ist zu kurz');
  if (!/<link rel="canonical" href="https:\/\/[^"]+">/.test(html)) melde('canonical fehlt');
  for (const img of html.match(/<img\b[^>]*>/g) ?? []) if (!/\salt="/.test(img)) melde(`Bild ohne alt: ${img.slice(0, 80)}`);
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  if (/[\u2014\u00b7]/.test(text) || /[\u2014\u00b7]/.test(html.match(/<title>.*?<\/title>/)?.[0] ?? '')) melde('Geviertstrich oder Mittelpunkt im Text');
  for (const [, pfad] of html.matchAll(/\s(?:href|src)="(\/(?!\/)[^"]*)"/g)) if (!vorhanden(pfad)) melde(`toter Verweis ${pfad}`);
  for (const [, satz] of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const teil of satz.split(',')) {
      const pfad = teil.trim().split(/\s+/)[0];
      if (pfad.startsWith('/') && !vorhanden(pfad)) melde(`toter Verweis ${pfad}`);
    }
  }
}

if (fehler.length) {
  console.log(fehler.join('\n'));
  process.exit(1);
}
console.log(`Seiten in Ordnung (${seiten.length}).`);
