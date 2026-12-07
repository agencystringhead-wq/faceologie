/** OG image card content for every public route (rendered by src/pages/og/[slug].png.ts). */
import { getCollection } from 'astro:content';
import { snapshotSlug } from './schema';

export interface OgCard {
  path: string;
  title: string;
  eyebrow: string;
}

const eyebrowFor = (path: string) => {
  if (path === '/') return 'The Art and Science of Beauty';
  if (path.startsWith('/oncology/')) return 'Oncology beauty and wellness care';
  if (path.startsWith('/team/')) return 'Our team';
  if (['/botox-dysport/', '/juvederm/', '/prp-microneedling/', '/dermaplaning/'].includes(path))
    return 'Treatments';
  return 'Faceologie, Dallas';
};

export async function ogCards(): Promise<OgCard[]> {
  const pages = await getCollection('pages');
  const posts = await getCollection('blog');
  const cards: OgCard[] = [
    ...pages.map((p) => ({
      path: p.data.path,
      title: p.data.h1 || (p.data.path === '/new-patient/' ? 'New Patient Information' : p.data.metaTitle),
      eyebrow: eyebrowFor(p.data.path),
    })),
    ...posts.map((p) => ({ path: p.data.path, title: p.data.h1, eyebrow: 'From the Faceologie blog' })),
  ];
  return cards.map((c) => ({
    ...c,
    title: c.title.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]️?/gu, '').trim(),
  }));
}

export const ogPath = (path: string) => `/og/${snapshotSlug(path)}.png`;
