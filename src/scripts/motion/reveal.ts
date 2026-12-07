import type { Cleanup } from './env';

/**
 * [data-reveal]  fade + rise when scrolled into view. Siblings in [data-reveal-group] stagger via --reveal-i.
 * [data-clip]    clip-path image reveal (CSS in global.css).
 *
 * Uses a rAF-throttled position check on scroll/resize rather than IntersectionObserver: IO can miss
 * elements during fast programmatic or smooth (Lenis) scrolling, which would leave content hidden.
 * Anything at or above the reveal line is revealed, so jumps and anchor links never skip content.
 */
export function initReveal(root: ParentNode = document): Cleanup {
  let pending = [...root.querySelectorAll<HTMLElement>('[data-reveal], [data-clip]')].filter(
    (el) => !el.classList.contains('is-revealed'),
  );
  if (!pending.length) return () => {};

  for (const el of pending) {
    if (el.dataset.reveal === 'stagger' || el.parentElement?.hasAttribute('data-reveal-group')) {
      const sibs = [...(el.parentElement?.children ?? [])].filter((c) => c.hasAttribute('data-reveal'));
      el.style.setProperty('--reveal-i', String(Math.max(0, sibs.indexOf(el))));
    }
  }

  let raf = 0;
  const check = () => {
    raf = 0;
    const line = window.innerHeight * 0.88;
    pending = pending.filter((el) => {
      if (el.getBoundingClientRect().top < line) {
        el.classList.add('is-revealed');
        return false;
      }
      return true;
    });
    if (!pending.length) stop();
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(check);
  };
  const stop = () => {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    cancelAnimationFrame(raf);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  schedule();
  return stop;
}
