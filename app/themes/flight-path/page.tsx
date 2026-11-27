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
  { name: "Takeoff", color: "#f25ad6" },
  { name: "Build", color: "#2f9bd6" },
  { name: "Autonomy", color: "#e07a1f" },
  { name: "Swarm", color: "#d94f8a" },
  { name: "Race", color: "#7b5cff" },
  { name: "Join", color: "#f25ad6" },
];

/** Background for the readable page shown while (or instead of) the 3D loading: a day-to-night sky. */
const POSTER_SKY =
  "linear-gradient(180deg, #bcd9ff 0%, #d6e6f3 18%, #e9f1e0 34%, #f6d2a8 58%, #c98fb3 74%, #4b5390 90%, #2a2f5a 100%)";

const cardShell =
  "rounded-2xl border border-white/60 bg-white/75 p-6 shadow-[0_20px_60px_-20px_rgba(20,30,60,.35)] backdrop-blur-md md:p-8";

function Card({ stop, title, children, wide }: { stop: number; title: string; children: React.ReactNode; wide?: boolean }) {
  const s = STOPS[stop];
  return (
    <section className="flex h-screen items-end px-4 pb-24 md:items-center md:px-14 md:pb-0">
      <div className={`${cardShell} ${wide ? "max-w-xl" : "max-w-md"}`} style={{ borderTop: `4px solid ${s.color}` }}>
        <p className={`${chakra.className} text-base font-semibold`} style={{ color: s.color }}>
          {s.name}
        </p>
        <h2 className={`${chakra.className} mt-1 text-3xl font-bold leading-tight text-slate-900 md:text-4xl`}>{title}</h2>
        <div className="mt-3 text-[17px] leading-relaxed text-slate-700">{children}</div>
      </div>
    </section>
  );
}

/** The story itself. Rendered as a plain page first, then inside the 3D scroll once it's ready. */
function Panels() {
  return (
    <>
      <section className="flex h-screen items-end px-4 pb-24 md:items-center md:px-14 md:pb-0">
        <div className={`${cardShell} max-w-xl`}>
          <p className={`${chakra.className} font-semibold text-[#c93fb0]`}>Aeolus, BITS Pilani Hyderabad</p>
          <h1 className={`${chakra.className} mt-2 text-[clamp(3rem,8vw,6.5rem)] font-bold leading-[0.9] tracking-tight text-slate-900`}>
            Build. Fly. Crash.
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-700">
            The aerial robotics club of BPHC. Scroll to spend a day on the field with us, from the workbench at sunrise to
            the race at night.
          </p>
        </div>
      </section>

      <Card stop={1} title="Every airframe starts on the bench">
        Members design frames in CAD, wire STM32 flight controllers and ELRS radios, and tune everything themselves.
        Workshops take beginners from first sketch to first hover.
      </Card>

      <Card stop={2} title="Then it flies itself" wide>
        Autonomous UAVs for SAE AeroTHON: mission planning, PX4 and ROS 2, and computer vision. Research tracks like
        Chakravaat, Pralaya and ChipWings push on-board compute and resilient control.
      </Card>

      <Card stop={3} title="And flies together">
        Our swarm robotics research works on multi-agent coordination and formation control, with many drones sharing one
        mission.
      </Card>

      <Card stop={4} title="Race night">
        DRL ’22, ’23, ’24 at ATMoS. FPV quads through LED gates, built and flown by students.
      </Card>

      <section className="flex h-screen items-end px-4 pb-24 md:items-center md:px-14 md:pb-0">
        <div className={`${cardShell} max-w-md bg-white/85`}>
          <h2 className={`${chakra.className} text-4xl font-bold leading-tight text-slate-900 md:text-5xl`}>Come fly with us.</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-slate-700">
            Building, autonomy, research, racing or running the club. Any branch, any year, no experience needed.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/join" className={`${chakra.className} rounded-lg bg-[#f25ad6] px-6 py-3 text-lg font-semibold text-white shadow-lg`}>
              Apply to join
            </Link>
            <Link
              href="/projects"
              className={`${chakra.className} rounded-lg border border-slate-300 bg-white px-6 py-3 text-lg font-semibold text-slate-900`}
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
  const dots = useRef<HTMLSpanElement[]>([]);
  const nameRef = useRef<HTMLSpanElement>(null);
  const last = useRef(-1);

  // Fetch the 3D bundle in the background, retrying if a chunk fails on a flaky connection.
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

  // Switch automatically if the reader is still at the top; otherwise offer a button.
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
    dots.current.forEach((d, k) => {
      if (!d) return;
      d.style.background = k <= i ? STOPS[k].color : "rgba(255,255,255,.55)";
      d.style.width = k === i ? "22px" : "8px";
    });
  }, []);

  // Built once per Scene load so page state changes (loading → ready → 3D) never
  // re-render the Canvas, which would detach its scroll handling.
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
      {/* Readable page: visible instantly, and the fallback if 3D can't load. */}
      {!in3D && (
        <div style={{ background: POSTER_SKY }}>
          <Panels />
        </div>
      )}

      {/* 3D layer: mounts as soon as the code arrives, fades in once the first frame is drawn. */}
      {Scene && (
        <div
          className="fixed inset-0 transition-opacity duration-700"
          style={{ opacity: in3D ? 1 : 0, pointerEvents: in3D ? "auto" : "none", visibility: in3D || status === "warming" ? "visible" : "hidden" }}
          aria-hidden={!in3D}
        >
          {scene}
        </div>
      )}

      {/* top bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-10 flex items-center justify-between p-4 md:p-6">
        <div className={`${chakra.className} rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-slate-900 shadow backdrop-blur`}>
          Aeolus BPHC
        </div>
        {in3D ? (
          <div className="flex items-center gap-3 rounded-full bg-white/70 px-4 py-2 shadow backdrop-blur">
            <span ref={nameRef} className={`${chakra.className} text-sm font-semibold`} style={{ color: STOPS[0].color }}>
              Takeoff
            </span>
            <span className="flex items-center gap-1.5" aria-hidden>
              {STOPS.map((s, k) => (
                <span
                  key={s.name}
                  ref={(el) => {
                    if (el) dots.current[k] = el;
                  }}
                  className="h-2 rounded-full transition-all duration-300"
                  style={{ width: k === 0 ? 22 : 8, background: k === 0 ? s.color : "rgba(255,255,255,.55)" }}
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
            className={`${chakra.className} pointer-events-auto rounded-full bg-[#f25ad6] px-4 py-2 text-sm font-semibold text-white shadow-lg`}
          >
            Fly through in 3D
          </button>
        ) : status === "failed" ? (
          <span className="rounded-full bg-white/70 px-4 py-2 text-sm text-slate-700 shadow backdrop-blur">3D view unavailable</span>
        ) : (
          <span className="flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm text-slate-700 shadow backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#f25ad6]" />
            Loading 3D…
          </span>
        )}
      </div>
      <ThemeBar />
    </main>
  );
}
