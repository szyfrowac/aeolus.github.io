import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { ChapterBody } from "@/components/learn/chapter-body";
import { ChapterNav } from "@/components/learn/chapter-nav";
import { chapterTitle, getChapter, getTrack, markdownTracks, segment, trackChapters } from "@/lib/learn";

type Params = { track: string; chapter: string };

export function generateStaticParams() {
  return markdownTracks().flatMap((t) => trackChapters(t).map((chapter) => ({ track: t.slug, chapter })));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { track: ts, chapter: cs } = await params;
  const track = getTrack(ts);
  const ch = track && getChapter(track, cs);
  return ch && track ? { title: `${ch.title} · ${track.title}` } : {};
}

export default async function ChapterPage({ params }: { params: Promise<Params> }) {
  const { track: ts, chapter: cs } = await params;
  const track = getTrack(ts);
  if (!track) notFound();
  const ch = getChapter(track, cs);
  if (!ch) notFound();

  const order = trackChapters(track);
  const index = order.indexOf(ch.slug) + 1;
  const part = track.parts.find((p) => p.chapters.includes(ch.slug));
  const sections = ch.headings.filter((h) => h.depth === 2).map(({ id, text }) => ({ id, text }));
  const navParts = track.parts.map((p) => ({ title: p.title, chapters: p.chapters.map((c) => ({ slug: c, title: chapterTitle(track.slug, c) })) }));

  return (
    <main className="read-surface mx-auto w-full max-w-[1080px] px-5 pb-24 pt-24 md:px-8 md:pt-28">
      {/* Sheet strip with the way back */}
      <div className="flex items-center justify-between gap-6 border-y border-strut py-2.5">
        <p className="lab-label flex min-w-0 items-center gap-3 text-fog/80">
          <span aria-hidden className="inline-block h-2 w-2 shrink-0 bg-gate" />
          <Link href="/learn" className="hover:text-gate">
            Learn
          </Link>
          <span className="text-haze">/</span>
          <Link href={`/learn/${track.slug}`} className="truncate text-haze hover:text-gate">
            {track.title}
          </Link>
        </p>
        <p className="lab-label hidden shrink-0 text-haze sm:block">
          Chapter {String(index).padStart(2, "0")} of {order.length}
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-14">
        <ChapterNav track={track.slug} trackTitle={track.title} parts={navParts} current={ch.slug} sections={sections} />

        <article className="min-w-0">
          {part && <p className="lab-label text-gate">{part.title}</p>}
          <h1 className="read-column mt-3 font-display text-[clamp(2.1rem,3.6vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-fog">
            <span className="text-balance">{ch.title}</span>
          </h1>
          <p className="lab-label mt-5 flex items-center gap-4 text-haze">
            <span className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5" aria-hidden />
              {ch.minutes} min read
            </span>
            {track.source && (
              <a href={`${track.source}/blob/main/docs/${ch.slug}.md`} target="_blank" rel="noopener noreferrer" className="hover:text-gate">
                Edit on GitHub ↗
              </a>
            )}
          </p>

          <div className="read-column read-serif mt-10">
            <ChapterBody segments={segment(ch.body)} headingIds={ch.headingIds} />
          </div>

          {/* Previous / next */}
          <nav aria-label="Chapters" className="read-column mt-16 grid gap-4 border-t border-strut pt-8 sm:grid-cols-2">
            {ch.prev ? (
              <Link href={`/learn/${track.slug}/${ch.prev.slug}`} className="lab-card group block p-5">
                <span className="lab-label flex items-center gap-1.5 text-haze">
                  <ArrowLeft className="h-3.5 w-3.5" /> Previous
                </span>
                <span className="mt-2 block font-display font-bold text-fog group-hover:text-gate">{ch.prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {ch.next && (
              <Link href={`/learn/${track.slug}/${ch.next.slug}`} className="lab-card group block p-5 text-right">
                <span className="lab-label flex items-center justify-end gap-1.5 text-haze">
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <span className="mt-2 block font-display font-bold text-fog group-hover:text-gate">{ch.next.title}</span>
              </Link>
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
