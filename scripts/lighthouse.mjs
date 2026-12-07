// Mobile Lighthouse (throttled, default Moto G Power profile) against the production build.
// Usage: npm run build && npm run lighthouse -- / /botox-dysport/
// Writes docs/lighthouse/<slug>.report.html + summary.md. Exits 1 if a budget is missed.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'docs/lighthouse');
const PORT = 4322;
const paths = process.argv.slice(2).length ? process.argv.slice(2) : ['/'];
const RUNS = Number(process.env.LH_RUNS ?? 3); // median of N runs

const budget = {
  performance: 95,
  accessibility: 100,
  'best-practices': 100,
  seo: 100,
  lcp: 2000,
  cls: 0.05,
  tbt: 200,
};

fs.mkdirSync(OUT, { recursive: true });
const server = spawn(
  process.execPath,
  [path.join(ROOT, 'node_modules/astro/bin/astro.mjs'), 'preview', '--port', String(PORT)],
  {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'inherit'],
  },
);
await new Promise((resolve) =>
  server.stdout.on('data', (d) => /localhost|127\.0\.0\.1/.test(String(d)) && resolve()),
);

const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });
const rows = [];
let failed = false;
try {
  for (const p of paths) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) {
      const r = await lighthouse(`http://localhost:${PORT}${p}`, {
        port: chrome.port,
        output: 'html',
        logLevel: 'error',
        formFactor: 'mobile',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      });
      runs.push(r);
    }
    runs.sort((a, b) => a.lhr.categories.performance.score - b.lhr.categories.performance.score);
    const med = runs[Math.floor(runs.length / 2)];
    const { lhr } = med;
    const slug = p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '__');
    fs.writeFileSync(path.join(OUT, `${slug}.report.html`), med.report);
    const a = lhr.audits;
    const row = {
      path: p,
      performance: Math.round(lhr.categories.performance.score * 100),
      accessibility: Math.round(lhr.categories.accessibility.score * 100),
      'best-practices': Math.round(lhr.categories['best-practices'].score * 100),
      seo: Math.round(lhr.categories.seo.score * 100),
      lcp: Math.round(a['largest-contentful-paint'].numericValue),
      cls: Number(a['cumulative-layout-shift'].numericValue.toFixed(3)),
      tbt: Math.round(a['total-blocking-time'].numericValue),
      fcp: Math.round(a['first-contentful-paint'].numericValue),
      weightKB: Math.round(a['total-byte-weight'].numericValue / 1024),
      failing: Object.values(a)
        .filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode === 'binary')
        .map((x) => x.id),
    };
    rows.push(row);
    const miss = ['performance', 'accessibility', 'best-practices', 'seo'].filter((k) => row[k] < budget[k]);
    if (row.lcp > budget.lcp) miss.push('lcp');
    if (row.cls > budget.cls) miss.push('cls');
    if (row.tbt > budget.tbt) miss.push('tbt');
    row.miss = miss;
    if (miss.length) failed = true;
    console.log(JSON.stringify(row));
  }
} finally {
  await chrome.kill();
  server.kill();
}

const md = [
  '# Lighthouse (mobile, throttled)',
  '',
  `Run ${new Date().toISOString().slice(0, 10)} against \`astro preview\` (production build), median of ${RUNS} runs. Reports: \`docs/lighthouse/*.report.html\`.`,
  'TBT is the lab stand-in for INP (budget: INP under 200ms).',
  '',
  '| Page | Perf | A11y | Best Pr. | SEO | LCP | CLS | TBT | FCP | Weight | Budget misses |',
  '|---|---|---|---|---|---|---|---|---|---|---|',
  ...rows.map(
    (r) =>
      `| \`${r.path}\` | ${r.performance} | ${r.accessibility} | ${r['best-practices']} | ${r.seo} | ${(r.lcp / 1000).toFixed(2)}s | ${r.cls} | ${r.tbt}ms | ${(r.fcp / 1000).toFixed(2)}s | ${r.weightKB} KB | ${r.miss.join(', ') || 'none'} |`,
  ),
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'summary.md'), md);
process.exit(failed ? 1 : 0);
