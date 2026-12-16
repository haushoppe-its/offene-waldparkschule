// Sammlungen der Redaktion. Felder und Regeln stehen in src/content/sammlungen.mjs.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { SAMMLUNGEN, zodSchema } from './content/sammlungen.mjs';

const sammlung = (name: keyof typeof SAMMLUNGEN) =>
  defineCollection({
    loader: glob({ pattern: '*.md', base: `./${SAMMLUNGEN[name].ordner}` }),
    schema: ({ image }) => zodSchema(SAMMLUNGEN[name], image),
  });

export const collections = {
  beitraege: sammlung('beitraege'),
  termine: sammlung('termine'),
  kollegium: sammlung('kollegium'),
  meilensteine: sammlung('meilensteine'),
};
