// Prüft die Weiterleitungen am laufenden Server, nicht im Build: Jede Quelle aus public/_redirects antwortet mit
// ihrem Code und Ziel, das Ziel mit 200. Mit --hosts zusätzlich jede Host-Variante der Domain (http und https,
// mit und ohne www): alle leiten in einem Schritt auf die Hauptadresse, Pfad und Parameter bleiben erhalten.
//   node scripts/weiterleitungen-live.mjs https://waldparkschule-live.haushoppe-its.de
//   node scripts/weiterleitungen-live.mjs https://waldparkschule.de --hosts
import { readFileSync } from 'node:fs';

const [basis, ...optionen] = process.argv.slice(2);
if (!basis) {
  console.log('Aufruf: node scripts/weiterleitungen-live.mjs <Hauptadresse> [--hosts]');
  process.exit(2);
}
const haupt = new URL(basis);
const fehler = [];
const hole = (adresse) => fetch(adresse, { redirect: 'manual', headers: { 'User-Agent': 'waldparkschule-weiterleitungen' } });

const regeln = readFileSync('public/_redirects', 'utf8').split('\n')
  .filter((z) => z.startsWith('/'))
  .map((z) => z.split(/\s+/))
  // Eine Regel mit * wird an einer Beispieladresse geprüft.
  .map(([quelle, ziel, code]) => [quelle.replace('*', 'pruefung/beispiel.pdf'), ziel, code]);

for (const [quelle, ziel, code] of regeln) {
  const antwort = await hole(new URL(quelle, haupt));
  const ort = antwort.headers.get('location') ?? '';
  const erwartet = new URL(ziel, haupt);
  if (String(antwort.status) !== code) { fehler.push(`${quelle}: Status ${antwort.status} statt ${code}`); continue; }
  const bekommen = new URL(ort, haupt);
  const genau = (u) => u.origin + u.pathname + u.hash;
  if (genau(bekommen) !== genau(erwartet)) fehler.push(`${quelle}: Ziel ${ort} statt ${erwartet.href}`);
  const am = await hole(new URL(erwartet.pathname, haupt));
  if (am.status !== 200) fehler.push(`${quelle}: Ziel ${ziel} antwortet mit ${am.status}`);
}

if (optionen.includes('--hosts')) {
  const name = haupt.hostname.replace(/^www\./, '');
  const varianten = ['http', 'https'].flatMap((s) => [name, `www.${name}`].map((h) => `${s}://${h}`))
    .filter((v) => v !== haupt.origin);
  for (const v of varianten) {
    const probe = `${v}/eltern/?probe=1`;
    const antwort = await hole(probe);
    const ort = antwort.headers.get('location') ?? '';
    const soll = `${haupt.origin}/eltern/?probe=1`;
    if (antwort.status !== 301) fehler.push(`${probe}: Status ${antwort.status} statt 301`);
    else if (ort !== soll) fehler.push(`${probe}: Ziel ${ort} statt ${soll} (genau ein Schritt, Pfad und Parameter erhalten)`);
  }
}

if (fehler.length) {
  console.log(fehler.join('\n'));
  process.exit(1);
}
console.log(`Weiterleitungen am Server in Ordnung (${regeln.length}${optionen.includes('--hosts') ? ' und alle Host-Varianten' : ''}).`);
