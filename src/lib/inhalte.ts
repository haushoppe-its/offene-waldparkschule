// Lesen und Ordnen der Sammlungen der Redaktion, an einer Stelle für alle Seiten.
import { getCollection, type CollectionEntry } from 'astro:content';

const TAGE = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
const KURZ = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });

/** „Sa, 27.02.2027“ */
export const datumLang = (d: Date) => TAGE.format(d).replace('.,', ',');
/** „27.02.“ */
export const datumKurz = (d: Date) => KURZ.format(d);
/** „2027-02-27“ für das datetime-Attribut */
export const datumIso = (d: Date) => d.toISOString().slice(0, 10);

export type Beitrag = CollectionEntry<'beitraege'>;

/** Beiträge, die neuesten zuerst; bei gleichem Datum nach Dateiname, damit die Reihenfolge in jedem Build gleich ist. */
export async function beitraege(anzahl?: number) {
  const alle = (await getCollection('beitraege')).sort((a, b) => b.data.datum.getTime() - a.data.datum.getTime() || a.id.localeCompare(b.id));
  return anzahl ? alle.slice(0, anzahl) : alle;
}

export const beitragPfad = (b: Beitrag) => `/schulleben/${b.id}/`;

function heute() {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/** Termine vor heute, die jüngsten zuerst. */
export async function bisherigeTermine() {
  return (await getCollection('termine'))
    .filter((t) => t.data.datum < heute())
    .sort((a, b) => b.data.datum.getTime() - a.data.datum.getTime() || a.id.localeCompare(b.id));
}

/** Berichte über die Schule, die neuesten zuerst: Sendungen (Fernsehen, Film, Podcast) oder Artikel. */
export async function presse(art: CollectionEntry<'presse'>['data']['art']) {
  return (await getCollection('presse'))
    .filter((p) => p.data.art === art)
    .sort((a, b) => b.data.datum.getTime() - a.data.datum.getTime() || a.id.localeCompare(b.id));
}

/** Termine ab heute, die nächsten zuerst. Der nächtliche Build hält die Liste aktuell. */
export async function termine(anzahl?: number) {
  const kommende = (await getCollection('termine'))
    .filter((t) => t.data.datum >= heute())
    .sort((a, b) => a.data.datum.getTime() - b.data.datum.getTime() || a.id.localeCompare(b.id));
  return anzahl ? kommende.slice(0, anzahl) : kommende;
}

type Gruppe = CollectionEntry<'kollegium'>['data']['gruppe'];
const sortiername = (name: string) => name.toLowerCase().replace(/[äöüß]/g, (z) => ({ ä: 'a', ö: 'o', ü: 'u', ß: 's' })[z] ?? z);

/** Personen einer Gruppe: nach `reihenfolge`, sonst alphabetisch nach Nachnamen (Umlaute wie ihr Grundbuchstabe). */
export async function kollegium(gruppe: Gruppe) {
  return (await getCollection('kollegium'))
    .map((p) => p.data)
    .filter((p) => p.gruppe === gruppe)
    .sort((a, b) => (a.reihenfolge ?? Infinity) - (b.reihenfolge ?? Infinity) || sortiername(a.name).localeCompare(sortiername(b.name)));
}

export { sortiername };

/** Der Weg von Klasse 1 bis 10, höchstens fünf Abschnitte; ein sechster bricht den Build mit klarer Meldung ab. */
export async function meilensteine() {
  const alle = await getCollection('meilensteine');
  if (alle.length > 5) throw new Error(`Meilensteine: höchstens fünf Abschnitte, es sind ${alle.length}. Bitte zusammenfassen.`);
  return alle.sort((a, b) => a.data.reihenfolge - b.data.reihenfolge || a.id.localeCompare(b.id)).map((m) => m.data);
}

/** Instagram-Highlights, höchstens vier (mit dem Link zum Profil sind es fünf). */
export async function highlights() {
  return (await getCollection('highlights')).sort((a, b) => a.data.reihenfolge - b.data.reihenfolge || a.id.localeCompare(b.id)).map((h) => h.data).slice(0, 4);
}
