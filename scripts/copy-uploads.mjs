// Post-build: keep every original upload reachable at its old URL (/wp-content/uploads/yyyy/mm/file), plus the
// WordPress-resized variants the live pages used (file-300x200.jpg), regenerated at their original sizes.
// Keeps image backlinks, Google Images and the JSON-LD image URLs from 404ing after the move.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'src/assets/wp');
const OUT = path.join(ROOT, 'dist/wp-content/uploads');
let n = 0;
fs.cpSync(SRC, OUT, { recursive: true, filter: (p) => (fs.statSync(p).isFile() ? (n++, true) : true) });

const images = JSON.parse(fs.readFileSync(path.join(ROOT, '.scrape/data/images.json'), 'utf8'));
let v = 0;
for (const img of images) {
  const orig = path.join(OUT, new URL(img.original).pathname.replace('/wp-content/uploads/', ''));
  for (const variant of img.variants) {
    const m = variant.match(/-(\d+)x(\d+)\.(jpe?g|png|webp)$/i);
    if (!m || !fs.existsSync(orig)) continue;
    const dest = path.join(OUT, new URL(variant).pathname.replace('/wp-content/uploads/', ''));
    if (fs.existsSync(dest)) continue;
    await sharp(orig).resize(Number(m[1]), Number(m[2]), { fit: 'cover' }).toFile(dest);
    v++;
  }
}
console.log(`copied ${n} uploads and generated ${v} resized variants in dist/wp-content/uploads`);
