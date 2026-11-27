"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Balancer from "react-wrap-balancer";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, MapPin } from "lucide-react";

import { PageIntro } from "@/components/site/page-intro";
import { EventCarousel } from "@/components/site/event-carousel";
import { FLIGHT_SITES } from "@/lib/events";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FlightGlobe = dynamic(
  () => import("@/components/site/flight-globe").then((m) => m.FlightGlobe),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto flex aspect-square w-full max-w-[440px] items-center justify-center rounded-full border border-strut bg-hull/40 text-sm text-haze">
        Loading flight globe…
      </div>
    ),
  }
);

type Milestone = {
  year: string;
  title: string;
  placeholder?: boolean;
  body: string;
  tags: string[];
  link?: { href: string; label: string };
};

const TIMELINE: Milestone[] = [
  {
    year: "2019",
    title: "Club founded at BPHC & ISDC 2019",
    body: "Aeolus began in 2019 out of the F-Block workshop at BITS Pilani, Hyderabad Campus. Competing in ISDC 2019 established our subsystem ownership model, validation checklists, and hands-on build culture.",
    tags: ["Founded 2019", "ISDC 2019", "F-Block Workshop"],
    link: { href: "/projects/isdc-2019", label: "ISDC 2019 mission brief" },
  },
  {
    year: "2020–2021",
    title: "Remote CAD, simulation & bench continuity",
    placeholder: true,
    body: "Placeholder — specific competition & build dates for the 2020–2021 remote/hybrid semesters will be populated from club archives.",
    tags: ["Archival Placeholder", "2020–2021"],
  },
  {
    year: "2022",
    title: "Night FPV racing debuts: DRL ’22 at ATMoS",
    body: "Aeolus brought illuminated FPV gate racing to campus nights during ATMoS, kicking off the annual DRL track tradition with student-built 5-inch racing quads.",
    tags: ["DRL ’22", "ATMoS", "FPV Racing"],
  },
  {
    year: "2023",
    title: "SAE AeroTHON 2023 & DRL ’23 night track",
    body: "Led by the 2023 board, Mechanical, Avionics, and Nucleus unified into a full competition pipeline for SAE AeroTHON 2023 while expanding the >350 m night FPV track at ATMoS.",
    tags: ["SAE AeroTHON 2023", "DRL ’23", "2023 Cohort"],
    link: { href: "/projects/sae-aerothon-2023", label: "SAE AeroTHON 2023" },
  },
  {
    year: "2024",
    title: "SAE AeroTHON 2024, DRL ’24 & QUARK ’24",
    body: "The 2024 season formalized structural airframe baselines, reusable test templates, and tuned attitude loops for SAE AeroTHON 2024, alongside sorties at QUARK ’24 and DRL ’24 at ATMoS.",
    tags: ["SAE AeroTHON 2024", "DRL ’24", "QUARK ’24"],
    link: { href: "/projects/sae-aerothon-2024", label: "SAE AeroTHON 2024" },
  },
  {
    year: "2025",
    title: "SAE AeroTHON 2025, ATMoS ’25, QUARK ’25 & TechWeek ’25",
    body: "Telemetry-driven autonomous mission turnarounds anchored SAE AeroTHON 2025, paired with campus-wide CAD-to-hover builds during TechWeek ’25, QUARK ’25, and ATMoS ’25.",
    tags: ["SAE AeroTHON 2025", "ATMoS ’25", "QUARK ’25", "TechWeek ’25"],
    link: { href: "/projects/sae-aerothon-2025", label: "SAE AeroTHON 2025" },
  },
  {
    year: "2026–27",
    title: "VLSID 2026 ChipWings, Aerothon 2026–27 & active research",
    body: "90+ students across Mechanical, Avionics, and Nucleus are advancing VLSID 2026 (ChipWings edge autonomy), Aerothon 2026–27 preparations, Swarm Robotics, Chakravaat, Pralaya, Drone Bank, and the Drone Testbench.",
    tags: ["VLSID 2026", "Aerothon 2026–27", "Swarm Robotics", "ChipWings"],
    link: { href: "/projects/vlsid-2026-chipwings", label: "ChipWings research" },
  },
];

const ALL_HIGHLIGHT_SLIDES = FLIGHT_SITES.flatMap((s) => s.slides);

export default function AboutPage() {
  const timelineWrap = useRef<HTMLDivElement>(null);
  const progressLine = useRef<HTMLDivElement>(null);
  const [activeSiteId, setActiveSiteId] = useState(FLIGHT_SITES[0].id);

  const activeSite = FLIGHT_SITES.find((s) => s.id === activeSiteId) ?? FLIGHT_SITES[0];

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        if (progressLine.current) progressLine.current.style.transform = "scaleY(1)";
        return;
      }

      if (progressLine.current && timelineWrap.current) {
        gsap.fromTo(
          progressLine.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: timelineWrap.current,
              start: "top 65%",
              end: "bottom 75%",
              scrub: 0.35,
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>(".timeline-entry").forEach((card) => {
        gsap.from(card, {
          opacity: 0,
          y: 28,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: {
            trigger: card,
            start: "top 86%",
          },
        });
      });
    },
    { scope: timelineWrap }
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="About Aeolus" eyebrow="Since 2019 · BITS Pilani Hyderabad">
        From an F-Block student workbench in 2019 to national autonomous UAV competitions, 350 m night FPV tracks, and
        multi-agent aerial research.
      </PageIntro>

      {/* Sub-teams overview */}
      <section className="mt-14 grid gap-6 md:grid-cols-3">
        {[
          {
            name: "Mechanical",
            desc: "CAD airframes in SolidWorks & Fusion 360, 3K carbon-fibre layups, 3D-printed TPU vibration mounts, and structural stress testing.",
          },
          {
            name: "Avionics",
            desc: "STM32 flight controllers, PX4 & ArduPilot stacks, ELRS 2.4 GHz telemetry, ROS 2 Humble autonomy, and Gazebo Garden SITL.",
          },
          {
            name: "Nucleus",
            desc: "Club leadership, sponsorships, competition logistics, TechWeek & WILP workshops, and ATMoS race operations.",
          },
        ].map((sub) => (
          <div key={sub.name} className="rounded-xl border border-strut bg-hull/60 p-6">
            <h2 className="font-display text-xl font-semibold text-fog">{sub.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-haze">{sub.desc}</p>
          </div>
        ))}
      </section>

      {/* Scroll-driven History Timeline (2019 -> 2026-27) */}
      <section aria-labelledby="history-heading" className="mt-24">
        <div className="max-w-2xl">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-gate">Flight History</p>
          <h2 id="history-heading" className="mt-2 font-display text-3xl font-semibold text-fog md:text-5xl">
            <Balancer>Every season builds on the airframes before it.</Balancer>
          </h2>
        </div>

        <div ref={timelineWrap} className="relative mt-14 pl-8 md:pl-12">
          {/* Static rail + GSAP ScrollTrigger active line */}
          <div aria-hidden className="absolute bottom-2 left-2.5 top-2 w-[2px] bg-strut md:left-4" />
          <div
            ref={progressLine}
            aria-hidden
            className="absolute bottom-2 left-2.5 top-2 w-[2px] origin-top bg-gradient-to-b from-gate via-led to-gate md:left-4"
            style={{ transform: "scaleY(0)" }}
          />

          <ol className="space-y-10">
            {TIMELINE.map((item) => (
              <li key={item.year} className="timeline-entry relative">
                <span
                  aria-hidden
                  className={`absolute -left-[1.6rem] top-2 h-3.5 w-3.5 rounded-full border-2 md:-left-[2.22rem] ${
                    item.placeholder ? "border-haze bg-night" : "border-gate bg-night shadow-[0_0_12px_#f25ad6]"
                  }`}
                />
                <article
                  className={`rounded-xl border p-6 md:p-8 ${
                    item.placeholder ? "border-dashed border-strut bg-hull/30" : "border-strut bg-hull/70"
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <span className="font-display text-2xl font-bold tabular-nums text-led">{item.year}</span>
                    <div className="flex flex-wrap gap-2">
                      {item.tags.map((t) => (
                        <span
                          key={t}
                          className={`rounded px-2.5 py-0.5 font-display text-xs ${
                            item.placeholder
                              ? "border border-strut text-haze"
                              : "border border-strut bg-night/70 text-fog/85"
                          }`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-fog md:text-2xl">
                    <Balancer>{item.title}</Balancer>
                  </h3>
                  <p className="mt-2.5 max-w-3xl leading-relaxed text-haze">{item.body}</p>
                  {item.link && (
                    <Link
                      href={item.link.href}
                      className="mt-4 inline-flex items-center gap-1.5 font-display text-sm font-medium text-gate hover:text-[#ff7be2]"
                    >
                      {item.link.label}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  )}
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Where We Fly (cobe WebGL Globe) + Event Gallery (Embla Carousel) */}
      <section aria-labelledby="map-heading" className="mt-28 border-t border-strut pt-20">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.15fr]">
          <div className="min-w-0">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-led">Where We Fly</p>
            <h2 id="map-heading" className="mt-2 font-display text-3xl font-semibold text-fog md:text-4xl">
              <Balancer>Home field in Hyderabad, sorties across India.</Balancer>
            </h2>
            <p className="mt-3 text-haze">
              Drag the globe or pick an event pin to inspect where Aeolus builds, races, and competes.
            </p>
            <div className="mt-6">
              <FlightGlobe sites={FLIGHT_SITES} activeId={activeSiteId} onSelect={setActiveSiteId} />
            </div>
          </div>

          <div className="min-w-0 space-y-8">
            <div className="rounded-xl border border-strut bg-hull p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-xs font-semibold uppercase tracking-wider text-gate">
                  {activeSite.tag}
                </span>
                <span className="font-display text-xs tabular-nums text-led">{activeSite.years}</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-fog">{activeSite.name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-haze">
                <MapPin className="h-3.5 w-3.5 text-gate" />
                {activeSite.region} ({activeSite.coords[0].toFixed(4)}° N, {activeSite.coords[1].toFixed(4)}° E)
              </p>
              {activeSite.coordsNote && <p className="mt-1 text-xs italic text-haze/80">{activeSite.coordsNote}</p>}
              <p className="mt-3 text-sm leading-relaxed text-fog/85">{activeSite.summary}</p>
            </div>

            <div>
              <div className="mb-3 flex items-baseline justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-fog">Event &amp; field gallery</h3>
                <span className="text-xs text-haze">Swipe on mobile or use arrows</span>
              </div>
              <EventCarousel slides={ALL_HIGHLIGHT_SLIDES} ariaLabel="Aeolus competition and event photo gallery" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
