import { test, expect } from '@playwright/test';
import { routes } from './helpers';

test('every internal link and anchor resolves', async ({ page, request }, info) => {
  test.skip(info.project.name !== 'chrome', 'link crawl runs once');
  test.setTimeout(240_000);
  const hrefs = new Map<string, string>(); // href -> first page it appeared on
  const anchors: { page: string; id: string }[] = [];
  for (const r of routes()) {
    await page.goto(r);
    const found = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')!));
    for (const h of found) {
      if (h.startsWith('/') && !h.startsWith('//')) {
        const [p, hash] = h.split('#');
        if (!hrefs.has(p || r)) hrefs.set(p || r, r);
        if (hash) anchors.push({ page: p || r, id: hash });
      }
    }
  }
  const broken: string[] = [];
  for (const [h, from] of hrefs) {
    const res = await request.get(h);
    if (res.status() !== 200) broken.push(`${res.status()} ${h} (linked from ${from})`);
  }
  for (const a of anchors) {
    await page.goto(a.page);
    if ((await page.locator(`[id="${a.id}"]`).count()) === 0) broken.push(`missing #${a.id} on ${a.page}`);
  }
  expect(broken).toEqual([]);
});
