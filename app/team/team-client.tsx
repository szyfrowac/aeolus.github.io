"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { PersonCard } from "@/components/site/person-card";
import type { RosterMember } from "@/lib/team";

const DEPARTMENTS = ["All", "Nucleus", "Mechanical", "Avionics"] as const;

const ARCHIVE = "2019–2022";
const yearKey = (y: string) => parseInt(y, 10) || 0;

export function TeamClient({ current, alumni }: { current: RosterMember[]; alumni: RosterMember[] }) {
  // Year tabs come from the roster itself, newest first, with the archive tab last.
  const { years, currentYear, members } = useMemo(() => {
    const all = [...current, ...alumni];
    const ys = Array.from(new Set(all.map((m) => m.year))).sort((a, b) => yearKey(b) - yearKey(a));
    const cur = Array.from(new Set(current.map((m) => m.year))).sort((a, b) => yearKey(b) - yearKey(a))[0] ?? ys[0];
    return { years: ys.includes(ARCHIVE) ? ys : [...ys, ARCHIVE], currentYear: cur, members: all };
  }, [current, alumni]);

  const [selectedYear, setSelectedYear] = useState<string>(currentYear ?? ARCHIVE);
  const [activeDept, setActiveDept] = useState<string>("All");

  const filteredTeam = useMemo(() => {
    if (selectedYear === ARCHIVE) return [];
    return members.filter((m) => m.year === selectedYear && (activeDept === "All" || m.dept === activeDept));
  }, [members, selectedYear, activeDept]);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="The team" eyebrow="Club roster" measure="3 sub-teams · 90+ members">
        Nucleus runs the club. Mechanical and Avionics design, build and fly the aircraft. Pick a year to see who was
        on the bench.
      </PageIntro>

      {/* Year selector tabs (current team + alumni cohorts) */}
      <div className="flex flex-col gap-4 border-b border-strut pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Select team year" className="flex flex-wrap items-center gap-2">
          <span className="lab-label mr-2 text-haze">Year</span>
          {years.map((yr) => {
            const active = selectedYear === yr;
            return (
              <button
                key={yr}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedYear(yr)}
                className={`rounded-sm px-4 py-2 font-mono text-[13px] tabular-nums transition-colors ${
                  active
                    ? "bg-fog text-night"
                    : "border border-strut bg-hull/50 text-fog/85 hover:border-haze hover:text-fog"
                }`}
              >
                {yr}
                {yr === currentYear && <span className="ml-1.5 text-xs font-normal opacity-85">(Current)</span>}
              </button>
            );
          })}
        </div>

        <Link href="/alumni" className="lab-label text-haze underline-offset-4 hover:text-gate hover:underline">
          View full alumni directory →
        </Link>
      </div>

      {/* Sub-team filter */}
      {selectedYear !== ARCHIVE && (
        <div role="group" aria-label="Filter by sub-team" className="mt-6 flex flex-wrap items-center gap-2">
          <span className="lab-label mr-2 text-haze">Sub-team</span>
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              type="button"
              aria-pressed={activeDept === dept}
              onClick={() => setActiveDept(dept)}
              className={`rounded-sm px-3.5 py-1.5 font-mono text-[13px] transition-colors ${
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

      {selectedYear === ARCHIVE ? (
        <section className="mt-10 rounded-sm border border-dashed border-strut bg-hull/50 p-8 md:p-10">
          <span className="lab-label inline-block text-haze">From the archive · 2019–2022</span>
          <h2 className="lab-title mt-4 text-2xl md:text-3xl">
            Founding &amp; early batches (2019–2022)
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-haze">
            Aeolus was founded at BPHC in 2019, competing at ISDC 2019 and launching campus night FPV racing with DRL
            ’22 at ATMoS. We are still checking the member lists for the 2019 to 2022
            boards against the club archive. If you were on one of them, write to us and we will add you.
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <Link href="/about" className="font-display font-semibold text-gate hover:text-gate-hot">
              See 2019–2027 club history →
            </Link>
            <Link href="/projects/isdc-2019" className="font-display font-medium text-fog/85 hover:text-fog">
              ISDC 2019 mission log →
            </Link>
          </div>
        </section>
      ) : (
        <>
          <p className="lab-label mt-8 text-haze" aria-live="polite">
            Showing {filteredTeam.length} {selectedYear === currentYear ? "current team" : `${selectedYear} leadership`}{" "}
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
