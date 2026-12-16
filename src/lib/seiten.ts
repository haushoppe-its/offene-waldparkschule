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

/** Farbe der Töne für die Leiste des Browsers am Telefon (theme-color); src/lib/seiten.test.mjs hält sie gleich mit tokens.css. */
export const TON_FARBE: Record<Ton, string> = {
  gruen: '#a8c43c',
  orange: '#fa6e32',
  tuerkis: '#4fd0d0',
  gelb: '#fad20a',
  grau: '#b9b7b2',
};

export function bereich(id: Bereich) {
  const b = BEREICHE.find((x) => x.id === id);
  if (!b) throw new Error(`Unbekannter Bereich: ${id}`);
  return b;
}
