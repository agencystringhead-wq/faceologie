import fs from 'node:fs';
import { test, expect } from '@playwright/test';

/** Zero 404s from old URLs: every URL from the live sitemaps, known WordPress URLs and every original upload. */
const live = fs
  .readFileSync('.scrape/urls.txt', 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((u) => u.replace('https://faceologie.com', ''));
const extra = [
  '/botox-benefits-results-and-questions-to-ask-from-your-doctors/',
  '/team/lisa-bauer/',
  '/feed/',
  '/sitemap.rss',
  '/sitemap.xml',
  '/wp-sitemap.xml',
  '/page-sitemap.xml',
  '/post-sitemap.xml',
  '/category-sitemap.xml',
  '/post_tag-sitemap.xml',
  '/news-sitemap.xml',
  '/video-sitemap.xml',
  '/robots.txt',
  '/wp-admin/',
  '/wp-login.php',
  // without trailing slash (old inbound links)
  '/botox-dysport',
  '/oncology/wigs-after-chemotherapy',
];
const images = (
  JSON.parse(fs.readFileSync('.scrape/data/images.json', 'utf8')) as {
    original: string;
    variants: string[];
  }[]
).flatMap((i) => [i.original, ...i.variants].map((u) => new URL(u).pathname));

test('old page and system URLs end on a 200', async ({ request }, info) => {
  test.skip(info.project.name !== 'chrome', 'runs once');
  const bad: string[] = [];
  for (const u of [...new Set([...live, ...extra])]) {
    const res = await request.get(u, { maxRedirects: 5 });
    if (res.status() !== 200) bad.push(`${res.status()} ${u}`);
  }
  expect(bad).toEqual([]);
});

test('every old /wp-content/uploads/ image URL still resolves', async ({ request }, info) => {
  test.skip(info.project.name !== 'chrome', 'runs once');
  test.setTimeout(180_000);
  const bad: string[] = [];
  const list = [...new Set(images)];
  for (let i = 0; i < list.length; i += 12) {
    await Promise.all(
      list.slice(i, i + 12).map(async (u) => {
        const res = await request.head(u);
        if (res.status() !== 200) bad.push(`${res.status()} ${u}`);
      }),
    );
  }
  expect(bad).toEqual([]);
});

test('redirects are permanent (301/308), not 302', async ({ request }, info) => {
  test.skip(info.project.name !== 'chrome', 'runs once');
  for (const u of [
    '/category/blogs/',
    '/feed/',
    '/botox-benefits-results-and-questions-to-ask-from-your-doctors/',
    '/botox-dysport',
  ]) {
    const res = await request.get(u, { maxRedirects: 0 });
    expect([301, 308], u).toContain(res.status());
  }
});
