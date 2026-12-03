/** Content that changes over time. Used as the seed for the database and as the
 * fallback when the database is not configured. */

export type Milestone = {
  year: string;
  title: string;
  placeholder?: boolean;
  body: string;
  tags: string[];
  link?: { href: string; label: string };
};

export const milestones: Milestone[] = [
  {
    year: "2019",
    title: "Club founded at BPHC & ISDC 2019",
    body: "Aeolus began in 2019 out of the F-Block workshop at BITS Pilani, Hyderabad Campus. Competing in ISDC 2019 established our subsystem ownership model, validation checklists, and hands-on build culture.",
    tags: ["Founded 2019", "ISDC 2019", "F-Block Workshop"],
    link: { href: "/projects/isdc-2019", label: "ISDC 2019 mission brief" },
  },
  {
    year: "2020–2021",
    title: "Constitution formalised, and the club works remotely",
    placeholder: true,
    body: "Aeolus formalised its constitution in 2020. The pandemic years then moved the club online: CAD, simulation and small bench builds at home. We are still pulling the exact dates from the archive. Were you here then? Tell us what you built.",
    tags: ["Constitution 2020", "Archival Placeholder", "2020–2021"],
  },
  {
    year: "2022",
    title: "Night FPV racing debuts: DRL ’22 at ATMoS",
    body: "Aeolus brought illuminated FPV gate racing to campus nights during ATMoS, kicking off the annual DRL track tradition with student-built 5-inch racing quads.",
    tags: ["DRL ’22", "ATMoS", "FPV Racing"],
  },
  {
    year: "2023",
    title: "SAE AeroTHON 2023 & DRL ’23 night track",
    body: "Led by the 2023 board, Mechanical, Avionics, and Nucleus unified into a full competition pipeline for SAE AeroTHON 2023 while expanding the >350 m night FPV track at ATMoS.",
    tags: ["SAE AeroTHON 2023", "DRL ’23", "2023 Cohort"],
    link: { href: "/projects/sae-aerothon-2023", label: "SAE AeroTHON 2023" },
  },
  {
    year: "2024",
    title: "SAE AeroTHON 2024, DRL ’24 & QUARK ’24",
    body: "The 2024 season formalized structural airframe baselines, reusable test templates, and tuned attitude loops for SAE AeroTHON 2024, alongside sorties at QUARK ’24 and DRL ’24 at ATMoS.",
    tags: ["SAE AeroTHON 2024", "DRL ’24", "QUARK ’24"],
    link: { href: "/projects/sae-aerothon-2024", label: "SAE AeroTHON 2024" },
  },
  {
    year: "2025",
    title: "SAE AeroTHON 2025, ATMoS ’25, QUARK ’25 & TechWeek ’25",
    body: "Telemetry-driven autonomous mission turnarounds anchored SAE AeroTHON 2025, paired with campus-wide CAD-to-hover builds during TechWeek ’25, QUARK ’25, and ATMoS ’25.",
    tags: ["SAE AeroTHON 2025", "ATMoS ’25", "QUARK ’25", "TechWeek ’25"],
    link: { href: "/projects/sae-aerothon-2025", label: "SAE AeroTHON 2025" },
  },
  {
    year: "2026–27",
    title: "ChipWings, AuToWN’25, the BITS DRL at ATMoS ’26 & active research",
    body: "90+ students across Mechanical, Avionics, and Nucleus are advancing VLSID 2026 (ChipWings edge autonomy), Aerothon 2026–27 preparations, Swarm Robotics, Chakravaat, Pralaya, Drone Bank, and the Drone Testbench. In February 2026 the club ran the AuToWN’25 Autonomous Drone Competition with BITS WILP, for GPS-denied indoor drones, with the finale at BPHC on 20–21 February. At ATMoS ’26 in October, Aeolus’s BITS Drone Racing League put more than 15 drones flown by professional FPV pilots on the track, the largest field on the South India circuit.",
    tags: ["VLSID 2026", "AuToWN’25", "ATMoS ’26", "Aerothon 2026–27", "Swarm Robotics"],
    link: { href: "/projects/vlsid-2026-chipwings", label: "ChipWings research" },
  },
];

export const faq: { q: string; a: string }[] = [
  {
    q: "Who can join Aeolus?",
    a: "Any current student of BITS Pilani, Hyderabad Campus, from any discipline or year. Interest in drones and robotics is the only requirement.",
  },
  {
    q: "Do I need prior experience?",
    a: "No. Most members start with none. Workshops and sub-team mentoring cover CAD, electronics, flight control and software from the basics.",
  },
  {
    q: "How much time does it take?",
    a: "Usually 5–10 hours a week, depending on your role and project. Expect more in the weeks before a competition.",
  },
  {
    q: "How does recruitment work?",
    a: "Fill in the application form. We review applications, then invite shortlisted students to a short technical and personal interview.",
  },
];
