/** Plain strings (no "use client"), so both server and client components can use them. */
const button =
  "tactile-btn inline-flex items-center justify-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer";
export const primaryButton = `${button} bg-primary text-primary-foreground hover:bg-primary-hover shadow-xs`;
export const secondaryButton = `${button} border border-hairline bg-surface text-ink hover:border-hairline-strong hover:bg-surface-low`;
