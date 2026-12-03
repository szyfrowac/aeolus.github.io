/** When the scroll hero shows its still image instead of the video.
 * Must match the static-hero media query in globals.css. */
export const HERO_STATIC_GATES = [
  "(max-width: 720px)",
  "(orientation: portrait) and (max-width: 1024px)",
  "(orientation: portrait) and (pointer: coarse)",
  "(orientation: landscape) and (pointer: coarse) and (max-height: 560px)",
  "(prefers-reduced-motion: reduce)",
];
export const HERO_POSTER_URL = "/hero/build-poster.jpg";
