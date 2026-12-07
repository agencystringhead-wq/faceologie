/** /rss.xml : blog feed (old /feed/ and /sitemap.rss redirect here). */
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async (context) => {
  const posts = (await getCollection('blog')).sort((a, b) =>
    (b.data.published ?? '').localeCompare(a.data.published ?? ''),
  );
  return rss({
    title: 'Faceologie blog',
    description:
      'Treatment guides, answers to common questions and news from Faceologie, a Dallas medical spa and skin spa.',
    site: context.site ?? 'https://faceologie.com',
    items: posts.map((p) => ({
      title: p.data.h1,
      link: p.data.path,
      description: p.data.metaDescription,
      ...(p.data.published ? { pubDate: new Date(p.data.published) } : {}),
    })),
  });
};
