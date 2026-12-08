import type { Cleanup } from './env';

/** [data-glass-nav] gets .is-scrolled as soon as the page moves (1px sentinel), so the header bar appears
 *  before any hero photo can pass under the transparent nav. */
export function initNav(): Cleanup {
  const nav = document.querySelector<HTMLElement>('[data-glass-nav]');
  if (!nav) return () => {};
  const sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none';
  sentinel.setAttribute('aria-hidden', 'true');
  document.body.prepend(sentinel);
  const io = new IntersectionObserver(([e]) => nav.classList.toggle('is-scrolled', !e?.isIntersecting));
  io.observe(sentinel);
  return () => {
    io.disconnect();
    sentinel.remove();
  };
}
