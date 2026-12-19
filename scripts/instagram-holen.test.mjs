import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bildmasse, glaette, unterschrift } from './instagram-holen.mjs';

test('Maße aus dem Kopf eines JPEG und PNG', () => {
  const sof = Buffer.from([0xff, 0xc0, 0, 17, 8, 0x02, 0x58, 0x03, 0x20, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0]), sof]);
  assert.deepEqual(bildmasse(jpeg), { hoehe: 600, breite: 800 });
  const png = Buffer.alloc(24);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(png);
  png.writeUInt32BE(640, 16);
  png.writeUInt32BE(480, 20);
  assert.deepEqual(bildmasse(png), { breite: 640, hoehe: 480 });
  assert.equal(bildmasse(Buffer.from('kein Bild')), null);
});

test('Bildunterschrift aus der ersten Zeile, ohne Hashtags, gekürzt', () => {
  assert.equal(unterschrift('\n  Schulfest im Sommer #schule #heidelberg\nMehr Text'), 'Schulfest im Sommer');
  assert.equal(unterschrift(''), '');
  assert.ok(unterschrift('x'.repeat(100)).length <= 60);
});

test('Geviertstrich und Mittelpunkt aus Instagram brechen den Build nicht', () => {
  assert.equal(glaette('Sportfest \u2014 alle dabei \u00b7 Heidelberg'), 'Sportfest, alle dabei | Heidelberg');
  assert.ok(!/[\u2014\u00b7]/.test(unterschrift('Fest \u00b7 Sommer \u2014 2027')));
});
