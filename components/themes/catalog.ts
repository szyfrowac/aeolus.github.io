export type ThemeInfo = {
  slug: string;
  href: string;
  name: string;
  pitch: string;
  mood: string;
  swatches: string[];
  type: string;
  tech: string[];
};

export const themes: ThemeInfo[] = [
  {
    slug: "graphite-lab",
    href: "/",
    name: "Graphite Lab",
    pitch:
      "The current site. Scroll the homepage and a racing quad assembles itself on the lab bench while a bill of materials ticks off each part. Every page is a numbered sheet in the club's drawing set.",
    mood: "Serious engineering lab. Precise, quiet, one signal-orange accent.",
    swatches: ["#13161b", "#1a1e24", "#e9ecef", "#ff6b2c", "#6fd3c1"],
    type: "Archivo + IBM Plex Sans + IBM Plex Mono",
    tech: ["Scroll-scrubbed video (Blob + gated seeks)", "GSAP SplitText", "IntersectionObserver reveals"],
  },
  {
    slug: "flight-path",
    href: "/themes/flight-path",
    name: "Flight Path",
    pitch:
      "A day on the field in 3D. Scroll from sunrise at the club tent to night: a detailed quad assembles itself, prototype frames bump and settle on the build mat, a survey drone paints a live crop map, a swarm spells AEOLUS at sunset, and the race lights up after dark.",
    mood: "Lively, warm and human. Every side of the club, with racing as the finale rather than the headline.",
    swatches: ["#bcd9ff", "#6f9e3f", "#ffb370", "#f25ad6", "#0d1226"],
    type: "Chakra Petch",
    tech: ["three.js", "@react-three/fiber", "@react-three/drei", "three-custom-shader-material", "@react-three/rapier"],
  },
  {
    slug: "where-we-fly",
    href: "/themes/where-we-fly",
    name: "Where We Fly",
    pitch:
      "An interactive WebGL globe that zooms from all-India competition arcs into BITS Pilani Hyderabad’s 350 m night FPV track and F-Block workshop, with swipeable photo reels per pin.",
    mood: "Reconnaissance atlas meets club scrapbook. Fast on mobile and desktop.",
    swatches: ["#060d1a", "#0b1628", "#59d0ff", "#f25ad6", "#4ee6a6"],
    type: "Chakra Petch + Space Grotesk",
    tech: ["cobe WebGL globe", "embla-carousel-react", "SVG campus flight grid"],
  },
  {
    slug: "blueprint",
    href: "/themes/blueprint",
    name: "Blueprint",
    pitch: "A cyanotype engineering drawing. Scroll draws the quad line by line, then explodes it into labelled parts.",
    mood: "The workshop side of Aeolus. Precise, nerdy, good for sponsors.",
    swatches: ["#0f3d6e", "#164c85", "#eaf2ff", "#9cc3f0", "#ffd166"],
    type: "IBM Plex Sans Condensed",
    tech: ["GSAP ScrollTrigger", "Lenis smooth scroll", "SVG"],
  },
  {
    slug: "crash",
    href: "/themes/crash",
    name: "Crash",
    pitch: "“Build. Fly. Crash.” taken literally. The words fall with real physics and you can grab and throw them.",
    mood: "Playful, brutalist hazard-tape. Made for recruitment season.",
    swatches: ["#ffd400", "#111111", "#ffffff", "#ff4d2e"],
    type: "Archivo Black + Archivo",
    tech: ["matter-js physics", "pointer drag"],
  },
  {
    slug: "ground-control",
    href: "/themes/ground-control",
    name: "Ground Control",
    pitch: "The site as a ground-station screen. An artificial horizon follows your mouse and a drone flies a waypoint route.",
    mood: "Autonomy and avionics. For Aerothon and research projects.",
    swatches: ["#121512", "#1d221d", "#ffb000", "#59d0ff", "#d8e0d0"],
    type: "Saira Condensed + Saira",
    tech: ["GSAP MotionPath", "canvas telemetry", "SVG"],
  },
];
