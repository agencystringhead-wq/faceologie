import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Shared frontmatter produced by scripts/scrape/extract.mjs (Phase 1). */
const scraped = z.object({
  title: z.string(),
  metaTitle: z.string(),
  metaDescription: z.string(),
  metaDescriptionDuplicates: z.array(z.string()).optional(),
  sourceUrl: z.url(),
  path: z.string(),
  canonical: z.string().nullable(),
  h1: z.string(),
  h1Extra: z.array(z.string()).optional(),
  ogImage: z.string(),
  jotforms: z.array(z.string()),
  faqs: z
    .array(z.object({ q: z.string(), a: z.string() }))
    .nullable()
    .transform((v) => v ?? []),
  images: z
    .array(z.object({ src: z.string(), alt: z.string(), region: z.string() }))
    .nullable()
    .transform((v) => v ?? []),
  scrapedAt: z.string(),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: scraped,
});

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: scraped.extend({
    published: z.string().nullable(),
    modified: z.string().nullable(),
    categories: z.array(z.string()),
    author: z.string().nullable(),
  }),
});

export const collections = { pages, blog };
