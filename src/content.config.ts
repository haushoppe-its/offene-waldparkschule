// Sammlungen der Redaktion. Felder und Regeln stehen in src/lib/sammlungen.mjs.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { SAMMLUNGEN, zodSchema } from './lib/sammlungen.mjs';

const sammlung = (name: keyof typeof SAMMLUNGEN) =>
  defineCollection({
    loader: glob({ pattern: '*.md', base: `./${SAMMLUNGEN[name].ordner}` }),
    schema: ({ image }) => zodSchema(SAMMLUNGEN[name], image),
  });

export const collections = {
  beitraege: sammlung('beitraege'),
  termine: sammlung('termine'),
  presse: sammlung('presse'),
  kollegium: sammlung('kollegium'),
  meilensteine: sammlung('meilensteine'),
  highlights: sammlung('highlights'),
};
