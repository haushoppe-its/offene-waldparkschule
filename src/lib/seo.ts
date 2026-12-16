// Hilfen für Kopfzeilen und strukturierte Daten (JSON-LD). Die Längen folgen dem, was Suchmaschinen ganz
// anzeigen: Titel bis etwa 62 Zeichen, Beschreibung bis etwa 160.
import { SCHULE } from './schule.ts';

const MARKE = SCHULE.name;
const TITEL_MAX = 62;
const BESCHREIBUNG_MAX = 160;

/** „Titel | Waldparkschule Heidelberg“, der Zusatz nur, solange alles ungekürzt angezeigt wird. */
export function seitentitel(titel: string) {
  const mit = `${titel} | ${MARKE}`;
  return mit.length <= TITEL_MAX ? mit : titel;
}

/** Kürzt an einer Wortgrenze und hängt „…“ an. */
export function kuerze(text: string, max = BESCHREIBUNG_MAX) {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const schnitt = t.slice(0, max - 1);
  return `${schnitt.slice(0, schnitt.lastIndexOf(' ')).replace(/[,;:.]$/, '')} …`;
}

/** JSON für ein <script type="application/ld+json">; „<“ wird maskiert, damit kein Text das Skript beendet. */
export const ldJson = (daten: unknown) => JSON.stringify(daten).replace(/</g, '\\u003c');

/** Die Schule als zentrale Entität; andere Angaben verweisen nur per @id auf sie. Ohne E-Mail: maschinenlesbarer
 *  Klartext lässt sich nicht verbergen, und Cloudflare würde dafür ein eigenes Skript einfügen. */
export function schuleLd(site: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'School',
    '@id': new URL('/#schule', site).href,
    name: SCHULE.langname,
    alternateName: SCHULE.name,
    description: SCHULE.beschreibung,
    url: new URL('/', site).href,
    logo: new URL('/apple-touch-icon.png', site).href,
    image: new URL('/og/standard.png', site).href,
    telephone: SCHULE.telefon,
    address: adresseLd(),
    sameAs: [SCHULE.instagram],
  };
}

/** Postanschrift der Schule. */
export const adresseLd = () => ({ '@type': 'PostalAddress', streetAddress: SCHULE.strasse, postalCode: SCHULE.plz, addressLocality: SCHULE.ort, addressCountry: SCHULE.land });

export const schuleRef = (site: URL) => ({ '@id': new URL('/#schule', site).href });
