// Tiere und Fotos des Designsystems als importierte Bilder: Astro liefert sie unverändert aus
// (Originale, nie umgerechnet) und kennt Breite und Höhe, damit sich beim Laden nichts verschiebt.
import type { ImageMetadata } from 'astro';

type Modul = { default: ImageMetadata };
const tiere = import.meta.glob<Modul>('../design-system/tiere/*.webp', { eager: true });
const fotos = import.meta.glob<Modul>('../design-system/fotos/*.webp', { eager: true });

function hole(sammlung: Record<string, Modul>, ordner: string, name: string): ImageMetadata {
  const bild = sammlung[`../design-system/${ordner}/${name}.webp`];
  if (!bild) throw new Error(`Bild fehlt: ${ordner}/${name}.webp`);
  return bild.default;
}

export const tier = (name: string) => hole(tiere, 'tiere', name);
export const foto = (name: string) => hole(fotos, 'fotos', name);

export type Tier = 'fuchs' | 'eule' | 'singvogel' | 'dachs' | 'igel';

export const TIER_ALT: Record<Tier, string> = {
  fuchs: 'Der Waldpark-Fuchs mit Geweih und grüner Mütze',
  eule: 'Die Waldpark-Eule mit Geweih und orangefarbener Mütze',
  singvogel: 'Der Waldpark-Singvogel mit Geweih und türkiser Mütze',
  dachs: 'Der Waldpark-Dachs mit Geweih und gelber Mütze',
  igel: 'Der Waldpark-Igel mit Geweih und roter Mütze',
};
