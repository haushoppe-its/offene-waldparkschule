// Adresse des Vorschaubilds, das eine Seite beim Teilen zeigt: jede Seite hat ihr eigenes unter /og/, benannt nach
// ihrem Pfad. scripts/vorschaubilder.mjs erzeugt es nach dem Bauen aus der Bühne der fertigen Seite.
export const STANDARDBILD = '/og/standard.png';

/** '/' wird /og/start.png, '/schulleben/smart-school-2024/' wird /og/schulleben-smart-school-2024.png. */
export function vorschaubildFuer(pfad) {
  const teile = pfad.replace(/index\.html$/, '').split('/').filter(Boolean);
  return `/og/${teile.join('-') || 'start'}.png`;
}
