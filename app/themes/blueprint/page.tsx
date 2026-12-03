"use client";

import { useRef } from "react";
import Link from "next/link";
import { IBM_Plex_Sans_Condensed } from "next/font/google";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { ThemeBar } from "@/components/themes/theme-bar";
import { projects } from "@/lib/projects";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const plex = IBM_Plex_Sans_Condensed({ subsets: ["latin"], weight: ["300", "400", "500", "600"] });

const INK = "#eaf2ff";
const ARMS = [
  { id: "fl", angle: -135 },
  { id: "fr", angle: -45 },
  { id: "rr", angle: 45 },
  { id: "rl", angle: 135 },
];
const ARM_LEN = 150;

const PAPER: React.CSSProperties = {
  backgroundColor: "#0f3d6e",
  backgroundImage:
    "linear-gradient(rgba(234,242,255,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(234,242,255,.18) 1px, transparent 1px), linear-gradient(rgba(234,242,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(234,242,255,.07) 1px, transparent 1px)",
  backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px",
};

const callouts = [
  { n: 1, title: "Frame", body: "5-inch racing geometry in 3K carbon fibre, TPU mounts for vibration damping." },
  { n: 2, title: "Motors", body: "Brushless, on M3 mount patterns, checked in SolidWorks stress analysis." },
  { n: 3, title: "Flight controller", body: "STM32 stack running PX4 or ArduPilot." },
  { n: 4, title: "Radio link", body: "ELRS 2.4 GHz for low-latency control." },
];

export default function BlueprintPage() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Lenis drives the scroll; GSAP's ticker drives Lenis so both stay in sync.
      const lenis = reduce ? null : new Lenis({ lerp: 0.09 });
      if (lenis) {
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
      }

      const strokes = gsap.utils.toArray<SVGGeometryElement>(".draw");
      strokes.forEach((el) => {
        const len = el.getTotalLength();
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: reduce ? 0 : len });
      });

      if (!reduce) {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: ".drawing-stage", start: "top top", end: "+=2600", scrub: 0.6, pin: true },
        });
        tl.to(".draw", { strokeDashoffset: 0, stagger: 0.04, duration: 1, ease: "none" })
          .from(".dim", { opacity: 0, duration: 0.4 }, "-=0.3")
          .addLabel("explode")
          .to(".arm-fl", { x: -60, y: -60, duration: 1 }, "explode")
          .to(".arm-fr", { x: 60, y: -60, duration: 1 }, "explode")
          .to(".arm-rr", { x: 60, y: 60, duration: 1 }, "explode")
          .to(".arm-rl", { x: -60, y: 60, duration: 1 }, "explode")
          .to(".fc", { y: -70, duration: 1 }, "explode")
          .to(".rx", { y: 80, duration: 1 }, "explode")
          .from(".callout", { opacity: 0, x: 20, stagger: 0.25, duration: 0.6 }, "explode+=0.4")
          .to(
            ".prop",
            // spin each prop about its own motor shaft (SVG user-space origin)
            { rotation: 720, svgOrigin: (_: number, el: SVGGElement) => el.dataset.origin ?? "0 0", duration: 2, ease: "none" },
            "explode"
          );
      }

      gsap.utils.toArray<HTMLElement>(".sheet-row").forEach((row) => {
        gsap.from(row, {
          opacity: reduce ? 1 : 0,
          y: reduce ? 0 : 24,
          duration: 0.6,
          scrollTrigger: { trigger: row, start: "top 88%" },
        });
      });

      return () => lenis?.destroy();
    },
    { scope: root }
  );

  return (
    <div
      ref={root}
      className={`${plex.className} min-h-screen text-[#eaf2ff]`}
      style={PAPER}
    >
      <header className="flex items-center justify-between border-b border-[#eaf2ff]/40 px-6 py-4 md:px-12">
        <span className="text-xl font-semibold">Aeolus</span>
        <nav className="flex gap-6 text-sm">
          <Link href="/projects">Projects</Link>
          <Link href="/team">Team</Link>
          <Link href="/join" className="border border-[#eaf2ff] px-3 py-1 hover:bg-[#eaf2ff] hover:text-[#0f3d6e]">
            Apply
          </Link>
        </nav>
      </header>

      <section className="px-6 pb-10 pt-20 md:px-12 md:pt-28">
        <h1 className="max-w-4xl text-[clamp(3rem,8vw,7rem)] font-light leading-[0.95] tracking-tight">
          Build. Fly. Crash.
          <br />
          <span className="font-semibold">Revise the drawing.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-[#eaf2ff]/80">
          Aeolus is the aerial robotics club of BITS Pilani, Hyderabad. Scroll to see how a racing quad goes together.
        </p>
      </section>

      <section className="drawing-stage relative flex h-screen items-center justify-center overflow-hidden" style={PAPER}>
        <svg viewBox="-330 -260 660 520" className="h-[78vh] w-auto max-w-[95vw]" fill="none" stroke={INK} strokeWidth={1.6} aria-label="Top-down drawing of a racing quadcopter">
          {/* centre line */}
          <line className="dim" x1={-310} y1={0} x2={310} y2={0} strokeDasharray="14 6 3 6" strokeOpacity={0.45} strokeWidth={1} />
          <line className="dim" x1={0} y1={-240} x2={0} y2={240} strokeDasharray="14 6 3 6" strokeOpacity={0.45} strokeWidth={1} />

          {ARMS.map(({ id, angle }) => {
            const r = (angle * Math.PI) / 180;
            const x = Math.cos(r) * ARM_LEN;
            const y = Math.sin(r) * ARM_LEN;
            const px = Math.cos(r) * 26;
            const py = Math.sin(r) * 26;
            const nx = -Math.sin(r) * 9;
            const ny = Math.cos(r) * 9;
            return (
              <g key={id} className={`arm-${id}`}>
                <path className="draw" d={`M${px + nx} ${py + ny} L${x + nx} ${y + ny} M${px - nx} ${py - ny} L${x - nx} ${y - ny}`} />
                <circle className="draw" cx={x} cy={y} r={16} />
                <circle className="draw" cx={x} cy={y} r={5} />
                <g className="prop" data-origin={`${x} ${y}`}>
                  <circle className="draw" cx={x} cy={y} r={64} strokeDasharray="6 5" strokeOpacity={0.7} />
                  <path className="draw" d={`M${x - 58} ${y - 6} Q${x} ${y - 18} ${x + 58} ${y + 6} Q${x} ${y + 18} ${x - 58} ${y - 6}Z`} strokeOpacity={0.85} />
                </g>
              </g>
            );
          })}

          {/* body plates */}
          <rect className="draw" x={-34} y={-58} width={68} height={116} rx={8} />
          <g className="fc">
            <rect className="draw" x={-20} y={-20} width={40} height={40} rx={2} />
            <circle className="draw" cx={0} cy={0} r={6} />
          </g>
          <g className="rx">
            <rect className="draw" x={-12} y={34} width={24} height={14} />
            <path className="draw" d="M0 48 L0 92" />
          </g>

          {/* dimension: motor-to-motor diagonal */}
          <g className="dim" strokeWidth={1}>
            <path d={`M${-ARM_LEN * 0.707 - 30} ${ARM_LEN * 0.707 + 30} L${ARM_LEN * 0.707 + 30} ${-ARM_LEN * 0.707 - 30}`} strokeOpacity={0.6} />
            <text x={70} y={-40} fill={INK} stroke="none" fontSize={14} transform="rotate(-45 70 -40)">
              motor-to-motor diagonal
            </text>
          </g>
        </svg>

        <ol className="absolute right-6 top-1/2 hidden w-72 -translate-y-1/2 space-y-5 md:block lg:right-16">
          {callouts.map((c) => (
            <li key={c.n} className="callout border-l border-[#eaf2ff]/60 pl-4">
              <div className="flex items-baseline gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#eaf2ff] text-xs">{c.n}</span>
                <span className="font-semibold">{c.title}</span>
              </div>
              <p className="mt-1 text-sm text-[#eaf2ff]/75">{c.body}</p>
            </li>
          ))}
        </ol>

        {/* drawing title block */}
        <table className="absolute bottom-6 left-6 border-collapse text-xs md:bottom-10 md:left-12">
          <tbody>
            {[
              ["Part", "5″ racing quad, top view"],
              ["Drawn by", "Aeolus BPHC"],
              ["Scale", "1 : 1.5"],
              ["Sheet", "1 of 1"],
            ].map(([k, v]) => (
              <tr key={k}>
                <td className="border border-[#eaf2ff]/60 px-2 py-1 text-[#eaf2ff]/70">{k}</td>
                <td className="border border-[#eaf2ff]/60 px-3 py-1">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="px-6 py-24 md:px-12">
        <h2 className="text-4xl font-semibold">Parts list</h2>
        <p className="mt-2 text-[#eaf2ff]/75">Every project, as a line on the bill of materials.</p>
        <table className="mt-10 w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-[#eaf2ff] text-sm">
              <th className="py-2 pr-4 font-medium">Item</th>
              <th className="py-2 pr-4 font-medium">Project</th>
              <th className="hidden py-2 pr-4 font-medium md:table-cell">Type</th>
              <th className="py-2 font-medium">Year</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p, i) => (
              <tr key={p.slug} className="sheet-row border-b border-[#eaf2ff]/30">
                <td className="py-3 pr-4 tabular-nums text-[#eaf2ff]/60">{String(i + 1).padStart(2, "0")}</td>
                <td className="py-3 pr-4">
                  <Link href={`/projects/${p.slug}`} className="text-lg underline-offset-4 hover:underline">
                    {p.title}
                  </Link>
                </td>
                <td className="hidden py-3 pr-4 text-[#eaf2ff]/75 md:table-cell">{p.type}</td>
                <td className="py-3 tabular-nums">{p.year}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="px-6 pb-40 pt-10 md:px-12">
        <div className="max-w-2xl border-2 border-[#ffd166] p-8 text-[#ffd166]">
          <h2 className="text-3xl font-semibold">Revision note: we need more hands</h2>
          <p className="mt-3 text-[#ffd166]/85">Any branch, any year. No experience required.</p>
          <Link href="/join" className="mt-6 inline-block bg-[#ffd166] px-6 py-3 font-semibold text-[#0f3d6e]">
            Apply to join
          </Link>
        </div>
      </section>
      <ThemeBar />
    </div>
  );
}
