// Stammdaten der Schule an einer Stelle: Kontakt, Impressum, Datenschutz, Fragen und strukturierte Daten lesen
// von hier. Die Adresse der Website steht in site.mjs.

export const SCHULE = {
  name: 'Waldparkschule Heidelberg',
  langname: 'Gemeinschaftsschule Waldparkschule Heidelberg',
  strasse: 'Am Waldrand 21',
  plz: '69126',
  ort: 'Heidelberg',
  land: 'DE',
  telefon: '+496221893770',
  telefonText: '06221 893770',
  fax: '06221 351111',
  email: 'schulleitung@waldparkschule.de',
  leitung: 'Thilo Engelhardt',
  leitungRolle: 'Rektor',
  stellvertretung: 'Mathias Peitz',
  instagram: 'https://www.instagram.com/waldparkschule_heidelberg/',
  beschreibung: 'Gemeinschaftsschule von Klasse 1 bis 10 in Heidelberg-Boxberg, direkt am Waldrand. Haupt- und Realschulabschluss, der Weg zum Abitur, Ganztag ab Klasse 5.',
} as const;

/** Die Adresse der Website aus Astro.site; ohne sie lassen sich keine absoluten Links bauen. */
export function adresse(site: URL | undefined): URL {
  if (!site) throw new Error('site fehlt in astro.config.mjs');
  return site;
}
