# Faceologie.com: Phase 1 audit

Snapshot taken **2026-12-07** from the live WordPress + Divi site (AIOSEO Pro 5.0.6.2, WP Rocket lazy-load).
Everything below was read from the live HTML; nothing here is invented. Items needing the client are marked `TODO(client)`.

**Where things live**

| What | Path |
|---|---|
| Page content (one Markdown file per page, frontmatter = meta, H1, FAQs, images) | `src/content/pages/**.md` |
| Blog posts (11) | `src/content/blog/*.md` |
| Site-wide facts (NAP, hours, nav, footer, disclaimer, credit, form IDs) | `src/data/site.json` |
| Original images (164 files, 15.0 MB, unresized originals) | `src/assets/wp/<yyyy>/<mm>/` |
| Live JSON-LD, one file per URL | `docs/schema-snapshot/*.json` |
| Machine-readable inventory, image list, link status | `.scrape/data/*.json` |
| Re-run the scrape | `node scripts/scrape/extract.mjs`, `download-images.mjs`, `check-links.mjs` |

Raw HTML snapshots are in `.scrape/html/` (git-ignored, 9.7 MB).

Body copy is kept verbatim. Two placeholders were added during conversion: `{{BOOKING_FORM}}` marks where the shared JotForm booking block sat, and Divi tables are kept as raw HTML inside the Markdown so the oncology tables survive byte-for-byte.

---

## 1. URL inventory

`/sitemap.xml` is an AIOSEO index of four child sitemaps (post, page, category, post_tag). 35 URLs total, all return **200**.

**Every URL in the brief is in the sitemap. The sitemap has these extra URLs the brief's list doesn't name:**

| URL | What it is | Plan |
|---|---|---|
| 11 blog posts (listed in section 2) | Covered by "/blog/ (and every post)" | Port all, same slugs at the root |
| `/category/blogs/` | Category archive, no H1 | Port as `/category/blogs/` (keeps equity) or 301 to `/blog/`. Your call, see Questions |
| `/category/uncategorized/` | Category archive, no H1 | 301 to `/blog/` |
| `/tag/botox-treatments/` | Tag archive, 1 post | 301 to `/blog/` |

Not in any sitemap but live: `/feed/` (RSS, 200) and `/sitemap.rss`. `robots.txt` also lists `news-sitemap.xml` and `video-sitemap.xml`, both empty.

**Existing redirects found**

- `/botox-benefits-results-and-questions-to-ask-from-your-doctors/` → 301 → `/botox-questions-to-ask-your-plastic-surgeon/` (carry over, as briefed)
- `/team/lisa-bauer/` → 301 → `/lisa-bauer-rma-featured-in-national-cosmetic-surgery-article/`. This is WordPress's automatic "guess the slug" redirect, not a deliberate rule. It's a sensible URL for a Lisa Bauer profile, so worth considering in Phase 4.
- `/sitemap.xml` is served directly; `/wp-sitemap.xml` 302s to it.

**Treatment with no page:** the home page announces "NEW SERVICE: We are now performing facial lymphatic drainage massage", but there's no URL for it (`/lymphatic-drainage/` and `/facial-lymphatic-drainage/` are 404) and it's not in the live `availableService` schema. The brief lists it in the treatments grid. `TODO(client)`: confirm whether to add a page (new URL) or show it as a card that links to Contact.

---

## 2. Current meta, H1 and FAQs per URL

Titles and descriptions below are the AIOSEO values (the ones rewritten in October). These are what we port.

| # | URL | Type | Meta title | Meta description (first) | Len | H1 | FAQs | JotForm |
|---|---|---|---|---|---|---|---|---|
| 1 | `/category/uncategorized/` | archive | Uncategorized - Faceologie | Botox® injections can help you look and feel younger by reversing these signs of ageing. About every six months, you'll need to get these injections again to keep the results. | 175 | **MISSING** | 0 | – |
| 2 | `/category/blogs/` | archive | Blogs - Faceologie | Botox costs about $22 per unit, but this can change. So, if you need 25 units to treat forehead lines and they cost $22 each, the total cost would be around $550. | 162 | **MISSING** | 0 | – |
| 3 | `/` | page | Faceologie | Dallas Medical Spa & Skin Spa | Dallas medical spa backed by two board-certified plastic surgeons. Botox, Dysport, Juvederm, PRP microneedling, dermaplaning and oncology skin care. | 148 | Dallas Medical Spa & Skin Spa | 6 | 221523844965058 |
| 4 | `/testimonial/` | page | Patient Testimonials | Faceologie Dallas Medical Spa | Read what patients say about their care with Dr. Constantine, Dr. Krueger and the Faceologie team at our Dallas medical spa and plastic surgery practice. | 153 | Testimonial | 0 | – |
| 5 | `/sitemap/` | page | Sitemap | Faceologie Dallas Medical Spa | Browse every page on the Faceologie website, from injectables and PRP microneedling to oncology skin care, our team and the latest blog posts. | 142 | Sitemap | 0 | – |
| 6 | `/oncology/life-coaching-and-resources/` | page | Life Coaching & Support Resources | Faceologie Dallas | Faceologie in Dallas points cancer patients to trusted Texas life coaching, therapy and support resources for the emotional side of treatment. | 142 | Life Coaching Referrals for Cancer Patients in Dallas 🌟 | 3 | 221523844965058 |
| 7 | `/oncology/1-on-1-makeup-consultations/` | page | 1-on-1 Makeup Lessons for Cancer Patients | Faceologie | Private makeup lessons in Dallas for patients during and after cancer treatment, covering brows, lashes and coverage techniques you can use at home. | 148 | 1-on-1 Makeup Consultations at Faceologie 💄✨ | 3 | 221523844965058 |
| 8 | `/oncology/redness-rashes-and-breakouts/` | page | Redness & Rash Care for Cancer Patients | Faceologie | Calming skin care and expert makeup coverage for redness, rashes and breakouts caused by chemotherapy and radiation, at Faceologie in Dallas. | 141 | Redness, Rashes and Breakouts | 3 | 221523844965058 |
| 9 | `/oncology/makeup-and-skincare-post-chemotherapy/` | page | Makeup & Skin Care After Chemo | Faceologie Dallas | Gentle makeup and skin care treatments for cancer and chemotherapy patients in Dallas, designed to ease sensitivity and help you feel like yourself. | 148 | Makeup and Skincare Treatments for Cancer and Chemo Patients | 4 | 221523844965058 |
| 10 | `/new-patient/` | page | New Patient Information | Faceologie Dallas Med Spa | New to Faceologie? Find the patient information form and what to expect before your first visit to our Dallas medical spa on Walnut Hill Lane. | 142 | **MISSING** | 0 | 220771622481049 |
| 11 | `/dermaplaning/` | page | Dermaplaning in Dallas | Smooth, Glowing Skin | Faceologie | Dermaplaning at Faceologie in Dallas gently removes dead skin and peach fuzz for a brighter, smoother complexion and better skin care absorption. | 145 | Dermaplaning | 6 | 221523844965058 |
| 12 | `/botox-dysport/` | page | Botox & Dysport in Dallas | Expert Injectors | Faceologie | Botox and Dysport in Dallas for frown lines, crow's feet and forehead lines. Natural results from injectors supported by board-certified plastic surgeons. | 154 | Botox® & Dysport® | 9 | 221523844965058 |
| 13 | `/oncology/wigs-after-chemotherapy/` | page | Custom Wigs & Wigs After Chemo in Dallas | Faceologie | Find custom wigs and wigs after chemotherapy in Dallas. Faceologie helps cancer patients choose comfortable wigs and connects you with trusted DFW wig makers. | 158 | Wigs After Chemotherapy | 7 | 221523844965058 |
| 14 | `/contact-us/` | page | Contact Faceologie | Book a Visit | Dallas Medical Spa | Book a consultation at Faceologie, 8220 Walnut Hill Lane, Suite 206, Dallas, TX 75231. Call (469) 949-4293, open Monday to Friday from 8 am to 4 pm. | 148 | Contact Faceologie in Dallas | 5 | 221523334950046 |
| 15 | `/products/` | page | Medical-Grade Skin Care Products | Faceologie Dallas | Shop medical-grade skin care at Faceologie in Dallas. Our team helps you pick products that suit your skin type and support your in-office treatments. | 150 | Products | 0 | 221523844965058 |
| 16 | `/prp-microneedling/` | page | PRP Microneedling in Dallas | SkinPen | Faceologie | SkinPen microneedling with optional PRP in Dallas to soften acne scars, fine lines and large pores and boost collagen. Book your visit at Faceologie. | 149 | PRP Microneedling (SkinPen) | 11 | 221523844965058 |
| 17 | `/juvederm/` | page | Juvéderm Fillers in Dallas | Lips & Wrinkles | Faceologie | Juvéderm filler in Dallas for fuller lips, softer smile lines and restored volume. Natural-looking results from a team led by board-certified surgeons. | 151 | Juvéderm® | 11 | 221523844965058 |
| 18 | `/blog/` | page | Blog | Skin Care & Injectable Tips | Faceologie Dallas | Tips on Botox, fillers, skin care and recovery from the Faceologie team, a Dallas medical spa supported by two board-certified plastic surgeons. | 144 | Blog | 0 | – |
| 19 | `/team/` | page | Our Team | Board-Certified Plastic Surgeons | Faceologie | Meet Dr. Fadi Constantine, Dr. Jeff Krueger and clinical injector Lisa Bauer, RMA, the team behind Faceologie's natural-looking results in Dallas. | 146 | Team | 0 | 221523844965058 |
| 20 | `/privacy-policy/` | page | Privacy Policy | Faceologie | Read how Faceologie, a Dallas medical spa, collects, uses and protects the personal information you share through our website and at our practice. | 146 | Privacy Policy | 0 | – |
| 21 | `/oncology/` | page | Oncology Skin Care & Beauty for Cancer Patients | Dallas | Oncology-safe facials, makeup and brow help, wig guidance and support for chemotherapy and cancer patients in Dallas, from Faceologie's trained team. | 149 | Oncology Beauty & Wellness Care in Dallas | 5 | 221523844965058 |
| 22 | `/team/dr-fadi-constantine/` | page | Dr. Fadi Constantine | Plastic Surgeon in Dallas, TX | Dr. Fadi Constantine is a Dallas-native board-certified plastic surgeon trained at UT Southwestern and Manhattan Eye, Ear & Throat Hospital in New York. | 152 | Dr. Fadi Constantine | 5 | 221523844965058 |
| 23 | `/team/dr-jeff-krueger/` | page | Dr. Jeff Krueger | Board-Certified Plastic Surgeon Dallas | Dr. Jeff Krueger is a Texas-native board-certified plastic surgeon trained at UT Southwestern, focused on breast and body surgery and breast reconstruction. | 156 | Dr. Jeff Krueger | 5 | 221523844965058 |
| 24 | `/love-yourself-this-valentines-day/` | post | Love Yourself This Valentine's Day | Faceologie Dallas | Treat yourself this Valentine's Day with skin care and injectable treatments at Faceologie in Dallas, and give your own skin a little love too. | 143 | Love Yourself This Valentine’s Day | 0 | – |
| 25 | `/congratulations-on-your-2022-best-doctors-or-pediatric-specialist-win/` | post | D Magazine 2022 Best Doctors Recognition | Faceologie | Faceologie celebrates recognition in D Magazine's 2022 Best Doctors list, which honors physicians who care for patients across the Dallas area. | 143 | Congratulations on Your 2022 Best Doctors or Pediatric Specialist Win! | 0 | – |
| 26 | `/botox-questions-to-ask-your-plastic-surgeon/` | post | Botox Questions to Ask Your Plastic Surgeon | Faceologie | Thinking about Botox? Here are the questions to ask your plastic surgeon about safety, results, cost and recovery before your first treatment. | 142 | Botox: Questions to Ask Your Plastic Surgeon? | 0 | – |
| 27 | `/how-to-get-more-out-of-your-botox-treatments/` | post | How to Make Your Botox Results Last Longer | Faceologie | Simple ways to get more from your Botox treatments, from aftercare and daily skin care to timing your touch-ups, shared by the Faceologie team. | 143 | How to Get More Out of Your Botox Treatments? | 0 | – |
| 28 | `/botox-in-dallas-what-to-expect-how-it-works-and-real-results/` | post | Botox in Dallas: What to Expect & Real Results | Faceologie | How Botox works, where it can be used, how long results last and what to expect at your appointment with the Faceologie team in Dallas, Texas. | 142 | Botox in Dallas: What to Expect, How It Works, and Real Results | 5 | – |
| 29 | `/summer-specials/` | post | Summer Specials on PRP Microneedling | Faceologie Dallas | Seasonal savings on facial microneedling with PRP and hair regeneration packages at Faceologie, a Dallas medical spa. Ask about our current offers. | 147 | Summer Specials! | 0 | – |
| 30 | `/dallas-botox-experts-botox-cost-surgeons-faqs-reviews-before-and-after-photos/` | post | Dallas Botox: Cost, Surgeons, FAQs & Results | Faceologie | Everything to know about Botox in Dallas: what it treats, what affects cost, common patient questions and the results to expect from the Faceologie team. | 153 | DALLAS BOTOX EXPERTS – Botox Cost, Surgeons, FAQ’s, Reviews, Before and After Photos | 10 | – |
| 31 | `/lisa-bauer-rma-featured-in-national-cosmetic-surgery-article/` | post | Lisa Bauer, RMA Featured in National Article | Faceologie | Faceologie clinical injector Lisa Bauer, RMA, was featured in a national cosmetic surgery article about achieving younger, rejuvenated skin. | 140 | Lisa Bauer RMA Featured In National Cosmetic Surgery Article | 0 | – |
| 32 | `/complete-guide-to-lip-augmentation-and-enhancement-faq/` | post | Lip Augmentation Guide & FAQ | Faceologie Dallas | Answers to common lip augmentation questions: how lip fillers work, which products are used, what the procedure is like and how long results last. | 146 | Complete Guide to Lip Augmentation and Enhancement (FAQ) | 5 | – |
| 33 | `/faceologie-art-and-science-of-beauty/` | post | Faceologie: The Art and Science of Beauty in Dallas | Learn how Faceologie, a Dallas medical spa backed by board-certified plastic surgeons, restores and revitalizes skin with injectables and skin care. | 148 | Faceologie – Art and Science of Beauty | 0 | – |
| 34 | `/choosing-a-great-dallas-medical-spa/` | post | How to Choose a Great Dallas Medical Spa | Faceologie | What to look for when choosing a Dallas medical spa, from physician oversight and injector training to the treatments offered and patient reviews. | 146 | Choosing A Great Dallas Medical Spa | 5 | – |
| 35 | `/tag/botox-treatments/` | archive | Botox Treatments - Faceologie | Botox® injections can help you look and feel younger by reversing these signs of ageing. About every six months, you'll need to get these injections again to keep the results. | 175 | **MISSING** | 0 | – |

### 2a. Duplicate meta descriptions (live bug)

21 URLs print **two** `<meta name="description">` tags: the AIOSEO one (above) plus an older one from the theme. Google may pick either. The new build emits one tag per page, the AIOSEO value. The legacy values, for reference:

| URL | Second (legacy) meta description |
|---|---|
| `/` | Looking for Medical & Skin Spa in Dallas? Trust the FACEOLOGIE staff to combine science and art to create a beautiful and natural YOU. |
| `/testimonial/` | Check out the Testimonial for Dallas Medical & Skin Spa Faceologie #1 MediSpa 2024. |
| `/sitemap/` | Check out the sitemap for Dallas #1 MediSpa 2022 Faceologie. Contact us for more details. |
| `/new-patient/` | This is our complete new patient intake paperwork - please fill out all sections (Basic Info, HIPAA, Medical Info, Responsible Party) and submit the form to our team. |
| `/dermaplaning/` | Dermaplaning is a cosmetic treatment that involves using a blade to shave the dead layer of skin and thin hairs from your face. |
| `/botox-dysport/` | BOTOX® and Dysport® are an injectable treatment that can improve the appearance of wrinkles on the face. Contact Dallas Medical & Skin Spa today. |
| `/contact-us/` | Looking for Dallas Medical & Skin Spa? Contact Faceologie today for more details. |
| `/products/` | To keep your skin looking its very best at all times, maintenance must be an important consideration. By using the best products out there, you can make sure that your skin is able to shine to its full potential. |
| `/prp-microneedling/` | The PRP in PRP microneedling stands for “platelet-rich plasma”. This process is one whereby a device with tiny needles is placed against the skin to prick it repeatedly. |
| `/juvederm/` | Juvéderm® is the name of a family of hyaluronic acid dermal fillers which can be used to fill and plump up various parts of the face. |
| `/blog/` | Check out the latest blog about Faceologie, Dallas Favorite Medical & Skin Spa. Stay tune. |
| `/team/` | We know that you deserve only the very best care available.That’s why our team at Faceologie is supported by two board-certified plastic surgeons.Let’s meet the team. |
| `/privacy-policy/` | Constantine Plastic Surgery and its employees will not collect any personal information from you that you do not volunteer, and we are the sole owner of all information collected on this site. |
| `/oncology/` | Faceologie is a medical spa, but besides the expected cosmetic and dermatological care, we also offer care for oncology and patients post-chemotherapy. |
| `/congratulations-on-your-2022-best-doctors-or-pediatric-specialist-win/` | Congratulations on being named one of D Magazine’s 2022 Best Doctors or Pediatric Specialists! |
| `/botox-questions-to-ask-your-plastic-surgeon/` | Botox is produced by injecting a neurotoxin known as botulinum toxin into the muscles. In order for it to be effective |
| `/how-to-get-more-out-of-your-botox-treatments/` | Botox® injections can help you look and feel younger by reversing these signs of ageing. About every six months, you'll need to get these injections again to keep the results. |
| `/botox-in-dallas-what-to-expect-how-it-works-and-real-results/` | Botox can be used in some surprising ways besides treating and preventing brow lines, frown lines, crow's feet, and other lines and wrinkles. |
| `/summer-specials/` | Our 2022 Summer VIP Specials - Dallas #1 Medical Spa |
| `/dallas-botox-experts-botox-cost-surgeons-faqs-reviews-before-and-after-photos/` | Botox costs about $22 per unit, but this can change. So, if you need 25 units to treat forehead lines and they cost $22 each, the total cost would be around $550. |
| `/complete-guide-to-lip-augmentation-and-enhancement-faq/` | Lip augmentation and lip enhancement are essentially two words that refer to the same process. This process involves adding fillers to the lips in order to increase their size or modify their shape. |

### 2b. Heading problems

- `/new-patient/` has **no H1** and almost no text (the page is just JotForm 220771622481049). Planned fix from the brief: add a proper H1.
- The three archive URLs have no H1.
- All other pages have exactly one H1.
- Home's "Meet The Faceologie Team" card for Dr. Krueger links to `/team/#dr-rueger` (typo in the anchor id on /team/ too). New build will use `#dr-jeff-krueger`, and we'll keep an element with `id="dr-rueger"` so old deep links still land.

### 2c. FAQs

On-page FAQs were extracted for 18 URLs (stored in each file's `faqs:` frontmatter). For every one of them, the questions in the live `FAQPage` schema match questions visible on the page (no schema-only questions). On 13 of those pages the Q&As aren't grouped under an FAQ heading; they're spread across Divi modules as H4s. Phase 4 should gather them into a proper accordion.

---

## 3. Live schema snapshot

Every URL carries one AIOSEO `@graph`. Full JSON per URL is in `docs/schema-snapshot/`. Types per URL (leaf types like `PostalAddress`, `Question`, `ListItem` omitted):

| URL | Schema types (live) |
|---|---|
| `/category/uncategorized/` | BreadcrumbList, CollectionPage, MedicalBusiness, MedicalProcedure, Service, Organization, WebSite |
| `/category/blogs/` | BreadcrumbList, CollectionPage, MedicalBusiness, MedicalProcedure, Service, Organization, WebSite |
| `/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, Organization, Person, WebPage, WebSite |
| `/testimonial/` | BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/sitemap/` | BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/oncology/life-coaching-and-resources/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, MedicalWebPage, Organization, WebSite |
| `/oncology/1-on-1-makeup-consultations/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, MedicalWebPage, Organization, WebSite |
| `/oncology/redness-rashes-and-breakouts/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, MedicalWebPage, Organization, WebSite |
| `/oncology/makeup-and-skincare-post-chemotherapy/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, MedicalWebPage, Organization, WebSite |
| `/new-patient/` | BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/dermaplaning/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, MedicalWebPage, Organization, WebSite |
| `/botox-dysport/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, MedicalWebPage, Organization, WebSite |
| `/oncology/wigs-after-chemotherapy/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, MedicalWebPage, Organization, WebSite |
| `/contact-us/` | BreadcrumbList, ContactPage, FAQPage, MedicalBusiness, MedicalProcedure, Service, Organization, WebSite |
| `/products/` | BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/prp-microneedling/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, MedicalWebPage, Organization, WebSite |
| `/juvederm/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, MedicalWebPage, Organization, WebSite |
| `/blog/` | BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/team/` | AboutPage, BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, Person, WebSite |
| `/privacy-policy/` | BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/oncology/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, MedicalWebPage, Organization, WebSite |
| `/team/dr-fadi-constantine/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, Organization, Person, ProfilePage, WebSite |
| `/team/dr-jeff-krueger/` | BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, Organization, Person, ProfilePage, WebSite |
| `/love-yourself-this-valentines-day/` | BlogPosting, BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/congratulations-on-your-2022-best-doctors-or-pediatric-specialist-win/` | BlogPosting, BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/botox-questions-to-ask-your-plastic-surgeon/` | BlogPosting, BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/how-to-get-more-out-of-your-botox-treatments/` | BlogPosting, BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/botox-in-dallas-what-to-expect-how-it-works-and-real-results/` | BlogPosting, BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/summer-specials/` | BlogPosting, BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/dallas-botox-experts-botox-cost-surgeons-faqs-reviews-before-and-after-photos/` | BlogPosting, BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/lisa-bauer-rma-featured-in-national-cosmetic-surgery-article/` | BlogPosting, BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/complete-guide-to-lip-augmentation-and-enhancement-faq/` | BlogPosting, BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/faceologie-art-and-science-of-beauty/` | BlogPosting, BreadcrumbList, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/choosing-a-great-dallas-medical-spa/` | BlogPosting, BreadcrumbList, FAQPage, MedicalBusiness, MedicalProcedure, Service, Organization, WebPage, WebSite |
| `/tag/botox-treatments/` | BreadcrumbList, CollectionPage, MedicalBusiness, MedicalProcedure, Service, Organization, WebSite |

**Site-wide `MedicalBusiness` node (`https://faceologie.com/#localbusiness`)**

| Field | Live value | Note for rebuild |
|---|---|---|
| name / alternateName | Faceologie | keep |
| streetAddress | `8220 Walnut Hill Ln #206` | On-page copy says "8220 Walnut Hill Lane, Suite 206". `TODO(client)`: match the exact GBP format and use it everywhere |
| locality / region / postal | Dallas, TX 75231, US | keep |
| telephone | +14699494293 | keep |
| hasMap | `https://www.google.com/maps?cid=4432649330904554674` | matches brief (CID 4432649330904554674 = place `0x3d83ef14ce705cb2`) |
| openingHoursSpecification | Mon to Fri 08:00 to 16:00 | keep |
| medicalSpecialty | PlasticSurgery | keep |
| availableService | Botox and Dysport Injections, Juvéderm Dermal Filler, PRP Microneedling, Dermaplaning, Oncology beauty and wellness care | Lymphatic drainage and skin care products not listed. Add only once the client confirms |
| also present | description, image, logo, brand, parentOrganization, priceRange, currenciesAccepted, isAcceptingNewPatients, areaServed, employee | keep all |
| **geo** | **missing** | Brief asks for geo. Only source we have is the map embed's viewport centre (32.882249, -96.760854), not a verified pin. `TODO(client)`: confirm coordinates from GBP |
| **aggregateRating** | **missing** | Don't add unless the rating is pulled live and shown on-page |

**`Person` nodes:** Dr. Fadi Constantine (honorifics, jobTitle, worksFor both Faceologie and Constantine Plastic Surgery, knowsAbout, alumniOf ×4, memberOf, sameAs), Dr. Jeff Krueger (no `sameAs`, no `memberOf` on the live site), Lisa Bauer, RMA (url is an anchor, `/team/#lisa-bauer`, no `sameAs`). We copy these exactly and don't invent missing fields.

**Treatment and oncology pages:** `MedicalWebPage` with `about` → `#procedure` (treatments) or `#service` (oncology), `audience: Patient`. Matches the brief's target. Doctor pages already have `ProfilePage`, `/team/` has `AboutPage`, `/contact-us/` has `ContactPage`, posts have `BlogPosting` with author and publisher = the Organization.

Phase 5 will diff our generated graph against these snapshots field by field.

---

## 4. Booking, forms and embeds

- Every "Book Now", "BOOK A CONSULTATION" and similar CTA on the live site links to `#contact-us`, the on-page booking block holding **JotForm 221523844965058**. That block appears on home, all treatment pages, oncology pages, team pages and products. Our "Book" CTAs will open that same form.
- **17 Book buttons and 3 team cards are broken (`href="#"`)**: dermaplaning (6 buttons plus the 3 team cards), PRP microneedling (2), Botox/Dysport, Juvéderm, all 5 oncology sub-pages, /sitemap/, /testimonial/.
- `/contact-us/` uses a different form, **JotForm 221523334950046**.
- `/new-patient/` is **JotForm 220771622481049** (intake paperwork, HIPAA section).
- `/contact-us/` embeds a Google Map iframe (lazy). No YouTube, Vimeo or `<video>` anywhere on the site.

---

## 5. Links

111 unique hrefs checked. Internal links all resolve (4 relative links like `/products` go through a 301 to add the trailing slash; we'll write them with the slash).

**Broken or wrong**

| Link | Result | Where |
|---|---|---|
| `https://www.zoyag.com/services` | 404 | Wigs table (citation link) |
| `https://www.theboujeehairbar.com/` and `/book-your-appointment` | 301 to **khehairlossclinic.com**, a different business | Wigs table |
| `https://www.mywhb.com/` cited with `womenshealthboutiqueofsavannah.com` | Citation points to a Savannah, GA store | Wigs table |
| `/team/#dr-rueger` | anchor typo (works only because /team/ has the same typo) | Home, dermaplaning |
| `https://www.linkedin.com/profile/view?id=270440618` (2 variants) | legacy URL, redirects to LinkedIn login | Footer, every page |
| Facebook page link | 400 to automated checks; points to **Constantine Plastic Surgery**, not Faceologie | Footer, every page |
| `https://twitter.com/FCPlasticSurg` | 301 to x.com; sister practice's account | Footer, every page |
| Google review links (3, long `/search?...` URLs) | Fragile session URLs | Footer, testimonials |

**Bot-blocked, probably fine (403/406/timeout to scripts, need a manual browser check in Phase 6):** vitals.com, healthgrades.com, health.usnews.com, ratemds.com, realself.com (also 301s to a new profile URL), meeth.northwell.edu, abplasticsurgery.org, backtohealthtexas.com, cancersupportcommunity.org, survivorfitness.org.

The wigs table must stay "exactly as is" per the brief, so I haven't touched these links. `TODO(client)`: OK to fix the three wrong wig-store links while keeping the table otherwise identical?

---

## 6. Images and alt text

- **164 unique images** referenced, all downloaded at original size (15.0 MB). 43 of them are CSS backgrounds only.
- **Empty alt: 31 `<img>` tags (29 unique images).** That's close to the brief's "~40". List:

| Image | Page(s) |
|---|---|
| `2024/12/Life-Coaching-Referrals-for-Cancer-Patients-in-Dallas-Faceologie.webp` | /oncology/life-coaching-and-resources/ |
| `2024/12/Life-Coaching-Referrals-for-Cancer-Patients-in-Dallas-Faceologie-Care.webp` | /oncology/life-coaching-and-resources/ |
| `2024/12/1-on-1-Makeup-Consultations-at-Faceologie-For-Cancer-Patients-Dallas.webp` | /oncology/1-on-1-makeup-consultations/ |
| `2024/12/1-on-1-Makeup-Consultations-at-Faceologie-For-Cancer-Patients-Dallas-Care.jpg` | /oncology/1-on-1-makeup-consultations/ |
| `2024/12/Redness-Rashes-Breakouts-Quick-Coverage-for-Cancer-Patients-Faceologie-Dallas.webp` | /oncology/redness-rashes-and-breakouts/ |
| `2024/12/Redness-Rashes-Breakouts-Coverage-Skincare-Treatment-for-Cancer-Patients-Faceologie-Dallas.webp` | /oncology/redness-rashes-and-breakouts/ |
| `2024/11/Makeup-and-Skincare-Treatments-for-Cancer-and-Chemo-Local-Patients-Dallas-Faceologie.jpg` | /oncology/makeup-and-skincare-post-chemotherapy/ |
| `2024/11/Happy-Cancer-Patient-Skincare-Treatment-Dallas-Faceologie.jpg` | /oncology/makeup-and-skincare-post-chemotherapy/ |
| `2022/05/bg1.jpg` | /dermaplaning/, /botox-dysport/, /complete-guide-to-lip-augmentation-and-enhancement-faq/ |
| `2022/05/img4.jpg` | /dermaplaning/ |
| `2024/01/Faceologie-Dallas-Botox-Real-Patient-Results.jpg` | /botox-dysport/ |
| `2022/05/img5.jpg` | /botox-dysport/ |
| `2024/12/Wig-Boost-Confidence-Dallas-Faceologie.webp` | /oncology/wigs-after-chemotherapy/ |
| `2024/02/Faceologie-Dallas-Chemical-Peels-Skin-Lightening-Products.jpg` | /products/ |
| `2024/01/SkinPen-3-Treatments-Dallas-Faceologie-Dr-Constantine-Before-After-Gallery-Work.jpg` | /prp-microneedling/ |
| `2024/01/SkinPen-3-Treatments-Dallas-Faceologie-Dr-Constantine-Before-After-Gallery.jpg` | /prp-microneedling/ |
| `2024/02/Hair-regeneration-with-PRP-3-treatments-Before-After-Case-Study-Faceologie-Dallas.jpg` | /prp-microneedling/ |
| `2024/02/Faceologie-Dallas-Hair-Regeneration-With-PRP-Treatment.jpg` | /prp-microneedling/ |
| `2022/05/How-quickly-do-results-show-up-juvederm.jpg` | /juvederm/ |
| `2024/01/Real-Patient-Lip-Filler-Before-After-Results-Juvederm-Faceologie-Dallas-Case-Study-1.jpg` | /juvederm/ |
| `2024/01/Real-Patient-Lip-Filler-Before-After-Results-Juvederm-Faceologie-Dallas-Case-Study-2.jpg` | /juvederm/ |
| `2024/01/Real-Patient-Lip-Filler-Before-After-Results-Juvederm-Faceologie-Dallas-Case-Study-3.jpg` | /juvederm/ |
| `2024/01/Real-Patient-Lip-Filler-Before-After-Results-Juvederm-Faceologie-Dallas-Case-Study-4.jpg` | /juvederm/ |
| `2022/05/Dr-Fadi-Constantine-Faceologie-Team.jpg` | /team/ |
| `2023/02/Faceologie-Dallas-Valentines-Day-Offer-GMB.jpg` | /love-yourself-this-valentines-day/ |
| `2022/10/Best-Doctors-Plastic-Surgeons-Dallas-Dr-Fadi-Constantine.jpg` | /congratulations-on-your-2022-best-doctors-or-pediatric-specialist-win/ |
| `2022/09/Botox-Dallas-Hero-Banner.webp` | /botox-in-dallas-what-to-expect-how-it-works-and-real-results/ |
| `2022/09/Botox-Case-Study-Dallas.webp` | /botox-in-dallas-what-to-expect-how-it-works-and-real-results/ |
| `2022/09/Botox-Case-Study-Dallas-Case-Study.webp` | /botox-in-dallas-what-to-expect-how-it-works-and-real-results/ |

- **Filename-style alts: 63 images** (alt is just a slug, e.g. `Footer-Logo`, `US-News`, `5-before-Liz`). Several are wrong outright: product photos for Coorganics, Epicutis, Plated, Xtresse and Hydrinity reuse the Vitamedica / O Skin Love alt text; `oncology.jpg` has alt `PRP-Microneedling`; Deven's before photo is labelled `1-after-Deven`. All get rewritten in Phase 4.

<details><summary>Full list of filename-style alts</summary>

| Image | Current alt | Pages |
|---|---|---|
| `2022/06/Faceologie-Linkedin.png` | Faceologie-Linkedin | 35 |
| `2022/06/Faceologie-Twitter.png` | Faceologie-Twitter | 35 |
| `2022/04/Footer-Logo.png` | Footer-Logo | 35 |
| `2022/05/Natura-Beautiful-Results-Faceologie-Dallas-Cosmetic-Medical-Spa.jpg` | Reputation-Natural-Beautiful-Results | 1 |
| `2024/12/oncology.jpg` | PRP-Microneedling | 1 |
| `2022/04/PRP-Microneedling.jpg` | PRP-Microneedling | 1 |
| `2022/04/5-star.png` | 5-star | 11 |
| `2022/05/US-News.jpg` | US-News | 15 |
| `2022/05/Shonna-Waters.png` | Shonna-Waters | 1 |
| `2023/10/facebook_icon.png` | googl-logo | 1 |
| `2022/05/googl-logo.jpg` | googl-logo | 1 |
| `2022/05/ava-front-before.jpg` | ava-front-before | 2 |
| `2022/05/ava-front-after.jpg` | ava-front-after | 2 |
| `2022/05/brooke-front-before.jpg` | brooke-front-before | 2 |
| `2022/05/brooke-front-after.jpg` | brooke-front-after | 2 |
| `2022/05/5-before-Liz.jpg` | 5-before-Liz | 1 |
| `2022/05/5-after-liz.jpg` | 5-before-Liz | 1 |
| `2022/05/8-before-Damion.jpg` | 8-before-Damion | 1 |
| `2022/05/8-after-Damion.jpg` | 8-after-Damion | 1 |
| `2022/05/1-before-Deven.jpg` | 1-after-Deven | 1 |
| `2022/05/1-after-Deven.jpg` | 1-after-Deven | 1 |
| `2022/05/6-before-Salimah.jpg` | 6-before-Salimah | 1 |
| `2022/05/6-after-Salimah.jpg` | 6-after-Salimah | 1 |
| `2022/06/Faceologie-Dallas-Best-Skin-Treatment-Contact-Us.jpg` | Faceologie-Dallas-Best-Skin-Treatment-Contact-Us | 1 |
| `2022/05/AlumierMD-Dallas-Faceologie.jpg` | AlumierMD-Dallas-Faceologie | 1 |
| `2022/05/Gloskinbeauty-Cosmetic-Products-Dallas-Faceologie.jpg` | Gloskinbeauty-Cosmetic-Products-Dallas-Faceologie | 1 |
| `2022/05/Revitalash-Cosmetic-Product-Dallas-Faceologie.jpg` | Revitalash-Cosmetic-Product-Dallas-Faceologie | 1 |
| `2022/05/ZO-Skin-Health-Cosmetic-Dallas-Faceologie.jpg` | ZO-Skin-Health-Cosmetic-Dallas-Faceologie | 1 |
| `2022/05/Vitamedica-Cosmetic-Dallas-Faceologie.jpg` | Vitamedica-Cosmetic-Dallas-Faceologie | 1 |
| `2022/05/O-Skin-Love-Cosmetic-Dallas-Faceologie.jpg` | O-Skin-Love-Cosmetic-Dallas-Faceologie | 1 |
| `2024/02/Coorganics-Products-Faceologie-Dallas.jpg` | Vitamedica-Cosmetic-Dallas-Faceologie | 1 |
| `2024/02/Epicutis-Products-Faceologie-Dallas-1.jpg` | O-Skin-Love-Cosmetic-Dallas-Faceologie | 1 |
| `2024/12/Plated-Skin-Science-Hair-Serum-PRP-Treatment-Faceologie-Dallas.jpg` | Vitamedica-Cosmetic-Dallas-Faceologie | 1 |
| `2024/12/xtresse-gummies-for-hair-therapy-Faceolgie-Dallas.jpg` | O-Skin-Love-Cosmetic-Dallas-Faceologie | 1 |
| `2024/12/Hydrinity-Skin-Care-Faceologie-Dallas.jpg` | Vitamedica-Cosmetic-Dallas-Faceologie | 1 |
| `2022/05/PRP-Microneedling-Appearance-Cosmetic-Treatment-Dallas-Faceologie-1.jpg` | PRP-Microneedling-Appearance-Cosmetic-Treatment-Dallas-Faceologie | 1 |
| `2022/05/PRP-Microneedling-Cosmetic-Treatment-Quick-Results-Dallas-Faceologie.jpg` | PRP-Microneedling-Cosmetic-Treatment-Quick-Results-Dallas-Faceologie | 1 |
| `2022/05/Before-002.jpg` | Before-002 | 1 |
| `2022/05/After-002.jpg` | After-002 | 1 |
| `2022/05/Before-003.jpg` | Before-003 | 1 |
| `2022/05/After-003.jpg` | After-003 | 1 |
| `2022/05/SkinPen-Results-3-A-B_A_72-1.jpg` | SkinPen-Results-3-A-B_A_72-1 | 1 |
| `2022/05/SkinPen-Results-3-B-B_A_72-1.jpg` | SkinPen-Results-3-B-B_A_72-1 | 1 |
| `2022/05/PRP-Microneedling-Cosmetic-Treatment-Is-Right-For-Me-Dallas-Faceologie.jpg` | PRP-Microneedling-Cosmetic-Treatment-Is-Right-For-Me-Dallas-Faceologie | 1 |
| `2022/06/What-makes-each-Juvederm-product-different-1.jpg` | What-makes-each-Juvederm-product-different-1 | 2 |
| `2022/05/595x385_Ashley_Front_Before.jpg` | 595x385_Ashley_Front_Before | 1 |
| `2022/05/595x385_Ashley_Front_After.jpg` | 595x385_Ashley_Front_After | 1 |
| `2022/05/michael_front_before.jpg` | michael_front_before | 1 |
| `2022/05/michael_front_after.jpg` | michael_front_after | 1 |
| `2022/05/karen_before.jpg` | karen_before | 1 |
| `2022/05/karen_after.jpg` | karen_after | 1 |
| `2022/05/595x385_Nitasha_Front_Before.jpg` | 595x385_Nitasha_Front_Before | 1 |
| `2022/05/595x385_Nitasha_Front_After.jpg` | 595x385_Nitasha_Front_After | 1 |
| `2023/09/Lisa-Bauer-RMA-Faceologie.jpg` | Lisa-Bauer-RMA-Faceologie | 1 |
| `2022/06/Testimonials-Faceologie-Dallas-Skincare.jpg` | Testimonials-Faceologie-Dallas-Skincare | 1 |
| `2022/06/Faceologie-Dallas-Best-Skin-Treatment-Contact-Us-1.jpg` | Faceologie-Dallas-Best-Skin-Treatment-Contact-Us | 1 |
| `2022/06/Best-Botox-Treatment-Dallas-Faceologie.jpg` | Best-Botox-Treatment-Dallas-Faceologie | 1 |
| `2022/06/Best-Botox-Before-After-1.jpg` | Best-Botox-Before-After-1 | 1 |
| `2022/06/Best-Botox-Before-After-3.jpg` | Best-Botox-Before-After-3 | 1 |
| `2022/06/Best-Botox-Before-After-4.jpg` | Best-Botox-Before-After-4 | 1 |
| `2022/06/2021-7-7-lisa-bauer-article.jpg` | 2021-7-7-lisa-bauer-article | 1 |
| `2022/06/younger-skin.jpg` | younger-skin | 1 |
| `2022/05/Contact-Bg-Banner.jpg` | Contact-Bg-Banner | 1 |

</details>

**Heaviest originals** (will be resized and converted to AVIF/WebP by `astro:assets`): `2022/10/Best-Doctors-Plastic-Surgeons-Dallas-Dr-Fadi-Constantine.jpg` 0.61 MB, `2022/05/section2-bg.png` 0.61 MB, `2022/04/Team-bg.jpg` 0.55 MB.

### 6a. Photo provenance (important for the "real photos only" rule)

- The live footer disclaimer says: *"This site uses models and stock photography for the banners and backgrounds."* So hero and section background images are stock. They can't be used as if they were patients or staff. `TODO(client)`: tell us which images are real (team portraits, office) and which are stock, or supply new real photography.
- **Before/after photos already exist on the live site**: Juvéderm lip case studies 1 to 4, Botox case studies, SkinPen 3-treatment results, PRP hair regeneration, and named sets (Ava, Brooke, Liz, Damion, Deven, Salimah, Ashley, Michael, Karen, Nitasha). Some look like manufacturer gallery images (the `595x385_*` and `SkinPen-Results-*` files). Per the brief the results slider stays behind a feature flag. `TODO(client)`: confirm which sets are Faceologie patients with signed consent for web use, and which are manufacturer images we're licensed to show.
- `Faceologie-Dallas-Botox-Real-Patient-Results.jpg` sits under the FAQ "Can I see results from real patients?" while the answer text says to see the manufacturers' websites. Same consent question.

---

## 7. Site chrome (captured in `src/data/site.json`)

- **Header nav:** Home, Team, Blog, Botox & Dysport, Juvederm, Oncology (5 sub-pages), Prp Microneedling, Products, New Patient, Contact. **Dermaplaning isn't in the nav or footer**, only linked from content.
- **Footer:** same links minus Products, social icons (Facebook, LinkedIn, X: all point to the sister practice's accounts), a **hardcoded "5.0 stars 10 reviews"** link, logo, phone, address, Directions.
- **Bottom bar:** "© 2026 Faceologie | Dallas Medical Spa & Skin Spa ... All Rights Reserved. Web Design & Internet Marketing by MA.A", Sitemap, Privacy Policy, "Website By Medical Advertising Agency" (medicaladvertising.agency), and the full medical disclaimer. Credit and disclaimer are kept verbatim in `site.json`.

---

## 8. Content notes for the rebuild

Things I noticed while extracting. None are changed yet; the brief says keep wording unless told otherwise.

1. **Home testimonial** is about DIEP flap breast reconstruction with Dr. Constantine, a surgical review, not a med spa one. `/testimonial/` has more; Phase 3 needs med-spa-relevant ones. `TODO(client)`: OK to pick different testimonials for the home page?
2. **Unsourced statistics on oncology pages.** Four tables show percentages ("92% natural appearance", "% reporting improved confidence", and so on) with no source. The brief forbids inventing stats; these already exist live. The wig confidence table stays exactly as is per the brief. `TODO(client)`: source for the numbers on the other three pages, or permission to keep them as is.
3. **Stray citation numbers** (15, 16, 18 ...) are glued to the end of each wig-store description in the table, left over from a research tool. Kept as is (table is frozen); flag if you want them removed.
4. **Typos:** "Botox®®" (Botox/Dysport FAQ), "Dysport®?" (results FAQ).
5. FAQ "How can I learn more?" on /botox-dysport/ says "visit the official web pages" but both links point back to /botox-dysport/.
6. `/summer-specials/` and the specials text on `/blog/` advertise 2022 prices ("Facial microneedling with PRP series of 3 for $1,950"). `TODO(client)`: keep, update or drop. Note: the blog index page contains post excerpts, not its own copy.
7. `/dallas-botox-experts-...` post states "Botox costs about $22 per unit". It's the only pricing on the site. Treatment pages have **no pricing note**, so the treatment template won't show one.
8. **Privacy policy** is written for "Constantine Plastic Surgery", not Faceologie. `TODO(client)`: confirm that's intended.
9. Oldest post is from 2018 (`/love-yourself-this-valentines-day/`). All posts list the Organization as author, matching the brief.
10. "Concerns" chooser (home section 5): the live home page links concern words (acne scarring, wrinkles, collagen) to `/prp-microneedling/`, and the injectables block links to `/botox-dysport/` and `/juvederm/`. I'll map forehead lines and crow's feet to Botox/Dysport, lips to Juvéderm, acne scars and texture to PRP microneedling, and dullness to dermaplaning, all URLs the home page already uses.

---

## 9. `TODO(client)` list

| # | Item | Blocks |
|---|---|---|
| 1 | Google rating and review count from the live Google Business Profile (footer currently hardcodes 5.0 / 10 reviews) | Phase 3 hero chip |
| 2 | Exact GBP address format ("Suite 206" vs "#206") and map pin coordinates for `geo` | Phase 5 |
| 3 | Facial lymphatic drainage: new page, or card linking to Contact? Any approved copy? | Phase 3/4 |
| 4 | Which photos are real vs stock; any new real photography (team, office, treatment room) | Phase 3 |
| 5 | Before/after sets: which have patient consent for web use, which are manufacturer images | Results slider flag |
| 6 | Testimonials to feature on home (current one is a surgery review) | Phase 3 |
| 7 | Sources for oncology percentage tables (other than the frozen wig table) | Phase 4 |
| 8 | OK to fix 3 wrong links in the wig-store table without other changes? | Phase 4 |
| 9 | Keep, update or drop 2022 summer specials | Phase 4 |
| 10 | Privacy policy names Constantine Plastic Surgery: intended? | Phase 4 |
| 11 | Faceologie's own social profiles (current icons all go to the sister practice), and whether a Faceologie Google review link exists | Footer |
| 12 | Adobe Fonts / Futura PT license? If not we use Jost (already the default in the brief) | Phase 2 |
| 13 | "Why Faceologie" proof points beyond: two board-certified plastic surgeons, Lisa Bauer 31+ years, ZO Skin Health medical-grade products | Phase 3 |
| 14 | Neighborhoods served (Phase 5 local section) | Phase 5 |

---

## 10. Design references

All three reference URLs load (200) from here: qevlli.webflow.io, sseraskin.webflow.io, liquidglassdesign.com. I'll study them at the start of Phase 2 for layout patterns only, as briefed.
