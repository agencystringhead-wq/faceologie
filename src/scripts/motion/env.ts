/** Environment checks shared by every motion utility. */
export const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const coarsePointer = (): boolean => window.matchMedia('(pointer: coarse)').matches;
export const finePointer = (): boolean => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Low-end or data-saving devices skip the 3D hero and heavy effects. */
export const lowEnd = (): boolean => {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  return (
    (navigator.hardwareConcurrency ?? 8) <= 4 ||
    nav.connection?.saveData === true ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 4)
  );
};

/** Chromium supports url() SVG filters inside backdrop-filter; Safari and Firefox don't render them. */
export const supportsRefraction = (): boolean => {
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData
    ?.brands;
  // Desktop only: the displacement filter is a costly paint on phones.
  return (
    !!brands?.some((b) => b.brand === 'Chromium') &&
    CSS.supports('backdrop-filter', 'blur(1px)') &&
    finePointer()
  );
};

export type Cleanup = () => void;
