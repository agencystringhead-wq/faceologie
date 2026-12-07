// Phase 1 extractor: reads raw HTML snapshots in .scrape/html and writes
// structured content (Markdown + frontmatter), a JSON inventory, and schema snapshots.
// Usage: node scripts/scrape/extract.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const ROOT = path.resolve(import.meta.dirname, '../..');
const HTML_DIR = path.join(ROOT, '.scrape/html');
const OUT_PAGES = path.join(ROOT, 'src/content/pages');
const OUT_POSTS = path.join(ROOT, 'src/content/blog');
const OUT_SCHEMA = path.join(ROOT, 'docs/schema-snapshot');
const OUT_DATA = path.join(ROOT, '.scrape/data');
for (const d of [OUT_PAGES, OUT_POSTS, OUT_SCHEMA, OUT_DATA]) fs.mkdirSync(d, { recursive: true });

const SITE = 'https://faceologie.com';
const urls = fs.readFileSync(path.join(ROOT, '.scrape/urls.txt'), 'utf8').trim().split(/\r?\n/);
const postUrls = new Set(
  fs
    .readFileSync(path.join(ROOT, '.scrape/post-sitemap.xml'), 'utf8')
    .match(/<loc><!\[CDATA\[[^\]]+/g)
    .map((s) => s.replace('<loc><![CDATA[', ''))
    .filter((u) => !u.includes('wp-content')),
);

const slugOf = (u) =>
  u
    .replace(SITE + '/', '')
    .replace(/\/$/, '')
    .replace(/\//g, '__') || 'home';

/** Strip WordPress size suffixes to get the original upload. */
export const originalOf = (src) =>
  src.replace(/-\d+x\d+(?=\.(jpe?g|png|webp|gif|avif)$)/i, '').replace(/-scaled(?=\.(jpe?g|png|webp)$)/i, '');

const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' });
td.use(gfm);
td.remove(['script', 'style', 'noscript', 'iframe', 'form']);
td.addRule('lazyImg', {
  filter: 'img',
  replacement: (_c, node) => {
    const src = node.getAttribute('data-lazy-src') || node.getAttribute('src') || '';
    if (src.startsWith('data:')) return '';
    const alt = (node.getAttribute('alt') || '').replace(/[[\]]/g, '');
    return `![${alt}](${originalOf(src)})`;
  },
});

const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
const yamlStr = (s) => JSON.stringify(s ?? '');

const inventory = [];
const allImages = new Map(); // original url -> {alts:Set, pages:Set, sizes:Set}
const allLinks = new Map(); // href -> Set(pages)

for (const url of urls) {
  const slug = slugOf(url);
  const file = path.join(HTML_DIR, slug + '.html');
  const html = fs.readFileSync(file, 'utf8');
  const $ = cheerio.load(html);

  // --- head ---
  const titles = $('title')
    .map((_, e) => clean($(e).text()))
    .get();
  const metaDescriptions = $('meta[name="description"]')
    .map((_, e) => $(e).attr('content'))
    .get();
  const canonical = $('link[rel="canonical"]').attr('href') || null;
  const robots = $('meta[name="robots"]').attr('content') || null;
  const og = {};
  $('meta[property^="og:"], meta[name^="twitter:"]').each((_, e) => {
    og[$(e).attr('property') || $(e).attr('name')] = $(e).attr('content');
  });

  // --- JSON-LD ---
  const jsonld = $('script[type="application/ld+json"]')
    .map((_, e) => {
      try {
        return JSON.parse($(e).html());
      } catch {
        return { _parseError: true, raw: $(e).html() };
      }
    })
    .get();
  fs.writeFileSync(path.join(OUT_SCHEMA, slug + '.json'), JSON.stringify(jsonld, null, 2));
  const schemaTypes = [];
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (n && typeof n === 'object') {
      if (n['@type']) schemaTypes.push([].concat(n['@type']).join('+'));
      Object.values(n).forEach(walk);
    }
  };
  walk(jsonld);

  // --- main content ---
  const $main = $('#main-content').first();
  $main.find('script, style, noscript').remove();
  // Divi "et_pb_section" with id=contact-us is the shared booking form block
  const h1s = $main
    .find('h1')
    .map((_, e) => clean($(e).text()))
    .get();
  const headings = $main
    .find('h1,h2,h3,h4')
    .map((_, e) => `${e.tagName.toUpperCase()}: ${clean($(e).text())}`)
    .get();

  // FAQ: an H2 containing "Frequently Asked" or "FAQ", followed by H3 + answer blocks
  const faqs = [];
  $main.find('h2, h3').each((_, h) => {
    const t = clean($(h).text());
    if (!/frequently asked|faq/i.test(t)) return;
    const qTag = h.tagName === 'h2' ? 'h3' : 'h4';
    // collect following siblings within the same container and later containers until next h2
    let nodes = $(h).nextAll();
    let current = null;
    nodes.each((_, n) => {
      const tag = n.tagName;
      if (tag === 'h2' || (h.tagName === 'h3' && tag === 'h3')) return false;
      if (tag === qTag) {
        current = { q: clean($(n).text()), a: '' };
        faqs.push(current);
      } else if (current) current.a += $.html(n);
    });
  });
  // Strategy B: FAQs scattered across Divi modules with no FAQ heading. Use the live
  // FAQPage JSON-LD questions as the list, then locate each question's heading on the page.
  const norm = (s) =>
    clean(s)
      .toLowerCase()
      .replace(/[®™’'"?.,:]/g, '')
      .replace(/\s+/g, ' ');
  const schemaQs = [];
  const wq = (n) => {
    if (Array.isArray(n)) return n.forEach(wq);
    if (n && typeof n === 'object') {
      if (n['@type'] === 'Question') schemaQs.push({ q: n.name, schemaAnswer: n.acceptedAnswer?.text || '' });
      Object.values(n).forEach(wq);
    }
  };
  wq(jsonld);
  const faqSource = faqs.length
    ? 'on-page FAQ heading'
    : schemaQs.length
      ? 'JSON-LD questions matched to page headings'
      : 'none';
  const schemaFaqVisibility = [];
  for (const sq of schemaQs) {
    const h = $main
      .find('h2,h3,h4,h5,h6,strong,p')
      .filter((_, e) => norm($(e).text()) === norm(sq.q))
      .first();
    schemaFaqVisibility.push({ q: sq.q, visibleOnPage: h.length > 0 });
    if (faqs.length && faqSource === 'on-page FAQ heading') continue;
    if (!h.length) continue;
    const head = h.is('strong') ? h.closest('p') : h;
    let a = '';
    head.nextAll().each((_, n) => {
      if (
        /^h[1-6]$/.test(n.tagName) ||
        ($(n).is('p') &&
          $(n).children('strong').length &&
          clean($(n).children('strong').text()) === clean($(n).text()))
      )
        return false;
      a += $.html(n);
    });
    faqs.push({ q: clean(sq.q), a });
  }
  faqs.forEach((f) => {
    if (f.a.includes('<') || f.a.includes('\n')) f.a = td.turndown(f.a).trim();
    else f.a = td.turndown(f.a).trim();
  });

  // images (content + backgrounds)
  const pageImages = [];
  $('img').each((_, e) => {
    const src = $(e).attr('data-lazy-src') || $(e).attr('src');
    if (!src || src.startsWith('data:') || !src.includes('wp-content/uploads')) return;
    const inMain = $main.find(e).length > 0 || $(e).closest('#main-content').length > 0;
    pageImages.push({
      src,
      original: originalOf(src),
      alt: $(e).attr('alt') ?? null,
      title: $(e).attr('title') || null,
      width: $(e).attr('width') || null,
      height: $(e).attr('height') || null,
      region: inMain ? 'main' : 'chrome',
    });
  });
  const bgRe = /url\((['"]?)(https?:\/\/faceologie\.com\/wp-content\/uploads\/[^)'"]+)\1\)/g;
  const bgSeen = new Set();
  for (const m of html.matchAll(bgRe)) {
    if (bgSeen.has(m[2])) continue;
    bgSeen.add(m[2]);
    pageImages.push({ src: m[2], original: originalOf(m[2]), alt: null, title: null, region: 'background' });
  }
  for (const m of html.matchAll(/data-bg="([^"]*wp-content\/uploads[^"]+)"/g)) {
    const u = m[1].replace(/^url\(|\)$/g, '');
    if (bgSeen.has(u)) continue;
    bgSeen.add(u);
    pageImages.push({ src: u, original: originalOf(u), alt: null, title: null, region: 'background' });
  }
  for (const im of pageImages) {
    const rec = allImages.get(im.original) || {
      alts: new Set(),
      pages: new Set(),
      variants: new Set(),
      regions: new Set(),
    };
    if (im.alt) rec.alts.add(im.alt);
    rec.pages.add(url);
    rec.variants.add(im.src);
    rec.regions.add(im.region);
    allImages.set(im.original, rec);
  }
  const missingAlt = pageImages.filter(
    (i) => i.region !== 'background' && (i.alt === null || i.alt.trim() === ''),
  );

  // links
  const links = [];
  $('a[href]').each((_, e) => {
    const href = $(e).attr('href').trim();
    if (!href || href.startsWith('javascript:')) return;
    links.push({
      href,
      text: clean($(e).text()),
      region: $(e).closest('#main-content').length ? 'main' : 'chrome',
    });
    const s = allLinks.get(href) || new Set();
    s.add(url);
    allLinks.set(href, s);
  });

  // embeds
  const jotforms = [...new Set([...html.matchAll(/jotform\.com\/(?:jsform\/)?(\d{12,})/g)].map((m) => m[1]))];
  const iframes = $('iframe')
    .map((_, e) => $(e).attr('src') || $(e).attr('data-lazy-src'))
    .get();
  const videos = $('video source, video')
    .map((_, e) => $(e).attr('src'))
    .get()
    .filter(Boolean);

  // tables (preserve raw HTML for exact restyle later)
  const tables = $main
    .find('table')
    .map((_, t) => $.html(t))
    .get();

  // post meta
  const isPost = postUrls.has(url);
  const published = $('meta[property="article:published_time"]').attr('content') || null;
  const modified = $('meta[property="article:modified_time"]').attr('content') || null;
  const categories = $('.et_pb_title_meta_container a[rel~="category"], .post-meta a[rel~="category"]')
    .map((_, e) => clean($(e).text()))
    .get();
  const author = clean($('.et_pb_title_meta_container .author, .post-meta .author').first().text()) || null;

  // body markdown: drop the shared footer-ish "contact-us" booking section to keep pages clean, keep marker
  const $body = $main.clone();
  $body.find('#contact-us').replaceWith('<p>{{BOOKING_FORM}}</p>');
  let md = td
    .turndown($.html($body.children()) || '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const kind = isPost ? 'post' : url.includes('/category/') || url.includes('/tag/') ? 'archive' : 'page';
  const rec = {
    url,
    slug,
    kind,
    titles,
    metaDescriptions,
    canonical,
    robots,
    og,
    schemaTypes: [...new Set(schemaTypes)],
    h1s,
    headings,
    faqs,
    faqSource,
    schemaFaqVisibility,
    images: pageImages,
    missingAlt,
    links,
    jotforms,
    iframes,
    videos,
    tables: tables.length,
    published,
    modified,
    categories,
    author,
    words: md.split(/\s+/).length,
  };
  inventory.push(rec);

  if (kind === 'archive') continue;
  const fm = [
    '---',
    `title: ${yamlStr(titles[0])}`,
    `metaTitle: ${yamlStr(titles[0])}`,
    `metaDescription: ${yamlStr(metaDescriptions[0] || '')}`,
    ...(metaDescriptions.length > 1
      ? [`metaDescriptionDuplicates: ${JSON.stringify(metaDescriptions.slice(1))}`]
      : []),
    `sourceUrl: ${yamlStr(url)}`,
    `path: ${yamlStr(url.replace(SITE, ''))}`,
    `canonical: ${yamlStr(canonical)}`,
    `h1: ${yamlStr(h1s[0] || '')}`,
    ...(h1s.length > 1 ? [`h1Extra: ${JSON.stringify(h1s.slice(1))}`] : []),
    ...(isPost
      ? [
          `published: ${yamlStr(published)}`,
          `modified: ${yamlStr(modified)}`,
          `categories: ${JSON.stringify(categories)}`,
          `author: ${yamlStr(author)}`,
        ]
      : []),
    `ogImage: ${yamlStr(og['og:image'] || '')}`,
    `jotforms: ${JSON.stringify(jotforms)}`,
    `faqs:`,
    ...faqs.map((f) => `  - q: ${yamlStr(f.q)}\n    a: ${yamlStr(f.a)}`),
    `images:`,
    ...[...new Map(pageImages.filter((i) => i.region !== 'chrome').map((i) => [i.original, i])).values()].map(
      (i) => `  - src: ${yamlStr(i.original)}\n    alt: ${yamlStr(i.alt || '')}\n    region: ${i.region}`,
    ),
    `scrapedAt: ${yamlStr(new Date().toISOString())}`,
    '---',
    '',
  ].join('\n');
  const outDir = isPost ? OUT_POSTS : OUT_PAGES;
  const outName = (isPost ? slug : slug.replace(/__/g, '/')) + '.md';
  fs.mkdirSync(path.dirname(path.join(outDir, outName)), { recursive: true });
  fs.writeFileSync(path.join(outDir, outName), fm + md + '\n');
  if (tables.length)
    fs.writeFileSync(path.join(OUT_DATA, slug + '.tables.html'), tables.join('\n\n<!-- next table -->\n\n'));
}

fs.writeFileSync(path.join(OUT_DATA, 'inventory.json'), JSON.stringify(inventory, null, 2));
fs.writeFileSync(
  path.join(OUT_DATA, 'images.json'),
  JSON.stringify(
    [...allImages].map(([original, r]) => ({
      original,
      alts: [...r.alts],
      pages: [...r.pages],
      variants: [...r.variants],
      regions: [...r.regions],
    })),
    null,
    2,
  ),
);
fs.writeFileSync(
  path.join(OUT_DATA, 'links.json'),
  JSON.stringify(
    [...allLinks].map(([href, s]) => ({ href, pages: [...s] })),
    null,
    2,
  ),
);
console.log(`pages: ${inventory.length}, images: ${allImages.size}, links: ${allLinks.size}`);
