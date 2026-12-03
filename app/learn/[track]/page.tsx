import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { chapterTitle, getTrack, markdownTracks, trackChapters } from "@/lib/learn";

export function generateStaticParams() {
  return markdownTracks().map((t) => ({ track: t.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ track: string }> }): Promise<Metadata> {
  const t = getTrack((await params).track);
  return t ? { title: `${t.title} · Learn`, description: t.summary } : {};
}

export default async function TrackPage({ params }: { params: Promise<{ track: string }> }) {
  const track = getTrack((await params).track);
  if (!track) notFound();
  const first = trackChapters(track)[0];
  let n = 0;

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title={track.title} eyebrow={`Learn · ${track.kicker}`} measure={`${track.parts.length} parts · ${trackChapters(track).length} chapters`}>
        {track.summary}
      </PageIntro>

      <div className="mb-12 flex flex-wrap gap-3">
        <Link prefetch={false}
          href={`/learn/${track.slug}/${first}`}
          className="inline-flex items-center gap-2 rounded-sm bg-gate px-6 py-3 font-display font-bold text-night transition-colors hover:bg-gate-hot"
        >
          Start from chapter 1
          <ArrowUpRight className="h-4 w-4" />
        </Link>
        {track.source && (
          <a
            href={track.source}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-sm border border-strut px-6 py-3 font-display font-bold text-fog transition-colors hover:border-fog"
          >
            Source on GitHub
          </a>
        )}
      </div>

      <div className="gap-5 md:columns-2">
        {track.parts.map((part, pi) => (
          <section key={part.title} aria-labelledby={`part-${pi}`} className="lab-card mb-5 break-inside-avoid p-6">
            <h2 id={`part-${pi}`} className="flex items-baseline gap-3 border-b border-strut pb-3">
              <span className="font-mono text-sm text-gate">{String(pi + 1).padStart(2, "0")}</span>
              <span className="font-display text-lg font-bold text-fog">{part.title}</span>
              <span className="lab-label ml-auto text-haze">
                {part.chapters.length} {part.chapters.length === 1 ? "chapter" : "chapters"}
              </span>
            </h2>
            <ol className="mt-2">
              {part.chapters.map((c) => {
                n += 1;
                return (
                  <li key={c}>
                    <Link prefetch={false}
                      href={`/learn/${track.slug}/${c}`}
                      className="group -mx-2 flex items-baseline gap-3 rounded-sm px-2 py-2 transition-colors hover:bg-bench"
                    >
                      <span className="w-6 shrink-0 font-mono text-xs text-haze">{String(n).padStart(2, "0")}</span>
                      <span className="flex-1 leading-snug text-fog/90 group-hover:text-fog">{chapterTitle(track.slug, c)}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 self-center text-gate opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </main>
  );
}
