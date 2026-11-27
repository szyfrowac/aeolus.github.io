import Image from "next/image";
import Link from "next/link";
import Balancer from "react-wrap-balancer";
import { ArrowUpRight, Instagram, Mail, MapPin } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { projects } from "@/lib/projects";
import { socials } from "@/components/site/nav";
import { SplitHeadline } from "@/components/site/split-headline";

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

const faq = [
  {
    q: "Who can join Aeolus?",
    a: "Any current student of BITS Pilani, Hyderabad Campus, from any discipline or year. Interest in drones and robotics is the only requirement.",
  },
  {
    q: "Do I need prior experience?",
    a: "No. Most members start with none. Workshops and sub-team mentoring cover CAD, electronics, flight control and software from the basics.",
  },
  {
    q: "How much time does it take?",
    a: "Usually 5–10 hours a week, depending on your role and project. Expect more in the weeks before a competition.",
  },
  {
    q: "How does recruitment work?",
    a: "Fill in the application form. We review applications, then invite shortlisted students to a short technical and personal interview.",
  },
];

function sortKey(year: string) {
  return year === "Ongoing" ? 9999 : Number(year);
}

export default function HomePage() {
  // Dated milestones first (newest at top), then a taste of ongoing work.
  const dated = projects.filter((p) => p.year !== "Ongoing").sort((a, b) => sortKey(b.year) - sortKey(a.year));
  const ongoing = projects.filter((p) => p.year === "Ongoing");
  const log = [...dated, ...ongoing].slice(0, 6);

  return (
    <main>
      {/* Hero: the race-night photo, framed like an FPV goggle feed */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden">
        <Image
          src="/D72_2524.jpg"
          alt="An Aeolus racing quad resting on the grass in front of lit race gates at ATMOS 2023"
          fill
          priority
          sizes="100vw"
          className="origin-bottom-left scale-[1.18] object-cover object-[50%_70%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-night/30" />

        {/* OSD overlay */}
        <div aria-hidden className="anim-osd pointer-events-none absolute inset-x-4 bottom-4 top-20 md:inset-x-8 md:bottom-8 md:top-24">
          <span className="osd-corner left-0 top-0 border-l-2 border-t-2" />
          <span className="osd-corner right-0 top-0 border-r-2 border-t-2" />
          <span className="osd-corner bottom-0 left-0 border-b-2 border-l-2" />
          <span className="osd-corner bottom-0 right-0 border-b-2 border-r-2" />
          <div className="absolute left-5 top-4 flex items-center gap-2 font-display text-xs tracking-wide text-fog/90 md:text-sm">
            <span className="osd-rec h-2 w-2 rounded-full bg-led" />
            ATMOS 2023 race night
          </div>
          <div className="absolute right-5 top-4 text-right font-display text-xs tabular-nums text-fog/80 md:text-sm">
            17.5449° N<br />78.5718° E
          </div>
          <div className="absolute left-1/2 top-[38%] hidden -translate-x-1/2 -translate-y-1/2 md:block">
            <div className="relative h-10 w-24">
              <span className="absolute left-0 top-1/2 h-px w-8 bg-fog/60" />
              <span className="absolute right-0 top-1/2 h-px w-8 bg-fog/60" />
              <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-fog/70" />
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-6xl px-8 pb-20 md:px-14 md:pb-24">
          <SplitHeadline
            delay={0.2}
            className="font-display text-[clamp(4rem,11vw,8.5rem)] font-bold leading-[0.88] tracking-[-0.02em] text-fog"
          >
            Build.
            <br />
            Fly.
            <br />
            Crash.
          </SplitHeadline>
          <div className="anim-rise mt-8 max-w-xl" style={{ animationDelay: "0.55s" }}>
            <p className="text-lg leading-relaxed text-fog/85">
              Then fix it and fly again. Aeolus is the aerial robotics club of BITS Pilani, Hyderabad, where students
              design, build and race their own drones.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/join"
                className="rounded bg-gate px-6 py-3 font-display font-semibold text-night transition-colors hover:bg-[#ff7be2]"
              >
                Apply to join
              </Link>
              <Link
                href="/projects"
                className="rounded border border-fog/40 px-6 py-3 font-display font-semibold text-fog transition-colors hover:border-fog hover:bg-fog/10"
              >
                See our projects
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-24 md:px-8 md:py-32">
        <div className="grid gap-14 md:grid-cols-[1.2fr_1fr] md:gap-20">
          <div>
            <h2 className="font-display text-3xl font-semibold leading-tight text-fog md:text-5xl">
              <Balancer>A workshop full of students who would rather fly it than read about it.</Balancer>
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-haze">
              Since 2019, Aeolus has been where BPHC students learn aerospace engineering by doing it: airframes,
              avionics, control and autonomy, tested in the field and taken to national competitions.
            </p>
            <Link href="/about" className="mt-6 inline-block font-display font-medium text-gate hover:text-[#ff7be2]">
              Explore our 2019–2027 timeline &amp; flight map →
            </Link>
          </div>
          <dl className="self-end border-t border-strut">
            {facts.map((f) => (
              <div key={f.term} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-strut py-4">
                <dt className="font-display text-sm text-haze">{f.term}</dt>
                <dd className="text-fog">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* What we do */}
      <section className="border-y border-strut bg-hull">
        <div className="mx-auto grid w-full max-w-6xl md:grid-cols-2">
          {disciplines.map((d, i) => (
            <div
              key={d.title}
              className={`px-5 py-12 md:px-10 md:py-16 ${i % 2 === 0 ? "md:border-r md:border-strut" : ""} ${
                i < 2 ? "border-b border-strut" : i === 2 ? "border-b border-strut md:border-b-0" : ""
              }`}
            >
              <h3 className="font-display text-2xl font-semibold text-fog">
                <Balancer>{d.title}</Balancer>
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
            <h2 className="font-display text-3xl font-semibold text-fog md:text-5xl">Flight log</h2>
            <p className="mt-3 max-w-lg text-haze">Competition builds, research tracks and the infrastructure that keeps them flying.</p>
          </div>
          <Link href="/projects" className="font-display font-medium text-gate hover:text-[#ff7be2]">
            All {projects.length} projects
          </Link>
        </div>
        <ol className="mt-12 border-t border-strut">
          {log.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/projects/${p.slug}`}
                className="group grid grid-cols-[5rem_1fr_auto] items-baseline gap-4 border-b border-strut py-6 transition-colors hover:bg-hull md:grid-cols-[7rem_1fr_14rem_auto] md:px-3"
              >
                <span className={`font-display tabular-nums ${p.year === "Ongoing" ? "text-led" : "text-haze"}`}>{p.year}</span>
                <span>
                  <span className="mr-2.5 inline-block rounded border border-gate/40 bg-gate/10 px-2 py-0.5 align-middle font-display text-xs font-semibold tracking-wider text-gate">
                    {p.codename}
                  </span>
                  <span className="font-display text-xl font-semibold text-fog md:text-2xl">{p.title}</span>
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
      <section id="join" className="scroll-mt-20 border-t border-strut bg-hull">
        <div className="mx-auto grid w-full max-w-6xl gap-14 px-5 py-24 md:grid-cols-2 md:gap-20 md:px-8 md:py-32">
          <div>
            <h2 className="font-display text-3xl font-semibold leading-tight text-fog md:text-5xl">
              <Balancer>No experience needed. Just show up and build.</Balancer>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-haze">
              We take students from every branch and year. Tell us what you want to work on and we will find you a
              sub-team and a project.
            </p>
            <Link
              href="/join"
              className="mt-8 inline-block rounded bg-gate px-6 py-3 font-display font-semibold text-night transition-colors hover:bg-[#ff7be2]"
            >
              Apply to join
            </Link>
          </div>
          <Accordion type="single" collapsible className="w-full border-t border-strut">
            {faq.map((f, i) => (
              <AccordionItem key={f.q} value={`faq-${i}`} className="border-b border-strut">
                <AccordionTrigger className="py-5 text-left font-display text-lg font-medium text-fog hover:no-underline">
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
          <h2 className="font-display text-2xl font-semibold text-fog">Sponsorships, collaborations, questions</h2>
          <Link href="/sponsors" className="font-display text-sm font-medium text-gate hover:text-[#ff7be2]">
            View sponsorship tiers →
          </Link>
        </div>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          <li className="flex gap-4">
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gate" />
            <a href={`mailto:${socials.email}`} className="break-all text-fog underline-offset-4 hover:underline">
              {socials.email}
            </a>
          </li>
          <li className="flex gap-4">
            <Instagram className="mt-0.5 h-5 w-5 shrink-0 text-gate" />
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
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gate" />
            <span className="text-fog">F-Block workshop, BITS Pilani Hyderabad Campus</span>
          </li>
        </ul>
      </section>
    </main>
  );
}
