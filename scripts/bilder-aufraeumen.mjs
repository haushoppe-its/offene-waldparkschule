// Löscht nach dem Bauen jedes Bild in dist/_astro/, auf das keine Seite verweist. Astro kann Originale aus dem
// Fotoarchiv mit ausgeben, obwohl die Seiten nur die Web-Fassungen zeigen; so blieben Fotos in voller Auflösung
// öffentlich abrufbar, und der Upload würde unnötig groß. Verweise werden auch URL-dekodiert verglichen, weil
// Dateinamen mit Umlauten im HTML kodiert stehen und sonst fälschlich gelöscht würden.
import { readdirSync, readFileSync, statSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { alleDateien, dekodiere } from './lib/dateien.mjs';

const DIST = 'dist';
const BILD = /\.(avif|webp|jpe?g|png|gif)$/i;

const text = alleDateien(DIST).filter((f) => /\.(html|css|js|json|xml|txt|webmanifest)$/i.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n');
const verwiesen = new Set();
for (const [, name] of text.matchAll(/_astro\/([^"'\s,)>?#]+?\.(?:avif|webp|jpe?g|png|gif))/gi)) {
  verwiesen.add(name);
  verwiesen.add(dekodiere(name));
}

let geloescht = 0;
let bytes = 0;
for (const datei of readdirSync(join(DIST, '_astro')).filter((f) => BILD.test(f))) {
  if (verwiesen.has(datei)) continue;
  bytes += statSync(join(DIST, '_astro', datei)).size;
  unlinkSync(join(DIST, '_astro', datei));
  geloescht++;
}
console.log(`Bilder aufgeräumt: ${geloescht} ohne Verweis gelöscht (${(bytes / 2 ** 20).toFixed(1)} MB).`);
