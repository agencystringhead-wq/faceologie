/** Feature flags. Flip in code; there is no runtime toggle. */
export const FEATURES = {
  /** Before/after results slider. Keep false until the client supplies consented photos (audit TODO #5). */
  results: false,
  /** Show a numeric Google rating. Keep false until the live GBP rating is confirmed (audit TODO #1). */
  googleRating: false,
} as const;
