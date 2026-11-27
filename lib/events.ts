export type EventSlide = {
  caption: string;
  year: string;
  src?: string;
  placeholderNote?: string;
};

export type FlightSite = {
  id: string;
  name: string;
  region: string;
  coords: [number, number]; // [lat, lng]
  coordsNote?: string;
  years: string;
  tag: string;
  summary: string;
  slides: EventSlide[];
  campusZone?: {
    x: number; // 0..100 on campus map
    y: number;
    sector: string;
  };
};

/**
 * Flight & competition pins derived strictly from repo data (lib/projects.ts, app/page.tsx)
 * and club Instagram highlights (DRL '22–'24, ATMoS '25, QUARK '24/'25, TechWeek '25, Aerothon 2026–27).
 */
export const FLIGHT_SITES: FlightSite[] = [
  {
    id: "bphc-atmos",
    name: "ATMoS Night FPV Track & DRL",
    region: "BITS Pilani, Hyderabad Campus",
    coords: [17.5449, 78.5718],
    years: "2022–2025",
    tag: "DRL ’22–’24 · ATMoS ’25",
    summary:
      "Home turf night FPV racing through LED gates on tracks over 350 m long during ATMoS, alongside student-built 5-inch racing quads.",
    campusZone: { x: 64, y: 38, sector: "Athletics Field · 350 m Night Gate Loop" },
    slides: [
      {
        caption: "ATMoS race night — LED gate approach",
        year: "2023",
        src: "/photos/atmos-race-night.jpg",
      },
      {
        caption: "5-inch racing quad resting on the grass before heats",
        year: "2023",
        src: "/photos/race-quad-grass.jpg",
      },
      {
        caption: "FPV race line & illuminated gates at ATMoS",
        year: "2023",
        src: "/D72_2524.jpg",
      },
      {
        caption: "ATMoS ’25 race heats & pilot pit lane",
        year: "2025",
        placeholderNote: "Placeholder — add club ATMoS ’25 highlight photo",
      },
    ],
  },
  {
    id: "bphc-workshop",
    name: "F-Block Workshop & TechWeek",
    region: "BITS Pilani, Hyderabad Campus",
    coords: [17.5458, 78.5709],
    years: "2019–2026",
    tag: "TechWeek ’25 · WILP · Bench",
    summary:
      "Aeolus's F-Block workshop where frames are CAD-modelled, cut in 3K carbon fibre, wired with STM32 stacks, and validated on the Drone Testbench.",
    campusZone: { x: 34, y: 56, sector: "F-Block Academic Wing · Aeolus Lab & Testbench" },
    slides: [
      {
        caption: "Aeolus fleet & competition airframe cover",
        year: "2025",
        src: "/aeoluscover.png",
      },
      {
        caption: "TechWeek ’25 — CAD & first-hover student build showcase",
        year: "2025",
        placeholderNote: "Placeholder — add TechWeek ’25 workshop photo",
      },
      {
        caption: "WILP Autonomous Drone Workshop — ROS 2 & SITL lab",
        year: "2025",
        placeholderNote: "Placeholder — add WILP hands-on lab photo",
      },
    ],
  },
  {
    id: "aerothon-circuit",
    name: "SAE AeroTHON & Research Sorties",
    region: "Southern India Competition Circuit",
    coords: [12.9716, 77.5946],
    coordsNote: "Representative regional pin — exact annual SAE airfield placeholder",
    years: "2023–2027",
    tag: "SAE AeroTHON ’23–’25 · Aerothon 2026–27 · VLSID ’26",
    summary:
      "National autonomous UAV campaigns focused on mission planning, telemetry-driven iteration, payload delivery, and the VLSID 2026 ChipWings onboard-compute track.",
    campusZone: { x: 74, y: 70, sector: "Open Test Field · Autonomous Waypoint & Survey Trials" },
    slides: [
      {
        caption: "SAE AeroTHON 2025 autonomous UAV platform",
        year: "2025",
        src: "/aeoluscover.png",
      },
      {
        caption: "SAE AeroTHON 2024 airframe & control validation",
        year: "2024",
        src: "/D72_2524.jpg",
      },
      {
        caption: "Aerothon 2026–27 trial sortie & ground station",
        year: "2026–27",
        placeholderNote: "Placeholder — add Aerothon 2026–27 flight trial photo",
      },
    ],
  },
  {
    id: "quark-goa",
    name: "QUARK ’24 & ’25 Delegations",
    region: "BITS Pilani, K.K. Birla Goa Campus",
    coords: [15.3911, 73.8782],
    years: "2024–2025",
    tag: "QUARK ’24 · QUARK ’25",
    summary:
      "Inter-campus technical festival sorties at BITS Goa — competing with custom multirotor builds and exchanging flight-stack designs.",
    slides: [
      {
        caption: "QUARK ’25 aerial robotics contingent",
        year: "2025",
        placeholderNote: "Placeholder — add QUARK ’25 highlight photo",
      },
      {
        caption: "QUARK ’24 pit bench & pre-flight checks",
        year: "2024",
        placeholderNote: "Placeholder — add QUARK ’24 highlight photo",
      },
    ],
  },
  {
    id: "isdc-2019",
    name: "ISDC 2019 Founding Milestone",
    region: "India (National Competition)",
    coords: [19.076, 72.8777],
    coordsNote: "Representative national pin — 2019 host venue archival placeholder",
    years: "2019",
    tag: "ISDC 2019 · Founding Year",
    summary:
      "One of Aeolus's earliest external UAV engagements, establishing subsystem ownership, documentation standards, and pre-flight validation discipline.",
    slides: [
      {
        caption: "ISDC 2019 — archival competition photo slot",
        year: "2019",
        placeholderNote: "Placeholder — add archival ISDC 2019 team photo",
      },
    ],
  },
];
