import { test, expect } from '@playwright/test';
import { stubThirdParties } from './helpers';

test.beforeEach(async ({ page }) => stubThirdParties(page));

test('desktop mega-menu opens with keyboard and closes with Escape', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop nav');
  await page.goto('/');
  const btn = page.locator('button[aria-controls="mega-treatments"]');
  await btn.focus();
  await page.keyboard.press('Enter');
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#mega-treatments')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await expect(btn).toBeFocused();
});

test('mobile menu opens as a dialog and closes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile nav');
  await page.goto('/');
  await page.locator('[data-menu-open]').click();
  const dialog = page.locator('dialog[data-menu]');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'Botox and Dysport' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('mobile Call / Book bar is present on phones', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/oncology/');
  await expect(page.locator('.mab a[href^="tel:"]')).toBeVisible();
  await expect(page.locator('.mab a[href="#contact-us"]')).toBeVisible();
});

test('FAQ accordion toggles', async ({ page }) => {
  await page.goto('/botox-dysport/');
  const item = page.locator('details.accordion__item').first();
  await item.locator('summary').click();
  await expect(item).toHaveAttribute('open', '');
});

test('concern chooser supports arrow keys', async ({ page }) => {
  await page.goto('/');
  const first = page.getByRole('tab', { name: 'Forehead lines' });
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Crow’s feet' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#concern-panel-crows')).toBeVisible();
});

test('Book Now loads the booking form only on interaction', async ({ page }) => {
  await page.goto('/juvederm/');
  await expect(page.locator('#contact-us iframe')).toHaveCount(0);
  await page.locator('#contact-us [data-jotform-load]').click();
  await expect(page.locator('#contact-us iframe')).toHaveAttribute(
    'src',
    /form\.jotform\.com\/221523844965058/,
  );
});

test('contact page uses the contact form, new patient page uses the intake form', async ({ page }) => {
  await page.goto('/contact-us/');
  await page.locator('[data-jf-load]').click();
  await expect(page.locator('iframe.jf__frame')).toHaveAttribute('src', /221523334950046/);
  await page.goto('/new-patient/');
  await page.locator('[data-jf-load]').click();
  await expect(page.locator('iframe.jf__frame')).toHaveAttribute('src', /220771622481049/);
});

test('reduced motion: nothing hidden, no WebGL, no smooth scroll', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForTimeout(800);
  const state = await page.evaluate(() => ({
    hidden: [...document.querySelectorAll('[data-reveal],[data-clip],[data-split],h1,h2')].filter(
      (e) => parseFloat(getComputedStyle(e).opacity) < 0.99,
    ).length,
    lenis: document.documentElement.classList.contains('lenis'),
    orb: document.querySelector('[data-hero-orb]')?.classList.contains('is-live'),
  }));
  expect(state).toEqual({ hidden: 0, lenis: false, orb: false });
});

test('blog topic filter and search narrow the list', async ({ page }) => {
  await page.goto('/blog/');
  await page.getByRole('button', { name: 'News' }).click();
  await expect(page.locator('.blog-card:visible')).toHaveCount(2);
  await page.getByRole('button', { name: 'All' }).click();
  await page.locator('#blog-q').fill('lip augmentation');
  // Full-text search (Pagefind): the list narrows and the lip guide is in it.
  await expect.poll(() => page.locator('.blog-card:visible').count(), { timeout: 10_000 }).toBeLessThan(11);
  await expect(page.locator('.blog-card:visible').filter({ hasText: 'Lip Augmentation' })).toHaveCount(1);
});
