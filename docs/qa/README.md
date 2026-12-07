# QA results (Phase 6, 2026-12-07)

## How to run

```
npm run build          # astro build + Pagefind + /wp-content/uploads copy
npm run check:dist     # H1 / title / meta / alt / internal links on the static output
npm run schema:diff    # JSON-LD vs the live snapshot -> docs/schema-diff.md
npm run test:e2e       # Playwright against `wrangler pages dev dist` (Cloudflare emulation)
BASE_URL=https://<deployment>.pages.dev npx playwright test --project=chrome   # against a deployment
MSYS_NO_PATHCONV=1 npm run lighthouse -- / /botox-dysport/ /oncology/ /contact-us/   # mobile, median of 3
```

Third-party embeds (JotForm, Google Maps, GTM) are stubbed in tests, so the suite never calls them.

## Playwright

| Suite | What it checks |
|---|---|
| `tests/smoke.spec.ts` | Every built page: HTTP 200, exactly one H1, title, one meta description, canonical, one JSON-LD block, no console errors, no failed same-origin requests, no horizontal overflow (after scrolling through) |
| `tests/smoke.spec.ts` (axe) | WCAG 2.0/2.1/2.2 A + AA rules on every page, desktop Chrome and iPhone (WebKit) |
| `tests/links.spec.ts` | Every internal link on every page returns 200; every `#anchor` target exists |
| `tests/old-urls.spec.ts` | All 35 live sitemap URLs, known WordPress system URLs and no-trailing-slash variants end on a 200; all 184 old `/wp-content/uploads/` image URLs resolve; redirects are permanent |
| `tests/interactions.spec.ts` | Mega-menu keyboard + Escape, mobile menu dialog, mobile Call/Book bar, FAQ accordion, concern chooser arrow keys, booking/contact/new-patient forms load only on click (and the right JotForm IDs), reduced motion (nothing hidden, no WebGL, no Lenis), blog filter + Pagefind search |

**Result (local Cloudflare emulation):** 272 passed, 0 failed across Chrome, Edge, Safari (WebKit), iOS Safari (iPhone 15) and Android Chrome (Pixel 7). 123 skips are by design (crawl/old-URL tests run once in Chrome; axe on two engines; desktop/mobile-only interactions).

**Firefox:** Playwright's Firefox build can't start on this Windows machine ("side-by-side configuration is incorrect", an OS/runtime issue, not the site). The Firefox project runs in CI instead: `.github/workflows/qa.yml` runs the full suite, all six browsers, on Ubuntu for every pull request into `main`.

### Issues found and fixed in this phase

| Issue | Fix |
|---|---|
| iOS Safari: two oncology pages scrolled sideways (49 to 69px) because of long unbroken URLs in resource lists | Prose links wrap (`overflow-wrap: anywhere`) |
| Lisa Bauer post: heading order skipped from H1 to H3 | Heading normalisation is now relative to the shallowest heading used |
| Styleguide: contrast table's scroll area not keyboard-focusable | `tabindex="0"` + region label (the deliberately failing contrast samples are excluded from axe) |

## Lighthouse (mobile, throttled)

Every page: [docs/lighthouse/summary-all-pages.md](../lighthouse/summary-all-pages.md) (single run each).
Budget pages, median of 3: [docs/lighthouse/summary.md](../lighthouse/summary.md).

- 32 of 32 public pages: Accessibility 100, Best Practices 100, SEO 100 (the one 98 was the heading-order issue above, fixed and re-run: 100).
- Performance 100 on every page except the four emoji-heavy oncology sub-pages (96 to 99 single run). Their TBT varied between runs (1-on-1: 212ms single run, 124ms median of 3); the extra main-thread time is style/layout and rendering of the emoji in their headings. Still within the 95 budget.
- LCP 0.91s to 1.74s, CLS 0 everywhere, page weight 128 to 292 KB.

## Cloudflare Pages

- Project `faceologie` (Pages). Preview deployment of this branch: `https://phase-6-qa.faceologie.pages.dev` (branch alias, not production). `*.pages.dev` responds with `X-Robots-Tag: noindex, nofollow` (`public/_headers`).
- Production branch `main` has no deployment yet; the custom domain isn't attached. DNS untouched.
- Build settings for the Git-connected project: build `npm run build`, output `dist`, `NODE_VERSION=24` (Astro 7 requires Node 22.23.4 or newer, so the brief's `NODE_VERSION=20` would fail).

### Checks against the deployed preview (`https://phase-6-qa.faceologie.pages.dev`)

- Headers: `X-Robots-Tag: noindex, nofollow`, HSTS, `nosniff`, referrer policy; `/_astro/*` cached `immutable`.
- Redirects on real Cloudflare: `/feed/` → `/rss.xml`, `/category/blogs/` → `/blog/`, `/team/lisa-bauer/` → `/team/#lisa-bauer`, the carried-over Botox redirect, `/botox-dysport` → `/botox-dysport/` (308); unknown URLs return the branded 404.
- Playwright (Chrome + iOS Safari) against the deployment: 153 passed, 0 failed (incl. all old page URLs and 184 old image URLs).
- Lighthouse mobile, home, over the real CDN: Performance 100, Accessibility 100, Best Practices 100, LCP 1.51s, CLS 0, TBT 0. SEO reads 69 only because the preview deliberately sends `noindex` (`is-crawlable`); the custom domain doesn't get that header.
