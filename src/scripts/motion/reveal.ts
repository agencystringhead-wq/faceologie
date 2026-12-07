import type { Cleanup } from './env';

/**
 * [data-reveal]  fade + rise when scrolled into view. Siblings stagger via --reveal-i.
 * [data-clip]    clip-path image reveal (CSS in global.css).
 * Pure IntersectionObserver + CSS transitions, no GSAP needed.
 */
export function initReveal(root: ParentNode = document): Cleanup {
  const els = [...root.querySelectorAll<HTMLElement>('[data-reveal], [data-clip]')].filter(
    (el) => !el.classList.contains('is-revealed'),
  );
  if (!els.length) return () => {};
  // Stagger: index among siblings that also reveal
  for (const el of els) {
    if (el.dataset.reveal === 'stagger' || el.parentElement?.hasAttribute('data-reveal-group')) {
      const sibs = [...(el.parentElement?.children ?? [])].filter((c) => c.hasAttribute('data-reveal'));
      el.style.setProperty('--reveal-i', String(sibs.indexOf(el)));
    }
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-revealed');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
