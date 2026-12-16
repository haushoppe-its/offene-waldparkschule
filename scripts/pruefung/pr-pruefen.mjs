// Prüft einen Pull-Request gegen die Regeln in regeln.mjs, bevor ein Mensch ihn ansieht. Läuft in der CI ohne
// Secrets und nur mit Leserechten. Umgebung: BASIS (Commit, gegen den verglichen wird), ROLLE (author_association
// des Pull-Requests), BESCHREIBUNG (Text des Pull-Requests). Endet mit Code 1, wenn etwas nicht passt.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { INHALT, istBild, istMaintainer, pruefeBild, pruefeMarkdown, pruefePfade, pruefeRechte } from './regeln.mjs';

const { BASIS, ROLLE = 'NONE', BESCHREIBUNG = '' } = process.env;
if (!BASIS) throw new Error('BASIS fehlt');

const zeilen = execFileSync('git', ['diff', '--name-status', '--no-renames', `${BASIS}...HEAD`], { encoding: 'utf8' })
  .split('\n').filter(Boolean).map((z) => z.split('\t'));
const alle = zeilen.map(([, pfad]) => pfad);
const vorhanden = zeilen.filter(([status]) => status !== 'D').map(([, pfad]) => pfad);
const maintainer = istMaintainer(ROLLE);

const fehler = [...pruefePfade(alle, maintainer)];
for (const pfad of vorhanden.filter((p) => p.startsWith(INHALT))) {
  if (pfad.endsWith('.md')) fehler.push(...pruefeMarkdown(pfad, readFileSync(pfad, 'utf8')));
  else if (istBild(pfad)) fehler.push(...pruefeBild(pfad, readFileSync(pfad)));
}
if (!maintainer) fehler.push(...pruefeRechte(BESCHREIBUNG, vorhanden.some(istBild)));

if (fehler.length) {
  console.log('Der Pull-Request braucht noch eine Änderung:\n');
  for (const f of fehler) console.log(`- ${f}`);
  process.exit(1);
}
console.log(`Alles in Ordnung (${alle.length} Dateien geprüft).`);
