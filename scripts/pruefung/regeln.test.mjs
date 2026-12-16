import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bildformat, metadaten, pruefeBild, pruefeMarkdown, pruefePfade, pruefeRechte, RECHTE } from './regeln.mjs';

const segment = (marke, inhalt) => {
  const kopf = Buffer.from([0xff, marke, 0, 0]);
  kopf.writeUInt16BE(inhalt.length + 2, 2);
  return Buffer.concat([kopf, inhalt]);
};
const jpeg = (...segmente) => Buffer.concat([Buffer.from([0xff, 0xd8]), ...segmente, Buffer.from([0xff, 0xda, 0, 2]), Buffer.from([0xff, 0xd9])]);
const pngChunk = (typ, inhalt) => {
  const laenge = Buffer.alloc(4);
  laenge.writeUInt32BE(inhalt.length);
  return Buffer.concat([laenge, Buffer.from(typ, 'latin1'), inhalt, Buffer.alloc(4)]);
};
const png = (...chunks) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), ...chunks, pngChunk('IEND', Buffer.alloc(0))]);
const webpChunk = (typ, inhalt) => {
  const kopf = Buffer.alloc(8);
  kopf.write(typ, 0, 'latin1');
  kopf.writeUInt32LE(inhalt.length, 4);
  return Buffer.concat([kopf, inhalt, Buffer.alloc(inhalt.length % 2)]);
};
const webp = (...chunks) => {
  const rumpf = Buffer.concat([Buffer.from('WEBP', 'latin1'), ...chunks]);
  const kopf = Buffer.alloc(8);
  kopf.write('RIFF', 0, 'latin1');
  kopf.writeUInt32LE(rumpf.length, 4);
  return Buffer.concat([kopf, rumpf]);
};

test('Pfade: von außen nur Inhalte, als Markdown oder Bild', () => {
  assert.deepEqual(pruefePfade(['src/content/beitraege/a.md', 'src/content/beitraege/a.webp'], false), []);
  assert.equal(pruefePfade(['src/pages/index.astro'], false).length, 1);
  assert.equal(pruefePfade(['src/pages/index.astro'], true).length, 0);
  assert.equal(pruefePfade(['src/content/beitraege/a.mdx'], true).length, 1);
  assert.equal(pruefePfade(['src/content/beitraege/a.svg'], false).length, 1);
});

test('Markdown: kein HTML, keine Skript-Links, kein import', () => {
  assert.deepEqual(pruefeMarkdown('a.md', '---\ntitel: Hallo\n---\nEin **fetter** [Link](https://example.org) und `<code>`.\n'), []);
  assert.equal(pruefeMarkdown('a.md', 'Text <script>alert(1)</script>').length, 1);
  assert.equal(pruefeMarkdown('a.md', 'Zeile<br>Zeile').length, 1);
  assert.equal(pruefeMarkdown('a.md', '<!-- versteckt -->').length, 1);
  assert.equal(pruefeMarkdown('a.md', '[klick](javascript:alert(1))').length, 1);
  assert.equal(pruefeMarkdown('a.md', '[klick][x]\n\n[x]: data:text/html,hallo').length, 1);
  assert.equal(pruefeMarkdown('a.md', '[klick](javascript&#58;alert(1))').length, 1);
  assert.equal(pruefeMarkdown('a.md', '[klick](javascript&colon;alert(1))').length, 1);
  assert.equal(pruefeMarkdown('a.md', '[klick](&#x6A;avascript:alert(1))').length, 1);
  assert.equal(pruefeMarkdown('a.md', 'import X from "y"\n').length, 1);
  assert.deepEqual(pruefeMarkdown('a.md', 'Kleiner als: 3 < 4'), []);
});

test('Bilder: Format an den Bytes, nicht an der Endung', () => {
  assert.equal(bildformat(jpeg()), 'jpeg');
  assert.equal(bildformat(png()), 'png');
  assert.equal(bildformat(webp(webpChunk('VP8 ', Buffer.alloc(4)))), 'webp');
  assert.equal(bildformat(Buffer.from('<svg></svg>')), null);
  assert.equal(pruefeBild('a.jpg', Buffer.from('<html>')).length, 1);
  assert.equal(pruefeBild('a.png', jpeg()).length, 1);
  assert.deepEqual(pruefeBild('a.jpeg', jpeg()), []);
});

test('Bilder: Kameradaten werden gefunden', () => {
  assert.deepEqual(metadaten(jpeg(segment(0xe1, Buffer.from('Exif\0\0rest'))), 'jpeg'), ['EXIF']);
  assert.deepEqual(metadaten(jpeg(segment(0xe1, Buffer.from('http://ns.adobe.com/xap/1.0/\0<x/>'))), 'jpeg'), ['XMP']);
  assert.deepEqual(metadaten(jpeg(segment(0xe0, Buffer.from('JFIF\0'))), 'jpeg'), []);
  assert.deepEqual(metadaten(png(pngChunk('eXIf', Buffer.alloc(6))), 'png'), ['EXIF']);
  assert.deepEqual(metadaten(png(pngChunk('iTXt', Buffer.from('XML:com.adobe.xmp\0'))), 'png'), ['XMP']);
  assert.deepEqual(metadaten(webp(webpChunk('VP8X', Buffer.alloc(10)), webpChunk('EXIF', Buffer.alloc(5))), 'webp'), ['EXIF']);
  assert.deepEqual(metadaten(webp(webpChunk('VP8 ', Buffer.alloc(4))), 'webp'), []);
  assert.equal(pruefeBild('a.webp', webp(webpChunk('XMP ', Buffer.alloc(3)))).length, 1);
});

test('Rechte: mit Bildern beide Häkchen gesetzt', () => {
  const beide = RECHTE.map((s) => `- [x] ${s} …`).join('\n');
  assert.deepEqual(pruefeRechte(beide, true), []);
  assert.deepEqual(pruefeRechte('', false), []);
  assert.equal(pruefeRechte(RECHTE.map((s) => `- [ ] ${s}`).join('\n'), true).length, 2);
  assert.equal(pruefeRechte(`- [x] ${RECHTE[0]}`, true).length, 1);
});
