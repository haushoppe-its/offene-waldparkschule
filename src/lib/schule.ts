// Stammdaten der Schule an einer Stelle: Kopf, Fuß, Kontakt, Impressum und strukturierte Daten lesen von hier.
// Die Adresse der Website steht nur in astro.config.mjs (`site`).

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
  instagram: 'https://www.instagram.com/waldparkschule_heidelberg/',
  beschreibung: 'Gemeinschaftsschule von Klasse 1 bis 10 in Heidelberg-Boxberg, direkt am Waldrand. Alle Abschlüsse, Ganztag ab Klasse 5.',
} as const;


export { istVorschau } from '../../site.mjs';
