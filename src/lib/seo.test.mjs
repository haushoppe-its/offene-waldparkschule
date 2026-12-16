import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kuerze, ldJson, seitentitel } from './seo.ts';

test('Titel: Zusatz nur, solange er passt', () => {
  assert.equal(seitentitel('Impressum'), 'Impressum | Waldparkschule Heidelberg');
  const lang = 'Lerngänge ins EMBL: Einblick in die Forschung mit Kindern';
  assert.equal(seitentitel(lang), lang);
});

test('Beschreibung: an der Wortgrenze gekürzt', () => {
  const k = kuerze('Wort '.repeat(60));
  assert.ok(k.length <= 160, k.length);
  assert.ok(k.endsWith(' …'));
  assert.equal(kuerze('kurz'), 'kurz');
});

test('JSON-LD: kein Text beendet das Skript', () => {
  assert.ok(!ldJson({ titel: '</script><script>alert(1)</script>' }).includes('</script>'));
});
