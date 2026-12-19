// Wer was ändern darf, in drei Stufen, und was an einer Änderung heikel ist. Reine Funktionen ohne Abhängigkeiten;
// scripts/pruefung/pr-pruefen.mjs (CI) und scripts/pruefung/abgleich.mjs (Kommentar im Pull-Request) wenden sie an,
// scripts/pruefung/stufen.test.mjs legt sie fest.
//
// - alle: jedes GitHub-Konto (Eltern, Schülerinnen und Schüler). Neue Beiträge und Termine, kleine Korrekturen an
//   bestehenden Beiträgen und Terminen, kleine reine Textkorrekturen in Seiten. Nichts löschen, keine
//   Kontaktangaben ändern.
// - schulteam: Collaborators des Repositorys (Lehrkräfte, Redaktion). Alle Inhalte, Formulare unter
//   public/dokumente/ und reine Textänderungen in Seiten in beliebigem Umfang.
// - maintainer: in .github/MAINTAINER eingetragen. Alles.
// Für alle Stufen gilt: keine symbolischen Links oder Submodule, keine unsichtbaren oder die Leserichtung
// umkehrenden Zeichen.

export const INHALT = 'src/content/';
const OFFEN = ['src/content/beitraege/', 'src/content/termine/'];
const DOKUMENTE = 'public/dokumente/';
const SEITEN = /^src\/(pages|components)\/.+\.astro$/;
const BILD = /\.(jpe?g|png|webp)$/i;

/** Grenzen für die Stufe „alle“: geänderte Zeichen je Datei und je Pull-Request, Zahl der Dateien. */
export const GRENZEN = { zeichenJeDatei: 300, zeichenGesamt: 600, dateien: 8 };

/** Rolle laut GitHub (author_association) und Liste der Maintainer ergeben die Stufe. */
export function stufe({ login, rolle, maintainer }) {
  if (login && maintainer.map((m) => m.toLowerCase()).includes(login.toLowerCase())) return 'maintainer';
  if (['COLLABORATOR', 'MEMBER', 'OWNER'].includes(rolle)) return 'schulteam';
  return 'alle';
}

/** Die Liste der Maintainer aus dem Inhalt von .github/MAINTAINER: ein Login je Zeile, # leitet Kommentare ein. */
export const maintainerListe = (text = '') => text.split('\n').map((z) => z.replace(/#.*/, '').trim()).filter(Boolean);

// Unsichtbare Zeichen und Zeichen, die die Leserichtung umkehren („Trojan Source“). Das weiche Trennzeichen bleibt
// erlaubt, es ist in deutschen Texten üblich.
const VERSTECKT = /[\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/;

/** Wie viele Zeichen sich zwischen zwei Texten ändern, Zeile für Zeile (gemeinsamer Anfang und Ende zählen nicht). */
export function geaenderteZeichen(alt = '', neu = '') {
  const a = alt.split('\n');
  const b = neu.split('\n');
  // Längste gemeinsame Teilfolge der Zeilen; was übrig bleibt, wird paarweise verglichen.
  const n = a.length, m = b.length;
  const t = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const weg = [], dazu = [];
  for (let i = 0, j = 0; i < n || j < m;) {
    if (i < n && j < m && a[i] === b[j]) { i++; j++; } else if (j < m && (i === n || t[i][j + 1] >= t[i + 1][j])) dazu.push(b[j++]); else weg.push(a[i++]);
  }
  let summe = 0;
  for (let k = 0; k < Math.max(weg.length, dazu.length); k++) {
    const x = weg[k] ?? '', y = dazu[k] ?? '';
    let anfang = 0;
    while (anfang < x.length && anfang < y.length && x[anfang] === y[anfang]) anfang++;
    let ende = 0;
    while (ende < x.length - anfang && ende < y.length - anfang && x[x.length - 1 - ende] === y[y.length - 1 - ende]) ende++;
    summe += Math.max(x.length, y.length) - anfang - ende;
  }
  return summe;
}

// Texte in einer Astro-Datei: Zeichenketten in Anführungszeichen (ohne ${…}) und Text zwischen zwei Tags.
const TEXTSTUECK = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\$]|\\.)*`|>[^<>{}]+</g;
// Davor ein solcher Name: Das Stück ist ein Ziel, eine Datei oder eine Einstellung, kein Fließtext.
const TECHNISCH = /(href|src|srcset|class|id|for|name|type|rel|target|datei|ziel|tier|ton|bereich|pfad|import|from|lang|role|aria-controls|data-[\w-]+)\s*[=:]\s*\{?\s*\[?\s*$/i;
const KEIN_FLIESSTEXT = /[\/@<>{}=\\]|https?:|mailto:|tel:|www\./i;

/**
 * Prüft, ob sich zwischen zwei Fassungen einer Seite nur Fließtext ändert. Ergebnis: { ok, zeichen, grund }.
 * Gerüst (Tags, Attribute, Code) muss gleich bleiben; geänderte Stücke dürfen keine Adressen, Pfade oder
 * Einstellungen sein.
 */
export function nurText(alt, neu) {
  const stuecke = (q) => [...q.matchAll(TEXTSTUECK)];
  const geruest = (q) => q.replace(TEXTSTUECK, (s) => (s.startsWith('>') ? '>\u0000<' : `${s[0]}\u0000${s[0]}`));
  if (geruest(alt) !== geruest(neu)) return { ok: false, zeichen: 0, grund: 'Es ändert sich mehr als Text: Tags, Attribute oder Code sind anders.' };
  const a = stuecke(alt), b = stuecke(neu);
  let zeichen = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i][0] === b[i][0]) continue;
    const davor = geruest(alt.slice(0, a[i].index)).slice(-60);
    if (TECHNISCH.test(davor) || KEIN_FLIESSTEXT.test(a[i][0].slice(1, -1)) || KEIN_FLIESSTEXT.test(b[i][0].slice(1, -1))) {
      return { ok: false, zeichen: 0, grund: `Geändert ist eine Adresse, ein Pfad oder eine Einstellung: ${b[i][0].slice(0, 60)}` };
    }
    zeichen += geaenderteZeichen(a[i][0], b[i][0]);
  }
  return { ok: true, zeichen, grund: '' };
}

// Kontaktangaben und Ziele, an denen niemand unbemerkt drehen soll.
// Reihenfolge zählt: Was gefunden ist, wird für die folgenden Muster ausgeblendet (die Ziffern einer IBAN sind
// keine Telefonnummer, die Adresse in einem Link keine eigene E-Mail).
const HEIKEL = [
  ['IBAN', /\b[A-Z]{2}\d{2}(?: ?[\dA-Z]{4}){3,7}(?: ?[\dA-Z]{1,3})?\b/g],
  ['Link', /\bhttps?:\/\/[^\s)"'<>\]]+/g],
  ['E-Mail', /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g],
  ['Telefon', /(?:\+49|\b0)[\d ()/-]{6,}\d/g],
];
const angaben = (text = '') => {
  const funde = new Map();
  let rest = text;
  for (const [art, muster] of HEIKEL) {
    for (const m of rest.matchAll(muster)) funde.set(`${art}\u0000${m[0].trim()}`, { art, wert: m[0].trim() });
    rest = rest.replace(muster, (s) => ' '.repeat(s.length));
  }
  return funde;
};

/** Kontaktangaben und Links, die eine Änderung entfernt oder hinzufügt: [{ art, wert, wie: 'entfernt'|'neu' }]. */
export function heikleAenderungen(alt = '', neu = '') {
  const a = angaben(alt), b = angaben(neu);
  return [
    ...[...a].filter(([k]) => !b.has(k)).map(([, v]) => ({ ...v, wie: 'entfernt' })),
    ...[...b].filter(([k]) => !a.has(k)).map(([, v]) => ({ ...v, wie: 'neu' })),
  ];
}

/** Domains aller Links eines Texts. */
export const domains = (text = '') => [...text.matchAll(/\bhttps?:\/\/([^/\s)"'<>\]]+)/g)].map((m) => m[1].toLowerCase());

const istText = (pfad) => /\.(md|astro|mjs|js|ts|json|ya?ml|css|txt|html?)$/i.test(pfad) || !/\.[^/]+$/.test(pfad);

/**
 * Prüft die Änderungen eines Pull-Requests gegen die Stufe. `aenderungen`: [{ pfad, status: 'A'|'M'|'D', modus,
 * alt, neu }] mit dem Text vorher und nachher (null bei Bildern, PDFs und gelöschten oder neuen Dateien).
 * Gibt die Meldungen zurück, die den Pull-Request aufhalten.
 */
export function pruefeAenderungen(stufeName, aenderungen) {
  const fehler = [];
  let gesamt = 0;
  for (const { pfad, status, modus, alt, neu } of aenderungen) {
    if (modus === '120000' || modus === '160000') { fehler.push(`${pfad}: Symbolische Links und Submodule sind nicht erlaubt.`); continue; }
    if (neu && istText(pfad) && VERSTECKT.test(neu) && !VERSTECKT.test(alt ?? '')) fehler.push(`${pfad}: Enthält unsichtbare Zeichen oder Zeichen, die die Leserichtung umkehren. Bitte den Text neu eintippen statt ihn einzufügen.`);
    if (stufeName === 'maintainer') continue;

    const seite = SEITEN.test(pfad);
    const inhalt = pfad.startsWith(INHALT);
    const dokument = pfad.startsWith(DOKUMENTE) && /\.pdf$/i.test(pfad);
    if (stufeName === 'schulteam') {
      if (seite) {
        if (status !== 'M') fehler.push(`${pfad}: Seiten anlegen oder löschen die Maintainer.`);
        else { const t = nurText(alt, neu); if (!t.ok) fehler.push(`${pfad}: ${t.grund} Das ändern die Maintainer.`); }
      } else if (!inhalt && !dokument) fehler.push(`${pfad}: Das Schulteam ändert Inhalte (src/content/), Formulare (public/dokumente/) und Texte der Seiten. Alles andere ändern die Maintainer.`);
      continue;
    }

    // Stufe „alle“
    if (status === 'D') { fehler.push(`${pfad}: Löschen kann nur das Schulteam. Beschreiben Sie den Wunsch in einem Issue.`); continue; }
    if (seite) {
      if (status !== 'M') { fehler.push(`${pfad}: Seiten ändern das Schulteam und die Maintainer.`); continue; }
      const t = nurText(alt, neu);
      if (!t.ok) { fehler.push(`${pfad}: ${t.grund} Von außen sind in Seiten nur kleine Textkorrekturen möglich.`); continue; }
      if (t.zeichen > GRENZEN.zeichenJeDatei) fehler.push(`${pfad}: Zu große Änderung (${t.zeichen} Zeichen). Von außen sind in Seiten nur kleine Korrekturen möglich, höchstens ${GRENZEN.zeichenJeDatei} Zeichen.`);
      gesamt += t.zeichen;
    } else if (OFFEN.some((o) => pfad.startsWith(o))) {
      if (status === 'M' && alt != null && neu != null) {
        const z = geaenderteZeichen(alt, neu);
        if (z > GRENZEN.zeichenJeDatei) fehler.push(`${pfad}: Zu große Änderung an einem bestehenden Beitrag (${z} Zeichen). Von außen sind höchstens ${GRENZEN.zeichenJeDatei} Zeichen möglich; größere Überarbeitungen macht das Schulteam.`);
        gesamt += z;
      }
      if (status === 'M' && BILD.test(pfad)) fehler.push(`${pfad}: Bestehende Fotos ersetzt das Schulteam.`);
    } else if (inhalt) {
      fehler.push(`${pfad}: Kollegium, Meilensteine und Instagram-Highlights pflegt das Schulteam. Von außen sind neue Beiträge und Termine möglich.`);
      continue;
    } else {
      fehler.push(`${pfad}: Bitte nur Beiträge und Termine unter ${INHALT} ändern. Seiten, Bausteine und Einstellungen ändern die Maintainer.`);
      continue;
    }
    if (status === 'M') {
      const kontakt = heikleAenderungen(alt ?? '', neu ?? '').filter((h) => h.art !== 'Link' || h.wie === 'entfernt');
      if (kontakt.length) fehler.push(`${pfad}: Kontaktangaben und bestehende Links ändert das Schulteam (${kontakt.map((h) => `${h.art} ${h.wie}: ${h.wert}`).join('; ')}).`);
    }
  }
  if (stufeName === 'alle') {
    if (aenderungen.length > GRENZEN.dateien) fehler.push(`Der Pull-Request ändert ${aenderungen.length} Dateien. Von außen sind höchstens ${GRENZEN.dateien} möglich; bitte aufteilen.`);
    if (gesamt > GRENZEN.zeichenGesamt) fehler.push(`Der Pull-Request ändert zusammen ${gesamt} Zeichen an bestehenden Texten. Von außen sind höchstens ${GRENZEN.zeichenGesamt} möglich.`);
  }
  return fehler;
}
