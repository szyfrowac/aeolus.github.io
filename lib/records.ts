/**
 * Competition results taken from official, public documents. Every line here has a
 * source a visitor can open. Add a result only when there is a document to cite;
 * anything else stays "to be added" on the site.
 *
 * Checked on 3 December 2026 against SAEINDIA's AeroTHON pages and result PDFs; AuToWN'25
 * dates confirmed by the club president.
 */

export type RecordSource = { label: string; href: string };

export type CompetitionRecord = {
  /** Short result for the Achievements table. */
  result: string;
  /** The facts, one per line, for the project page. */
  facts: string[];
  sources: RecordSource[];
};

const SAE = "https://saeindia.org/jbframework/uploads";

export const records: Record<string, CompetitionRecord> = {
  "sae-aerothon-2025": {
    result: "Phase 2 finalist (one of 27 teams)",
    facts: [
      "AeroTHON 2025 was the 5th edition, themed Surveillance and Disaster Management.",
      "Phase 1 (design, 14 June 2025): Aeolus, team AT2025038, was shortlisted for Phase 2.",
      "Phase 2 (13–15 November 2025, CHRIST University, Kengeri Campus, Bengaluru): Aeolus was one of 27 teams from across India to fly.",
      "Phase 2 had a manual obstacle course with a payload drop into a pool (M1), an autonomous obstacle-avoidance and payload-drop round (M2), and the Tiger's Cage startup pitch.",
    ],
    sources: [
      { label: "SAEINDIA: AeroTHON 2025 Phase 1 results", href: `${SAE}/2025/06/AeroTHON2025_Phase-1_Results.pdf` },
      { label: "CHRIST University: AeroTHON 2025 Phase 2 report", href: "https://bkc.christuniversity.in/uploads/activities/SAE%20AeroTHON%202025_20251120121524.pdf" },
      { label: "SAEINDIA: AeroTHON 2025 winners", href: `${SAE}/2026/01/AeroTHON2025-Phase2-Winner-List.pdf` },
    ],
  },
  "sae-aerothon-2024": {
    result: "Shortlisted for Phase 2",
    facts: [
      "AeroTHON 2024 was the 4th edition, themed Surveillance and Disaster Management.",
      "Phase 1 (design, results 5 July 2024): Aeolus, team AT2024030, was shortlisted for Phase 2.",
      "Phase 2, the build-and-fly round, ran 14–16 November 2024 at GITAM (Deemed to be University), Bengaluru.",
    ],
    sources: [
      { label: "SAEINDIA: AeroTHON 2024 Phase 1 results", href: `${SAE}/2024/07/AeroTHON-2024-Phase-1-Result.pdf` },
      { label: "SAEINDIA: AeroTHON 2024 Phase 2", href: `${SAE}/2024/11/AeroTHON-2024-Phase2.pdf` },
    ],
  },
  "sae-aerothon-2023": {
    result: "Phase 1: 74th, 44.25 / 100",
    facts: [
      "Aeolus entered AeroTHON 2023 as team AT2023-088.",
      "Phase 1 (design report and presentation, June 2023): 35.25 / 90 for the design report and 9.00 / 10 for the presentation, a total of 44.25 / 100 and rank 74.",
      "Only the top 20 teams went on to Phase 2, so 2023 was a design-round entry.",
    ],
    sources: [
      { label: "SAEINDIA: AeroTHON 2023 Phase 1 final rank list", href: `${SAE}/2023/07/Aerothon-2023-Phase-1-Final-Rank-List.pdf` },
      { label: "SAEINDIA: AeroTHON 2023 event page", href: "https://www.saeindia.org/events/aerothon2023/" },
    ],
  },
  "wilp-autonomous-drone-workshop": {
    result: "AuToWN’25 finale, 20–21 Feb 2026",
    facts: [
      "Aeolus and BITS WILP ran the AuToWN’25 Autonomous Drone Competition, for GPS-denied indoor drones.",
      "Teams of four to six qualified in a ROS 2 and Gazebo simulation round, then flew on site at BITS Pilani Hyderabad Campus.",
      "The finale ran on 20–21 February 2026, with a prize pool of up to ₹1,00,000.",
    ],
    sources: [
      { label: "Aeolus BPHC on LinkedIn: competition announcement", href: "https://www.linkedin.com/company/aeolus-bphc" },
      { label: "BITS WILP: AuToWN’25", href: "https://bits-pilani-wilp.ac.in/autown/" },
    ],
  },
};
