import type { ImageMetadata } from 'astro';

/** Every downloaded WordPress upload, keyed by its path under wp-content/uploads (e.g. "2022/04/Logo.png"). */
const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/wp/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

const byKey = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(files)) byKey.set(path.replace('/src/assets/wp/', ''), mod.default);

/** Resolve a live-site upload URL or a "yyyy/mm/file" key to the local, optimisable image. */
export function wpImage(urlOrKey: string): ImageMetadata | undefined {
  const key = urlOrKey.replace(/^https?:\/\/faceologie\.com\/wp-content\/uploads\//, '');
  return byKey.get(key);
}

export function wpImageOrThrow(urlOrKey: string): ImageMetadata {
  const img = wpImage(urlOrKey);
  if (!img) throw new Error(`Missing local image for ${urlOrKey}`);
  return img;
}
