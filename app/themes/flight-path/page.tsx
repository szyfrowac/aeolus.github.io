"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { Chakra_Petch, IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";
import { ThemeBar } from "@/components/themes/theme-bar";

const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["500", "600", "700"] });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500"] });

type SceneProps = { onProgress: (p: number) => void; onReady: () => void; children: React.ReactNode };

// Kept here (not imported from ./scene) so the 3D bundle stays lazy.
const STOPS = [
  { name: "Takeoff", time: "06:45 IST · F-BLOCK FIELD BENCH", color: "#f25ad6" },
  { name: "Build", time: "09:30 IST · AIRFRAME INTEGRATION", color: "#59d0ff" },
  { name: "Autonomy", time: "12:15 IST · WAYPOINT SURVEY", color: "#ffb000" },
  { name: "Swarm", time: "17:40 IST · GOLDEN HOUR FORMATION", color: "#ff8c66" },
  { name: "Race", time: "20:30 IST · ATMOS 350m NIGHT TRACK", color: "#f25ad6" },
  { name: "Join", time: "21:15 IST · PAD TOUCHDOWN", color: "#4ee6a6" },
];

/** Background for the readable page shown while (or instead of) the 3D loading: a day-to-night sky. */
const POSTER_SKY =
  "linear-gradient(180deg, #1b2c47 0%, #243b55 20%, #2f4739 42%, #593b2e 64%, #1f2442 82%, #0b1120 100%)";

const cardShell =
  "rounded-2xl border border-white/15 bg-slate-950/76 p-6 text-slate-100 shadow-[0_24px_64px_-16px_rgba(6,10,22,0.72)] backdrop-blur-xl md:p-8";

function Card({ stop, title, children, wide }: { stop: number; title: string; children: React.ReactNode; wide?: boolean }) {
  const s = STOPS[stop];
  return (
    <section className="flex h-screen items-end px-4 pb-24 md:items-center md:px-14 md:pb-0">
      <div className={`${cardShell} ${wide ? "max-w-xl" : "max-w-md"}`} style={{ borderTop: `2px solid ${s.color}` }}>
        <div className="flex items-center justify-between gap-3">
          <p className={`${chakra.className} text-sm font-semibold uppercase tracking-wider`} style={{ color: s.color }}>
            0{stop + 1} · {s.name}
          </p>
          <span className="font-mono text-[11px] text-slate-400">{s.time.split("·")[0].trim()}</span>
        </div>
        <h2 className={`${chakra.className} mt-2 text-3xl font-bold leading-tight text-white md:text-4xl`}>{title}</h2>
        <div className="mt-3 text-[16px] leading-relaxed text-slate-300">{children}</div>
      </div>
    </section>
  );
}

/** The story itself. Rendered as a plain page first, then inside the 3D scroll once it's ready. */
function Panels() {
  return (
    <>
      <section className="flex h-screen items-end px-4 pb-24 md:items-center md:px-14 md:pb-0">
        <div className={`${cardShell} max-w-xl`} style={{ borderTop: "2px solid #f25ad6" }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={`${chakra.className} text-xs font-semibold uppercase tracking-[0.18em] text-[#f25ad6]`}>
              Aeolus · BITS Pilani Hyderabad
            </p>
            <span className="font-mono text-[11px] text-[#4ee6a6]">17.5449° N, 78.5718° E</span>
          </div>
          <h1 className={`${chakra.className} mt-2.5 text-[clamp(2.8rem,7.5vw,5.8rem)] font-bold leading-[0.9] tracking-tight text-white`}>
            Build. Fly. Crash.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300 md:text-lg">
            Spend a full day on the BPHC flight field with us — from soldering STM32 stacks under the morning canopy to
            autonomous surveys, sunset swarm formations, and 350 m night FPV gates.
          </p>
        </div>
      </section>

      <Card stop={1} title="Every airframe starts on the bench">
        Members design 3K carbon-fibre frames in CAD, wire STM32 flight controllers and ELRS 2.4 GHz links, and tune
        PIDs from scratch. Prototype builds on the field mat take real hits so competition aircraft don’t.
      </Card>

      <Card stop={2} title="Then it flies itself" wide>
        Autonomous UAVs for SAE AeroTHON run PX4, ROS 2 Humble, and onboard vision. Research tracks like Chakravaat,
        Pralaya, and VLSID 2026 ChipWings push resilient control and low-power edge compute.
      </Card>

      <Card stop={3} title="And coordinates as a fleet">
        Our swarm robotics track studies decentralized formation control, task allocation, and fault-tolerant links so
        multiple aircraft execute one shared mission against the evening sky.
      </Card>

      <Card stop={4} title="ATMoS race night">
        DRL ’22, ’23, ’24 and ATMoS ’25: student-built 5-inch quads threading illuminated gates at night under stadium
        floodlights.
      </Card>

      <section className="flex h-screen items-end px-4 pb-24 md:items-center md:px-14 md:pb-0">
        <div className={`${cardShell} max-w-md`} style={{ borderTop: "2px solid #4ee6a6" }}>
          <p className={`${chakra.className} text-xs font-semibold uppercase tracking-[0.18em] text-[#4ee6a6]`}>
            06 · Touchdown
          </p>
          <h2 className={`${chakra.className} mt-2 text-4xl font-bold leading-tight text-white md:text-5xl`}>
            Come fly with us.
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-300">
            Mechanical, Avionics, or Nucleus — open to every branch and year at BPHC, with zero prior drone experience
            required.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/join"
              className={`${chakra.className} rounded-lg bg-[#f25ad6] px-6 py-3 text-base font-semibold text-slate-950 transition-colors hover:bg-[#ff7be2]`}
            >
              Apply to join
            </Link>
            <Link
              href="/projects"
              className={`${chakra.className} rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-white/20`}
            >
              See our projects
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

type Status = "loading" | "warming" | "ready" | "failed";

export default function FlightPathPage() {
  const [Scene, setScene] = useState<ComponentType<SceneProps> | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [in3D, setIn3D] = useState(false);
  const dots = useRef<HTMLButtonElement[]>([]);
  const nameRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const last = useRef(-1);

  useEffect(() => {
    let alive = true;
    const load = (attempt: number) => {
      import("./scene")
        .then((m) => {
          if (!alive) return;
          setScene(() => m.default);
          setStatus("warming");
        })
        .catch(() => {
          if (!alive) return;
          if (attempt < 4) setTimeout(() => load(attempt + 1), 1500 * (attempt + 1));
          else setStatus("failed");
        });
    };
    load(0);
    return () => {
      alive = false;
    };
  }, []);

  const onReady = useCallback(() => {
    setStatus("ready");
    if (window.scrollY < 80) setIn3D(true);
  }, []);

  // Written straight to the DOM so React never re-renders the 3D scene.
  const onProgress = useCallback((p: number) => {
    const i = Math.min(5, Math.round(p * 5));
    if (i === last.current) return;
    last.current = i;
    if (nameRef.current) {
      nameRef.current.textContent = STOPS[i].name;
      nameRef.current.style.color = STOPS[i].color;
    }
    if (timeRef.current) {
      timeRef.current.textContent = STOPS[i].time;
    }
    dots.current.forEach((d, k) => {
      if (!d) return;
      d.style.background = k <= i ? STOPS[k].color : "rgba(255,255,255,.32)";
      d.style.width = k === i ? "22px" : "8px";
    });
  }, []);

  const jumpToStop = useCallback((stopIdx: number) => {
    const scroller = Array.from(document.querySelectorAll("div")).find(
      (d) => d.scrollHeight > d.clientHeight + 400 && getComputedStyle(d).overflowY !== "hidden"
    );
    if (scroller) {
      const max = scroller.scrollHeight - scroller.clientHeight;
      scroller.scrollTo({ top: (max * stopIdx) / 5, behavior: "smooth" });
    }
  }, []);

  // Built once per Scene load so page state changes never re-render the Canvas.
  const scene = useMemo(
    () =>
      Scene ? (
        <Scene onProgress={onProgress} onReady={onReady}>
          <Panels />
        </Scene>
      ) : null,
    [Scene, onProgress, onReady]
  );

  return (
    <main className={plex.className}>
      {!in3D && (
        <div style={{ background: POSTER_SKY }}>
          <Panels />
        </div>
      )}

      {Scene && (
        <div
          className="fixed inset-0 transition-opacity duration-700"
          style={{
            opacity: in3D ? 1 : 0,
            pointerEvents: in3D ? "auto" : "none",
            visibility: in3D || status === "warming" ? "visible" : "hidden",
          }}
          aria-hidden={!in3D}
        >
          {scene}
        </div>
      )}

      {/* Telemetry top HUD bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-10 flex items-center justify-between gap-3 p-4 md:p-6">
        <Link
          href="/"
          className={`${chakra.className} pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/15 bg-slate-950/75 px-4 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:border-white/35`}
        >
          <span className="h-2 w-2 rounded-full bg-[#4ee6a6]" />
          Aeolus BPHC
        </Link>

        {in3D ? (
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/15 bg-slate-950/75 px-4 py-2 text-white shadow-lg backdrop-blur-md">
            <span ref={timeRef} className="hidden font-mono text-[11px] text-slate-400 lg:inline">
              {STOPS[0].time}
            </span>
            <span ref={nameRef} className={`${chakra.className} text-sm font-semibold`} style={{ color: STOPS[0].color }}>
              Takeoff
            </span>
            <span className="flex items-center gap-1.5">
              {STOPS.map((s, k) => (
                <button
                  key={s.name}
                  type="button"
                  aria-label={`Jump to ${s.name}`}
                  onClick={() => jumpToStop(k)}
                  ref={(el) => {
                    if (el) dots.current[k] = el;
                  }}
                  className="h-2 cursor-pointer rounded-full transition-all duration-300"
                  style={{ width: k === 0 ? 22 : 8, background: k === 0 ? s.color : "rgba(255,255,255,.32)" }}
                />
              ))}
            </span>
          </div>
        ) : status === "ready" ? (
          <button
            type="button"
            onClick={() => {
              window.scrollTo(0, 0);
              setIn3D(true);
            }}
            className={`${chakra.className} pointer-events-auto rounded-full bg-[#f25ad6] px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg`}
          >
            Fly through in 3D
          </button>
        ) : status === "failed" ? (
          <span className="rounded-full border border-white/15 bg-slate-950/75 px-4 py-2 text-sm text-slate-300 shadow backdrop-blur-md">
            3D view unavailable
          </span>
        ) : (
          <span className="flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/75 px-4 py-2 text-sm text-slate-200 shadow backdrop-blur-md">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#f25ad6]" />
            Loading 3D field…
          </span>
        )}
      </div>
      <ThemeBar />
    </main>
  );
}
