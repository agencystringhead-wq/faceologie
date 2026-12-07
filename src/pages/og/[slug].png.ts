/**
 * Per-page Open Graph images (1200x630 PNG), rendered at build time with Satori + Resvg in the brand style:
 * cream card, orange-to-gold glow, Fraunces title, Jost eyebrow, wordmark. Static output: one file per page.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { ogCards, type OgCard } from '@/lib/og';
import { snapshotSlug } from '@/lib/schema';

const root = process.cwd();
const font = (p: string) => fs.readFileSync(path.join(root, 'node_modules', p));
const fonts = [
  {
    name: 'Fraunces',
    data: font('@fontsource/fraunces/files/fraunces-latin-400-normal.woff'),
    weight: 400 as const,
    style: 'normal' as const,
  },
  {
    name: 'Fraunces',
    data: font('@fontsource/fraunces/files/fraunces-latin-400-italic.woff'),
    weight: 400 as const,
    style: 'italic' as const,
  },
  {
    name: 'Jost',
    data: font('@fontsource/jost/files/jost-latin-500-normal.woff'),
    weight: 500 as const,
    style: 'normal' as const,
  },
];
const logo = `data:image/png;base64,${fs.readFileSync(path.join(root, 'src/assets/wp/2022/04/Footer-Logo.png')).toString('base64')}`;

export const getStaticPaths: GetStaticPaths = async () =>
  (await ogCards()).map((card) => ({ params: { slug: snapshotSlug(card.path) }, props: { card } }));

export const GET: APIRoute = async ({ props }) => {
  const { card } = props as { card: OgCard };
  const size = card.title.length > 60 ? 58 : card.title.length > 36 ? 68 : 84;
  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: 1200,
          height: 630,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          gap: 110,
          padding: '64px 72px',
          background: '#FBF8F3',
          position: 'relative',
          fontFamily: 'Jost',
        },
        children: [
          {
            type: 'div',
            props: {
              style: {
                position: 'absolute',
                right: -140,
                top: -160,
                width: 620,
                height: 620,
                borderRadius: 620,
                background:
                  'radial-gradient(circle at 40% 40%, #FBE3B0 0%, #E0A21D 38%, #CF540D 70%, rgba(207,84,13,0) 100%)',
                opacity: 0.85,
              },
            },
          },
          { type: 'img', props: { src: logo, width: 230, height: 35, style: { position: 'relative' } } },
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                maxWidth: 900,
                position: 'relative',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      color: '#A8440A',
                      fontSize: 26,
                      letterSpacing: 4,
                      textTransform: 'uppercase',
                    },
                    children: [
                      {
                        type: 'div',
                        props: {
                          style: {
                            width: 48,
                            height: 3,
                            background: 'linear-gradient(90deg,#CF540D,#E0A21D)',
                          },
                        },
                      },
                      card.eyebrow,
                    ],
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      fontFamily: 'Fraunces',
                      fontSize: size,
                      lineHeight: 1.05,
                      color: '#2A2B2D',
                      letterSpacing: -1,
                    },
                    children: card.title,
                  },
                },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: {
                position: 'absolute',
                left: 72,
                top: 540,
                width: 1056,
                display: 'flex',
                justifyContent: 'space-between',
                color: '#5E5E5E',
                fontSize: 26,
              },
              children: [
                { type: 'div', props: { children: '8220 Walnut Hill Lane, Suite 206, Dallas' } },
                { type: 'div', props: { children: '(469) 949-4293' } },
              ],
            },
          },
        ],
      },
    } as Parameters<typeof satori>[0],
    { width: 1200, height: 630, fonts },
  );
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
