# Content notes (Phase 4)

How the live copy was carried into the new templates. Source of truth stays `src/content/**` (the Phase 1 scrape); cleanup happens at build time in `src/lib/clean-content.mjs`, so the original wording is always recoverable.

## Removed or moved (not reworded)

| What | Where | Why |
|---|---|---|
| Breadcrumb text, header "Book Now", Divi CTA buttons ("BOOK NOW", "LEARN MORE"...) | all pages | The new layout has its own breadcrumbs, glass booking chip and shared booking block |
| Repeated end-of-page block (testimonial, team links, directions, logos, booking form) | all pages | Replaced by the shared booking block and footer |
| "REAL RESULTS" before/after galleries, plus before/after images on PRP (hair regeneration case study), products (chemical peel pigmentation), the Botox FAQ and the Dallas Botox Experts post | treatment pages, products, 1 post | Behind `FEATURES.results` until the client confirms consent (audit TODO #5). Their captions ("Real patient. Results may vary.", "Hair regeneration with PRP 3 treatments") went with them |
| Decorative Divi backgrounds (bg1, img4/5, separators) | various | Not content |
| WordPress sidebar widgets (Recent Posts / Comments) and a duplicated block | blog posts | Theme chrome |
| On-page Q&As | treatment, oncology and doctor pages | Shown as section headings (treatment template) or in the FAQ accordion. Every question stays visible, so the FAQPage schema can list exactly what's on the page |
| Treatment pages: each live question placed in a template slot (what it is, how it works, before/during/after) | 4 treatment pages | Mapping in `src/data/treatment-pages.ts`. Question text is verbatim |

## Wording changes

| Change | Where | Reason |
|---|---|---|
| "Botox®®" → "Botox®", "Dysport®?" → "Dysport®", "RESTYALNE" → "RESTYLANE" | Botox page, team page | Typos |
| Em dashes → commas | everywhere | Copy style rule |
| "(214)-739-5760" → "(469) 949-4293" | /choosing-a-great-dallas-medical-spa/ | NAP must match everywhere. **Please confirm** the old number wasn't intentional |
| /new-patient/ gets an H1 ("New Patient Information") and an intro line taken from its old meta description | /new-patient/ | The brief asks for a proper H1; the live page has none |
| Internal links made relative with trailing slashes; `/team/#dr-rueger` → `/team/#dr-jeff-krueger` (old anchor still works) | everywhere | Avoids 301 hops and the typo |
| Table header rows marked as `<th scope="col">` | 5 oncology tables | Accessibility. Cell text, rows, columns and links unchanged (verified against the scrape: identical) |
| Blog topic filters (Botox, Fillers and lips, About Faceologie, News, Specials) | /blog/ | The live categories ("Blogs", "Uncategorized") don't describe anything. Mapping in `src/data/blog-topics.ts` |

## Copy to review with the client (left as is)

The brief bans outcome guarantees and unsupported claims, and it also says to keep the existing copy. These phrases are on the live site today:

| Phrase | Page |
|---|---|
| "Will practically eliminate lines and wrinkles on the forehead" | /botox-dysport/ |
| "we guarantee that you'll leave FACEOLOGIE feeling renewed", "We guarantee you won't regret it" | /love-yourself-this-valentines-day/ |
| "guarantee" (in the context of choosing a spa) | /choosing-a-great-dallas-medical-spa/ |
| "clinically proven to stimulate the hair follicles" | /team/ (Lisa Bauer's bio) |
| "proven to reduce micro-inflammation" (Xtresé) | /products/ |
| "has helped countless patients" | /botox-in-dallas-what-to-expect-how-it-works-and-real-results/ |
| Unsourced percentage tables (the wig confidence table stays exactly as is per the brief) | 4 oncology pages |
| 2022 prices | /summer-specials/ |
