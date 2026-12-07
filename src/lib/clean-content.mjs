// @ts-check
/**
 * Turns a scraped Divi page body (src/content/pages/**.md) into clean Markdown for the new templates.
 * Removes site chrome the new layout already provides (breadcrumbs, Book buttons, the testimonial/team/
 * directions/logo block, the booking form) and the before/after galleries (feature-flagged until the client
 * confirms consent). Wording is otherwise untouched apart from the typo/style fixes listed in FIXES.
 * Plain JS so scripts/ (Node) and Astro pages can both use it.
 */

const CHROME_START =
  /^(#{2,4} (Patient Testimonials|Meet The Faceologie Team|Reviews)\s*$|\{\{BOOKING\\?_FORM\}\}|-\s+\[!\[(Realself|Vanderbilt))/i;
const PHONE_LINE = /^\s*\[(Call )?\(?469\)?[-\s]?949-4293\]\(tel:[^)]*\)\s*$/i;
const CTA_LINE =
  /^\s*\[\*{0,2}(BOOK NOW|Book Now|LEARN MORE|BOOK A CONSULTATION|Book Your Consultation Today|READ ALL TESTIMONIALS|Schedule A Consultation|Get Directions)\*{0,2}\]\([^)]*\)\s*$/i;
const BEFORE_AFTER_IMG =
  /(before|after|595x385|SkinPen-Results|Case-Study|Real-Patient|christopherfront|grinellfront|Gallery|Chemical-Peels-Skin-Lightening|Hair-Regeneration)/i;
const DECORATIVE_IMG =
  /\/(bg\d|img\d|separator|inner-header|section\d-bg|Contact-Bg|5-star|star5)[^/]*\.(jpe?g|png|webp)/i;

/** Small, safe copy fixes. Each is a typo or a house-style rule (no em dashes). */
export const FIXES = [
  [/®®/g, '®'],
  [/Dysport®\?/g, 'Dysport®'],
  [/RESTYALNE/g, 'RESTYLANE'],
  [/\s*—\s*/g, ', '],
  [/https:\/\/faceologie\.com(\/[^)\s"]*)/g, '$1'],
  [
    /\]\((\/[a-z0-9-]+)(#[^)]+)?\)/gi,
    (/** @type {string} */ _m, /** @type {string} */ p, /** @type {string|undefined} */ h) =>
      `](${p.endsWith('/') ? p : p + '/'}${h ?? ''})`,
  ],
  [/\/team\/#dr-rueger/g, '/team/#dr-jeff-krueger'],
];

/**
 * @param {string} md  Raw scraped body (no frontmatter)
 * @param {{ keepH1?: boolean }} [opts]
 * @returns {string}
 */
export function cleanBody(md, opts = {}) {
  let lines = md.replace(/\r\n/g, '\n').split('\n');

  // 1. Drop everything before the H1 (breadcrumbs, header Book button). Drop the H1 too; the template renders it.
  const h1 = lines.findIndex((l) => /^# /.test(l));
  if (h1 >= 0) lines = lines.slice(opts.keepH1 ? h1 : h1 + 1);

  // 2. Cut the shared chrome block at the end of the page.
  const end = lines.findIndex((l) => CHROME_START.test(l.trim()));
  if (end >= 0) lines = lines.slice(0, end);

  // 3. Remove "REAL RESULTS" before/after galleries (heading through the next CTA or heading of same/higher level).
  const out = [];
  let skipping = false;
  for (const l of lines) {
    if (/^#{2,3} REAL RESULTS\s*$/i.test(l)) {
      skipping = true;
      continue;
    }
    if (skipping) {
      if (CTA_LINE.test(l) || /^#{2,3} (?!REAL)/i.test(l)) skipping = false;
      if (skipping) continue;
    }
    out.push(l);
  }
  lines = out;

  // 4. Line-level removals.
  lines = lines.filter((l) => {
    const t = l.trim();
    if (CTA_LINE.test(t) || PHONE_LINE.test(t)) return false;
    if (/^(Before|After)$/i.test(t)) return false;
    if (/^\\?\* ?Real patient\. Results may vary\.?$/i.test(t)) return false; // caption of a removed before/after
    if (/^Hair regeneration with PRP 3 treatments$/i.test(t)) return false; // caption of a removed case study
    const img = t.match(/^\[?!\[[^\]]*\]\(([^)]+)\)(?:\]\([^)]*\))?$/);
    if (img && img[1] && (BEFORE_AFTER_IMG.test(img[1]) || DECORATIVE_IMG.test(img[1]))) return false;
    return true;
  });

  // 5. Drop "Case Study" headings whose content was a before/after image (now removed).
  lines = lines.filter((l) => !/^#{2,6} .*Case Study\s*$/i.test(l.trim()));

  let text = lines.join('\n');
  for (const [re, rep] of FIXES) text = text.replace(/** @type {RegExp} */ (re), /** @type {any} */ (rep));
  return text
    .replace(/\{\{BOOKING\\?_FORM\}\}/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Removes Q&A blocks from a cleaned body when the question is rendered elsewhere (FAQ accordion).
 * A block = a heading whose text matches a question, through the line before the next heading.
 * @param {string} md
 * @param {string[]} questions
 */
export function removeQuestions(md, questions) {
  const norm = (/** @type {string} */ s) =>
    s
      .toLowerCase()
      .replace(/[®™’'"?.,:*]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const qs = new Set(questions.map(norm));
  const lines = md.split('\n');
  const out = [];
  let skip = false;
  for (const l of lines) {
    const h = l.match(/^#{2,6}\s+(.*)$/) || l.match(/^\*\*(.+)\*\*$/);
    if (h && h[1] !== undefined) skip = qs.has(norm(h[1]));
    if (!skip) out.push(l);
  }
  return out
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Cleans a scraped FAQ answer: drops images (before/after or decorative) and CTA lines, applies FIXES.
 * @param {string} md
 */
export function cleanAnswer(md) {
  let text = md
    .split('\n')
    .filter(
      (l) => !/^\[?!\[/.test(l.trim()) && !CTA_LINE.test(l.trim()) && !/^(Before|After)$/i.test(l.trim()),
    )
    .join('\n');
  for (const [re, rep] of FIXES) text = text.replace(/** @type {RegExp} */ (re), /** @type {any} */ (rep));
  return text.replace(/\n{3,}/g, '\n\n').trim();
}
