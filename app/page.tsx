import Link from "next/link";
import { ArrowUpRight, Instagram, Mail, MapPin } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getFaq, getProjects } from "@/lib/data";
import { socials } from "@/components/site/nav";
import { ScrubHero } from "@/components/site/scrub-hero";

const facts = [
  { term: "Founded", value: "2019" },
  { term: "Members", value: "90+ students, every discipline" },
  { term: "Sub-teams", value: "Mechanical, Avionics, Nucleus" },
  { term: "Competitions", value: "SAE AeroTHON, ISDC, IDRL at ATMOS" },
  { term: "Workshop", value: "F-Block, BITS Pilani Hyderabad" },
];

const disciplines = [
  {
    title: "Build from the frame up",
    body: "Members design airframes in CAD, cut and print parts, wire the avionics, and tune flight controllers themselves. Nothing arrives ready to fly.",
  },
  {
    title: "Race through the gates",
    body: "We fly FPV and help run IDRL drone racing at ATMOS, on night tracks over 350 m long, with pilots from across the country.",
  },
  {
    title: "Compete and publish",
    body: "Our teams take autonomous UAVs to SAE AeroTHON and other national events, and carry research tracks like swarm robotics and on-board compute.",
  },
  {
    title: "Teach the next batch",
    body: "Fusion 360 and quadcopter workshops take beginners from their first sketch to their first hover, usually over a weekend.",
  },
];


function sortKey(year: string) {
  return year === "Ongoing" ? 9999 : parseInt(year, 10) || 0;
}

export const revalidate = 300;

export default async function HomePage() {
  const [projects, faq] = await Promise.all([getProjects(), getFaq()]);
  // Dated milestones first (newest at top), then a taste of ongoing work.
  const dated = projects.filter((p) => p.year !== "Ongoing").sort((a, b) => sortKey(b.year) - sortKey(a.year));
  const ongoing = projects.filter((p) => p.year === "Ongoing");
  const log = [...dated, ...ongoing].slice(0, 6);

  return (
    <main>
      <ScrubHero />

      {/* About */}
      <section id="about" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-24 md:px-8 md:py-32">
        <div className="grid gap-14 md:grid-cols-[1.2fr_1fr] md:gap-20">
          <div>
            <p className="lab-label text-haze">Sheet 00 · The club</p>
            <h2 className="lab-title mt-4 text-3xl md:text-5xl">
              <span className="text-balance">A workshop full of students who would rather fly it than read about it.</span>
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-haze">
              Since 2019, Aeolus has been where BPHC students learn aerospace engineering by doing it: airframes,
              avionics, control and autonomy, tested in the field and taken to national competitions.
            </p>
            <Link href="/about" className="mt-6 inline-block font-display font-semibold text-fog underline decoration-gate underline-offset-[6px] transition-colors hover:text-gate">
              Explore our 2019–2027 timeline &amp; flight map →
            </Link>
          </div>
          <dl data-reveal className="self-end border-t border-strut">
            {facts.map((f) => (
              <div key={f.term} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-strut py-4">
                <dt className="lab-label pt-1 text-haze">{f.term}</dt>
                <dd className="text-fog">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* The finished build from the hero, reused as a drawing figure */}
      <figure data-reveal className="mx-auto w-full max-w-6xl px-5 md:px-8">
        <div className="relative aspect-[21/9] overflow-hidden rounded-sm border border-strut">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/hero/build-ending.jpg"
            alt="A finished 5-inch racing quad sitting on the lab bench, battery strapped on and flight controller lit"
            loading="lazy"
            className="h-full w-full object-cover object-[50%_65%]"
          />
          <span aria-hidden className="reg-mark left-3 top-3" />
          <span aria-hidden className="reg-mark right-3 top-3" />
        </div>
        <figcaption className="lab-label mt-3 flex justify-between text-haze">
          <span>Fig. 01 · 5″ racing quad, as built</span>
          <span className="hidden sm:inline">F-Block bench</span>
        </figcaption>
      </figure>

      {/* What we do */}
      <section className="mt-24 border-y border-strut bg-hull/70 md:mt-32">
        <div className="mx-auto grid w-full max-w-6xl md:grid-cols-2">
          {disciplines.map((d, i) => (
            <div
              key={d.title}
              data-reveal
              style={{ "--reveal-delay": `${(i % 2) * 0.08}s` } as React.CSSProperties}
              className={`px-5 py-12 md:px-10 md:py-16 ${i % 2 === 0 ? "md:border-r md:border-strut" : ""} ${
                i < 2 ? "border-b border-strut" : i === 2 ? "border-b border-strut md:border-b-0" : ""
              }`}
            >
              <p className="font-mono text-xs text-haze">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 font-display text-2xl font-bold text-fog">
                <span className="text-balance">{d.title}</span>
              </h3>
              <p className="mt-3 max-w-md leading-relaxed text-haze">{d.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Flight log */}
      <section id="projects" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-24 md:px-8 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="lab-label text-haze">Mission log</p>
            <h2 className="lab-title mt-4 text-3xl md:text-5xl">Flight log</h2>
            <p className="mt-3 max-w-lg text-haze">Competition builds, research tracks and the infrastructure that keeps them flying.</p>
          </div>
          <Link href="/projects" className="font-display font-semibold text-fog underline decoration-gate underline-offset-[6px] transition-colors hover:text-gate">
            All {projects.length} projects
          </Link>
        </div>
        <ol className="mt-12 border-t border-strut">
          {log.map((p) => (
            <li key={p.slug} data-reveal>
              <Link
                href={`/projects/${p.slug}`}
                className="group grid grid-cols-[5rem_1fr_auto] items-baseline gap-4 border-b border-strut py-6 transition-colors hover:bg-hull/70 md:grid-cols-[7rem_1fr_14rem_auto] md:px-3"
              >
                <span className={`font-mono text-sm tabular-nums ${p.year === "Ongoing" ? "text-fog" : "text-haze"}`}>{p.year}</span>
                <span>
                  <span className="mr-2.5 inline-block rounded-sm border border-strut bg-bench px-2 py-0.5 align-middle font-mono text-xs tracking-[0.12em] text-fog">
                    {p.codename}
                  </span>
                  <span className="font-display text-xl font-bold text-fog md:text-2xl">{p.title}</span>
                  <span className="mt-1 block text-sm text-haze md:hidden">{p.type}</span>
                </span>
                <span className="hidden text-sm text-haze md:block">{p.type}</span>
                <ArrowUpRight className="h-5 w-5 text-haze transition-colors group-hover:text-gate" />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Join */}
      <section id="join" className="scroll-mt-20 border-t border-strut bg-hull/70">
        <div className="mx-auto grid w-full max-w-6xl gap-14 px-5 py-24 md:grid-cols-2 md:gap-20 md:px-8 md:py-32">
          <div>
            <p className="lab-label text-haze">Recruitment</p>
            <h2 className="lab-title mt-4 text-3xl md:text-5xl">
              <span className="text-balance">No experience needed. Just show up and build.</span>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-haze">
              We take students from every branch and year. Tell us what you want to work on and we will find you a
              sub-team and a project.
            </p>
            <Link
              href="/join"
              className="mt-8 inline-block rounded-sm bg-gate px-6 py-3.5 font-display font-bold text-night transition-colors hover:bg-gate-hot"
            >
              Apply for membership
            </Link>
          </div>
          <Accordion type="single" collapsible className="w-full border-t border-strut">
            {faq.map((f, i) => (
              <AccordionItem key={f.q} value={`faq-${i}`} className="border-b border-strut">
                <AccordionTrigger className="py-5 text-left font-display text-lg font-bold text-fog hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-base leading-relaxed text-haze">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-20 md:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="lab-title text-2xl">Sponsorships, collaborations, questions</h2>
          <Link href="/sponsors" className="font-display text-sm font-semibold text-fog underline decoration-gate underline-offset-[6px] transition-colors hover:text-gate">
            View sponsorship tiers →
          </Link>
        </div>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          <li className="flex gap-4">
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-haze" />
            <a href={`mailto:${socials.email}`} className="break-all text-fog underline-offset-4 hover:underline">
              {socials.email}
            </a>
          </li>
          <li className="flex gap-4">
            <Instagram className="mt-0.5 h-5 w-5 shrink-0 text-haze" />
            <a
              href={socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-fog underline-offset-4 hover:underline"
            >
              @aeolusbphc on Instagram
            </a>
          </li>
          <li className="flex gap-4">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-haze" />
            <span className="text-fog">F-Block workshop, BITS Pilani Hyderabad Campus</span>
          </li>
        </ul>
      </section>
    </main>
  );
}
