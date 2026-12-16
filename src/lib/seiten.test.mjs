// Die Farben für theme-color müssen den Tönen in tokens.css entsprechen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TON_FARBE } from './seiten.ts';

test('TON_FARBE stimmt mit tokens.css überein', () => {
  const tokens = readFileSync(new URL('../design-system/tokens.css', import.meta.url), 'utf8');
  for (const [ton, farbe] of Object.entries(TON_FARBE)) {
    const wert = tokens.match(new RegExp(`--wps-ton-${ton}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];
    assert.equal(farbe.toLowerCase(), wert?.toLowerCase(), `--wps-ton-${ton}`);
  }
});
