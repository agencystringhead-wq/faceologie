// Downloads original-size uploads listed in .scrape/data/images.json into src/assets/wp/<yyyy>/<mm>/<file>.
// Falls back to the largest scraped variant if the unsuffixed original 404s.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const images = JSON.parse(fs.readFileSync(path.join(ROOT, '.scrape/data/images.json'), 'utf8'));
const OUT = path.join(ROOT, 'src/assets/wp');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36';

const localPath = (u) => path.join(OUT, new URL(u).pathname.replace(/^\/wp-content\/uploads\//, ''));
const results = [];

async function get(u) {
  const r = await fetch(u, { headers: { 'User-Agent': UA } });
  if (!r.ok) return { ok: false, status: r.status };
  return {
    ok: true,
    status: r.status,
    buf: Buffer.from(await r.arrayBuffer()),
    type: r.headers.get('content-type'),
  };
}

async function one(img) {
  const candidates = [img.original, ...img.variants.filter((v) => v !== img.original)];
  for (const u of candidates) {
    const dest = localPath(img.original);
    if (fs.existsSync(dest))
      return results.push({
        original: img.original,
        used: u,
        status: 'cached',
        bytes: fs.statSync(dest).size,
        local: path.relative(ROOT, dest),
      });
    try {
      const r = await get(u);
      if (!r.ok) {
        results.push({ original: img.original, tried: u, status: r.status });
        continue;
      }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, r.buf);
      return results.push({
        original: img.original,
        used: u,
        status: r.status,
        bytes: r.buf.length,
        local: path.relative(ROOT, dest).replace(/\\/g, '/'),
      });
    } catch (e) {
      results.push({ original: img.original, tried: u, status: 'error ' + e.message });
    }
  }
}

const queue = [...images];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) await one(queue.shift());
  }),
);
fs.writeFileSync(path.join(ROOT, '.scrape/data/image-downloads.json'), JSON.stringify(results, null, 2));
const ok = results.filter((r) => r.local);
console.log(
  `downloaded ${ok.length}/${images.length}, ${(ok.reduce((a, r) => a + r.bytes, 0) / 1e6).toFixed(1)} MB; failures:`,
  results
    .filter((r) => !r.local && !ok.find((o) => o.original === r.original))
    .map((r) => `${r.status} ${r.tried}`),
);
