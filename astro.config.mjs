// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import icon from 'astro-icon';
import tailwindcss from '@tailwindcss/vite';
import partytown from '@astrojs/partytown';

export default defineConfig({
  site: 'https://faceologie.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    mdx(),
    icon({ include: { lucide: ['*'] } }),
    // GTM/GA4 run in a web worker after consent (src/components/analytics/Analytics.astro)
    partytown({ config: { forward: ['dataLayer.push'] } }),
  ],
  vite: { plugins: [tailwindcss()] },
});
