import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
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

// Der ganze Weg, gegen einen eigenen Server statt Instagram: Antworten der API, Bilder und veröffentlichter Stand.
const SOF = Buffer.from([0xff, 0xc0, 0, 17, 8, 0x02, 0x58, 0x03, 0x20, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0xff, 0xda, 0, 2, 1, 2, 3, 0xff, 0xd9]);
const abschnitt = (marke, inhalt) => Buffer.concat([Buffer.from([0xff, marke, 0, inhalt.length + 2]), inhalt]);
const BILD = Buffer.concat([Buffer.from([0xff, 0xd8]), SOF]);
const BILD_MIT_XMP = Buffer.concat([Buffer.from([0xff, 0xd8]), abschnitt(0xe1, Buffer.from('http://ns.adobe.com/xap/1.0/\0<x/>')), SOF]);

async function lauf({ medien, status = 200, token = 'probe', stand }) {
  const ziel = fs.mkdtempSync(path.join(os.tmpdir(), 'instagram-'));
  const server = http.createServer((req, res) => {
    const basis = `http://localhost:${server.address().port}`;
    const pfad = new URL(req.url, basis).pathname;
    if (pfad === '/api/me/media') return res.writeHead(status).end(JSON.stringify({ data: medien?.(basis) }));
    if (pfad === '/instagram/daten.json' && stand) return res.end(JSON.stringify(stand));
    if (pfad === '/xmp.jpg') return res.end(BILD_MIT_XMP);
    if (pfad.endsWith('.jpg')) return res.end(BILD);
    res.writeHead(404).end('fehlt');
  });
  await new Promise((r) => server.listen(0, 'localhost', r));
  const basis = `http://localhost:${server.address().port}`;
  try {
    const { stdout, stderr } = await promisify(execFile)(process.execPath, [fileURLToPath(new URL('./instagram-holen.mjs', import.meta.url))], {
      env: { ...process.env, ZIEL: ziel, INSTAGRAM_API: `${basis}/api`, SEITE: basis, INSTAGRAM_TOKEN: token },
    });
    return { ausgabe: stdout + stderr, daten: JSON.parse(fs.readFileSync(path.join(ziel, 'daten.json'), 'utf8')), bilder: Object.fromEntries(fs.readdirSync(ziel).filter((n) => n.endsWith('.jpg')).map((n) => [n, fs.readFileSync(path.join(ziel, n))])) };
  } finally {
    server.close();
    fs.rmSync(ziel, { recursive: true, force: true });
  }
}

const medium = (basis, shortcode, mehr = {}) => ({ shortcode, media_type: 'IMAGE', permalink: `https://www.instagram.com/p/${shortcode}/`, timestamp: '2027-01-10T08:00:00+0000', media_url: `${basis}/a.jpg`, ...mehr });

test('Feed: höchstens drei Beiträge, Reels mit Vorschaubild, Testreels und unlesbare Bilder ausgelassen', async () => {
  const { daten } = await lauf({ medien: (b) => [
    medium(b, 'Reel1', { media_type: 'VIDEO', media_url: undefined, thumbnail_url: `${b}/a.jpg`, caption: 'Sportfest #schule' }),
    medium(b, 'Test1', { is_shared_to_feed: false }),
    medium(b, 'Kaputt1', { media_url: `${b}/fehlt.txt` }),
    medium(b, 'Bild1', { alt_text: 'Kinder pflanzen einen Baum' }),
    medium(b, 'Bild2'),
    medium(b, 'Bild3'),
  ] });
  assert.deepEqual(daten.map((d) => d.shortcode), ['Reel1', 'Bild1', 'Bild2']);
  assert.deepEqual([daten[0].satz, daten[0].breite, daten[0].hoehe], ['Sportfest', 800, 600]);
  assert.equal(daten[1].alt, 'Kinder pflanzen einen Baum');
  assert.equal(daten[2].satz, 'Auf Instagram');
});

test('Feed: Kameradaten kommen nicht auf die Website, das Bild bleibt', async () => {
  const { daten, bilder } = await lauf({ medien: (b) => [medium(b, 'Xmp1', { media_url: `${b}/xmp.jpg` })] });
  assert.equal(daten.length, 1);
  assert.deepEqual(bilder['Xmp1.jpg'], BILD);
});

test('Feed: Lehnt Instagram ab, bleibt der veröffentlichte Stand, und das Token steht in keiner Ausgabe', async () => {
  const stand = [{ shortcode: 'Alt1', url: 'https://www.instagram.com/p/Alt1/', satz: 'Von gestern', alt: 'Von gestern', breite: 800, hoehe: 600 }];
  const { daten, ausgabe } = await lauf({ status: 401, token: 'geheimes-token', stand });
  assert.deepEqual(daten, stand);
  assert.ok(!ausgabe.includes('geheimes-token'));
});

test('Feed: Ohne Token und ohne Stand ist er leer', async () => {
  assert.deepEqual((await lauf({ token: '' })).daten, []);
});
