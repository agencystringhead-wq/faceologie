# SEO, schema, redirects and analytics (Phase 5)

## What each page ships

- `<title>` and one meta description: the AIOSEO values from October 2026, unchanged (`src/content/**` frontmatter).
- Canonical (absolute, trailing slash), Open Graph (`og:type` article on posts, with published/modified times), Twitter `summary_large_image`.
- OG image per page: `/og/<slug>.png`, 1200×630, built by `src/pages/og/[slug].png.ts` (Satori + Resvg, brand style).
- One JSON-LD `@graph` (`src/lib/schema.ts`), built from the live snapshot of the same URL so no field is lost. Diff: [schema-diff.md](schema-diff.md) (0 fields dropped on 32 pages; FAQ questions identical on all 18 FAQ pages).

## Site files

| File | Notes |
|---|---|
| `/sitemap.xml` | Single urlset at the URL Search Console already has. Pages + posts only (no attachments, archives, styleguide) |
| `/robots.txt` | Allows everything except `/styleguide/`; points at the sitemap |
| `/llms.txt` | Practice summary for AI assistants: NAP, hours, team, treatments, oncology pages, posts |
| `/rss.xml` | Blog feed (old `/feed/` redirects here) |
| `/_redirects` | Cloudflare Pages 301s, see below |
| `/wp-content/uploads/...` | All 164 original uploads plus the 20 resized variants the live pages used, so image backlinks and Google Images keep working |
| `/404.html` | Branded 404 with links to the main pages |

## Redirects (`public/_redirects`)

Every live page and post keeps its exact URL, so redirects only cover non-content WordPress URLs. All 42 known old URLs resolve (34 build directly, 8 redirect).

- `/botox-benefits-results-and-questions-to-ask-from-your-doctors/` → `/botox-questions-to-ask-your-plastic-surgeon/` (carried over)
- `/team/lisa-bauer/` → `/team/#lisa-bauer`
- `/category/*` (including `/category/blogs/`, decided 2026-12-07), `/tag/*`, `/blog/page/*` → `/blog/`
- `/author/*` → `/team/`
- `/feed/`, `/sitemap.rss` → `/rss.xml`; old sitemap index/child URLs → `/sitemap.xml`
- `/wp-admin/*`, `/wp-login.php`, `/xmlrpc.php`, `/wp-json/*` → `/`

## Analytics

- Set `PUBLIC_GTM_ID` in Cloudflare Pages (see `.env.example`). Without it the site ships no tracking and no banner.
- Consent banner, Google Consent Mode v2 (all denied by default). GTM loads only after Accept, in a Partytown web worker.
- GA4 is configured inside GTM (TODO(client): GTM container and GA4 property).
- dataLayer events: `book_click`, `call_click`, `directions_click`, `reviews_click`, `email_click`, `book_form_open`, `book_form_loaded`, `contact_form_open`, `new_patient_form_open`, `form_submit` (JotForm postMessage; confirm in GTM Preview), `page_view` on View Transition navigations.

## Local search

`src/components/booking/ServiceArea.astro` lists the neighborhoods the client confirmed (Lake Highlands, Preston Hollow, Lakewood) on `/contact-us/` and in the footer, and they're added to the business schema's `areaServed` next to Dallas. No neighborhood doorway pages.

## Open items

- `geo` uses the Google Maps embed coordinates (32.882249, -96.760854). Confirm against the Google Business Profile pin.
- Street address in schema now matches the site ("Suite 206"). Confirm it matches the GBP listing exactly.
- No `aggregateRating`: add only once the live Google rating is confirmed and shown on the page.
