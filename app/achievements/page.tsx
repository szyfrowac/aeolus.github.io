import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { getMilestones, getProjects } from "@/lib/data";
import { records } from "@/lib/records";
import { PhotoBand } from "@/components/site/photo-band";

export const metadata: Metadata = {
  title: "Achievements",
  description: "Aeolus competition record and milestones since 2019: SAE AeroTHON, ISDC, QUARK, VLSID and the ATMoS night FPV races.",
};

export const revalidate = 300;

export default async function AchievementsPage() {
  const [milestones, projects] = await Promise.all([getMilestones(), getProjects()]);
  const competitions = projects
    .filter((p) => p.type === "Competition")
    .sort((a, b) => b.year.localeCompare(a.year));

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Achievements" eyebrow="Competition record" measure={`${competitions.length} competition campaigns · since 2019`}>
        Where we have competed, what we built for it, and how the club has grown year by year.
      </PageIntro>

      {/* Competition record */}
      <section aria-labelledby="record-title">
        <h2 id="record-title" className="lab-label text-haze">
          Competition campaigns
        </h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[560px] border-t border-strut text-left text-sm">
            <thead>
              <tr className="border-b border-strut">
                {["Year", "Competition", "Our entry", "Result"].map((h) => (
                  <th key={h} scope="col" className="lab-label py-3 pr-4 font-normal !text-xs text-haze">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {competitions.map((p) => (
                <tr key={p.slug} className="border-b border-strut/70 align-top">
                  <td className="py-4 pr-4 font-mono text-gate">{p.year}</td>
                  <td className="py-4 pr-4 font-display font-bold text-fog">{p.title}</td>
                  <td className="py-4 pr-4">
                    <Link href={`/projects/${p.slug}`} className="inline-flex items-center gap-1 text-fog/85 underline decoration-strut underline-offset-4 hover:text-gate hover:decoration-gate">
                      {p.codename}
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </td>
                  <td className="py-4 text-sm">
                    {records[p.slug] ? (
                      <a href={records[p.slug].sources[0].href} target="_blank" rel="noopener noreferrer" className="text-fog hover:text-gate">
                        {records[p.slug].result}
                        <span className="ml-1 font-mono text-xs text-haze">[source]</span>
                      </a>
                    ) : (
                      <span className="font-mono text-xs text-haze">to be added</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <PhotoBand
        className="mt-20"
        eyebrow="On the national circuit"
        title={<>Three AeroTHON campaigns. <span className="text-fog/60">Twice shortlisted to fly.</span></>}
        stats={[
          { value: "3", label: "SAE AeroTHON campaigns, 2023 to 2025" },
          { value: "2×", label: "Shortlisted for Phase 2, in 2024 and 2025" },
          { value: "27", label: "National finalists at AeroTHON 2025, Aeolus among them" },
          { value: "15+", label: "Drones on the track at the BITS DRL, ATMoS ’26" },
        ]}
      />

      {/* Year by year */}
      <section aria-labelledby="timeline-title" className="mt-20">
        <h2 id="timeline-title" className="lab-label text-haze">
          Year by year
        </h2>
        <ol className="relative mt-8 border-l border-strut pl-8 md:ml-24 md:pl-10">
          {milestones.map((m, i) => (
            <li key={m.year + m.title} data-reveal style={{ "--reveal-delay": `${i * 0.05}s` } as React.CSSProperties} className="relative pb-12 last:pb-0">
              <span aria-hidden className="absolute -left-[37px] top-1.5 h-2.5 w-2.5 border border-gate bg-night md:-left-[45px]" />
              <p className="font-mono text-sm text-gate md:absolute md:-left-[150px] md:top-0 md:w-24 md:text-right">{m.year}</p>
              <h3 className="mt-1 font-display text-xl font-bold text-fog md:mt-0">{m.title}</h3>
              <p className="mt-2 max-w-2xl leading-relaxed text-haze">{m.body}</p>
              {m.tags.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {m.tags.map((t) => (
                    <li key={t} className="lab-label rounded-sm border border-strut px-2 py-1 !text-xs text-haze">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
              {m.link && (
                <Link href={m.link.href} className="mt-4 inline-flex items-center gap-1 text-sm text-fog underline decoration-gate underline-offset-4 hover:text-gate">
                  {m.link.label}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
