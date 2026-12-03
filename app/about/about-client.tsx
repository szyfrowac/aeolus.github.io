"use client";

import { PhotoBand } from "@/components/site/photo-band";
import { useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, MapPin } from "lucide-react";

import { PageIntro } from "@/components/site/page-intro";
import { EventCarousel } from "@/components/site/event-carousel";
import type { FlightSite } from "@/lib/events";
import type { Milestone } from "@/lib/content";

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


export function AboutClient({ sites: FLIGHT_SITES, milestones: TIMELINE }: { sites: FlightSite[]; milestones: Milestone[] }) {
  const ALL_HIGHLIGHT_SLIDES = FLIGHT_SITES.flatMap((s) => s.slides);
  const timelineWrap = useRef<HTMLDivElement>(null);
  const progressLine = useRef<HTMLDivElement>(null);
  const [activeSiteId, setActiveSiteId] = useState(FLIGHT_SITES[0]?.id ?? "");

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
      <PageIntro title="About Aeolus" eyebrow="Since 2019 · BITS Pilani Hyderabad" measure="2019 → 2027 · 8 seasons">
        It started on one workbench in F-Block in 2019. Now it is 90+ students taking autonomous drones to national
        competitions, running a 350 m night race track, and researching swarms.
      </PageIntro>

      {/* Sub-teams overview */}
      <section className="mt-6 grid gap-5 md:grid-cols-3">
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
        ].map((sub, i) => (
          <div key={sub.name} data-reveal style={{ "--reveal-delay": `${i * 0.08}s` } as React.CSSProperties} className="lab-card p-6">
            <p className="lab-label text-haze">Sub-team {String(i + 1).padStart(2, "0")}</p>
            <h2 className="mt-3 font-display text-2xl font-extrabold leading-[1.05] tracking-[-0.02em] text-fog">{sub.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-haze">{sub.desc}</p>
          </div>
        ))}
      </section>

      <PhotoBand
        className="mt-24"
        eyebrow="The club in numbers"
        title={<>Designed, built and flown <span className="text-fog/60">by students.</span></>}
        stats={[
          { value: "2019", label: "Founded on one workbench in F-Block" },
          { value: "90+", label: "Students across every discipline" },
          { value: "3", label: "Sub-teams: Mechanical, Avionics, Nucleus" },
          { value: "350 m", label: "Night race track at ATMoS" },
        ]}
      />

      {/* Scroll-driven History Timeline (2019 -> 2026-27) */}
      <section aria-labelledby="history-heading" className="mt-24">
        <div className="max-w-2xl">
          <p className="lab-label text-haze">Flight history</p>
          <h2 id="history-heading" className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.02em] text-fog md:text-5xl">
            <span className="text-balance">Every season builds on the airframes before it.</span>
          </h2>
        </div>

        <div ref={timelineWrap} className="relative mt-14 pl-8 md:pl-12">
          {/* Static rail + GSAP ScrollTrigger active line */}
          <div aria-hidden className="absolute bottom-2 left-2.5 top-2 w-[2px] bg-strut md:left-4" />
          <div
            ref={progressLine}
            aria-hidden
            className="absolute bottom-2 left-2.5 top-2 w-[2px] origin-top bg-gradient-to-b from-steel via-haze to-gate md:left-4"
            style={{ transform: "scaleY(0)" }}
          />

          <ol className="space-y-10">
            {TIMELINE.map((item) => (
              <li key={item.year} className="timeline-entry relative">
                <span
                  aria-hidden
                  className={`absolute -left-[1.6rem] top-2 h-3.5 w-3.5 rounded-full border-2 md:-left-[2.22rem] ${
                    item.placeholder ? "border-haze bg-night" : "border-gate bg-night shadow-[0_0_10px_rgb(255_107_44/0.55)]"
                  }`}
                />
                <article
                  className={`rounded-sm border p-6 md:p-8 ${
                    item.placeholder ? "border-dashed border-strut bg-hull/30" : "border-strut bg-hull/70"
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <span className="font-mono text-xl font-medium tabular-nums text-fog">{item.year}</span>
                    <div className="flex flex-wrap gap-2">
                      {item.tags.map((t) => (
                        <span
                          key={t}
                          className={`rounded-sm px-2 py-0.5 font-mono text-xs ${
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
                    <span className="text-balance">{item.title}</span>
                  </h3>
                  <p className="mt-2.5 max-w-3xl leading-relaxed text-haze">{item.body}</p>
                  {item.link && (
                    <Link
                      href={item.link.href}
                      className="mt-4 inline-flex items-center gap-1.5 font-display text-sm font-semibold text-fog underline decoration-gate decoration-1 underline-offset-[6px] transition-colors hover:text-gate"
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
      {activeSite && (
      <section aria-labelledby="map-heading" className="mt-28 border-t border-strut pt-20">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.15fr]">
          <div className="min-w-0">
            <p className="lab-label text-haze">Where we fly</p>
            <h2 id="map-heading" className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.02em] text-fog md:text-4xl">
              <span className="text-balance">Home field in Hyderabad, sorties across India.</span>
            </h2>
            <p className="mt-3 text-haze">
              Drag the globe or pick an event pin to inspect where Aeolus builds, races, and competes.
            </p>
            <div className="mt-6">
              <FlightGlobe sites={FLIGHT_SITES} activeId={activeSiteId} onSelect={setActiveSiteId} />
            </div>
          </div>

          <div className="min-w-0 space-y-8">
            <div className="lab-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="lab-label text-gate">
                  {activeSite.tag}
                </span>
                <span className="font-display text-xs tabular-nums text-led">{activeSite.years}</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-fog">{activeSite.name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-haze">
                <MapPin className="h-3.5 w-3.5 text-gate" />
                {activeSite.region} ({activeSite.coords[0].toFixed(4)}° N, {activeSite.coords[1].toFixed(4)}° E)
              </p>
              {activeSite.coordsNote && <p className="mt-1 text-xs italic text-haze">{activeSite.coordsNote}</p>}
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
      )}
    </main>
  );
}
