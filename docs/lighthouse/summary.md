# Lighthouse (mobile, throttled)

Run 2026-12-07 against `astro preview` (production build), median of 3 runs. Reports: `docs/lighthouse/*.report.html`.
TBT is the lab stand-in for INP (budget: INP under 200ms).

| Page | Perf | A11y | Best Pr. | SEO | LCP | CLS | TBT | FCP | Weight | Budget misses |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 1.29s | 0 | 78ms | 1.06s | 285 KB | none |
