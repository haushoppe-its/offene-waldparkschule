// Die Adresse der Website, an genau einer Stelle. astro.config.mjs, robots.txt, Sitemap, canonical und die
// Skripte (Instagram-Fallback, Vorschau-Kennzeichnung) lesen sie von hier. Beim Umzug auf die Domain der Schule
// ändert sich nur diese Zeile.
export const SITE = 'https://waldparkschule-live.haushoppe-its.de';

const DOMAIN = 'waldparkschule.de';

/** Vorschau: solange die Website nicht unter waldparkschule.de (oder einer Subdomain davon) läuft, bleibt sie
 *  aus Suchmaschinen heraus. */
export function istVorschau(adresse = SITE) {
  const host = new URL(adresse).hostname;
  return host !== DOMAIN && !host.endsWith(`.${DOMAIN}`);
}
