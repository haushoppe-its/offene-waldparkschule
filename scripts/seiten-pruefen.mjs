// Prüft nach dem Bauen jede Seite in dist/: Sprache Deutsch, genau ein h1, Titel und Beschreibung gesetzt,
// canonical (außer auf Seiten mit noindex), ein eigenes Vorschaubild zum Teilen, das es gibt, der Editor unter /admin/ mit noindex (er baut seine Oberfläche selbst,
// ohne h1, Beschreibung und canonical), jedes Bild mit alt, jeder interne Link samt Sprungmarke und jede
// eingebundene Datei vorhanden, kein Link ins Leere (href="#"), keine Geviertstriche (U+2014) oder Mittelpunkte (U+00B7) im fertigen Text, auch
// nicht als HTML-Entität. Endet mit Code 1 bei einem Fund.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { alleDateien, dekodiere } from './lib/dateien.mjs';

const DIST = 'dist';
const seiten = alleDateien(DIST).filter((f) => f.endsWith('.html'));
const html = new Map(seiten.map((f) => [f, readFileSync(f, 'utf8')]));

/** Die Datei in dist/ zu einem internen Pfad, oder null. */
function datei(pfad) {
  const ohne = dekodiere(pfad.split(/[?#]/)[0]);
  const ziel = join(DIST, ohne);
  if (existsSync(ziel) && statSync(ziel).isFile()) return ziel;
  const index = join(ziel, 'index.html');
  return existsSync(index) ? index : null;
}

/** HTML-Entitäten für Geviertstrich und Mittelpunkt in die Zeichen zurückverwandeln. */
const entitaeten = (text) => text
  .replace(/&mdash;|&#8212;|&#x2014;/gi, '\u2014')
  .replace(/&middot;|&#183;|&#xb7;/gi, '\u00b7');

const fehler = [];
const geteilt = new Map(); // Vorschaubild → Seite: jede Seite hat ihr eigenes
for (const [pfad, inhalt] of html) {
  const melde = (text) => fehler.push(`${pfad.slice(DIST.length)}: ${text}`);
  const noindex = /<meta name="robots" content="noindex">/.test(inhalt);
  const editor = pfad.startsWith(join(DIST, 'admin/'));
  if (editor && !noindex) melde('der Editor braucht noindex');

  if (!/<html lang="de">/.test(inhalt)) melde('lang="de" fehlt');
  const h1 = (inhalt.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1 && !editor) melde(`${h1} Überschriften h1 statt einer`);
  if (!/<title>[^<]{3,}<\/title>/.test(inhalt)) melde('Titel fehlt');
  if (!/<meta name="description" content="[^"]{20,}">/.test(inhalt) && !editor) melde('Beschreibung fehlt oder ist zu kurz');
  const canonical = inhalt.match(/<link rel="canonical" href="(https:\/\/[^"]+)">/)?.[1];
  if (!canonical && !editor && !/\/404\.html$/.test(pfad)) melde('canonical fehlt');
  if (canonical && !datei(new URL(canonical).pathname)) melde(`canonical zeigt auf eine Seite, die es nicht gibt: ${canonical}`);
  const ogBild = inhalt.match(/<meta property="og:image" content="(https:\/\/[^"]+)">/)?.[1];
  if (!editor && !ogBild) melde('Vorschaubild (og:image) fehlt');
  if (ogBild && !datei(new URL(ogBild).pathname)) melde(`Vorschaubild gibt es nicht: ${ogBild}`);
  if (ogBild && !/\/404\.html$/.test(pfad)) {
    if (geteilt.has(ogBild)) melde(`dasselbe Vorschaubild wie ${geteilt.get(ogBild)}: ${ogBild}`);
    geteilt.set(ogBild, pfad.slice(DIST.length));
  }
  if (/\/404\.html$/.test(pfad) && (canonical || !noindex)) melde('die Fehlerseite braucht noindex und kein canonical');
  for (const img of inhalt.match(/<img\b[^>]*>/g) ?? []) if (!/\salt="/.test(img)) melde(`Bild ohne alt: ${img.slice(0, 80)}`);

  const text = entitaeten(inhalt.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' '));
  if (/[\u2014\u00b7]/.test(text)) melde('Geviertstrich oder Mittelpunkt im Text');

  const verweise = [...inhalt.matchAll(/\s(?:href|src)="(\/(?!\/)[^"]*)"/g)].map((m) => m[1]);
  for (const [, satz] of inhalt.matchAll(/\ssrcset="([^"]+)"/g)) {
    verweise.push(...satz.split(',').map((t) => t.trim().split(/\s+/)[0]).filter((p) => p.startsWith('/')));
  }
  for (const v of verweise) {
    const ziel = datei(v);
    if (!ziel) { melde(`toter Verweis ${v}`); continue; }
    const marke = v.split('#')[1];
    if (marke && ziel.endsWith('.html') && !(html.get(ziel) ?? '').includes(`id="${dekodiere(marke)}"`)) melde(`Sprungmarke fehlt: ${v}`);
  }
  if (/\shref="#"/.test(inhalt)) melde('Link ins Leere (href="#")');
  for (const [, marke] of inhalt.matchAll(/\shref="#([^"]+)"/g)) {
    if (!inhalt.includes(`id="${dekodiere(marke)}"`)) melde(`Sprungmarke fehlt auf der Seite: #${marke}`);
  }
}

if (fehler.length) {
  console.log(fehler.join('\n'));
  process.exit(1);
}
console.log(`Seiten in Ordnung (${seiten.length}).`);
