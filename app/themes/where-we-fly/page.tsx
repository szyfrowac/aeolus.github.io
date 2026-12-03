"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Space_Grotesk, Chakra_Petch } from "next/font/google";
import { Compass, Crosshair, Globe2, Layers, MapPin, Navigation } from "lucide-react";

import { ThemeBar } from "@/components/themes/theme-bar";
import { EventCarousel } from "@/components/site/event-carousel";
import { SplitHeadline } from "@/components/site/split-headline";
import { FLIGHT_SITES } from "@/lib/events";
import { projects } from "@/lib/projects";

const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["500", "600", "700"] });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600"] });

const FlightGlobe = dynamic(
  () => import("@/components/site/flight-globe").then((m) => m.FlightGlobe),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto flex aspect-square w-full max-w-[440px] items-center justify-center rounded-full border border-[#22344f] bg-[#0b1628] text-sm text-[#89a6cc]">
        Initializing WebGL globe…
      </div>
    ),
  }
);

type ZoomLevel = "orbit" | "approach" | "campus";

const ZOOM_STEPS: { id: ZoomLevel; label: string; sub: string; scale: number }[] = [
  { id: "orbit", label: "01 · Orbital", sub: "All India sorties", scale: 0.96 },
  { id: "approach", label: "02 · BPHC Approach", sub: "17.5449° N, 78.5718° E", scale: 1.78 },
  { id: "campus", label: "03 · Campus Grid", sub: "Workshop & flight sectors", scale: 2.2 },
];

function CampusSectorMap({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const campusPins = FLIGHT_SITES.filter((s) => s.campusZone);

  return (
    <div className="relative aspect-square w-full max-w-[480px] overflow-hidden rounded-2xl border border-[#2a4266] bg-[#081221] p-4 shadow-2xl">
      {/* Vector aerial schematic of BITS Pilani Hyderabad Campus */}
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full select-none"
        role="img"
        aria-label="BITS Pilani Hyderabad Campus flight sectors schematic"
      >
        <defs>
          <pattern id="campus-grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#1b3150" strokeWidth="0.35" />
          </pattern>
        </defs>

        <rect width="100" height="100" fill="url(#campus-grid)" />

        {/* Campus perimeter & Shameerpet rock formations / greenbelt */}
        <polygon
          points="12,18 82,12 91,48 84,88 22,90 9,58"
          fill="#0d1d33"
          stroke="#2f527d"
          strokeWidth="0.7"
          strokeDasharray="2.5 1.5"
        />

        {/* Campus spine roads */}
        <path
          d="M 14 58 Q 44 52 86 44 M 46 16 L 44 88 M 30 34 L 74 38"
          fill="none"
          stroke="#264368"
          strokeWidth="1.4"
        />

        {/* Academic Spine & F-Block Workshop */}
        <g>
          <rect x="24" y="48" width="18" height="14" rx="1.5" fill="#142947" stroke="#59d0ff" strokeWidth="0.6" />
          <text x="33" y="55" textAnchor="middle" fill="#9bc0e6" fontSize="3">
            F-BLOCK
          </text>
          <text x="33" y="59" textAnchor="middle" fill="#59d0ff" fontSize="2.3">
            WORKSHOP
          </text>
        </g>

        {/* Athletics Ground — 350m Night FPV Race Loop */}
        <g>
          <ellipse cx="64" cy="38" rx="15" ry="10" fill="#132b2c" stroke="#4ee6a6" strokeWidth="0.7" />
          <path
            d="M 54 38 C 56 32, 66 32, 72 36 C 75 40, 66 44, 60 41 C 55 39, 52 41, 54 38 Z"
            fill="none"
            stroke="#f25ad6"
            strokeWidth="0.9"
            strokeDasharray="1.5 1"
          />
          <text x="64" y="25.5" textAnchor="middle" fill="#4ee6a6" fontSize="2.6">
            350m NIGHT FPV TRACK
          </text>
        </g>

        {/* Southern Open Autonomous Test Field */}
        <g>
          <rect
            x="58"
            y="61"
            width="24"
            height="17"
            rx="2"
            fill="#19263d"
            stroke="#ffb000"
            strokeWidth="0.6"
            strokeDasharray="2 1"
          />
          <text x="70" y="70" textAnchor="middle" fill="#ffd479" fontSize="2.6">
            AUTONOMY RANGE
          </text>
          <text x="70" y="74" textAnchor="middle" fill="#9bc0e6" fontSize="2.2">
            AEROTHON TRIALS
          </text>
        </g>

        {/* Compass rose + scale bar */}
        <g transform="translate(16, 24)">
          <circle r="4" fill="none" stroke="#4c6f9c" strokeWidth="0.4" />
          <polygon points="0,-3.5 1.1,1 0,0 -1.1,1" fill="#f25ad6" />
          <text y="-5.2" textAnchor="middle" fill="#9bc0e6" fontSize="2.5">
            N
          </text>
        </g>
        <g transform="translate(16, 84)">
          <line x1="0" y1="0" x2="16" y2="0" stroke="#9bc0e6" strokeWidth="0.6" />
          <line x1="0" y1="-1.2" x2="0" y2="1.2" stroke="#9bc0e6" strokeWidth="0.6" />
          <line x1="16" y1="-1.2" x2="16" y2="1.2" stroke="#9bc0e6" strokeWidth="0.6" />
          <text x="8" y="-2" textAnchor="middle" fill="#9bc0e6" fontSize="2.3">
            200 m
          </text>
        </g>
      </svg>

      {/* Interactive HTML Pin Buttons overlaid on campus sectors */}
      {campusPins.map((pin) => {
        const z = pin.campusZone!;
        const active = pin.id === activeId;
        return (
          <button
            key={pin.id}
            type="button"
            onClick={() => onSelect(pin.id)}
            style={{ left: `${z.x}%`, top: `${z.y}%` }}
            aria-pressed={active}
            className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-xs font-semibold shadow-lg transition-all ${
              active
                ? "z-20 scale-105 bg-[#f25ad6] text-[#07101e] ring-4 ring-[#f25ad6]/35"
                : "z-10 border border-[#4ee6a6]/70 bg-[#081221]/90 text-[#e6f1ff] hover:border-[#f25ad6]"
            }`}
          >
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <span className={`h-2 w-2 rounded-full ${active ? "bg-[#07101e]" : "bg-[#4ee6a6]"}`} />
              {pin.tag.split("·")[0].trim()}
            </span>
          </button>
        );
      })}

      <div className="pointer-events-none absolute bottom-3 right-3 rounded bg-[#081221]/85 px-2.5 py-1 font-mono text-[11px] text-[#89a6cc]">
        BPHC SECTOR · 17.5449° N, 78.5718° E
      </div>
    </div>
  );
}

export default function WhereWeFlyThemePage() {
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>("orbit");
  const [activeId, setActiveId] = useState<string>(FLIGHT_SITES[0].id);

  const activeSite = FLIGHT_SITES.find((s) => s.id === activeId) ?? FLIGHT_SITES[0];
  const currentStep = ZOOM_STEPS.find((z) => z.id === zoomLevel) ?? ZOOM_STEPS[0];

  const selectSite = (id: string) => {
    setActiveId(id);
    const site = FLIGHT_SITES.find((s) => s.id === id);
    if (zoomLevel === "campus" && !site?.campusZone) {
      setZoomLevel("orbit");
    }
  };

  return (
    <div
      className={`${grotesk.className} min-h-screen bg-[#060d1a] pb-28 text-[#e6f0ff]`}
      style={{
        backgroundImage:
          "radial-gradient(circle at 20% 15%, rgba(89,208,255,0.10), transparent 45%), radial-gradient(circle at 82% 30%, rgba(242,90,214,0.11), transparent 45%)",
      }}
    >
      {/* Custom prototype header */}
      <header className="border-b border-[#1b2d48] bg-[#060d1a]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
          <Link href="/" className={`${chakra.className} flex items-center gap-2.5 text-base font-bold tracking-wider`}>
            <Globe2 className="h-5 w-5 text-[#59d0ff]" />
            <span>AEOLUS · FLIGHT ATLAS</span>
          </Link>
          <nav className={`${chakra.className} flex items-center gap-5 text-sm text-[#9ab4d8]`}>
            <Link href="/about" className="hidden hover:text-white sm:inline">
              Timeline
            </Link>
            <Link href="/projects" className="hover:text-white">
              Projects
            </Link>
            <Link
              href="/join"
              className="rounded bg-[#f25ad6] px-3.5 py-1.5 font-semibold text-[#060d1a] hover:bg-[#ff7be2]"
            >
              Join Crew
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pt-10 md:px-8 md:pt-14">
        {/* Hero strip */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#1b2d48] pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className={`${chakra.className} text-xs font-semibold uppercase tracking-[0.2em] text-[#4ee6a6]`}>
              Where We Fly · Interactive Telemetry Map
            </p>
            <SplitHeadline
              className={`${chakra.className} mt-2 text-4xl font-bold leading-[0.98] tracking-tight text-white md:text-6xl`}
            >
              From F-Block bench to national skies.
            </SplitHeadline>
            <p className="mt-4 text-base leading-relaxed text-[#9ab4d8] md:text-lg">
              Zoom from orbital arcs across India down into BITS Pilani Hyderabad’s 350 m night FPV track and autonomy
              range. Pick any pin to swipe through event photos.
            </p>
          </div>

          {/* 3-stage zoom controller */}
          <div
            role="group"
            aria-label="Map zoom stage"
            className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#243b5e] bg-[#0b1628] p-1.5"
          >
            {ZOOM_STEPS.map((step) => {
              const active = zoomLevel === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setZoomLevel(step.id);
                    if (step.id !== "orbit" && !activeSite.campusZone) {
                      setActiveId("bphc-atmos");
                    }
                  }}
                  className={`rounded-lg px-3 py-2 text-left transition-colors ${
                    active ? "bg-[#59d0ff] text-[#060d1a]" : "text-[#9ab4d8] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className={`${chakra.className} block text-xs font-bold`}>{step.label}</span>
                  <span className={`mt-0.5 hidden text-[11px] sm:block ${active ? "text-[#060d1a]/80" : "text-[#6f8cb4]"}`}>
                    {step.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Interactive Stage: Globe / Campus Map on left, Pin Details + Embla Gallery on right */}
        <section className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div className="flex min-w-0 flex-col items-center">
            {zoomLevel === "campus" ? (
              <CampusSectorMap activeId={activeSite.id} onSelect={selectSite} />
            ) : (
              <div className="relative w-full">
                <FlightGlobe
                  sites={FLIGHT_SITES}
                  activeId={activeSite.id}
                  onSelect={selectSite}
                  zoom={currentStep.scale}
                />
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (!activeSite.campusZone) setActiveId("bphc-atmos");
                      setZoomLevel(zoomLevel === "orbit" ? "approach" : "campus");
                    }}
                    className={`${chakra.className} inline-flex items-center gap-2 rounded-full border border-[#59d0ff]/60 bg-[#0b1628] px-4 py-2 text-xs font-semibold text-[#59d0ff] hover:bg-[#59d0ff]/10`}
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    {zoomLevel === "orbit" ? "Zoom into BPHC Hyderabad" : "Enter BPHC Campus Flight Grid"}
                  </button>
                </div>
              </div>
            )}

            {/* Pin selector list */}
            <div className="mt-6 grid w-full gap-2 sm:grid-cols-2">
              {FLIGHT_SITES.map((site) => {
                const active = site.id === activeSite.id;
                return (
                  <button
                    key={site.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectSite(site.id)}
                    className={`flex items-start justify-between gap-2 rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? "border-[#f25ad6] bg-[#16233d] text-white"
                        : "border-[#1b2d48] bg-[#0b1628]/70 text-[#9ab4d8] hover:border-[#355582] hover:text-white"
                    }`}
                  >
                    <div>
                      <span className={`${chakra.className} block text-xs font-semibold text-[#4ee6a6]`}>
                        {site.years}
                      </span>
                      <span className="mt-0.5 block text-sm font-semibold">{site.name}</span>
                    </div>
                    <Navigation
                      className={`mt-0.5 h-4 w-4 shrink-0 ${active ? "text-[#f25ad6]" : "text-[#4c6b94]"}`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right column: Selected Pin Telemetry + Swipeable Embla Gallery */}
          <div className="min-w-0 rounded-2xl border border-[#1f3454] bg-[#0b1628]/90 p-5 md:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1b2d48] pb-4">
              <span className={`${chakra.className} rounded bg-[#f25ad6]/15 px-2.5 py-1 text-xs font-semibold text-[#f25ad6]`}>
                {activeSite.tag}
              </span>
              <span className="flex items-center gap-1.5 font-mono text-xs text-[#59d0ff]">
                <Compass className="h-3.5 w-3.5" />
                {activeSite.coords[0].toFixed(4)}° N, {activeSite.coords[1].toFixed(4)}° E
              </span>
            </div>

            <h2 className={`${chakra.className} mt-4 text-2xl font-bold text-white md:text-3xl`}>{activeSite.name}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#9ab4d8]">
              <MapPin className="h-3.5 w-3.5 text-[#4ee6a6]" />
              {activeSite.region}
              {activeSite.campusZone ? ` · ${activeSite.campusZone.sector}` : ""}
            </p>
            {activeSite.coordsNote && (
              <p className="mt-1 text-xs italic text-[#7b97bd]">{activeSite.coordsNote}</p>
            )}

            <p className="mt-4 leading-relaxed text-[#c9dbf2]">{activeSite.summary}</p>

            <div className="mt-6">
              <div className="mb-2.5 flex items-center justify-between text-xs text-[#89a6cc]">
                <span className={`${chakra.className} flex items-center gap-1.5 font-semibold uppercase tracking-wider text-white`}>
                  <Layers className="h-3.5 w-3.5 text-[#59d0ff]" />
                  Pin Photo Reel ({activeSite.slides.length})
                </span>
                <span>Swipe or use controls</span>
              </div>
              <EventCarousel
                slides={activeSite.slides}
                ariaLabel={`${activeSite.name} event photo gallery`}
              />
            </div>
          </div>
        </section>

        {/* Linked Mission Roster below */}
        <section className="mt-20 border-t border-[#1b2d48] pt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className={`${chakra.className} text-2xl font-bold text-white`}>Active &amp; Archival Missions</h2>
            <Link href="/projects" className={`${chakra.className} text-sm font-semibold text-[#59d0ff] hover:underline`}>
              Open all {projects.length} mission briefs →
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {projects.slice(0, 4).map((p) => (
              <Link
                key={p.slug}
                href={`/projects/${p.slug}`}
                className="rounded-xl border border-[#1b2d48] bg-[#0b1628]/70 p-4 transition-colors hover:border-[#59d0ff]"
              >
                <span className={`${chakra.className} text-xs font-semibold text-[#f25ad6]`}>
                  {p.codename} · {p.year}
                </span>
                <h3 className={`${chakra.className} mt-1 text-lg font-semibold text-white`}>{p.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#9ab4d8]">{p.objective}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <ThemeBar />
    </div>
  );
}
