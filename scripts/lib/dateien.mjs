// Gemeinsame Hilfen der Skripte, die dist/ nach dem Bauen durchgehen.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/** Alle Dateien unter einem Ordner, rekursiv. */
export const alleDateien = (ordner) => readdirSync(ordner, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? alleDateien(join(ordner, e.name)) : [join(ordner, e.name)]));

/** decodeURIComponent, das bei kaputter Kodierung den Text unverändert lässt. */
export function dekodiere(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
