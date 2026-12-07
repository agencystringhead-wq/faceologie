// Static checks on the production build: one H1, title, meta description, internal links resolve,
// every <img> has an alt attribute, no leftover WordPress upload URLs. Usage: node scripts/check-dist.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

const DIST = path.resolve(import.meta.dirname, '../dist');
const pages = [];
const walk = (d) =>
  fs.readdirSync(d).forEach((f) => {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f === 'index.html') pages.push(p);
  });
walk(DIST);
const routes = new Set(
  pages
    .map((p) => '/' + path.relative(DIST, path.dirname(p)).split(path.sep).join('/') + '/')
    .map((r) => r.replace('//', '/')),
);
const problems = [];
for (const file of pages) {
  const route = '/' + path.relative(DIST, path.dirname(file)).split(path.sep).join('/') + '/';
  const r = route.replace('//', '/');
  const $ = cheerio.load(fs.readFileSync(file, 'utf8'));
  const h1 = $('h1').length;
  if (h1 !== 1) problems.push(`${r}: ${h1} H1s`);
  if (!$('title').text().trim()) problems.push(`${r}: no title`);
  if ($('meta[name="description"]').length !== 1)
    problems.push(`${r}: ${$('meta[name="description"]').length} meta descriptions`);
  $('img').each((_, e) => {
    if ($(e).attr('alt') === undefined) problems.push(`${r}: img without alt ${$(e).attr('src')}`);
  });
  if (/wp-content\/uploads/.test($('main').html() ?? '')) problems.push(`${r}: leftover wp-content URL`);
  $('a[href]').each((_, e) => {
    const href = $(e).attr('href');
    if (!href.startsWith('/') || href.startsWith('//')) return;
    const [p, hash] = href.split('#');
    const pathOnly = p || r;
    if (!routes.has(pathOnly) && !fs.existsSync(path.join(DIST, pathOnly)))
      problems.push(`${r}: broken link ${href}`);
    if (hash && pathOnly === r && !$(`[id="${hash}"]`).length) problems.push(`${r}: missing anchor #${hash}`);
  });
}
console.log(`${pages.length} pages checked`);
console.log(problems.length ? [...new Set(problems)].join('\n') : 'no problems');
process.exit(problems.length ? 1 : 0);
