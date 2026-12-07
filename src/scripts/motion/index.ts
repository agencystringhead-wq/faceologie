/**
 * Motion entry point. Runs on every page load (and after View Transition swaps).
 * Reduced motion: no Lenis, no GSAP, no parallax/tilt/magnetic; reveals are skipped (content visible).
 */
import { reducedMotion, finePointer, supportsRefraction, type Cleanup } from './env';
import { initReveal } from './reveal';
import { initCounters } from './counter';
import { initMagnetic } from './magnetic';
import { initTilt } from './tilt';
import { initCursorLight } from './cursor-light';
import { initNav } from './nav';
import { initGsapEffects } from './gsap-effects';
import { initLenis } from './lenis';

let cleanups: Cleanup[] = [];
let lenisCleanup: Cleanup | null = null;

export async function initMotion(): Promise<void> {
  const html = document.documentElement;
  html.classList.toggle('has-refraction', supportsRefraction());
  cleanups.push(initNav());
  if (reducedMotion()) {
    html.classList.remove('motion-ok');
    return;
  }
  html.classList.add('motion-ok');
  cleanups.push(initReveal(), initCounters());
  if (finePointer()) {
    cleanups.push(initMagnetic(), initTilt(), initCursorLight());
    if (!lenisCleanup && !document.querySelector('[data-no-lenis]')) lenisCleanup = await initLenis();
  }
  cleanups.push(await initGsapEffects());
}

export function destroyMotion(): void {
  cleanups.forEach((c) => c());
  cleanups = [];
}
