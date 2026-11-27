"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { PersonCard } from "@/components/site/person-card";
import { allRosterMembers, TEAM_YEARS, type TeamYearTab } from "@/lib/team";

const DEPARTMENTS = ["All", "Nucleus", "Mechanical", "Avionics"] as const;

export default function TeamPage() {
  const [selectedYear, setSelectedYear] = useState<TeamYearTab>("2025–26");
  const [activeDept, setActiveDept] = useState<string>("All");

  const filteredTeam = useMemo(() => {
    if (selectedYear === "2019–2022") return [];
    return allRosterMembers.filter(
      (m) => m.year === selectedYear && (activeDept === "All" || m.dept === activeDept)
    );
  }, [selectedYear, activeDept]);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="The team" eyebrow="Club Roster" accent="cyan">
        Browse Aeolus cohorts by academic year. Nucleus leads club operations; Mechanical and Avionics design, build
        and fly the aircraft.
      </PageIntro>

      {/* Year selector tabs (current team + alumni cohorts) */}
      <div className="mt-10 flex flex-col gap-4 border-b border-strut pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Select team year" className="flex flex-wrap items-center gap-2">
          <span className="mr-2 font-display text-sm text-haze">Year</span>
          {TEAM_YEARS.map((yr) => {
            const active = selectedYear === yr;
            return (
              <button
                key={yr}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedYear(yr)}
                className={`rounded px-4 py-2 font-display text-sm font-semibold tabular-nums transition-colors ${
                  active
                    ? "bg-gate text-night"
                    : "border border-strut bg-hull/50 text-fog/85 hover:border-haze hover:text-fog"
                }`}
              >
                {yr}
                {yr === "2025–26" && <span className="ml-1.5 text-xs font-normal opacity-85">(Current)</span>}
              </button>
            );
          })}
        </div>

        <Link href="/alumni" className="font-display text-sm text-haze underline-offset-4 hover:text-gate hover:underline">
          View full alumni directory →
        </Link>
      </div>

      {/* Sub-team filter */}
      {selectedYear !== "2019–2022" && (
        <div role="group" aria-label="Filter by sub-team" className="mt-6 flex flex-wrap items-center gap-2">
          <span className="mr-2 font-display text-sm text-haze">Sub-team</span>
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              type="button"
              aria-pressed={activeDept === dept}
              onClick={() => setActiveDept(dept)}
              className={`rounded px-3.5 py-1.5 font-display text-sm font-medium transition-colors ${
                activeDept === dept
                  ? "bg-fog text-night"
                  : "border border-strut text-haze hover:border-haze hover:text-fog"
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      )}

      {selectedYear === "2019–2022" ? (
        <section className="mt-10 rounded-lg border border-dashed border-strut bg-hull/50 p-8 md:p-10">
          <span className="inline-block rounded border border-gate/40 bg-gate/10 px-2.5 py-1 font-display text-xs font-semibold uppercase tracking-wider text-gate">
            Archival Placeholder · 2019–2022
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-fog">
            Founding &amp; early batches (2019–2022)
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-haze">
            Aeolus was founded at BPHC in 2019, competing at ISDC 2019 and launching campus night FPV racing with DRL
            ’22 at ATMoS. Individual member rosters for the 2019, 2020, 2021 and 2022 boards are marked as a
            placeholder pending verification from club archives.
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <Link href="/about" className="font-display font-medium text-gate hover:text-[#ff7be2]">
              See 2019–2027 club history →
            </Link>
            <Link href="/projects/isdc-2019" className="font-display font-medium text-fog/85 hover:text-fog">
              ISDC 2019 mission log →
            </Link>
          </div>
        </section>
      ) : (
        <>
          <p className="mt-8 text-sm text-haze" aria-live="polite">
            Showing {filteredTeam.length} {selectedYear === "2025–26" ? "current team" : `${selectedYear} leadership`}{" "}
            {filteredTeam.length === 1 ? "member" : "members"}
          </p>
          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
            {filteredTeam.map((m) => (
              <PersonCard
                key={m.id}
                person={{
                  name: m.name,
                  role: m.role,
                  group: m.dept,
                  image: m.image,
                  socials: m.socials,
                }}
              />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
