import { Marked } from 'marked';
import type { ImageMetadata } from 'astro';
import { wpImage } from './images';
import { ALT } from '@/data/alt-text';

export interface Heading {
  depth: number;
  text: string;
  slug: string;
}
export type Block =
  | { type: 'html'; html: string }
  | { type: 'image'; image: ImageMetadata; alt: string; key: string; href?: string };

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80);

const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
const plain = (s: string) =>
  decode(s.replace(/\*\*|__|[*_`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')).trim();

/**
 * Markdown -> renderable blocks. Standalone image lines become optimised <Picture> blocks (with the ALT map);
 * heading levels are shifted so the body's top level becomes `topLevel` (the page H1 is the template's).
 */
export function toBlocks(md: string, opts: { topLevel?: number; idPrefix?: string } = {}) {
  const topLevel = opts.topLevel ?? 2;
  // Divi pages use H4 for most sections and H2/H3 only occasionally. Normalise to a sane outline:
  // H1/H2/H4 -> section level, H3/H5 -> subsection, H6 -> sub-subsection, then shift to topLevel.
  // Relative: the shallowest rank actually used becomes topLevel, so a body whose only heading is an H3
  // still starts at H2 (no skipped levels under the page H1).
  const rank: Record<number, number> = { 1: 0, 2: 0, 3: 1, 4: 0, 5: 1, 6: 2 };
  const used = [...md.matchAll(/^(#{1,6})\s/gm)].map((m) => rank[m[1]!.length] ?? 0);
  const minRank = used.length ? Math.min(...used) : 0;
  const map = new Map([1, 2, 3, 4, 5, 6].map((l) => [l, Math.min(6, topLevel + (rank[l] ?? 0) - minRank)]));

  const headings: Heading[] = [];
  const seen = new Map<string, number>();
  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const level = map.get(depth) ?? topLevel;
        const text = plain(inner.replace(/<[^>]+>/g, ''));
        let slug = (opts.idPrefix ?? '') + slugify(text);
        const n = seen.get(slug) ?? 0;
        seen.set(slug, n + 1);
        if (n) slug += `-${n}`;
        headings.push({ depth: level, text, slug });
        return `<h${level} id="${slug}">${inner}</h${level}>\n`;
      },
      link({ href, tokens }) {
        const text = this.parser.parseInline(tokens);
        const ext = /^https?:\/\//.test(href) && !href.includes('faceologie.com');
        return `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${text}${ext ? '<span class="sr-only"> (opens in a new tab)</span>' : ''}</a>`;
      },
      image() {
        return ''; // inline images are not supported; standalone ones are handled as blocks
      },
    },
  });

  const blocks: Block[] = [];
  let buf: string[] = [];
  const flush = () => {
    const text = buf.join('\n').trim();
    if (text) {
      const html = (marked.parse(text, { async: false }) as string)
        .replace(/<table/g, '<div class="table-scroll" tabindex="0" role="region" aria-label="Table"><table')
        .replace(/<\/table>/g, '</table></div>')
        // Live tables use <td> for their header row; mark it as column headers (same text and structure).
        .replace(
          /(<table>\s*<tbody>\s*<tr>)([\s\S]*?)(<\/tr>)/g,
          (_m, open: string, cells: string, close: string) =>
            open + cells.replace(/<td>/g, '<th scope="col">').replace(/<\/td>/g, '</th>') + close,
        );
      blocks.push({ type: 'html', html });
    }
    buf = [];
  };
  for (const line of md.split('\n')) {
    const m = line.trim().match(/^\[?!\[([^\]]*)\]\(([^)]+)\)(?:\]\(([^)]*)\))?$/);
    if (m) {
      const key = m[2]!.replace(/^(https?:\/\/faceologie\.com)?\/wp-content\/uploads\//, '');
      const image = wpImage(key);
      if (image) {
        flush();
        const alt = ALT[key] ?? (/^[\w-]+$/.test(m[1] ?? '') ? '' : (m[1] ?? ''));
        blocks.push({ type: 'image', image, alt, key, ...(m[3] ? { href: m[3] } : {}) });
        continue;
      }
    }
    buf.push(line);
  }
  flush();
  return { blocks, headings };
}

/** Words / 220 wpm, minimum 1 minute. */
export const readingTime = (md: string) => Math.max(1, Math.round(md.split(/\s+/).length / 220));
