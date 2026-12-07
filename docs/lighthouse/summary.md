# Lighthouse (mobile, throttled)

Run 2026-12-07 against `astro preview` (production build), median of 3 runs. Reports: `docs/lighthouse/*.report.html`.
TBT is the lab stand-in for INP (budget: INP under 200ms).

| Page | Perf | A11y | Best Pr. | SEO | LCP | CLS | TBT | FCP | Weight | Budget misses |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 1.29s | 0 | 0ms | 1.07s | 287 KB | none |
| `/botox-dysport/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 0ms | 1.06s | 208 KB | none |
| `/oncology/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 50ms | 1.06s | 193 KB | none |
| `/contact-us/` | 100 | 100 | 100 | 100 | 0.91s | 0 | 8ms | 0.91s | 149 KB | none |
