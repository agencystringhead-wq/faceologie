import type { Cleanup } from './env';

/** .cursor-light sections get a soft orange light that follows the pointer (--mx/--my). */
export function initCursorLight(root: ParentNode = document): Cleanup {
  const offs: Cleanup[] = [];
  for (const el of root.querySelectorAll<HTMLElement>('.cursor-light')) {
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    };
    el.addEventListener('pointermove', move);
    offs.push(() => el.removeEventListener('pointermove', move));
  }
  return () => offs.forEach((f) => f());
}
