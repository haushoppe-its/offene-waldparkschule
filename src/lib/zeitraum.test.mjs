// Jahr, Schuljahr und Gruppen der Archive.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gruppiere, jahr, schuljahr } from './zeitraum.mjs';

test('Schuljahr wechselt am 1. August', () => {
  assert.equal(schuljahr(new Date('2026-07-31')), '2025/26');
  assert.equal(schuljahr(new Date('2026-08-01')), '2026/27');
  assert.equal(schuljahr(new Date('2027-02-27')), '2026/27');
  assert.equal(schuljahr(new Date('2099-09-01')), '2099/00');
});

test('Gruppen behalten die Reihenfolge der Liste', () => {
  const tage = ['2026-10-12', '2026-04-24', '2024-11-26'].map((t) => new Date(t));
  const gruppen = gruppiere(tage, jahr);
  assert.deepEqual(gruppen.map((g) => [g.name, g.eintraege.length]), [['2026', 2], ['2024', 1]]);
  assert.deepEqual(gruppiere([], jahr), []);
});
