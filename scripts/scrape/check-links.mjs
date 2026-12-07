// Checks every unique link found during extraction. Writes .scrape/data/link-status.json
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const links = JSON.parse(fs.readFileSync(path.join(ROOT, '.scrape/data/links.json'), 'utf8'));
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36';
const out = [];

const targets = links.filter((l) => !/^(tel:|mailto:|#|sms:)/i.test(l.href));
async function check(l) {
  let u = l.href;
  if (u.startsWith('//')) u = 'https:' + u;
  else if (u.startsWith('/')) u = 'https://faceologie.com' + u;
  else if (!/^https?:/i.test(u)) return out.push({ ...l, status: 'relative/odd' });
  const noHash = u.split('#')[0];
  try {
    const ctl = AbortSignal.timeout(20000);
    let r = await fetch(noHash, {
      method: 'GET',
      redirect: 'manual',
      headers: { 'User-Agent': UA },
      signal: ctl,
    });
    let final = noHash,
      hops = [];
    while ([301, 302, 303, 307, 308].includes(r.status) && hops.length < 6) {
      const loc = new URL(r.headers.get('location'), final).href;
      hops.push(`${r.status} -> ${loc}`);
      final = loc;
      r = await fetch(final, {
        redirect: 'manual',
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(20000),
      });
    }
    out.push({ ...l, status: r.status, hops, final });
  } catch (e) {
    out.push({ ...l, status: 'error: ' + (e.cause?.code || e.message) });
  }
}
const q = [...targets];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (q.length) await check(q.shift());
  }),
);
fs.writeFileSync(path.join(ROOT, '.scrape/data/link-status.json'), JSON.stringify(out, null, 2));
for (const r of out.filter((r) => r.status !== 200 || r.hops?.length))
  console.log(r.status, r.href, r.hops?.join(' | ') || '', '| on', r.pages.length, 'pages');
