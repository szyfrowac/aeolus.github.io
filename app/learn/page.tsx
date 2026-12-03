import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Cpu } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { TRACKS, trackChapters } from "@/lib/learn";

export const metadata: Metadata = {
  title: "Learn",
  description: "Aeolus tutorials: the club handbook for building and flying drones, plus a full Embedded Linux & Yocto track for onboard compute.",
};

const ICONS = { handbook: BookOpen, "embedded-linux": Cpu } as const;

export default function LearnPage() {
  const total = TRACKS.reduce((n, t) => n + trackChapters(t).length, 0);
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Learn" eyebrow="Tutorials & notes" measure={`${TRACKS.length} tracks · ${total} chapters`}>
        The notes our members learn from, open to everyone. Start with the handbook, then go as deep as your project
        needs.
      </PageIntro>

      <div className="grid gap-6 md:grid-cols-2">
        {TRACKS.map((t, i) => {
          const Icon = ICONS[t.slug as keyof typeof ICONS] ?? BookOpen;
          const n = trackChapters(t).length;
          return (
            <Link key={t.slug} href={t.href ?? `/learn/${t.slug}`} data-reveal className="lab-card group flex flex-col p-7 md:p-9">
              <div className="flex items-center justify-between">
                <p className="lab-label flex items-center gap-2 text-haze">
                  <span className="text-gate">T{String(i + 1).padStart(2, "0")}</span>
                  {t.kicker}
                </p>
                <Icon className="h-5 w-5 text-haze transition-colors group-hover:text-gate" aria-hidden />
              </div>
              <h2 className="mt-6 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.02em] text-fog">{t.title}</h2>
              <p className="mt-4 flex-1 leading-relaxed text-haze">{t.summary}</p>
              <p className="lab-label mt-7 flex items-center justify-between border-t border-strut pt-4 text-haze">
                <span>{n ? `${t.parts.length} parts · ${n} chapters` : "4 sections"}</span>
                <span className="inline-flex items-center gap-1 text-fog group-hover:text-gate">
                  Open
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </p>
            </Link>
          );
        })}
      </div>

      <p className="mt-12 max-w-2xl text-sm leading-relaxed text-haze">
        Wrote notes for your sub-team? Members can add a track: drop Markdown chapters in{" "}
        <code className="font-mono text-fog/85">content/learn/</code> and list them in{" "}
        <code className="font-mono text-fog/85">lib/learn.ts</code>.
      </p>
    </main>
  );
}
