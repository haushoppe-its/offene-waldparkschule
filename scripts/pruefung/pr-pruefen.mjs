// Prüft einen Pull-Request gegen die Regeln in stufen.mjs und regeln.mjs. Läuft in der CI (ohne Secrets, nur mit
// Leserechten) und noch einmal vor jeder Vorschau, dort mit den Regeln aus main, weil ein Pull-Request seine eigene
// ci.yml ändern kann. Liest nur Git-Objekte, führt nichts aus dem Pull-Request aus. Umgebung: BASIS (Commit, gegen
// den verglichen wird), KOPF (Stand des Pull-Requests, Standard HEAD), AUTOR (Login), ROLLE (author_association),
// BESCHREIBUNG (Text des Pull-Requests). Die Maintainer stehen in .github/MAINTAINER im Basis-Commit.
// Endet mit Code 1, wenn etwas nicht passt.
import { istLink, lies, zeige } from './aenderungen.mjs';
import { istBild, pruefeBild, pruefeMarkdown, pruefeRechte } from './regeln.mjs';
import { INHALT, maintainerListe, pruefeAenderungen, stufe } from './stufen.mjs';

const { BASIS, KOPF = 'HEAD', AUTOR = '', ROLLE = 'NONE', BESCHREIBUNG = '' } = process.env;
if (!BASIS) throw new Error('BASIS fehlt');

const stufeName = stufe({ login: AUTOR, rolle: ROLLE, maintainer: maintainerListe(zeige(BASIS, '.github/MAINTAINER') ?? '') });
const aenderungen = lies(BASIS, KOPF);

const fehler = [...pruefeAenderungen(stufeName, aenderungen)];
if (stufeName !== 'maintainer') {
  for (const { pfad, status, modus, neu, bytes } of aenderungen) {
    if (status === 'D' || !pfad.startsWith(INHALT) || istLink(modus)) continue;
    if (pfad.endsWith('.md')) fehler.push(...pruefeMarkdown(pfad, neu ?? ''));
    else if (istBild(pfad)) fehler.push(...pruefeBild(pfad, bytes ?? Buffer.alloc(0)));
    else fehler.push(`${pfad}: Unter ${INHALT} sind nur Markdown (.md) und Bilder (.jpg, .png, .webp) erlaubt.`);
  }
  fehler.push(...pruefeRechte(BESCHREIBUNG, aenderungen.some((a) => a.status !== 'D' && istBild(a.pfad))));
}

const namen = { alle: 'alle', schulteam: 'Schulteam', maintainer: 'Maintainer' };
if (fehler.length) {
  console.log(`Stufe: ${namen[stufeName]}. Der Pull-Request braucht noch eine Änderung:\n`);
  for (const f of fehler) console.log(`- ${f}`);
  process.exit(1);
}
console.log(`Stufe: ${namen[stufeName]}. Alles in Ordnung (${aenderungen.length} Dateien geprüft).`);
