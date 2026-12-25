// Editor und Astro-Schema müssen dieselben Felder mit denselben Regeln kennen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'astro/zod';
import { SAMMLUNGEN, editorKonfig, zodSchema } from './sammlungen.mjs';

const image = () => z.string();
const konfig = editorKonfig({ repo: 'x/y' });

for (const [name, sammlung] of Object.entries(SAMMLUNGEN)) {
  test(`${name}: Editor und Schema sind deckungsgleich`, () => {
    const schema = zodSchema(sammlung, image);
    const editor = konfig.collections.find((c) => c.name === name);
    assert.ok(editor, 'Sammlung fehlt im Editor');
    const felder = editor.fields.filter((f) => f.name !== 'body');
    assert.deepEqual(felder.map((f) => f.name), Object.keys(schema.shape));
    for (const f of felder) {
      const zf = schema.shape[f.name];
      assert.equal(f.required, !zf.safeParse(undefined).success, `${f.name}: Pflicht stimmt nicht überein`);
      if (f.widget === 'select') assert.deepEqual(f.options.map((o) => o.value ?? o), zf.unwrap?.().options ?? zf.options, `${f.name}: Auswahl`);
      // Listen mit Unterfeldern (Fotos): dieselben Unterfelder, und jedes Pflicht-Unterfeld lässt sich nicht leer speichern.
      if (f.widget === 'list') {
        const eintrag = (zf.unwrap?.() ?? zf).element;
        assert.deepEqual(f.fields.map((u) => u.name), Object.keys(eintrag.shape), `${f.name}: Unterfelder`);
        for (const u of f.fields) {
          if (eintrag.shape[u.name].safeParse(u.default).success && u.widget === 'boolean') assert.fail(`${f.name}.${u.name}: Standardwert besteht die Prüfung`);
          if (u.widget === 'select') assert.equal(u.required, true, `${f.name}.${u.name}: Auswahl muss Pflicht sein`);
        }
      }
    }
    assert.equal(editor.fields.some((f) => f.name === 'body'), sammlung.text);
  });
}

test('Schema lehnt unbekannte Felder ab', () => {
  const schema = zodSchema(SAMMLUNGEN.termine, image);
  assert.equal(schema.safeParse({ titel: 'Sportfest', datum: '2027-06-01', farbe: 'rot' }).success, false);
  assert.equal(schema.safeParse({ titel: 'Sportfest', datum: '2027-06-01' }).success, true);
});

test('Links nur zu Seiten, https, Mail und Telefon', () => {
  const schema = zodSchema(SAMMLUNGEN.beitraege, image);
  const basis = { titel: 'Ein Titel', datum: '2027-01-01', anriss: 'Eine Kurzfassung mit genug Zeichen.' };
  for (const ziel of ['/neu/', 'https://example.org', 'mailto:a@b.de', 'tel:+49621']) {
    assert.equal(schema.safeParse({ ...basis, link: { text: 'Mehr dazu', ziel } }).success, true, ziel);
  }
  for (const ziel of ['javascript:alert(1)', 'http://example.org', 'data:text/html,x', '//evil.example']) {
    assert.equal(schema.safeParse({ ...basis, link: { text: 'Mehr dazu', ziel } }).success, false, ziel);
  }
});

test('Fotos nur mit bestätigten Rechten, höchstens vier', () => {
  const schema = zodSchema(SAMMLUNGEN.beitraege, image);
  const basis = { titel: 'Ein Titel', datum: '2027-01-01', anriss: 'Eine Kurzfassung mit genug Zeichen.' };
  const foto = { bild: './a.webp', alt: 'Kinder auf dem Schulhof', satz: 'Pause' };
  assert.equal(schema.safeParse({ ...basis, fotos: [{ ...foto, rechte: 'ja' }] }).success, true);
  assert.equal(schema.safeParse({ ...basis, fotos: [{ ...foto, rechte: 'schulfoto' }] }).success, true);
  assert.equal(schema.safeParse({ ...basis, fotos: [foto] }).success, false);
  assert.equal(schema.safeParse({ ...basis, fotos: [{ ...foto, rechte: true }] }).success, false);
  assert.equal(schema.safeParse({ ...basis, fotos: Array(4).fill({ ...foto, rechte: 'ja' }) }).success, true);
  assert.equal(schema.safeParse({ ...basis, fotos: Array(5).fill({ ...foto, rechte: 'ja' }) }).success, false);
});
