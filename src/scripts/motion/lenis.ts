import type { Cleanup } from './env';

/** Lenis smooth scroll on fine-pointer devices only (native scroll feels better on touch). */
export async function initLenis(): Promise<Cleanup> {
  const [{ default: Lenis }] = await Promise.all([import('lenis')]);
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -96 } });
  let raf = 0;
  const loop = (t: number) => {
    lenis.raf(t);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  // Keep ScrollTrigger in sync if GSAP is on the page
  void import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => lenis.on('scroll', ScrollTrigger.update));
  return () => {
    cancelAnimationFrame(raf);
    lenis.destroy();
  };
}
