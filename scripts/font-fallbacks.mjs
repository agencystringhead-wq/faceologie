// Prints metric-matched fallback @font-face rules (CLS guard) for the two web fonts.
import { createFontStack } from '@capsizecss/core';
import jost from '@capsizecss/metrics/jost';
import fraunces from '@capsizecss/metrics/fraunces';
import arial from '@capsizecss/metrics/arial';
import georgia from '@capsizecss/metrics/georgia';
import timesNewRoman from '@capsizecss/metrics/timesNewRoman';
for (const [a, b] of [
  [jost, arial],
  [fraunces, georgia],
  [fraunces, timesNewRoman],
]) {
  const { fontFaces } = createFontStack([a, b]);
  console.log(fontFaces);
}
