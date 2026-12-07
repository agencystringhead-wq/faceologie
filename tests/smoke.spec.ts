import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { routes, stubThirdParties } from './helpers';

const ALL = routes();

for (const route of ALL) {
  test.describe(route, () => {
    test('loads clean: 200, one H1, title, description, no console errors, no overflow', async ({ page }) => {
      await stubThirdParties(page);
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      const failed: string[] = [];
      const origin = new URL(test.info().project.use.baseURL!).origin;
      page.on('response', (r) => {
        if (new URL(r.url()).origin === origin && r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
      });

      const res = await page.goto(route, { waitUntil: 'load' });
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      expect((await page.title()).trim().length).toBeGreaterThan(10);
      await expect(page.locator('meta[name="description"]')).toHaveCount(1);
      expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
      if (route !== '/styleguide/') {
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          'href',
          `https://faceologie.com${route}`,
        );
        expect(await page.locator('script[type="application/ld+json"]').count()).toBe(1);
      }
      // Scroll through so lazy images and reveals run, then check for layout overflow.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 40));
        }
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, 'horizontal overflow (px)').toBeLessThanOrEqual(1);
      expect(errors, 'console errors').toEqual([]);
      expect(failed, 'failed same-origin requests').toEqual([]);
    });

    test('accessibility: no axe violations (WCAG 2.2 AA)', async ({ page }, info) => {
      test.slow(); // axe on WebKit under parallel load can exceed the default timeout
      test.skip(
        !['chrome', 'ios-safari'].includes(info.project.name),
        'axe runs on one desktop and one mobile engine',
      );
      await stubThirdParties(page);
      await page.emulateMedia({ reducedMotion: 'reduce' }); // everything visible, no mid-animation states
      await page.goto(route);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        // Styleguide contrast table deliberately shows failing reference pairs as samples.
        .exclude('[data-contrast-sample]')
        .analyze();
      const summary = results.violations.map(
        (v) =>
          `${v.id} (${v.nodes.length}): ${v.nodes
            .slice(0, 3)
            .map((n) => n.target.join(' '))
            .join(' | ')}`,
      );
      expect(summary).toEqual([]);
    });
  });
}
