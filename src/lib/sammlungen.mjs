// Die eine Quelle für alles, was die Redaktion pflegt: welche Sammlungen es gibt und welche Felder sie haben.
// Daraus entstehen das Zod-Schema für Astro (src/content.config.ts, mit .strict(): ein unbekanntes Feld lässt den
// Build scheitern) und die Konfiguration des Editors (scripts/editor-konfig.mjs). Beide sind so immer
// deckungsgleich. Ein Feld ändert man nur hier.
import { z } from 'astro/zod';

/** Ziel eines Links: eine Seite der Website, eine Adresse im Netz, eine Mail oder ein Anruf. */
const LINKZIEL = /^(\/[^\s]*|https:\/\/[^\s]+|mailto:[^\s@]+@[^\s@]+|tel:\+?[0-9]+)$/;

export const TOENE = ['gruen', 'tuerkis', 'gelb', 'orange'];

/**
 * Feldtypen:
 * - text: eine Zeile; mehrzeilig: ein kurzer Absatz ohne Formatierung
 * - datum: ein Tag (JJJJ-MM-TT)
 * - auswahl: genau eine der `optionen`
 * - email, zahl
 * - link: Beschriftung und Ziel
 * - fotos: höchstens drei Fotos mit Beschreibung für Blinde (alt), Bildunterschrift und der Bestätigung der Rechte
 */

/** Wer ein Foto einstellt, bestätigt das an jedem Foto; der Pull-Request mit Person und Datum ist der Nachweis. */
export const RECHTE_FOTO = 'Ich darf das Foto unter CC BY 4.0 veröffentlichen, und alle erkennbaren Personen sind einverstanden (bei Schülerinnen und Schülern über die Einwilligung der Schule).';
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
      { name: 'anriss', label: 'Kurzfassung (ein bis zwei Sätze für die Übersicht)', typ: 'mehrzeilig', pflicht: true, min: 20, max: 300 },
      { name: 'termin', label: 'Termin (falls der Beitrag einen ankündigt)', typ: 'datum', pflicht: false },
      { name: 'schild', label: 'Schildchen (zum Beispiel „Im Fernsehen“)', typ: 'text', pflicht: false, max: 24 },
      { name: 'ton', label: 'Farbe des Schildchens', typ: 'auswahl', optionen: TOENE, pflicht: false },
      { name: 'link', label: 'Weiterführender Link', typ: 'link', pflicht: false },
      { name: 'fotos', label: 'Fotos', typ: 'fotos', pflicht: false },
    ],
  },
  termine: {
    titel: 'Termine',
    einzeln: 'Termin',
    hinweis: 'Termine für Schulleben und Startseite. Vergangene Termine verschwinden von selbst.',
    ordner: 'src/content/termine',
    text: false,
    felder: [
      { name: 'titel', label: 'Was', typ: 'text', pflicht: true, min: 3, max: 60 },
      { name: 'datum', label: 'Datum', typ: 'datum', pflicht: true },
      { name: 'zeit', label: 'Uhrzeit (zum Beispiel „10 bis 12 Uhr“)', typ: 'text', pflicht: false, max: 30 },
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
        rechte: z.literal(true, { message: `Bitte bestätigen: ${RECHTE_FOTO}` }),
      }).strict()).max(3, 'Höchstens drei Fotos');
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
