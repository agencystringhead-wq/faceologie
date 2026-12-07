/**
 * /sitemap.xml : single urlset at the same URL Search Console already knows (the AIOSEO index lived here).
 * Real pages and posts only: no attachments, archives, styleguide or OG images.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const SITE = 'https://faceologie.com';
export const GET: APIRoute = async () => {
  const pages = await getCollection('pages');
  const posts = await getCollection('blog');
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    ...pages.map((p) => ({
      loc: p.data.path,
      lastmod: today,
      priority: p.data.path === '/' ? '1.0' : '0.8',
    })),
    ...posts.map((p) => ({
      loc: p.data.path,
      lastmod: (p.data.modified ?? p.data.published ?? today).slice(0, 10),
      priority: '0.6',
    })),
  ].sort((a, b) => a.loc.localeCompare(b.loc));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
