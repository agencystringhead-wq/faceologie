# Design system (Phase 2)

Live reference: `/styleguide/` (noindex, left out of the sitemap). Contrast results: [contrast.md](contrast.md).

## Files

| Area | Path |
|---|---|
| Tokens, type scale, glass recipe, motion CSS | `src/styles/global.css` |
| Glass components | `src/components/glass/` GlassPanel, GlassCard, GlassPill, GlassNav, GlassStat |
| UI components | `src/components/ui/` Button, Eyebrow, SectionHeading, Tag, TreatmentCard, Accordion, Marquee, MobileActionBar, Logo |
| Motion utilities | `src/scripts/motion/` (entry `index.ts`) |
| Document shell | `src/layouts/BaseLayout.astro` |
| Contrast checker | `scripts/contrast.mjs` (`npm run contrast`, exits 1 on a failing required pair) |

## Decisions made (and why)

- **Fonts:** Jost (Futura stand-in, no Futura PT license confirmed) for body and UI; Fraunces for H1/H2, display and pull quotes. Both self-hosted variable woff2, latin subset only: Jost 27 KB, Fraunces 37 KB. Only those two files are preloaded. Fallbacks are metric-matched with `@capsizecss/metrics` to prevent layout shift.
- **Nothing below 16px.** Eyebrows are 16px tracked caps rather than the usual 12 to 13px.
- **`--body` is `#5E5E5E`**, not `#707070`: the original fails 4.5:1 on sand (4.12:1).
- **New token `--brand-orange-ink` `#A8440A`** for small orange text (links, eyebrows) on cream and sand. `--brand-orange-deep` only passes on pure white (4.63:1) and fails on cream (4.37:1).
- **Primary CTA gradient is `#A8440A` to `#BE5619`**, not orange to gold: a white label on gold is about 2.2:1. The orange-to-gold gradient is kept for rules, icon chips, the hover sheen and the hero glow.
- **On dark surfaces, links and eyebrows use gold** (6.3:1). Bright orange on ink is 4.43:1, so it's used only for large text and focus rings.
- **Glass fills are set so text passes in the worst case**, not the typical case: dark glass is 78% ink (white text stays 6.9:1 even over pure white), light glass is 70% white with `#444` muted text (4.65:1 over pure black). Inside glass, accent text falls back to the text colour because orange and gold can't guarantee contrast over an unknown backdrop. Light glass doesn't go directly on photos: use dark glass, or `.scrim-photo`.
- **`variant="auto"`** (the default) makes glass follow its surface: light on cream, dark inside `.surface-dark`.
- **Refraction** (SVG `feTurbulence` + `feDisplacementMap` inside `backdrop-filter`) is added only when JS detects Chromium (`html.has-refraction`). Safari and Firefox get plain frosted glass. No backdrop-filter support, or `prefers-reduced-transparency`, gives solid fills.
- **Book CTAs point to `#contact-us`**, the shared booking block (JotForm 221523844965058), the same as every live "Book Now". Phase 3 adds that block to every page.

## Motion

| Attribute or class | Effect | Cost |
|---|---|---|
| `data-reveal`, `data-reveal="stagger"` | Fade and rise on enter, 90ms stagger | CSS + IntersectionObserver |
| `data-clip` | Clip-path image reveal | CSS + IO |
| `data-counter="31"` | Count up once (real numbers only) | ~0.5 KB |
| `data-magnetic` | Button pulls toward the pointer | fine pointers only |
| `data-tilt` | Card 3D tilt | fine pointers only |
| `.cursor-light` | Pointer-following glow on dark sections | fine pointers only |
| `data-split` | SplitText word reveal | lazy GSAP (core 27 KB + ScrollTrigger 17 KB + SplitText 3 KB gz) |
| `data-parallax="0.15"` | Scrubbed parallax | lazy GSAP |
| `data-pin-steps` + `data-step` | Pinned step sequence ("How a visit works") | lazy GSAP |
| Lenis | Smooth scroll, fine pointers only, synced to ScrollTrigger | 6 KB gz, lazy |

GSAP and Lenis load only on pages that use them. The always-on JS is about 9 KB gzipped (motion bootstrap, View Transitions router, prefetch).

`prefers-reduced-motion`: no Lenis, no GSAP, no tilt, magnetic or parallax, reveals show instantly, the marquee becomes a static row. A 3.5s safety net shows all content if the motion bundle never runs.

**Hero rule for Phase 3:** the home H1 won't use `data-split` (it hides text until GSAP loads, which would hurt LCP). It gets a CSS-only reveal instead.

## Known gaps

- `TODO(client)`: vector (SVG) logo. Only a 460px PNG exists, so the logo is sized at 150 to 170px.
- Credential logos are small rasters with baked-in light-grey backgrounds. SVG versions would look much better in the marquee.
- The mobile header has no menu button yet. The full-screen glass menu comes in Phase 3 with the mega-menus.
