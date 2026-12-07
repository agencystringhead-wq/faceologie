# Launch checklist: faceologie.com (WordPress on GoDaddy → Astro on Cloudflare Pages)

Owner: agency. Nothing in this repo touches DNS or the live WordPress site; every step below is manual.
Cut over on a Tuesday or Wednesday morning, when the team is in the office to answer calls and check the booking form if something looks off.

## 0. Inputs still needed from the client

| # | Item | Where it goes |
|---|---|---|
| 1 | GTM container ID (GA4 configured inside GTM) | Cloudflare Pages env var `PUBLIC_GTM_ID` (Production) |
| 2 | ~~Neighborhoods served~~ Done 2026-12-07: Lake Highlands, Preston Hollow, Lakewood | `src/data/site.json → serviceArea.neighborhoods` |
| 3 | `/category/blogs/`: keep or redirect (currently 301 → `/blog/`) | `public/_redirects` |
| 4 | Google Business Profile: exact address format and pin | `src/data/site.json` (address, `mapEmbedCenter` → schema `geo`) |
| 5 | Live Google rating (optional) | `src/config/features.ts → googleRating` + hero chip |
| 6 | Copy review list in `docs/content-notes.md` (guarantee wording, old phone number, 2022 specials) | content |
| 7 | Consented before/after photos (optional) | `FEATURES.results` |

## 1. Before cutover (no live impact)

- [ ] Push the repo to GitHub (`agencystringhead-wq/faceologie`), merge the phase PRs into `main`.
- [ ] Cloudflare Pages project `faceologie`: connect the GitHub repo, production branch `main`.
  - Build command: `npm run build`
  - Output directory: `dist`
  - Env vars: `NODE_VERSION=24` (Astro 7 needs ≥ 22.23.4; the brief's 20 won't build), `PUBLIC_GTM_ID=GTM-…`
- [ ] Open the `*.pages.dev` production URL and check: home, a treatment page, oncology, contact, a blog post, `/sitemap.xml`, `/robots.txt`. Pages.dev answers with `X-Robots-Tag: noindex` (see `public/_headers`); the custom domain won't.
- [ ] In GTM: set up the GA4 configuration tag (consent-aware), and GA4 event tags for `book_click`, `call_click`, `form_submit`, `book_form_open`. Use **GTM Preview** on the pages.dev URL to confirm the events fire after Accept, and that nothing fires after Decline. Confirm JotForm submissions send the `form_submit` message (adjust the listener in `Analytics.astro` if JotForm's message differs).
- [ ] JotForm: in each form's settings, confirm the form works embedded from the new domain (no domain restrictions) and that the thank-you page doesn't redirect to an old WordPress URL.
- [ ] Rich Results Test (search.google.com/test/rich-results) on the pages.dev URL for `/`, `/botox-dysport/`, `/oncology/`, `/team/dr-fadi-constantine/`, `/contact-us/`, one post: FAQPage, Breadcrumb, LocalBusiness detected with no errors.
- [ ] Lower the TTL on the GoDaddy DNS records for `faceologie.com` and `www` to 300 seconds, **24 hours before** cutover. Note the current A/CNAME values (needed for rollback).
- [ ] Back up WordPress (files + database) from GoDaddy, and keep the WordPress install running untouched until step 4.
- [ ] Note anything else on the domain: email MX records (Google Workspace/GoDaddy email?), SPF/DKIM/DMARC TXT records, any subdomains. **Don't change these.**

## 2. Cutover

Pick one of the two, depending on where DNS should live.

**Option A: keep DNS at GoDaddy (simplest)**
- [ ] Cloudflare Pages → Custom domains → add `faceologie.com` and `www.faceologie.com`. Cloudflare shows the CNAME target (`faceologie.pages.dev`).
- [ ] GoDaddy DNS: `www` CNAME → `faceologie.pages.dev`. The apex can't be a CNAME at GoDaddy, so forward the apex to `https://www.faceologie.com` (GoDaddy forwarding, 301) **or** use option B. Note: the site's canonical URLs are `https://faceologie.com/...` (no www); if the apex ends up as a redirect, change `site` in `astro.config.mjs` to `https://www.faceologie.com` and rebuild before cutover, so canonicals, sitemap and schema match.

**Option B: move DNS to Cloudflare (recommended, keeps the apex canonical)**
- [ ] Add `faceologie.com` as a zone in Cloudflare; import all existing records; check MX/TXT/subdomains came across exactly.
- [ ] At GoDaddy, change the nameservers to the two Cloudflare nameservers. Propagation: minutes to a few hours.
- [ ] Cloudflare Pages → Custom domains → add `faceologie.com` (apex, CNAME flattening) and `www.faceologie.com`; add a redirect rule `www` → apex (301).
- [ ] SSL/TLS mode: Full (strict). Always Use HTTPS: on.

## 3. Right after cutover (same day)

- [ ] `https://faceologie.com/` serves the new site (check the response headers show Cloudflare; view source shows Astro, not WordPress).
- [ ] Run the old-URL check against production: `BASE_URL=https://faceologie.com npx playwright test tests/old-urls.spec.ts --project=chrome` (zero non-200 endings expected).
- [ ] Spot-check on a real iPhone and Android phone: hero, menu, Call button dials, Book opens the form, a form submission reaches the practice inbox.
- [ ] **Search Console** (Domain property `faceologie.com`): resubmit `https://faceologie.com/sitemap.xml`; remove the old AIOSEO child sitemaps from the Sitemaps list; use URL Inspection → Request indexing on the home page and the four treatment pages.
- [ ] **Google Business Profile**: website field is `https://faceologie.com/` (no tracking parameters needed); appointment link (if used) points to `https://faceologie.com/contact-us/`; NAP matches the site exactly.
- [ ] GA4 Realtime shows visits once you've accepted the banner yourself.
- [ ] Update any other listings that point to old URLs only if they 404 (they shouldn't: every old URL resolves).

## 4. First two weeks

- [ ] Search Console → Pages: watch for new "Not found (404)" or "Redirect error" entries; add rules to `public/_redirects` for any real old URL that shows up.
- [ ] Search Console → Enhancements: FAQ, Breadcrumbs, valid with no errors.
- [ ] Core Web Vitals (field data takes ~28 days to populate).
- [ ] After 14 days with no issues: cancel or downgrade the GoDaddy WordPress hosting **after** taking a final backup. Keep the domain registration and email untouched.

## Rollback plan

Rollback is a DNS change; the WordPress site stays running on GoDaddy until step 4, so it's always there to go back to.

- **Option A (DNS at GoDaddy):** put the `www` CNAME / apex A records back to the values noted in step 1. With TTL at 300 seconds, most visitors see WordPress again within ~5 to 15 minutes.
- **Option B (DNS at Cloudflare):** in the Cloudflare zone, point `faceologie.com` and `www` back at the GoDaddy hosting IP (A record, proxy off) and remove the Pages custom domain; or, slower, switch the nameservers back to GoDaddy's.
- A bad deploy (not a DNS problem): Cloudflare Pages → Deployments → pick the last good deployment → **Rollback to this deployment** (instant).
- After a DNS rollback, resubmit the old WordPress sitemap in Search Console only if the rollback lasts more than a day.

## Verification already done (Phase 6)

See `docs/qa/README.md` for the full results: Playwright smoke, accessibility (axe, WCAG 2.2 AA), link, old-URL and interaction tests on Chrome, Edge, Safari, iOS Safari and Android Chrome; Lighthouse mobile on every page.
