"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { projects } from "@/lib/projects";

const ALL = "All";
const sortKey = (year: string) => (year === "Ongoing" ? 9999 : Number(year));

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
      <span className="mr-2 w-12 font-display text-sm text-haze">{label}</span>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
          className={`rounded px-3 py-1.5 font-display text-sm transition-colors ${
            value === o ? "bg-fog text-night" : "border border-strut text-haze hover:border-haze hover:text-fog"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export default function ProjectsPage() {
  const [year, setYear] = useState(ALL);
  const [type, setType] = useState(ALL);

  const years = useMemo(
    () => [ALL, ...Array.from(new Set(projects.map((p) => p.year))).sort((a, b) => sortKey(b) - sortKey(a))],
    []
  );
  const types = useMemo(() => [ALL, ...Array.from(new Set(projects.map((p) => p.type))).sort()], []);

  const shown = useMemo(
    () =>
      projects
        .filter((p) => (year === ALL || p.year === year) && (type === ALL || p.type === type))
        .sort((a, b) => sortKey(b.year) - sortKey(a.year)),
    [year, type]
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Projects">
        Competition builds, research tracks, workshops and the infrastructure that keeps our drones flying.
      </PageIntro>

      <div className="mt-10 space-y-3">
        <FilterRow label="Year" options={years} value={year} onChange={setYear} />
        <FilterRow label="Type" options={types} value={type} onChange={setType} />
      </div>

      <p className="mt-10 text-sm text-haze" aria-live="polite">
        {shown.length} of {projects.length} projects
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
            className="mt-4 font-display text-gate hover:text-[#ff7be2]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ol className="mt-4 border-t border-strut">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/projects/${p.slug}`}
                className="group grid grid-cols-[5rem_1fr_auto] gap-4 border-b border-strut py-7 transition-colors hover:bg-hull md:grid-cols-[7rem_1fr_auto] md:px-3"
              >
                <span className={`font-display tabular-nums ${p.year === "Ongoing" ? "text-led" : "text-haze"}`}>{p.year}</span>
                <span>
                  <span className="font-display text-xl font-semibold text-fog md:text-2xl">{p.title}</span>
                  <span className="mt-1 block text-sm text-haze">{p.type}</span>
                  <span className="mt-3 block max-w-2xl leading-relaxed text-fog/80">{p.summary}</span>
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
