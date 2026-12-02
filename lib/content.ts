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
    title: "Remote CAD, simulation & bench continuity",
    placeholder: true,
    body: "The pandemic years moved the club online: CAD, simulation and small bench builds at home. We are still pulling the exact dates from the archive. Were you here then? Tell us what you built.",
    tags: ["Archival Placeholder", "2020–2021"],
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
    title: "VLSID 2026 ChipWings, Aerothon 2026–27 & active research",
    body: "90+ students across Mechanical, Avionics, and Nucleus are advancing VLSID 2026 (ChipWings edge autonomy), Aerothon 2026–27 preparations, Swarm Robotics, Chakravaat, Pralaya, Drone Bank, and the Drone Testbench.",
    tags: ["VLSID 2026", "Aerothon 2026–27", "Swarm Robotics", "ChipWings"],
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
