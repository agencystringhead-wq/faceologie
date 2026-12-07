# Lighthouse (mobile, throttled)

Run 2026-12-07 against `astro preview` (production build), median of 3 runs. Reports: `docs/lighthouse/*.report.html`.
TBT is the lab stand-in for INP (budget: INP under 200ms).

| Page | Perf | A11y | Best Pr. | SEO | LCP | CLS | TBT | FCP | Weight | Budget misses |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 1.29s | 0 | 4ms | 1.07s | 292 KB | none |
| `/botox-dysport/` | 100 | 100 | 100 | 100 | 1.17s | 0 | 57ms | 1.17s | 214 KB | none |
| `/oncology/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 56ms | 1.06s | 198 KB | none |
| `/contact-us/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 7ms | 1.06s | 153 KB | none |
