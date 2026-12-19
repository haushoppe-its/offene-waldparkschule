// Jede Seite mit eigenem Vorschaubild: Titel und Tier passen zu ihrer Bühne, und das Bild liegt in public/og/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { SEITEN_MIT_BILD, vorschaubildFuer } from './vorschaubild.mjs';

for (const s of SEITEN_MIT_BILD) {
  test(`${s.pfad}: Vorschaubild passt zur Bühne`, () => {
    const buehne = readFileSync(new URL(`../pages/${s.datei}`, import.meta.url), 'utf8').match(/<Buehne([\s\S]*?)\/>/)[1];
    assert.equal(buehne.match(/titel="([^"]*)"/)[1].replace(/\.$/, ''), s.titel);
    assert.equal(buehne.match(/tier="([^"]*)"/)[1], s.tier);
    assert.ok(existsSync(new URL(`../../public/og/${s.bild}.png`, import.meta.url)), `public/og/${s.bild}.png fehlt (node scripts/bilder-erzeugen.mjs)`);
  });
}

test('Beiträge ohne Foto zeigen das Bild des Schullebens, alles andere das Standardbild', () => {
  assert.equal(vorschaubildFuer('/schulleben/smart-school-2024/').src, '/og/schulleben.png');
  assert.equal(vorschaubildFuer('/neu/').src, '/og/neu.png');
  assert.equal(vorschaubildFuer('/irgendwas/').src, '/og/standard.png');
});
