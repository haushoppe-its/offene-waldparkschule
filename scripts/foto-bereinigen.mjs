// Entfernt Kameradaten (EXIF, darin oft der Ort, XMP und IPTC) aus JPEG-Fotos, ohne das Bild neu zu kodieren:
// Die Bilddaten bleiben Byte für Byte erhalten, das Farbprofil (ICC) auch. Freiwillig, für Fotos, deren Ort oder
// Zeit nicht öffentlich sein soll; sonst bleiben Kameradaten im Archiv erhalten (docs/fotos.md). Ein Foto, das laut EXIF gedreht angezeigt werden muss, lehnt das Skript ab, weil es ohne die
// Angabe falsch herum stünde; solche Fotos vorher in einem Bildprogramm drehen und speichern.
// Aufruf: node scripts/foto-bereinigen.mjs <foto.jpg> [weitere …]   (überschreibt die Dateien)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bildformat } from './pruefung/regeln.mjs';

const KOEPFE = ['Exif\0', 'http://ns.adobe.com/xap/1.0/', 'http://ns.adobe.com/xmp/extension/'];

/** Orientierung aus dem EXIF-Block (1 = aufrecht), oder null ohne Angabe. */
export function orientierung(block) {
  const t = 6; // hinter „Exif\0\0“
  if (block.length < t + 8) return null;
  const le = block.toString('latin1', t, t + 2) === 'II';
  const u16 = (o) => (le ? block.readUInt16LE(o) : block.readUInt16BE(o));
  const u32 = (o) => (le ? block.readUInt32LE(o) : block.readUInt32BE(o));
  const ifd = t + u32(t + 4);
  if (ifd + 2 > block.length) return null;
  for (let k = 0; k < u16(ifd); k++) {
    const e = ifd + 2 + k * 12;
    if (e + 12 > block.length) break;
    if (u16(e) === 0x0112) return u16(e + 8);
  }
  return null;
}

/** Gibt das JPEG ohne APP1 (EXIF, XMP) und APP13 (IPTC) zurück; wirft bei gedrehter Orientierung. */
export function bereinige(bytes) {
  if (bildformat(bytes) !== 'jpeg') throw new Error('kein JPEG');
  const teile = [bytes.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= bytes.length && bytes[i] === 0xff) {
    const marke = bytes[i + 1];
    if (marke === 0xda) break; // ab hier Bilddaten, unverändert übernehmen
    const ende = i + 2 + bytes.readUInt16BE(i + 2);
    const inhalt = bytes.subarray(i + 4, ende);
    const kamera = (marke === 0xe1 && KOEPFE.some((k) => inhalt.toString('latin1', 0, k.length) === k)) || marke === 0xed;
    if (marke === 0xe1 && inhalt.toString('latin1', 0, 5) === 'Exif\0') {
      const o = orientierung(inhalt);
      if (o !== null && o !== 1) throw new Error(`Orientierung ${o}: Foto erst aufrecht speichern`);
    }
    if (!kamera) teile.push(bytes.subarray(i, ende));
    i = ende;
  }
  teile.push(bytes.subarray(i));
  return Buffer.concat(teile);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const pfad of process.argv.slice(2)) {
    const vorher = readFileSync(pfad);
    const nachher = bereinige(vorher);
    writeFileSync(pfad, nachher);
    console.log(`${pfad}: ${vorher.length - nachher.length} Bytes Kameradaten entfernt`);
  }
}
