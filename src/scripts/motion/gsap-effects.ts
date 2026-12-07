import type { Cleanup } from './env';

/**
 * GSAP-powered effects, loaded only when the page has elements that need them:
 *   [data-split]     headline line + word reveal (SplitText)
 *   [data-parallax]  vertical parallax, value = strength (e.g. "0.15")
 *   [data-pin-steps] pinned step sequence (children [data-step])
 */
export async function initGsapEffects(root: ParentNode = document): Promise<Cleanup> {
  const splits = [...root.querySelectorAll<HTMLElement>('[data-split]')];
  const parallax = [...root.querySelectorAll<HTMLElement>('[data-parallax]')];
  const pins = [...root.querySelectorAll<HTMLElement>('[data-pin-steps]')];
  if (!splits.length && !parallax.length && !pins.length) return () => {};

  const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('gsap/SplitText'),
  ]);
  gsap.registerPlugin(ScrollTrigger, SplitText);
  await document.fonts.ready;

  const ctx = gsap.context(() => {
    for (const el of splits) {
      const split = SplitText.create(el, {
        type: 'lines,words',
        linesClass: 'split-line',
        autoSplit: true,
        aria: 'auto',
        onSplit(self) {
          return gsap.from(self.words, {
            yPercent: 110,
            opacity: 0,
            duration: 1.1,
            ease: 'expo.out',
            stagger: 0.045,
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          });
        },
      });
      el.dataset.splitReady = '';
      void split;
    }
    for (const el of parallax) {
      const amount = Number(el.dataset.parallax || 0.15) * 100;
      gsap.fromTo(
        el,
        { yPercent: -amount / 2 },
        {
          yPercent: amount / 2,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    }
    const pinOk = window.matchMedia('(min-width: 1024px) and (min-height: 640px)').matches;
    for (const wrap of pinOk ? pins : []) {
      const steps = [...wrap.querySelectorAll<HTMLElement>('[data-step]')];
      if (steps.length < 2) continue;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: () => `+=${window.innerHeight * steps.length * 0.8}`,
          pin: true,
          scrub: 0.6,
        },
      });
      steps.forEach((s, i) => {
        if (i === 0) return;
        tl.fromTo(s, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1 }, i);
        const prev = steps[i - 1];
        if (prev) tl.to(prev, { autoAlpha: 0, y: -40, duration: 1 }, i);
      });
    }
  }, root as Element);

  return () => ctx.revert();
}
