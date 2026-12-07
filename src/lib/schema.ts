/**
 * JSON-LD: one @graph per page, built FROM the live AIOSEO snapshot of that URL (docs/schema-snapshot/*.json),
 * so every live node and field carries over. On top of the snapshot we:
 *  - decode HTML entities AIOSEO left in names ("Botox &#038; Dysport");
 *  - MedicalBusiness: add LocalBusiness type, geo, email; full street address with "Suite 206" (matches the site NAP);
 *  - BreadcrumbList: rebuilt from the page's visible breadcrumb trail;
 *  - FAQPage: rebuilt from the Q&As visible on the new page (same questions, cleaned answers);
 *  - point image URLs at /wp-content/uploads/... (kept alive by scripts/copy-uploads.mjs) and the logo at the same file.
 * Run `node scripts/schema-diff.mjs` after a build to compare against the snapshot.
 */
import site from '@/data/site.json';

const SITE = 'https://faceologie.com';
type Node = Record<string, unknown> & { '@type'?: string | string[]; '@id'?: string };

const snapshots = import.meta.glob<Node[]>('/docs/schema-snapshot/*.json', {
  eager: true,
  import: 'default',
});

/** Same slug scheme as the Phase 1 scraper: "/" -> home, "/a/b/" -> a__b */
export const snapshotSlug = (path: string) => path.replace(/^\/|\/$/g, '').replace(/\//g, '__') || 'home';

const decode = (s: string) =>
  s
    .replace(/&#0?38;|&amp;/g, '&')
    .replace(/&#8217;|&#039;|&#39;/g, '’')
    .replace(/&quot;/g, '"');

function deepDecode<T>(v: T): T {
  if (typeof v === 'string') return decode(v) as T;
  if (Array.isArray(v)) return v.map(deepDecode) as T;
  if (v && typeof v === 'object')
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepDecode(x)])) as T;
  return v;
}

const hasType = (n: Node, t: string) => ([] as string[]).concat(n['@type'] ?? []).includes(t);

/** Markdown answer -> plain text for Answer.text */
const plain = (md: string) =>
  md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[*_`#>]/g, '')
    .replace(/^\s*[-\d.]+\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();

export interface SchemaInput {
  path: string;
  title: string;
  description: string;
  crumbs?: { label: string; href?: string }[];
  faqs?: { q: string; a: string }[];
}

/** Live areaServed (Dallas) plus the neighborhoods the client confirmed. */
const areaServed = (live: unknown): unknown[] => [
  ...(live ? [live] : []),
  ...(site.serviceArea.neighborhoods as string[]).map((name) => ({
    '@type': 'Place',
    name: `${name}, Dallas`,
    containedInPlace: { '@type': 'City', name: 'Dallas' },
  })),
];

const businessNode = (): Node => ({
  '@type': ['MedicalBusiness', 'LocalBusiness'],
  '@id': `${SITE}/#localbusiness`,
  geo: {
    '@type': 'GeoCoordinates',
    latitude: Number(site.google.mapEmbedCenter.lat.toFixed(6)),
    longitude: Number(site.google.mapEmbedCenter.lng.toFixed(6)),
  },
  email: site.email,
});

export function buildGraph(input: SchemaInput): Node[] {
  const slug = snapshotSlug(input.path);
  const snap = snapshots[`/docs/schema-snapshot/${slug}.json`];
  const base: Node[] = snap
    ? deepDecode(structuredClone(snap).flatMap((x) => ((x as Node)['@graph'] as Node[]) ?? [x]))
    : [];
  const url = `${SITE}${input.path}`;
  const graph: Node[] = [];

  for (const n of base) {
    if (hasType(n, 'MedicalBusiness')) {
      const addr = (n.address ?? {}) as Node;
      graph.push({
        ...n,
        ...businessNode(),
        address: { ...addr, streetAddress: site.address.street },
        areaServed: areaServed(n.areaServed),
      });
      continue;
    }
    if (hasType(n, 'BreadcrumbList') || hasType(n, 'FAQPage')) continue; // rebuilt below
    graph.push(n);
  }

  // Pages without a live snapshot (styleguide, 404) still get the site-wide nodes from the home snapshot.
  if (!base.length) {
    const home = deepDecode(structuredClone(snapshots['/docs/schema-snapshot/home.json']!)).flatMap(
      (x) => ((x as Node)['@graph'] as Node[]) ?? [x],
    );
    for (const n of home) {
      if (hasType(n, 'Organization') || hasType(n, 'WebSite')) graph.push(n);
      if (hasType(n, 'MedicalBusiness'))
        graph.push({
          ...n,
          ...businessNode(),
          address: { ...(n.address as Node), streetAddress: site.address.street },
          areaServed: areaServed(n.areaServed),
        });
    }
    graph.push({
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: input.title,
      description: input.description,
      inLanguage: 'en-US',
      isPartOf: { '@id': `${SITE}/#website` },
    });
  }

  // Breadcrumbs from the visible trail
  // Intermediate crumbs that point at an anchor (e.g. Treatments -> /#treatments-title) aren't pages; skip them.
  const crumbs = [
    { label: 'Home', href: '/' },
    ...(input.crumbs ?? []).filter((c) => !c.href?.includes('#')),
  ];
  if (input.path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumblist`,
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.label,
        item: i === crumbs.length - 1 ? url : `${SITE}${c.href ?? input.path}`,
      })),
    });
  } else {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumblist`,
      itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: url }],
    });
  }

  // FAQPage from visible Q&As only
  if (input.faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      url,
      isPartOf: { '@id': `${url}#webpage` },
      mainEntity: input.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: plain(f.a) },
      })),
    });
  }
  return graph;
}

export const jsonLd = (graph: Node[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
