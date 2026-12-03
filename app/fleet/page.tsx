import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { fleet, SPEC_LABELS, type Aircraft, type SpecKey } from "@/lib/fleet";

export const metadata: Metadata = {
  title: "Fleet",
  description: "The aircraft Aeolus has designed, built and flown at BITS Pilani, Hyderabad Campus: competition UAVs, FPV racers and research platforms.",
};

const STATUS_TONE: Record<Aircraft["status"], string> = {
  Flying: "bg-led",
  "In development": "bg-gate",
  Research: "bg-steel",
  Retired: "bg-haze/60",
};

const SPEC_ORDER: SpecKey[] = ["frame", "flightController", "propulsion", "battery", "weight", "flightTime", "payload"];

function AircraftCard({ a, index }: { a: Aircraft; index: number }) {
  return (
    <article data-reveal className="lab-card flex flex-col overflow-hidden">
      <div className="relative aspect-[16/9] border-b border-strut bg-bench">
        {a.image ? (
          <Image src={a.image} alt={`${a.name}`} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="lab-label text-haze">Photo to be added</p>
          </div>
        )}
        <span className="lab-label absolute left-3 top-3 rounded-sm bg-night/85 px-2 py-1 text-fog/90">
          AC-{String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="lab-label flex items-center gap-2 text-haze">
            <span aria-hidden className={`inline-block h-2 w-2 rounded-full ${STATUS_TONE[a.status]}`} />
            {a.status}
          </p>
          <p className="lab-label text-haze">{a.years}</p>
        </div>
        <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.015em] text-fog">{a.name}</h2>
        {a.kind && <p className="lab-label mt-1 text-haze">{a.kind}</p>}
        <p className="mt-3 text-sm leading-relaxed text-haze">{a.role}</p>

        <dl className="mt-5 border-t border-strut text-sm">
          {SPEC_ORDER.map((k) => (
            <div key={k} className="flex items-baseline justify-between gap-4 border-b border-strut/70 py-2">
              <dt className="lab-label !text-xs text-haze">{SPEC_LABELS[k]}</dt>
              <dd className={a.specs[k] ? "text-right text-fog" : "text-right font-mono text-xs text-haze"}>
                {a.specs[k] ?? "to be added"}
              </dd>
            </div>
          ))}
        </dl>

        {a.projectSlug && (
          <Link
            href={`/projects/${a.projectSlug}`}
            className="mt-5 inline-flex items-center gap-1.5 self-start font-display text-sm font-bold text-fog underline decoration-gate underline-offset-4 hover:text-gate"
          >
            Project write-up
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </article>
  );
}

export default function FleetPage() {
  const flying = fleet.filter((a) => a.status === "Flying").length;
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="The fleet" eyebrow="Hangar inventory" measure={`${fleet.length} aircraft · ${flying} flying`}>
        Every aircraft here was designed, built and flown by students in the F-Block workshop, from competition UAVs to
        night-race quads and research platforms.
      </PageIntro>

      <p className="mb-8 max-w-2xl border-l-2 border-gate pl-4 text-sm leading-relaxed text-haze">
        Spec sheets are being filled in from the build logs. A field marked <span className="font-mono text-fog/80">to be added</span>{" "}
        is not recorded yet.
      </p>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {fleet.map((a, i) => (
          <AircraftCard key={a.id} a={a} index={i} />
        ))}
      </div>
    </main>
  );
}
