// WCAG 2.2 contrast check for every text/background pair the design system uses.
// Writes docs/contrast.md and src/data/contrast.json (rendered on /styleguide/).
// Usage: npm run contrast   (exits 1 if any pair marked `required` fails)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

export const palette = {
  'brand-orange': '#CF540D',
  'brand-orange-bright': '#E56E00',
  'brand-orange-deep': '#BE5619',
  'brand-orange-ink': '#A8440A',
  'brand-gold': '#E0A21D',
  ink: '#2A2B2D',
  'ink-soft': '#3A3B3E',
  body: '#5E5E5E',
  'body-original': '#707070',
  'on-dark-muted': '#C9C4BC',
  'oncology-accent': '#8A5A14',
  'oncology-link': '#8A4A0F',
  'glass-dark-muted': '#DDD8D1',
  'glass-light-muted': '#444444',
  white: '#FFFFFF',
  cream: '#FBF8F3',
  sand: '#F1E9DE',
};

// Worst-case glass backgrounds: the fill blended over the most hostile backdrop.
const mix = (a, b, t) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.substr(i, 2), 16) * t + parseInt(b.substr(i, 2), 16) * (1 - t))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
    .toUpperCase();
palette['glass-dark-over-white'] = mix('#2A2B2D', '#FFFFFF', 0.78);
palette['glass-light-over-black'] = mix('#FFFFFF', '#000000', 0.7);

const lum = (hex) => {
  const [r, g, b] = hex
    .match(/\w\w/g)
    .map((h) => parseInt(h, 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

// [foreground, background, use, size: 'body' | 'large' | 'ui', required]
const pairs = [
  ['ink', 'cream', 'Headings and body on page background', 'body', true],
  ['ink', 'white', 'Headings on cards', 'body', true],
  ['ink', 'sand', 'Headings on alternate sections', 'body', true],
  ['body', 'cream', 'Body copy on page background', 'body', true],
  ['body', 'white', 'Body copy on cards', 'body', true],
  ['body', 'sand', 'Body copy on alternate sections', 'body', true],
  ['body-original', 'white', 'Original #707070 on white (reference)', 'body', false],
  ['body-original', 'cream', 'Original #707070 on cream (reference)', 'body', false],
  ['body-original', 'sand', 'Original #707070 on sand (reference)', 'body', false],
  ['brand-orange-deep', 'white', 'Pressed-state text on white', 'body', true],
  [
    'brand-orange-deep',
    'cream',
    'Orange-deep on cream (reference: too light, use orange-ink)',
    'body',
    false,
  ],
  ['brand-orange-ink', 'cream', 'Links and eyebrows on cream (--link)', 'body', true],
  ['brand-orange-ink', 'white', 'Links on white cards (--link)', 'body', true],
  ['brand-orange-ink', 'sand', 'Links and eyebrows on sand', 'body', true],
  ['brand-orange-deep', 'sand', 'Orange-deep on sand (reference)', 'body', false],
  ['brand-orange', 'white', 'Plain brand orange, small text (reference)', 'body', false],
  ['brand-orange', 'cream', 'Plain brand orange, large display text on cream', 'large', true],
  ['white', 'brand-orange-ink', 'Primary button label (darkest gradient stop)', 'body', true],
  ['white', 'brand-orange', 'Primary button label (lightest gradient stop)', 'large', false],
  ['ink', 'brand-gold', 'Text on gold (stars badge, chips)', 'body', true],
  ['white', 'ink', 'Text on dark sections and footer', 'body', true],
  ['on-dark-muted', 'ink', 'Muted text on dark sections', 'body', true],
  ['white', 'ink-soft', 'Text on dark glass panels', 'body', true],
  ['on-dark-muted', 'ink-soft', 'Muted text on dark glass panels', 'body', true],
  ['brand-gold', 'ink', 'Gold accents and stars on dark', 'large', true],
  ['oncology-accent', 'cream', 'Oncology pages: eyebrows on cream', 'body', true],
  ['oncology-accent', 'sand', 'Oncology pages: eyebrows on sand', 'body', true],
  ['oncology-link', 'cream', 'Oncology pages: links on cream', 'body', true],
  ['white', 'glass-dark-over-white', 'Dark glass text, worst case (78% ink over pure white)', 'body', true],
  ['glass-dark-muted', 'glass-dark-over-white', 'Dark glass muted text, worst case', 'body', true],
  [
    'brand-gold',
    'glass-dark-over-white',
    'Gold on dark glass, worst case (so glass accents use white instead)',
    'body',
    false,
  ],
  ['ink', 'glass-light-over-black', 'Light glass text, worst case (70% white over pure black)', 'body', true],
  ['glass-light-muted', 'glass-light-over-black', 'Light glass muted text, worst case', 'body', true],
  [
    'brand-orange-ink',
    'glass-light-over-black',
    'Orange on light glass, worst case (so glass accents use ink instead)',
    'body',
    false,
  ],
  ['brand-orange-bright', 'ink', 'Bright orange accent text on dark', 'large', true],
  ['brand-orange', 'cream', 'Focus ring vs page background (non-text, 3:1)', 'ui', true],
  ['brand-orange', 'white', 'Focus ring vs white (non-text, 3:1)', 'ui', true],
  ['brand-orange-bright', 'ink', 'Focus ring on dark (non-text, 3:1)', 'ui', true],
];

const need = { body: 4.5, large: 3, ui: 3 };
const rows = pairs.map(([fg, bg, use, size, required]) => {
  const r = ratio(palette[fg], palette[bg]);
  return {
    fg,
    bg,
    fgHex: palette[fg],
    bgHex: palette[bg],
    use,
    size,
    required,
    ratio: Math.round(r * 100) / 100,
    needed: need[size],
    pass: r >= need[size],
  };
});

fs.mkdirSync(path.join(ROOT, 'src/data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'src/data/contrast.json'), JSON.stringify(rows, null, 2) + '\n');
const md = [
  '# Contrast results (WCAG 2.2 AA)',
  '',
  'Generated by `npm run contrast` from `scripts/contrast.mjs`. Body text needs 4.5:1, large text (24px+, or 18.66px+ bold) and UI parts need 3:1.',
  'Rows marked *reference* are not used for that purpose; they show why a token was adjusted.',
  '',
  '| Foreground | Background | Use | Ratio | Needs | Result |',
  '|---|---|---|---|---|---|',
  ...rows.map(
    (r) =>
      `| \`${r.fg}\` ${r.fgHex} | \`${r.bg}\` ${r.bgHex} | ${r.use}${r.required ? '' : ' *(reference)*'} | ${r.ratio.toFixed(2)}:1 | ${r.needed}:1 | ${r.pass ? 'Pass' : r.required ? '**FAIL**' : 'Fail (not used)'} |`,
  ),
  '',
].join('\n');
fs.writeFileSync(path.join(ROOT, 'docs/contrast.md'), md);
const failed = rows.filter((r) => r.required && !r.pass);
console.log(
  rows
    .map((r) => `${r.pass ? 'ok  ' : r.required ? 'FAIL' : 'ref '} ${r.ratio.toFixed(2)}  ${r.fg} on ${r.bg}`)
    .join('\n'),
);
if (failed.length) process.exit(1);
