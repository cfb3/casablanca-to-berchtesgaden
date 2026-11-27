import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const memoir = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/memoir' }),
  schema: z.object({
    title: z.string(),
    label: z.string(),
    number: z.number(),
    firstPage: z.number(),
  }),
});

const writings = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/writings' }),
  schema: z.object({ title: z.string(), source: z.string() }),
});

export const collections = { memoir, writings };
