// Die fünf Bereiche der Website, jeder mit seinem Waldparktier und Ton. Sie bilden die eine Navigation.
// Unterseiten (etwa das Kollegium) stehen nicht darin; sie tragen Tier und Ton ihres Bereichs.
import type { Tier } from './bilder.ts';

export type Ton = 'gruen' | 'orange' | 'tuerkis' | 'gelb' | 'grau';
export type Bereich = 'start' | 'schule' | 'neu' | 'schulleben' | 'eltern';

export const BEREICHE: { id: Bereich; pfad: string; titel: string; tier: Tier; ton: Ton }[] = [
  { id: 'start', pfad: '/', titel: 'Start', tier: 'fuchs', ton: 'gruen' },
  { id: 'schule', pfad: '/schule/', titel: 'Unsere Schule', tier: 'eule', ton: 'orange' },
  { id: 'neu', pfad: '/neu/', titel: 'Neu bei uns', tier: 'singvogel', ton: 'tuerkis' },
  { id: 'schulleben', pfad: '/schulleben/', titel: 'Schulleben', tier: 'dachs', ton: 'gelb' },
  { id: 'eltern', pfad: '/eltern/', titel: 'Für Eltern', tier: 'igel', ton: 'grau' },
];

/** Fläche der Töne für die Leiste des Browsers am Telefon (theme-color), dieselbe wie der Kopf; src/lib/seiten.test.mjs
 *  hält sie gleich mit --wps-flaeche-* in tokens.css. */
export const TON_FARBE: Record<Ton, string> = {
  gruen: '#cedf9d',
  orange: '#ffb395',
  tuerkis: '#a9e6e5',
  gelb: '#fce89c',
  grau: '#d8d7d4',
};

export function bereich(id: Bereich) {
  const b = BEREICHE.find((x) => x.id === id);
  if (!b) throw new Error(`Unbekannter Bereich: ${id}`);
  return b;
}
