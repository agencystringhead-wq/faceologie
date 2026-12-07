import type { Cleanup } from './env';

/** [data-counter="31"] counts up from 0 once visible. Only use on real, verified numbers. */
export function initCounters(root: ParentNode = document): Cleanup {
  const els = [...root.querySelectorAll<HTMLElement>('[data-counter]')];
  if (!els.length) return () => {};
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const el = e.target as HTMLElement;
        const target = Number(el.dataset.counter);
        const decimals = (el.dataset.counter?.split('.')[1] ?? '').length;
        const start = performance.now();
        const dur = 1600;
        const tick = (t: number) => {
          const p = Math.min(1, (t - start) / dur);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = (target * eased).toFixed(decimals);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    },
    { threshold: 0.6 },
  );
  els.forEach((el) => {
    el.textContent = '0';
    io.observe(el);
  });
  return () => io.disconnect();
}
