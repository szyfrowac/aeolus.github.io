/**
 * The aircraft the club has built or flies. Only facts that already appear elsewhere
 * on the site are filled in; every other spec is left undefined and shows as
 * "to be added". Fill a field in only from the build team's own records.
 */

export type SpecKey = "frame" | "flightController" | "propulsion" | "battery" | "weight" | "flightTime" | "payload";

export const SPEC_LABELS: Record<SpecKey, string> = {
  frame: "Frame",
  flightController: "Flight controller",
  propulsion: "Propulsion",
  battery: "Battery",
  weight: "All-up weight",
  flightTime: "Flight time",
  payload: "Payload / sensors",
};

export type Aircraft = {
  id: string;
  name: string;
  /** Multirotor, fixed-wing, ... (only when known). */
  kind?: string;
  role: string;
  years: string;
  status: "Flying" | "In development" | "Retired" | "Research";
  projectSlug?: string;
  image?: string;
  specs: Partial<Record<SpecKey, string>>;
};

export const fleet: Aircraft[] = [
  {
    id: "aerothon-iii",
    name: "AeroTHON-III",
    role: "High-endurance autonomous mission UAV for SAE AeroTHON 2025",
    years: "2025",
    status: "Flying",
    projectSlug: "sae-aerothon-2025",
    specs: {},
  },
  {
    id: "aerothon-ii",
    name: "AeroTHON-II",
    role: "Lightweight competition airframe built under SAE AeroTHON 2024 payload rules",
    years: "2024",
    status: "Retired",
    projectSlug: "sae-aerothon-2024",
    specs: {},
  },
  {
    id: "aerothon-i",
    name: "AeroTHON-I",
    role: "The club's first SAE AeroTHON integration build",
    years: "2023",
    status: "Retired",
    projectSlug: "sae-aerothon-2023",
    specs: {},
  },
  {
    id: "drl-racer",
    name: "DRL racing quad",
    kind: "Multirotor · quadcopter",
    role: "Student-built FPV racer flown through the LED gates on the ATMoS night track",
    years: "2022–2025",
    status: "Flying",
    image: "/photos/race-quad-grass.jpg",
    specs: { frame: "5-inch racing quad" },
  },
  {
    id: "m4-mod",
    name: "M4-MOD",
    kind: "Multirotor",
    role: "Legacy multirotor rebuilt around modular payload, compute and actuation mounts",
    years: "Ongoing",
    status: "In development",
    projectSlug: "m4-reimagined",
    specs: {},
  },
  {
    id: "chakravaat",
    name: "Chakravaat",
    role: "Mission UAV that keeps flying in changing field weather, with adaptive control",
    years: "Ongoing",
    status: "Research",
    projectSlug: "chakravaat",
    specs: {},
  },
  {
    id: "pralaya",
    name: "Pralaya",
    role: "Rapid-deployment UAV with deterministic failsafes for time-critical missions",
    years: "Ongoing",
    status: "Research",
    projectSlug: "pralaya",
    specs: {},
  },
  {
    id: "murmuration",
    name: "Murmuration swarm",
    role: "Several UAVs flying in formation with decentralised task allocation",
    years: "Ongoing",
    status: "Research",
    projectSlug: "swarm-robotics",
    specs: {},
  },
  {
    id: "genesis-19",
    name: "GENESIS-19",
    role: "The club's first competition UAV, flown at ISDC 2019",
    years: "2019",
    status: "Retired",
    projectSlug: "isdc-2019",
    specs: {},
  },
];
