import type { Cleanup } from './env';

/** [data-magnetic] buttons drift toward the pointer (fine pointers only). */
export function initMagnetic(root: ParentNode = document): Cleanup {
  const offs: Cleanup[] = [];
  for (const el of root.querySelectorAll<HTMLElement>('[data-magnetic]')) {
    const inner = el.querySelector<HTMLElement>('[data-magnetic-inner]');
    const strength = Number(el.dataset.magneticStrength ?? 0.28);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (inner) inner.style.transform = `translate3d(${x * 0.35}px, ${y * 0.35}px, 0)`;
    };
    const leave = () => {
      el.style.transform = '';
      if (inner) inner.style.transform = '';
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    offs.push(() => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      leave();
    });
  }
  return () => offs.forEach((f) => f());
}
