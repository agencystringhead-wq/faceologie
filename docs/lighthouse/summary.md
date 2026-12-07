# Lighthouse (mobile, throttled)

Run 2026-12-07 against `astro preview` (production build), median of 3 runs. Reports: `docs/lighthouse/*.report.html`.
TBT is the lab stand-in for INP (budget: INP under 200ms).

| Page | Perf | A11y | Best Pr. | SEO | LCP | CLS | TBT | FCP | Weight | Budget misses |
|---|---|---|---|---|---|---|---|---|---|---|
| `/oncology/1-on-1-makeup-consultations/` | 99 | 100 | 100 | 100 | 1.06s | 0 | 124ms | 1.06s | 138 KB | none |
| `/lisa-bauer-rma-featured-in-national-cosmetic-surgery-article/` | 100 | 100 | 100 | 100 | 1.74s | 0 | 4ms | 1.06s | 183 KB | none |
