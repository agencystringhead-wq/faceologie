import type { Cleanup } from './env';

/** [data-tilt] cards tilt a few degrees toward the pointer (CSS 3D transform). */
export function initTilt(root: ParentNode = document): Cleanup {
  const offs: Cleanup[] = [];
  for (const el of root.querySelectorAll<HTMLElement>('[data-tilt]')) {
    const max = Number(el.dataset.tilt || 5);
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
      });
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      el.style.transform = '';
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
