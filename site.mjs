// Die Adresse der Website, an genau einer Stelle. astro.config.mjs, robots.txt, Sitemap, canonical und die
// Skripte (Instagram-Fallback, Vorschau-Kennzeichnung) lesen sie von hier. Beim Umzug auf die Domain der Schule
// ändert sich nur diese Zeile.
export const SITE = 'https://waldparkschule-live.haushoppe-its.de';

/** Vorschau: solange die Website nicht unter waldparkschule.de läuft, bleibt sie aus Suchmaschinen heraus. */
export const istVorschau = (adresse = SITE) => !new URL(adresse).hostname.endsWith('waldparkschule.de');
