// Regeln für Beiträge von außen: was ein Pull-Request ändern darf und wie Markdown und Bilder aussehen müssen.
// Reine Funktionen ohne Abhängigkeiten; scripts/pruefung/pr-pruefen.mjs wendet sie auf einen Pull-Request an,
// scripts/pruefung/regeln.test.mjs legt sie fest. Jede Meldung sagt in einfachen Worten, was zu tun ist.

export const INHALT = 'src/content/';
export const MAX_BILD_BYTES = 8 * 1024 * 1024;

const BILDTYPEN = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp' };

/** Rollen, die laut GitHub Schreibrechte im Repository haben. Alle anderen ändern nur Inhalte. */
const MAINTAINER = new Set(['OWNER', 'MEMBER', 'COLLABORATOR']);
export const istMaintainer = (rolle) => MAINTAINER.has(rolle);

const endung = (pfad) => (pfad.match(/\.[^./]+$/)?.[0] ?? '').toLowerCase();
export const istBild = (pfad) => endung(pfad) in BILDTYPEN;

/** Pfade und Dateitypen. `dateien` sind die geänderten Pfade, `geloescht` die entfernten. */
export function pruefePfade(dateien, maintainer) {
  const fehler = [];
  for (const pfad of dateien) {
    if (!pfad.startsWith(INHALT)) {
      if (!maintainer) fehler.push(`${pfad}: Bitte nur Dateien unter ${INHALT} ändern. Seiten, Bausteine und Einstellungen ändern die Maintainer.`);
      continue;
    }
    const e = endung(pfad);
    if (e !== '.md' && !(e in BILDTYPEN)) {
      fehler.push(`${pfad}: Unter ${INHALT} sind nur Markdown (.md) und Bilder (.jpg, .png, .webp) erlaubt.`);
    }
  }
  return fehler;
}

/** Markdown: kein HTML, keine Skript-Links, kein Code, der beim Bauen ausgeführt würde. */
export function pruefeMarkdown(pfad, text) {
  const fehler = [];
  const ohneCode = text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  if (/<\s*[a-zA-Z!/?]/.test(ohneCode)) {
    fehler.push(`${pfad}: Bitte kein HTML verwenden (etwa <div> oder <br>). Formatieren geht mit **fett**, *kursiv*, Listen und Links.`);
  }
  // Entitäten wie &#58; übersetzt der Markdown-Parser, also vorher auch hier.
  const entschluesselt = text.replace(/&#x([0-9a-f]+);?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);?/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&colon;/gi, ':').replace(/&tab;|&newline;/gi, '');
  if (/\]\(\s*<?\s*(javascript|data|vbscript|file)\s*:/i.test(entschluesselt.replace(/[\t\r\n]/g, '')) || /^\s*\[[^\]]+\]:\s*<?\s*(javascript|data|vbscript|file)\s*:/im.test(entschluesselt)) {
    fehler.push(`${pfad}: Dieser Link ist nicht erlaubt. Links beginnen mit https://, mailto:, tel: oder / für eine Seite der Website.`);
  }
  if (/^\s*(import|export)\s/m.test(ohneCode.replace(/^---[\s\S]*?\n---/, ''))) {
    fehler.push(`${pfad}: Zeilen mit import oder export sind nicht erlaubt.`);
  }
  return fehler;
}

/** Erkennt das Format an den ersten Bytes, unabhängig von der Endung. */
export function bildformat(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpeg';
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (bytes.length >= 12 && bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** Kameradaten (EXIF, darin oft der Ort) und XMP; die Website veröffentlicht Fotos ohne beides. */
export function metadaten(bytes, format) {
  const funde = [];
  if (format === 'jpeg') {
    let i = 2;
    while (i + 4 <= bytes.length && bytes[i] === 0xff) {
      const marke = bytes[i + 1];
      if (marke === 0xda || marke === 0xd9) break; // Bilddaten beginnen
      const laenge = bytes.readUInt16BE(i + 2);
      if (marke === 0xe1) {
        const kopf = bytes.toString('latin1', i + 4, i + 4 + 29);
        if (kopf.startsWith('Exif')) funde.push('EXIF');
        if (kopf.startsWith('http://ns.adobe.com/xap/1.0/')) funde.push('XMP');
      }
      i += 2 + laenge;
    }
  } else if (format === 'png') {
    let i = 8;
    while (i + 8 <= bytes.length) {
      const laenge = bytes.readUInt32BE(i);
      const typ = bytes.toString('latin1', i + 4, i + 8);
      if (typ === 'eXIf') funde.push('EXIF');
      if (typ === 'iTXt' && bytes.toString('latin1', i + 8, i + 8 + 17) === 'XML:com.adobe.xmp') funde.push('XMP');
      if (typ === 'IEND') break;
      i += 12 + laenge;
    }
  } else if (format === 'webp') {
    let i = 12;
    while (i + 8 <= bytes.length) {
      const typ = bytes.toString('latin1', i, i + 4);
      const laenge = bytes.readUInt32LE(i + 4);
      if (typ === 'EXIF') funde.push('EXIF');
      if (typ === 'XMP ') funde.push('XMP');
      i += 8 + laenge + (laenge % 2);
    }
  }
  return [...new Set(funde)];
}

export function pruefeBild(pfad, bytes) {
  const fehler = [];
  const erwartet = BILDTYPEN[endung(pfad)];
  const format = bildformat(bytes);
  if (!format) return [`${pfad}: Das ist kein Bild im Format JPEG, PNG oder WebP.`];
  if (format !== erwartet) fehler.push(`${pfad}: Die Datei ist ein ${format.toUpperCase()}-Bild, hat aber die Endung ${endung(pfad)}. Bitte die Endung anpassen.`);
  if (bytes.length > MAX_BILD_BYTES) fehler.push(`${pfad}: Das Bild ist größer als ${MAX_BILD_BYTES / 1024 / 1024} MB. Bitte verkleinern.`);
  const funde = metadaten(bytes, format);
  if (funde.length) fehler.push(`${pfad}: Das Foto enthält Kameradaten (${funde.join(', ')}), oft mit dem Ort der Aufnahme. Bitte über den Editor hochladen, der sie entfernt, oder ohne Metadaten speichern.`);
  return fehler;
}

export const RECHTE = [
  'Ich habe die Fotos selbst gemacht oder darf sie verwenden',
  'Alle erkennbaren Personen sind mit der Veröffentlichung einverstanden',
];

/** Enthält ein Pull-Request Bilder, sind beide Häkchen zu den Rechten gesetzt. */
export function pruefeRechte(beschreibung, mitBildern) {
  if (!mitBildern) return [];
  const text = beschreibung ?? '';
  return RECHTE.filter((satz) => !new RegExp(`-\\s*\\[[xX]\\]\\s*${satz.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(text))
    .map((satz) => `Bitte in der Beschreibung des Pull-Requests ankreuzen: „${satz} …“`);
}
