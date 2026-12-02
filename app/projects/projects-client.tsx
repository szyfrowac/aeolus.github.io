"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Balancer from "react-wrap-balancer";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { MissionPatch } from "@/components/site/mission-patch";
import type { Project } from "@/lib/projects";

const ALL = "All";
const sortKey = (year: string) => (year === "Ongoing" ? 9999 : parseInt(year, 10) || 0);

function FilterRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="lab-label mr-2 w-12 text-haze">{label}</span>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
          className={`rounded-sm px-3 py-1.5 font-mono text-[13px] transition-colors ${
            value === o ? "bg-fog text-night" : "border border-strut text-haze hover:border-haze hover:text-fog"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function ProjectsClient({ projects }: { projects: Project[] }) {
  const [year, setYear] = useState(ALL);
  const [type, setType] = useState(ALL);

  const years = useMemo(
    () => [ALL, ...Array.from(new Set(projects.map((p) => p.year))).sort((a, b) => sortKey(b) - sortKey(a))],
    [projects]
  );
  const types = useMemo(() => [ALL, ...Array.from(new Set(projects.map((p) => p.type))).sort()], [projects]);

  const shown = useMemo(
    () =>
      projects
        .filter((p) => (year === ALL || p.year === year) && (type === ALL || p.type === type))
        .sort((a, b) => sortKey(b.year) - sortKey(a.year)),
    [projects, year, type]
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Projects" eyebrow="Mission log" measure={`${projects.length} missions · 2019 → now`}>
        Competition builds, research tracks, workshops, and the test rigs that keep our drones flying. Every one was
        designed and built by students.
      </PageIntro>

      <div className="space-y-3">
        <FilterRow label="Year" options={years} value={year} onChange={setYear} />
        <FilterRow label="Type" options={types} value={type} onChange={setType} />
      </div>

      <p className="lab-label mt-10 text-haze" aria-live="polite">
        Showing {shown.length} of {projects.length} missions
      </p>

      {shown.length === 0 ? (
        <div className="mt-4 border-y border-strut py-16 text-center">
          <p className="text-fog">No projects match both filters.</p>
          <button
            type="button"
            onClick={() => {
              setYear(ALL);
              setType(ALL);
            }}
            className="mt-4 font-display font-semibold text-gate hover:text-gate-hot"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ol className="mt-4 border-t border-strut">
          {shown.map((p) => (
            <li key={p.slug} data-reveal>
              <Link
                href={`/projects/${p.slug}`}
                className="group grid grid-cols-[4.5rem_1fr_auto] items-start gap-4 border-b border-strut py-7 transition-colors hover:bg-hull/70 md:grid-cols-[5.5rem_6rem_1fr_auto] md:items-center md:gap-6 md:px-4"
              >
                <MissionPatch
                  slug={p.slug}
                  codename={p.codename}
                  year={p.year}
                  type={p.type}
                  size={68}
                  className="transition-transform duration-300 group-hover:scale-105"
                />
                <span
                  className={`hidden font-mono text-sm tabular-nums md:block ${
                    p.year === "Ongoing" ? "text-fog" : "text-haze"
                  }`}
                >
                  {p.year}
                </span>
                <span>
                  <span className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-sm border border-strut bg-bench px-2 py-0.5 font-mono text-[11px] tracking-[0.12em] text-fog">
                      {p.codename}
                    </span>
                    <span className="font-display text-xs text-haze md:hidden">
                      {p.year} · {p.type}
                    </span>
                    <span className="hidden text-xs text-haze md:inline">{p.type}</span>
                  </span>
                  <span className="mt-2 block font-display text-xl font-bold text-fog transition-colors group-hover:text-white md:text-2xl">
                    <Balancer>{p.title}</Balancer>
                  </span>
                  <span className="mt-2 block max-w-2xl text-sm font-medium text-fog/90">
                    Objective: <span className="font-normal text-haze">{p.objective}</span>
                  </span>
                </span>
                <ArrowUpRight className="mt-1 h-5 w-5 text-haze transition-colors group-hover:text-gate" />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
