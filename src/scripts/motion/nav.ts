import type { Cleanup } from './env';

/** [data-glass-nav] gets .is-scrolled once the page moves, so the pill shrinks. */
export function initNav(): Cleanup {
  const nav = document.querySelector<HTMLElement>('[data-glass-nav]');
  if (!nav) return () => {};
  const sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:80px;pointer-events:none';
  sentinel.setAttribute('aria-hidden', 'true');
  document.body.prepend(sentinel);
  const io = new IntersectionObserver(([e]) => nav.classList.toggle('is-scrolled', !e?.isIntersecting));
  io.observe(sentinel);
  return () => {
    io.disconnect();
    sentinel.remove();
  };
}
