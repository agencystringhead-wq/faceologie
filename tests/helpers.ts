import fs from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';

const DIST = path.resolve('dist');

/** Every built HTML route, from the dist folder. */
export function routes(): string[] {
  const out: string[] = [];
  const walk = (d: string) => {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (f === 'index.html') out.push('/' + path.relative(DIST, d).split(path.sep).join('/'));
    }
  };
  walk(DIST);
  return out.map((r) => (r === '/' ? '/' : r + '/')).sort();
}

/** Stub third-party embeds so tests never call JotForm, Google Maps or GTM. */
export async function stubThirdParties(page: Page) {
  await page.route(
    /form\.jotform\.com|jotfor\.ms|google\.com\/maps|googletagmanager\.com|google-analytics\.com/,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<!doctype html><title>stub</title><p>stub</p>',
      }),
  );
}
