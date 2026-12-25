// Die eine Quelle für alles, was die Redaktion pflegt: welche Sammlungen es gibt und welche Felder sie haben.
// Daraus entstehen das Zod-Schema für Astro (src/content.config.ts, mit .strict(): ein unbekanntes Feld lässt den
// Build scheitern) und die Konfiguration des Editors (src/pages/admin/config.yml.ts). Beide sind so immer
// deckungsgleich. Ein Feld ändert man nur hier.
import { z } from 'astro/zod';

/** Ziel eines Links: eine Seite der Website, eine Adresse im Netz, eine Mail oder ein Anruf. */
const LINKZIEL = /^(\/(?!\/)[^\s]*|https:\/\/[^\s]+|mailto:[^\s@]+@[^\s@]+|tel:\+?[0-9]+)$/;

export const TOENE = ['gruen', 'tuerkis', 'gelb', 'orange'];

/**
 * Feldtypen:
 * - text: eine Zeile, auf Wunsch mit `muster` ([regulärer Ausdruck, Meldung]); mehrzeilig: ein kurzer Absatz ohne Formatierung
 * - datum: ein Tag (JJJJ-MM-TT)
 * - auswahl: genau eine der `optionen`; `beschriftungen` zeigt der Editor statt der gespeicherten Werte
 * - email, zahl
 * - link: Beschriftung und Ziel
 * - fotos: höchstens vier Fotos mit Beschreibung für Blinde (alt), Bildunterschrift und der Bestätigung der Rechte
 */

/** Wer ein Foto einstellt, bestätigt das an jedem Foto; der Pull-Request mit Person und Datum ist der Nachweis. */
export const RECHTE_FOTO = 'Ich darf das Foto unter CC BY 4.0 veröffentlichen, und alle erkennbaren Personen sind einverstanden (bei Schülerinnen und Schülern über die Einwilligung der Schule).';

/** Fotos, die die Schule schon auf ihrer Website www.waldparkschule.de veröffentlicht hat; sie stehen nicht unter CC BY 4.0. */
export const RECHTE_SCHULFOTO = 'Foto der Schule von www.waldparkschule.de, nicht unter CC BY 4.0';

export const SAMMLUNGEN = {
  beitraege: {
    titel: 'Beiträge',
    einzeln: 'Beitrag',
    hinweis: 'Neuigkeiten aus dem Schulleben. Die neuesten stehen auf der Startseite.',
    ordner: 'src/content/beitraege',
    text: true,
    felder: [
      { name: 'titel', label: 'Titel', typ: 'text', pflicht: true, min: 5, max: 80 },
      { name: 'datum', label: 'Veröffentlicht am', typ: 'datum', pflicht: true },
      { name: 'zeitraum', label: 'Zeitraum, falls der Tag nicht feststeht (zum Beispiel „Mai 2016“, erscheint statt des Datums)', typ: 'text', pflicht: false, min: 4, max: 30 },
      { name: 'anriss', label: 'Kurzfassung (ein bis zwei Sätze für die Übersicht)', typ: 'mehrzeilig', pflicht: true, min: 20, max: 300 },
      { name: 'termin', label: 'Termin (falls der Beitrag einen ankündigt)', typ: 'datum', pflicht: false },
      { name: 'schild', label: 'Schildchen (zum Beispiel „Im Fernsehen“)', typ: 'text', pflicht: false, max: 24 },
      { name: 'ton', label: 'Farbe des Schildchens', typ: 'auswahl', optionen: TOENE, beschriftungen: { gruen: 'Grün', tuerkis: 'Türkis', gelb: 'Gelb', orange: 'Orange' }, pflicht: false },
      { name: 'link', label: 'Weiterführender Link', typ: 'link', pflicht: false },
      { name: 'fotos', label: 'Fotos', typ: 'fotos', pflicht: false },
    ],
  },
  termine: {
    titel: 'Termine',
    einzeln: 'Termin',
    hinweis: 'Termine für Schulleben und Startseite. Vergangene Termine wandern von selbst zu den bisherigen Terminen.',
    ordner: 'src/content/termine',
    text: false,
    felder: [
      { name: 'titel', label: 'Was', typ: 'text', pflicht: true, min: 3, max: 60 },
      { name: 'datum', label: 'Datum', typ: 'datum', pflicht: true },
      { name: 'zeit', label: 'Uhrzeit (zum Beispiel „10 bis 12 Uhr“)', typ: 'text', pflicht: false, max: 30 },
    ],
  },
  presse: {
    titel: 'Presse und Fernsehen',
    einzeln: 'Bericht',
    hinweis: 'Berichte anderer über die Schule, immer als Link zum Original. Nie einen Artikel einscannen oder abschreiben: Das Urheberrecht liegt bei der Redaktion.',
    ordner: 'src/content/presse',
    text: false,
    felder: [
      { name: 'titel', label: 'Überschrift des Berichts', typ: 'text', pflicht: true, min: 5, max: 120 },
      { name: 'medium', label: 'Wo erschienen (zum Beispiel „Rhein-Neckar-Zeitung“)', typ: 'text', pflicht: true, min: 2, max: 50 },
      { name: 'datum', label: 'Erschienen am', typ: 'datum', pflicht: true },
      { name: 'ausgabe', label: 'Monat, wenn das Heft keinen Tag nennt (zum Beispiel „Okt.“)', typ: 'text', pflicht: false, max: 5 },
      { name: 'art', label: 'Art', typ: 'auswahl', optionen: ['sendung', 'artikel'], beschriftungen: { sendung: 'Fernsehen, Film oder Podcast', artikel: 'Zeitung oder Internet' }, pflicht: true },
      { name: 'satz', label: 'Worum es geht, ein Satz in eigenen Worten', typ: 'mehrzeilig', pflicht: true, min: 20, max: 200 },
      { name: 'link', label: 'Adresse des Originals', typ: 'text', pflicht: true, muster: [String.raw`^https://[^\s]+$`, 'Die Adresse beginnt mit https://'] },
    ],
  },
  kollegium: {
    titel: 'Kollegium',
    einzeln: 'Person',
    hinweis: 'Alle, die an der Schule arbeiten. Nie mit Foto.',
    ordner: 'src/content/kollegium',
    text: false,
    felder: [
      { name: 'anrede', label: 'Anrede', typ: 'auswahl', optionen: ['Frau', 'Herr'], pflicht: true },
      { name: 'name', label: 'Nachname', typ: 'text', pflicht: true, min: 2, max: 40 },
      { name: 'gruppe', label: 'Gruppe', typ: 'auswahl', optionen: ['Schulleitung und Verwaltung', 'Lehrerinnen und Lehrer', 'Begleitung und Beratung'], pflicht: true },
      { name: 'rolle', label: 'Aufgabe', typ: 'text', pflicht: false, max: 60 },
      { name: 'email', label: 'E-Mail', typ: 'email', pflicht: false },
      { name: 'reihenfolge', label: 'Reihenfolge (nur Schulleitung, Verwaltung, Begleitung; kleinere Zahl zuerst)', typ: 'zahl', pflicht: false },
    ],
  },
  highlights: {
    titel: 'Instagram-Highlights',
    einzeln: 'Highlight',
    hinweis: 'Dauerhafte Highlights auf Instagram, als Links unter dem Feed. Höchstens vier.',
    ordner: 'src/content/highlights',
    text: false,
    felder: [
      { name: 'titel', label: 'Titel', typ: 'text', pflicht: true, min: 3, max: 30 },
      { name: 'link', label: 'Adresse des Highlights', typ: 'text', pflicht: true, muster: [String.raw`^https://www\.instagram\.com/stories/highlights/[0-9]+/?$`, 'Die Adresse sieht so aus: https://www.instagram.com/stories/highlights/1234567890/'] },
      { name: 'reihenfolge', label: 'Reihenfolge', typ: 'zahl', pflicht: true },
    ],
  },
  meilensteine: {
    titel: 'Meilensteine',
    einzeln: 'Meilenstein',
    hinweis: 'Der Weg von Klasse 1 bis 10, höchstens fünf Abschnitte.',
    ordner: 'src/content/meilensteine',
    text: false,
    felder: [
      { name: 'stufe', label: 'Klassenstufen (zum Beispiel „Kl. 1–2“)', typ: 'text', pflicht: true, max: 10 },
      { name: 'reihenfolge', label: 'Reihenfolge', typ: 'zahl', pflicht: true },
      { name: 'text', label: 'Was die Kinder erleben', typ: 'mehrzeilig', pflicht: true, min: 10, max: 300 },
    ],
  },
};

function zodFeld(feld, image) {
  let s;
  switch (feld.typ) {
    case 'text':
    case 'mehrzeilig':
      s = z.string().trim();
      if (feld.min) s = s.min(feld.min, `${feld.label}: mindestens ${feld.min} Zeichen`);
      if (feld.max) s = s.max(feld.max, `${feld.label}: höchstens ${feld.max} Zeichen`);
      if (feld.muster) s = s.regex(new RegExp(feld.muster[0]), feld.muster[1]);
      break;
    case 'datum':
      s = z.coerce.date();
      break;
    case 'auswahl':
      s = z.enum(feld.optionen);
      break;
    case 'email':
      s = z.string().email(`${feld.label}: keine gültige E-Mail-Adresse`);
      break;
    case 'zahl':
      s = z.number().int();
      break;
    case 'link':
      s = z.object({
        text: z.string().trim().min(3).max(40),
        ziel: z.string().regex(LINKZIEL, `${feld.label}: Ziel muss mit /, https://, mailto: oder tel: beginnen`),
      }).strict();
      break;
    case 'fotos':
      s = z.array(z.object({
        bild: image(),
        alt: z.string().trim().min(10, 'Beschreibung des Fotos: mindestens 10 Zeichen'),
        satz: z.string().trim().min(3).max(60),
        rechte: z.enum(['ja', 'schulfoto'], { message: `Bitte bestätigen: ${RECHTE_FOTO}` }),
      }).strict()).max(4, 'Höchstens vier Fotos');
      break;
    default:
      throw new Error(`Unbekannter Feldtyp: ${feld.typ}`);
  }
  return feld.pflicht ? s : s.optional();
}

/** Zod-Schema einer Sammlung; `image` ist der Helfer, den Astro dem Schema übergibt. */
export function zodSchema(sammlung, image) {
  return z.object(Object.fromEntries(sammlung.felder.map((f) => [f.name, zodFeld(f, image)]))).strict();
}

const TEXTKNOEPFE = ['bold', 'italic', 'link', 'bulleted-list', 'numbered-list'];

function editorFeld(feld) {
  const basis = { name: feld.name, label: feld.label, required: feld.pflicht };
  const laenge = { ...(feld.min && { minlength: feld.min }), ...(feld.max && { maxlength: feld.max }) };
  switch (feld.typ) {
    case 'text': return { ...basis, widget: 'string', ...laenge, ...(feld.muster && { pattern: feld.muster }) };
    case 'mehrzeilig': return { ...basis, widget: 'text', ...laenge };
    case 'datum': return { ...basis, widget: 'datetime', format: 'YYYY-MM-DD', date_format: 'DD.MM.YYYY', time_format: false };
    case 'auswahl': return { ...basis, widget: 'select', options: feld.optionen.map((value) => (feld.beschriftungen?.[value] ? { label: feld.beschriftungen[value], value } : value)) };
    case 'email': return { ...basis, widget: 'string', pattern: ['^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$', 'Bitte eine gültige E-Mail-Adresse eingeben'] };
    case 'zahl': return { ...basis, widget: 'number', value_type: 'int' };
    case 'link': return { ...basis, widget: 'object', fields: [
      { name: 'text', label: 'Beschriftung', widget: 'string', minlength: 3, maxlength: 40 },
      { name: 'ziel', label: 'Ziel (https://…, mailto:…, tel:… oder /seite/)', widget: 'string', pattern: [LINKZIEL.source, 'Das Ziel beginnt mit /, https://, mailto: oder tel:'] },
    ] };
    case 'fotos': return { ...basis, widget: 'list', max: 4, fields: [
      { name: 'bild', label: 'Foto', widget: 'image' },
      { name: 'alt', label: 'Was ist zu sehen? (für Menschen, die das Foto nicht sehen)', widget: 'string', minlength: 10 },
      { name: 'satz', label: 'Bildunterschrift', widget: 'string', minlength: 3, maxlength: 60 },
      // Auswahl und Pflicht: Der Editor speichert erst, wenn die Rechte angegeben sind (ein Häkchen ließe sich leer
      // speichern).
      { name: 'rechte', label: RECHTE_FOTO, widget: 'select', required: true, options: [{ label: 'Ja, bestätigt', value: 'ja' }, { label: RECHTE_SCHULFOTO, value: 'schulfoto' }] },
    ] };
    default: throw new Error(`Unbekannter Feldtyp: ${feld.typ}`);
  }
}

/** Konfiguration des Editors (Sveltia CMS, liest das Format von Decap CMS). */
export function editorKonfig({ repo, branch = 'main', authUrl }) {
  return {
    backend: { name: 'github', repo, branch, ...(authUrl && { base_url: authUrl }) },
    publish_mode: 'editorial_workflow',
    media_folder: 'src/content',
    collections: Object.entries(SAMMLUNGEN).map(([name, s]) => ({
      name,
      label: s.titel,
      label_singular: s.einzeln,
      description: s.hinweis,
      folder: s.ordner,
      extension: 'md',
      format: 'frontmatter',
      create: true,
      identifier_field: s.felder[0].name,
      slug: '{{slug}}',
      media_folder: '',
      public_folder: './',
      fields: [
        ...s.felder.map(editorFeld),
        ...(s.text ? [{ name: 'body', label: 'Text', widget: 'markdown', required: false, buttons: TEXTKNOEPFE, editor_components: [] }] : []),
      ],
    })),
  };
}
