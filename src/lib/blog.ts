import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { wpImage } from './images';

export type Post = CollectionEntry<'blog'>;

const SKIP = /before|after|case-study|separator|logo|star|inner-header/i;

/** First real content image of a post (skips before/after sets, which need consent review). */
export function postCover(post: Post): ImageMetadata | undefined {
  const img = post.data.images.find((i) => i.region === 'main' && !SKIP.test(i.src));
  return (img && wpImage(img.src)) ?? wpImage(post.data.ogImage);
}

export async function latestPosts(n = 3): Promise<Post[]> {
  const posts = await getCollection('blog');
  return posts.sort((a, b) => (b.data.published ?? '').localeCompare(a.data.published ?? '')).slice(0, n);
}

export const postUrl = (post: Post) => post.data.path;

export const formatDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'America/Chicago',
      })
    : '';

/** Live H1s are sometimes ALL CAPS or use en dashes; tidy for card display only (page H1 stays as is). */
export const cardTitle = (s: string) =>
  (s === s.toUpperCase() ? s.replace(/\w\S*/g, (w) => w[0] + w.slice(1).toLowerCase()) : s).replace(
    /\s+–\s+/g,
    ': ',
  );
