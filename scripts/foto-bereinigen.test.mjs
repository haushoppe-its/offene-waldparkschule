import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bereinige } from './foto-bereinigen.mjs';
import { metadaten } from './pruefung/regeln.mjs';

const segment = (marke, inhalt) => {
  const kopf = Buffer.from([0xff, marke, 0, 0]);
  kopf.writeUInt16BE(inhalt.length + 2, 2);
  return Buffer.concat([kopf, inhalt]);
};
const exif = (orientierung) => {
  const tiff = Buffer.alloc(26);
  tiff.write('MM', 0, 'latin1');
  tiff.writeUInt16BE(42, 2);
  tiff.writeUInt32BE(8, 4);
  tiff.writeUInt16BE(1, 8);
  tiff.writeUInt16BE(0x0112, 10);
  tiff.writeUInt16BE(3, 12);
  tiff.writeUInt32BE(1, 14);
  tiff.writeUInt16BE(orientierung, 18);
  return segment(0xe1, Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff]));
};
const bilddaten = Buffer.from([0xff, 0xda, 0, 4, 1, 2, 3, 4, 5, 0xff, 0xd9]);
const icc = segment(0xe2, Buffer.from('ICC_PROFILE\0abc', 'latin1'));
const jpeg = (...s) => Buffer.concat([Buffer.from([0xff, 0xd8]), ...s, bilddaten]);

test('entfernt EXIF, XMP und IPTC, behält Farbprofil und Bilddaten', () => {
  const sauber = bereinige(jpeg(exif(1), segment(0xe1, Buffer.from('http://ns.adobe.com/xap/1.0/\0<x/>')), icc, segment(0xed, Buffer.from('Photoshop 3.0\0'))));
  assert.deepEqual(metadaten(sauber, 'jpeg'), []);
  assert.ok(sauber.includes(Buffer.from('ICC_PROFILE')));
  assert.ok(sauber.subarray(-bilddaten.length).equals(bilddaten));
  assert.ok(!sauber.includes(Buffer.from('Photoshop')));
});

test('lehnt gedrehte Fotos ab', () => {
  assert.throws(() => bereinige(jpeg(exif(6))), /Orientierung 6/);
});

test('lässt ein sauberes Foto unverändert', () => {
  const b = jpeg(icc);
  assert.ok(bereinige(b).equals(b));
});
