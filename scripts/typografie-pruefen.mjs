// Hält Texte frei von Zeichen, die die Website nicht verwendet: kein Geviertstrich (U+2014) und kein Mittelpunkt
// als Trenner (U+00B7). Prüft Quelltext, Inhalte und Doku; endet mit Code 1 bei einem Fund.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const VERBOTEN = [['—', 'Geviertstrich (—): Komma, Doppelpunkt oder Punkt nehmen'], ['·', 'Mittelpunkt (·): als Trenner „|“ nehmen']];
const ORDNER = ['src', 'scripts', 'docs', '.github'];
const DATEIEN = ['README.md', 'CLAUDE.md', 'CONTRIBUTING.md'];
const TEXT = /\.(astro|md|mjs|ts|js|css|json|ya?ml)$/;

const funde = [];
const pruefe = (pfad) => {
  readFileSync(pfad, 'utf8').split('\n').forEach((zeile, i) => {
    for (const [zeichen, rat] of VERBOTEN) if (zeile.includes(zeichen)) funde.push(`${pfad}:${i + 1}: ${rat}`);
  });
};
const gehe = (ordner) => {
  let eintraege;
  try { eintraege = readdirSync(ordner); } catch { return; }
  for (const name of eintraege) {
    const pfad = join(ordner, name);
    if (statSync(pfad).isDirectory()) gehe(pfad);
    else if (TEXT.test(name) && !pfad.endsWith('typografie-pruefen.mjs')) pruefe(pfad);
  }
};
ORDNER.forEach(gehe);
DATEIEN.forEach((d) => { try { pruefe(d); } catch { /* Datei gibt es nicht */ } });

if (funde.length) {
  console.log(funde.join('\n'));
  process.exit(1);
}
console.log('Typografie in Ordnung.');
