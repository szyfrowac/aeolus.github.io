import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarClock, Instagram, MapPin } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { socials } from "@/components/site/nav";
import { getFlightSites, getProjects } from "@/lib/data";

export const metadata: Metadata = {
  title: "Events & workshops",
  description: "Aeolus workshops, night FPV races at ATMoS, TechWeek builds and competition trips from BITS Pilani, Hyderabad Campus.",
};

export const revalidate = 300;

export default async function EventsPage() {
  const [sites, projects] = await Promise.all([getFlightSites(), getProjects()]);
  const workshops = projects.filter((p) => p.type === "Workshop");

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Events & workshops" eyebrow="On the flight line" measure={`${sites.length} event series · since 2019`}>
        Night races, build workshops and competition trips. Most are open to every BPHC student, whether or not you are in
        the club.
      </PageIntro>

      {/* Upcoming */}
      <section aria-labelledby="upcoming-title" className="lab-card grid gap-6 p-7 md:grid-cols-[auto_1fr_auto] md:items-center md:p-9">
        <CalendarClock className="h-8 w-8 text-gate" aria-hidden />
        <div>
          <h2 id="upcoming-title" className="font-display text-2xl font-bold text-fog">
            Upcoming
          </h2>
          <p className="mt-1.5 max-w-xl leading-relaxed text-haze">
            Dates for the next workshops, flying days and races are announced on our Instagram first.
          </p>
        </div>
        <a
          href={socials.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 self-start rounded-sm border border-strut px-5 py-3 font-display font-bold text-fog transition-colors hover:border-gate md:self-auto"
        >
          <Instagram className="h-4 w-4" />
          @aeolusbphc
        </a>
      </section>

      {/* Workshops */}
      {workshops.length > 0 && (
        <section aria-labelledby="workshops-title" className="mt-16">
          <h2 id="workshops-title" className="lab-label text-haze">
            Workshops
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {workshops.map((w) => (
              <Link key={w.slug} href={`/projects/${w.slug}`} className="lab-card group block p-6">
                <p className="lab-label text-gate">{w.codename}</p>
                <h3 className="mt-2 flex items-center justify-between gap-3 font-display text-xl font-bold text-fog">
                  {w.title}
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-haze transition-colors group-hover:text-gate" />
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-haze">{w.summary}</p>
              </Link>
            ))}
            <Link href="/learn" className="lab-card group block p-6">
              <p className="lab-label text-gate">SELF-PACED</p>
              <h3 className="mt-2 flex items-center justify-between gap-3 font-display text-xl font-bold text-fog">
                Learn track notes
                <ArrowUpRight className="h-4 w-4 shrink-0 text-haze transition-colors group-hover:text-gate" />
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-haze">
                The club&rsquo;s tutorials, from the flight-controller handbook to embedded Linux and Yocto.
              </p>
            </Link>
          </div>
        </section>
      )}

      {/* Event series */}
      <section aria-labelledby="past-title" className="mt-20">
        <h2 id="past-title" className="lab-label text-haze">
          Where we have flown
        </h2>
        <div className="mt-5 space-y-6">
          {sites.map((s) => {
            const photos = s.slides.filter((sl) => sl.src).slice(0, 2);
            return (
              <article key={s.id} data-reveal className="lab-card grid gap-6 p-6 md:grid-cols-[1.2fr_1fr] md:p-8">
                <div>
                  <p className="lab-label flex flex-wrap items-center gap-x-3 gap-y-1 text-haze">
                    <span className="text-gate">{s.years}</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" aria-hidden />
                      {s.region}
                    </span>
                  </p>
                  <h3 className="mt-3 font-display text-2xl font-bold text-fog">{s.name}</h3>
                  <p className="lab-label mt-2 !normal-case !tracking-normal text-haze">{s.tag}</p>
                  <p className="mt-4 leading-relaxed text-haze">{s.summary}</p>
                </div>
                {photos.length > 0 && (
                  <div className={`grid gap-3 ${photos.length > 1 ? "grid-cols-2" : ""}`}>
                    {photos.map((p) => (
                      <figure key={p.src} className="relative aspect-[4/3] overflow-hidden rounded-sm border border-strut">
                        <Image src={p.src!} alt={p.caption} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
                      </figure>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
