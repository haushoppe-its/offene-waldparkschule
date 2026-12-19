// Prüft nach dem Bauen jede Weiterleitung in dist/_redirects: Das Ziel ist eine gebaute Seite oder Datei, und eine
// Sprungmarke (#…) gibt es dort als id. Endet mit Code 1 bei einem toten Ziel.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const fehler = [];
const zeilen = readFileSync('dist/_redirects', 'utf8').split('\n').filter((z) => z.trim() && !z.startsWith('#'));
for (const zeile of zeilen) {
  const [quelle, ziel] = zeile.split(/\s+/);
  const [pfad, marke] = ziel.split('#');
  const datei = /\.[a-z0-9]+$/i.test(pfad) ? join('dist', pfad) : join('dist', pfad, 'index.html');
  if (!pfad.startsWith('/') || !existsSync(datei)) { fehler.push(`${quelle}: Ziel ${ziel} gibt es nicht`); continue; }
  if (marke && !readFileSync(datei, 'utf8').includes(`id="${marke}"`)) fehler.push(`${quelle}: Sprungmarke #${marke} fehlt auf ${pfad}`);
}
if (fehler.length) {
  console.log(fehler.join('\n'));
  process.exit(1);
}
console.log(`Weiterleitungen in Ordnung (${zeilen.length}).`);
