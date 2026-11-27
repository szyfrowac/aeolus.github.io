"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef } from "react";
import { Chakra_Petch, IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";
import { ThemeBar } from "@/components/themes/theme-bar";

const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["500", "600", "700"] });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500"] });

const Scene = dynamic(() => import("./scene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-gradient-to-b from-[#bcd9ff] to-[#e9f1e0] text-slate-700">
      Loading the airfield…
    </div>
  ),
});

// Kept here (not imported from ./scene) so the 3D bundle stays lazy.
const STOPS = [
  { name: "Takeoff", color: "#f25ad6" },
  { name: "Build", color: "#2f9bd6" },
  { name: "Autonomy", color: "#e07a1f" },
  { name: "Swarm", color: "#d94f8a" },
  { name: "Race", color: "#7b5cff" },
  { name: "Join", color: "#f25ad6" },
];

function Card({
  stop,
  title,
  children,
  wide,
}: {
  stop: number;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const s = STOPS[stop];
  return (
    <section className="flex h-screen items-end px-4 pb-24 md:items-center md:px-14 md:pb-0">
      <div
        className={`rounded-2xl border border-white/60 bg-white/72 p-6 shadow-[0_20px_60px_-20px_rgba(20,30,60,.35)] backdrop-blur-md md:p-8 ${
          wide ? "max-w-xl" : "max-w-md"
        }`}
        style={{ borderTop: `4px solid ${s.color}` }}
      >
        <p className={`${chakra.className} text-base font-semibold`} style={{ color: s.color }}>
          {s.name}
        </p>
        <h2 className={`${chakra.className} mt-1 text-3xl font-bold leading-tight text-slate-900 md:text-4xl`}>{title}</h2>
        <div className="mt-3 text-[17px] leading-relaxed text-slate-700">{children}</div>
      </div>
    </section>
  );
}

export default function FlightPathPage() {
  const dots = useRef<HTMLSpanElement[]>([]);
  const nameRef = useRef<HTMLSpanElement>(null);
  const last = useRef(-1);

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

  return (
    <main className={`${plex.className} fixed inset-0 bg-[#cfe2f2]`}>
      <Scene onProgress={onProgress}>
        <section className="flex h-screen items-end px-4 pb-24 md:items-center md:px-14 md:pb-0">
          <div className="max-w-xl rounded-2xl bg-white/72 p-6 shadow-[0_20px_60px_-20px_rgba(20,30,60,.35)] backdrop-blur-md md:p-8">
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
          <div className="max-w-md rounded-2xl bg-white/80 p-6 shadow-[0_20px_60px_-20px_rgba(20,30,60,.35)] backdrop-blur-md md:p-8">
            <h2 className={`${chakra.className} text-4xl font-bold leading-tight text-slate-900 md:text-5xl`}>Come fly with us.</h2>
            <p className="mt-3 text-[17px] leading-relaxed text-slate-700">
              Building, autonomy, research, racing or running the club. Any branch, any year, no experience needed.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/join" className={`${chakra.className} rounded-lg bg-[#f25ad6] px-6 py-3 text-lg font-semibold text-white shadow-lg`}>
                Apply to join
              </Link>
              <Link href="/projects" className={`${chakra.className} rounded-lg border border-slate-300 bg-white px-6 py-3 text-lg font-semibold text-slate-900`}>
                See our projects
              </Link>
            </div>
          </div>
        </section>
      </Scene>

      {/* top bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-10 flex items-center justify-between p-4 md:p-6">
        <div className={`${chakra.className} rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-slate-900 shadow backdrop-blur`}>
          Aeolus BPHC
        </div>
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
      </div>
      <ThemeBar />
    </main>
  );
}
