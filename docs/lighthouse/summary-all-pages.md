# Lighthouse (mobile, throttled)

Run 2026-12-07 against `astro preview` (production build), median of 1 runs. Reports: `docs/lighthouse/*.report.html`.
TBT is the lab stand-in for INP (budget: INP under 200ms).

| Page | Perf | A11y | Best Pr. | SEO | LCP | CLS | TBT | FCP | Weight | Budget misses |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 1.37s | 0 | 0ms | 1.07s | 292 KB | none |
| `/blog/` | 100 | 100 | 100 | 100 | 1.66s | 0 | 0ms | 1.06s | 194 KB | none |
| `/botox-dysport/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 0ms | 1.06s | 214 KB | none |
| `/botox-in-dallas-what-to-expect-how-it-works-and-real-results/` | 100 | 100 | 100 | 100 | 1.44s | 0 | 0ms | 1.06s | 153 KB | none |
| `/botox-questions-to-ask-your-plastic-surgeon/` | 100 | 100 | 100 | 100 | 1.22s | 0 | 0ms | 1.06s | 157 KB | none |
| `/choosing-a-great-dallas-medical-spa/` | 100 | 100 | 100 | 100 | 1.36s | 0 | 0ms | 1.06s | 145 KB | none |
| `/complete-guide-to-lip-augmentation-and-enhancement-faq/` | 100 | 100 | 100 | 100 | 1.36s | 0 | 0ms | 1.06s | 164 KB | none |
| `/congratulations-on-your-2022-best-doctors-or-pediatric-specialist-win/` | 100 | 100 | 100 | 100 | 1.44s | 0 | 0ms | 1.06s | 193 KB | none |
| `/contact-us/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 0ms | 1.06s | 153 KB | none |
| `/dallas-botox-experts-botox-cost-surgeons-faqs-reviews-before-and-after-photos/` | 100 | 100 | 100 | 100 | 1.44s | 0 | 34ms | 1.06s | 195 KB | none |
| `/dermaplaning/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 0ms | 1.06s | 187 KB | none |
| `/faceologie-art-and-science-of-beauty/` | 100 | 100 | 100 | 100 | 1.28s | 0 | 0ms | 1.06s | 136 KB | none |
| `/how-to-get-more-out-of-your-botox-treatments/` | 100 | 100 | 100 | 100 | 1.36s | 0 | 0ms | 1.06s | 159 KB | none |
| `/juvederm/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 22ms | 1.06s | 217 KB | none |
| `/lisa-bauer-rma-featured-in-national-cosmetic-surgery-article/` | 100 | 98 | 100 | 100 | 1.74s | 0 | 0ms | 1.06s | 183 KB | accessibility |
| `/love-yourself-this-valentines-day/` | 100 | 100 | 100 | 100 | 1.44s | 0 | 20ms | 1.06s | 161 KB | none |
| `/new-patient/` | 100 | 100 | 100 | 100 | 0.91s | 0 | 0ms | 0.91s | 133 KB | none |
| `/oncology/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 0ms | 1.06s | 198 KB | none |
| `/oncology/1-on-1-makeup-consultations/` | 96 | 100 | 100 | 100 | 1.06s | 0 | 212ms | 1.06s | 138 KB | tbt |
| `/oncology/life-coaching-and-resources/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 90ms | 1.06s | 136 KB | none |
| `/oncology/makeup-and-skincare-post-chemotherapy/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 8ms | 1.06s | 133 KB | none |
| `/oncology/redness-rashes-and-breakouts/` | 99 | 100 | 100 | 100 | 1.28s | 0 | 114ms | 1.06s | 136 KB | none |
| `/oncology/wigs-after-chemotherapy/` | 98 | 100 | 100 | 100 | 1.13s | 0 | 167ms | 1.06s | 136 KB | none |
| `/privacy-policy/` | 100 | 100 | 100 | 100 | 1.11s | 0 | 6ms | 1.11s | 154 KB | none |
| `/products/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 0ms | 1.06s | 194 KB | none |
| `/prp-microneedling/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 0ms | 1.06s | 199 KB | none |
| `/sitemap/` | 100 | 100 | 100 | 100 | 1.59s | 0 | 0ms | 1.06s | 152 KB | none |
| `/summer-specials/` | 100 | 100 | 100 | 100 | 1.29s | 0 | 0ms | 1.06s | 175 KB | none |
| `/team/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 0ms | 1.06s | 164 KB | none |
| `/team/dr-fadi-constantine/` | 100 | 100 | 100 | 100 | 1.51s | 0 | 0ms | 1.06s | 146 KB | none |
| `/team/dr-jeff-krueger/` | 100 | 100 | 100 | 100 | 1.51s | 0 | 12ms | 1.06s | 145 KB | none |
| `/testimonial/` | 100 | 100 | 100 | 100 | 1.06s | 0 | 0ms | 1.06s | 128 KB | none |
