/**
 * The photo behind each page's header, and behind the dark bands. Change a page's
 * photo here: put the file in public/photos/ and point its entry at it.
 *
 * `position` is the CSS object-position: which part of the photo stays in view when
 * the header crops it (for example "50% 70%" keeps the lower middle).
 *
 * Club photos: Velocity Vortex at ATMoS 2025 (the sim race), the WILP workshop, a 3D
 * printer and a quad. The race-night photo and the hero video's
 * build frames fill the rest.
 */

export type Art = { src: string; position?: string };

const RACE_NIGHT: Art = { src: "/D72_2524.jpg", position: "50% 65%" };
const BUILD_EXPLODED: Art = { src: "/hero/build-poster.jpg", position: "50% 45%" };
const BUILD_DONE: Art = { src: "/hero/build-ending.jpg", position: "60% 60%" };

const photo = (name: string, position = "50% 50%"): Art => ({ src: `/photos/${name}.jpg`, position });

/** Header photo per page. Pages not listed keep the plain drawing-sheet header. */
export const PAGE_ART: Record<string, Art> = {
  "/about": photo("sim-race-laptop", "50% 40%"),
  "/projects": photo("printer-night", "50% 45%"),
  "/fleet": photo("quad-top", "50% 45%"),
  "/team": photo("sim-race-desk", "60% 40%"),
  "/events": photo("sim-race-crowd", "50% 35%"),
  "/achievements": RACE_NIGHT,
  "/learn": photo("wilp-talk", "70% 50%"),
  "/blog": photo("printer-glow", "50% 45%"),
  "/sponsors": photo("wilp-audience", "50% 55%"),
  "/join": photo("sim-race-stations", "50% 40%"),
  "/contact": BUILD_DONE,
  "/alumni": BUILD_EXPLODED,
};

export const FOOTER_ART: Art = RACE_NIGHT;

export function artFor(pathname: string): Art | undefined {
  return PAGE_ART[pathname];
}

/** The footer band's photo, never the same one as the page header just above it. */
export function footerArtFor(pathname: string): Art {
  return PAGE_ART[pathname]?.src === FOOTER_ART.src ? BUILD_DONE : FOOTER_ART;
}
