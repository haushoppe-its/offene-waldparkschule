// Welche Seite beim Teilen welches Vorschaubild zeigt. Jede feste Seite hat ein eigenes aus ihrer Bühne
// (scripts/bilder-erzeugen.mjs erzeugt es nach public/og/<bild>.png); Beiträge zeigen ihr erstes Foto oder, ohne
// Foto, das Bild des Schullebens. Alles andere zeigt das Standardbild.

/** Seite (Datei unter src/pages/), Name ihres Vorschaubilds, und was darauf steht (für den Alternativtext). Titel und
 *  Tier müssen zur Bühne der Seite passen; src/lib/vorschaubild.test.mjs vergleicht sie mit ihr, und jedes Bild muss es geben. */
export const SEITEN_MIT_BILD = [
  { datei: 'index.astro', pfad: '/', bild: 'start', titel: 'Mehr als Schule', tier: 'fuchs' },
  { datei: 'schule.astro', pfad: '/schule/', bild: 'schule', titel: 'Unsere Schule', tier: 'eule' },
  { datei: 'neu.astro', pfad: '/neu/', bild: 'neu', titel: 'Neu bei uns?', tier: 'singvogel' },
  { datei: 'schulleben/index.astro', pfad: '/schulleben/', bild: 'schulleben', titel: 'Schulleben', tier: 'dachs' },
  { datei: 'schulleben/beitraege.astro', pfad: '/schulleben/beitraege/', bild: 'beitraege', titel: 'Alle Beiträge', tier: 'dachs' },
  { datei: 'eltern.astro', pfad: '/eltern/', bild: 'eltern', titel: 'Für Eltern', tier: 'igel' },
  { datei: 'kollegium.astro', pfad: '/kollegium/', bild: 'kollegium', titel: 'Unser Kollegium', tier: 'eule' },
  { datei: 'impressum.astro', pfad: '/impressum/', bild: 'impressum', titel: 'Impressum', tier: 'fuchs' },
  { datei: 'datenschutz.astro', pfad: '/datenschutz/', bild: 'datenschutz', titel: 'Datenschutz', tier: 'fuchs' },
];

/** Vorschaubild für eine Adresse: { src, titel, tier }; titel ist null beim Standardbild. */
export function vorschaubildFuer(pfad) {
  const seite = SEITEN_MIT_BILD.find((s) => s.pfad === pfad)
    ?? (/^\/schulleben\/[^/]+\/$/.test(pfad) ? SEITEN_MIT_BILD.find((s) => s.bild === 'schulleben') : null);
  return seite ? { src: `/og/${seite.bild}.png`, titel: seite.titel, tier: seite.tier } : { src: '/og/standard.png', titel: null, tier: 'fuchs' };
}
