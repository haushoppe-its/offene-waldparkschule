// Liest die Änderungen eines Pull-Requests aus Git, ohne Dateien aus ihm auszuchecken oder auszuführen: nur über
// die Objekte von Basis und Kopf (git diff --raw, git show). So können auch Workflows mit Schreibrechten einen
// fremden Pull-Request ansehen, ohne seinen Code laufen zu lassen.
import { execFileSync } from 'node:child_process';

const git = (args, roh = false) => execFileSync('git', args, {
  encoding: roh ? 'buffer' : 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'],
});

export const istTextdatei = (pfad) => !/\.(jpe?g|png|webp|gif|pdf|woff2?|mp3|ico|avif)$/i.test(pfad);
export const istLink = (modus) => modus === '120000' || modus === '160000';

/** Inhalt einer Datei in einem Commit: Text, Bytes (roh) oder null, wenn es sie dort nicht gibt. */
export function zeige(commit, pfad, roh = false) {
  try { return git(['show', `${commit}:${pfad}`], roh); } catch { return null; }
}

/**
 * Alle Änderungen zwischen Basis und Kopf: [{ pfad, status, modus, alt, neu, bytes }]. `alt` und `neu` sind Text
 * (null bei Bildern, PDFs, Links und fehlenden Dateien), `bytes` die neuen Bytes eines Bildes.
 */
export function lies(basis, kopf) {
  return git(['diff', '--raw', '--no-renames', '--no-abbrev', `${basis}...${kopf}`]).split('\n').filter(Boolean).map((zeile) => {
    const [vorne, pfad] = zeile.split('\t');
    // :altmodus neumodus altsha neusha status
    const [, modus, , , status] = vorne.split(' ');
    const text = istTextdatei(pfad);
    const link = istLink(modus);
    return {
      pfad, status, modus,
      alt: text && status !== 'A' ? zeige(basis, pfad) : null,
      neu: text && status !== 'D' && !link ? zeige(kopf, pfad) : null,
      bytes: !text && status !== 'D' && !link ? zeige(kopf, pfad, true) : null,
    };
  });
}

/** Der Diff als Text für Menschen und das Sprachmodell, auf eine Länge begrenzt; Binärdateien nur mit Namen. */
export function diffText(basis, kopf, grenze = 60_000) {
  const text = git(['diff', '--no-renames', '--no-color', `${basis}...${kopf}`]);
  return text.length > grenze ? `${text.slice(0, grenze)}\n… (gekürzt, ${text.length} Zeichen insgesamt)` : text;
}
