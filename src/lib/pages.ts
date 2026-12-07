import { getEntry, getCollection, type CollectionEntry } from 'astro:content';
import { cleanBody, removeQuestions } from './clean-content.mjs';

export type PageEntry = CollectionEntry<'pages'>;

/** Load a scraped page by its id (e.g. "botox-dysport", "oncology/wigs-after-chemotherapy"). */
export async function loadPage(id: string) {
  const entry = await getEntry('pages', id);
  if (!entry) throw new Error(`Missing page content: ${id}`);
  const body = cleanBody(entry.body ?? '');
  return { entry, data: entry.data, body };
}

export { cleanBody, removeQuestions };

const BLOG_TAIL = /^#{2,4} (Recent Posts|Recent Comments|Archives|Categories|Search|Related Posts)\b/m;

/** Blog posts carry WordPress meta/sidebars: strip the date line, sidebar widgets and duplicated blocks. */
export function cleanPost(raw: string) {
  let md = cleanBody(raw);
  md = md.replace(/^[A-Z][a-z]{2} \d{1,2}, \d{4} \| .*$/m, '');
  const cut = md.search(BLOG_TAIL);
  if (cut > 0) md = md.slice(0, cut);
  const seen = new Set<string>();
  md = md
    .split('\n')
    .filter((l) => {
      const t = l.trim();
      if (t.length < 30) return true;
      if (seen.has(t)) return false;
      seen.add(t);
      return true;
    })
    .join('\n');
  // NAP rule: one phone number everywhere (an old post lists a different number)
  md = md.replace(/\(214\)[-\s]?739-5760/g, '(469) 949-4293');
  return md.replace(/\n{3,}/g, '\n\n').trim();
}

export async function allPosts() {
  return (await getCollection('blog')).sort((a, b) =>
    (b.data.published ?? '').localeCompare(a.data.published ?? ''),
  );
}
