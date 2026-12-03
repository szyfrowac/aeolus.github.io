"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Saira, Saira_Condensed } from "next/font/google";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";
import { ThemeBar } from "@/components/themes/theme-bar";
import { projects } from "@/lib/projects";

gsap.registerPlugin(MotionPathPlugin, useGSAP);

const cond = Saira_Condensed({ subsets: ["latin"], weight: ["500", "600", "700"] });
// Variable font: Google sometimes serves the fixed 400/500 files from an address next/font cannot read.
const saira = Saira({ subsets: ["latin"] });

const AMBER = "#ffb000";
const CYAN = "#59d0ff";
const ROUTE = "M80,300 L190,140 L360,120 L470,250 L620,180 L700,320 L520,380 L300,360 Z";
const WAYPOINTS: [number, number][] = [
  [80, 300], [190, 140], [360, 120], [470, 250], [620, 180], [700, 320], [520, 380], [300, 360],
];

export default function GroundControlPage() {
  const root = useRef<HTMLDivElement>(null);
  const horizon = useRef<SVGGElement>(null);
  const chart = useRef<HTMLCanvasElement>(null);
  const att = useRef({ roll: 0, pitch: 0, tr: 0, tp: 0 });
  const readouts = useRef<Record<string, HTMLSpanElement | null>>({});

  // Mouse position becomes the stick input: x rolls, y pitches.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      att.current.tr = ((e.clientX / window.innerWidth) * 2 - 1) * 35;
      att.current.tp = ((e.clientY / window.innerHeight) * 2 - 1) * -20;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // One render loop for the horizon, the readouts and the strip chart.
  useEffect(() => {
    const cvs = chart.current!;
    const ctx = cvs.getContext("2d")!;
    const hist: { r: number; p: number }[] = [];
    let raf = 0;
    let t0 = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - t0) / 1000);
      t0 = now;
      const a = att.current;
      a.roll += (a.tr - a.roll) * (1 - Math.pow(0.02, dt));
      a.pitch += (a.tp - a.pitch) * (1 - Math.pow(0.02, dt));
      horizon.current?.setAttribute("transform", `rotate(${-a.roll}) translate(0 ${a.pitch * 3})`);

      const t = now / 1000;
      const set = (k: string, v: string) => {
        const el = readouts.current[k];
        if (el) el.textContent = v;
      };
      set("roll", `${a.roll.toFixed(1)}°`);
      set("pitch", `${a.pitch.toFixed(1)}°`);
      set("alt", `${(42 + Math.sin(t * 0.4) * 3).toFixed(1)} m`);
      set("gs", `${(11 + Math.sin(t * 0.7) * 1.5).toFixed(1)} m/s`);
      set("bat", `${(16.4 - ((t * 0.01) % 1.6)).toFixed(2)} V`);

      // strip chart
      const dpr = window.devicePixelRatio || 1;
      const W = cvs.clientWidth;
      const H = cvs.clientHeight;
      if (cvs.width !== W * dpr) {
        cvs.width = W * dpr;
        cvs.height = H * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hist.push({ r: a.roll + Math.sin(t * 9) * 0.8, p: a.pitch + Math.cos(t * 7) * 0.6 });
      if (hist.length > W / 2) hist.shift();
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(216,224,208,.12)";
      ctx.lineWidth = 1;
      for (let y = 0; y <= H; y += H / 4) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      const plot = (key: "r" | "p", color: string, scale: number) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        hist.forEach((h, i) => {
          const x = W - (hist.length - i) * 2;
          const y = H / 2 - h[key] * scale;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      };
      plot("r", AMBER, H / 90);
      plot("p", CYAN, H / 50);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const path = root.current!.querySelector<SVGPathElement>("#route")!;
      const len = path.getTotalLength();
      gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: reduce ? 0 : 2.4, ease: "power2.inOut" });
      gsap.from(".wp", { scale: 0, transformOrigin: "50% 50%", stagger: 0.15, duration: 0.4, delay: reduce ? 0 : 0.3 });
      if (!reduce) {
        gsap.to("#craft", {
          motionPath: { path: "#route", align: "#route", alignOrigin: [0.5, 0.5], autoRotate: 90 },
          duration: 22,
          repeat: -1,
          ease: "none",
          delay: 2.4,
        });
      }
    },
    { scope: root }
  );

  const panel = "border border-[#d8e0d0]/15 bg-[#1d221d]";

  return (
    <div ref={root} className={`${saira.className} min-h-screen bg-[#121512] p-3 pb-24 text-[#d8e0d0] md:p-5 md:pb-24`}>
      <header className={`${panel} flex flex-wrap items-center justify-between gap-4 px-4 py-3`}>
        <div className={`${cond.className} flex items-center gap-3 text-xl font-semibold`}>
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#7dff6a]" />
          Aeolus ground control
        </div>
        <div className={`${cond.className} flex gap-5 text-sm`}>
          <span>
            Mode <span style={{ color: AMBER }}>AUTO</span>
          </span>
          <span>
            Link <span style={{ color: CYAN }}>ELRS 2.4 GHz</span>
          </span>
          <span>
            Bat <span ref={(el) => { readouts.current.bat = el; }}>16.40 V</span>
          </span>
        </div>
        <Link href="/join" className={`${cond.className} px-4 py-1.5 text-lg font-semibold text-[#121512]`} style={{ background: AMBER }}>
          Request to join crew
        </Link>
      </header>

      <div className="mt-3 grid gap-3 lg:grid-cols-[320px_1fr_300px]">
        {/* Attitude */}
        <section className={`${panel} p-4`}>
          <h2 className={`${cond.className} text-lg font-semibold`}>Attitude</h2>
          <p className="text-xs text-[#d8e0d0]/60">Move your mouse to fly.</p>
          <svg viewBox="-100 -100 200 200" className="mx-auto mt-3 w-full max-w-[260px]" aria-label="Artificial horizon">
            <defs>
              <clipPath id="ai">
                <circle r="92" />
              </clipPath>
            </defs>
            <g clipPath="url(#ai)">
              <g ref={horizon}>
                <rect x="-300" y="-300" width="600" height="300" fill="#2a6f9e" />
                <rect x="-300" y="0" width="600" height="300" fill="#6b4a2b" />
                <line x1="-300" x2="300" y1="0" y2="0" stroke="#fff" strokeWidth="1.5" />
                {[-20, -10, 10, 20].map((d) => (
                  <g key={d}>
                    <line x1={-18} x2={18} y1={-d * 3} y2={-d * 3} stroke="#fff" strokeWidth="1" />
                    <text x={24} y={-d * 3 + 3} fontSize="8" fill="#fff">{d}</text>
                  </g>
                ))}
              </g>
            </g>
            <circle r="92" fill="none" stroke="#d8e0d0" strokeOpacity=".4" strokeWidth="2" />
            <path d="M-50 0 L-18 0 L-10 8 L0 0 L10 8 L18 0 L50 0" fill="none" stroke={AMBER} strokeWidth="3" />
          </svg>
          <dl className={`${cond.className} mt-4 grid grid-cols-2 gap-y-2 text-lg tabular-nums`}>
            {[
              ["Roll", "roll"],
              ["Pitch", "pitch"],
              ["Altitude", "alt"],
              ["Ground speed", "gs"],
            ].map(([label, key]) => (
              <div key={key}>
                <dt className="text-xs text-[#d8e0d0]/60">{label}</dt>
                <dd>
                  <span ref={(el) => { readouts.current[key] = el; }}>—</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Map */}
        <section className={`${panel} relative overflow-hidden`}>
          <div className="absolute left-4 top-3 z-10">
            <h1 className={`${cond.className} text-4xl font-bold leading-none md:text-6xl`}>Build. Fly. Crash.</h1>
            <p className="mt-2 max-w-md text-sm text-[#d8e0d0]/75">
              The aerial robotics club of BITS Pilani, Hyderabad. Racing quads by hand, autonomous UAVs by mission plan.
            </p>
          </div>
          <svg viewBox="0 0 780 460" className="h-full min-h-[420px] w-full" aria-label="Waypoint mission map">
            <defs>
              <pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0 L0 0 0 40" fill="none" stroke="#d8e0d0" strokeOpacity=".07" />
              </pattern>
            </defs>
            <rect width="780" height="460" fill="url(#g)" />
            <path d="M0 420 C 200 380, 420 440, 780 400" stroke="#59d0ff" strokeOpacity=".15" strokeWidth="30" fill="none" />
            <path id="route" d={ROUTE} fill="none" stroke={AMBER} strokeWidth="2" />
            {WAYPOINTS.map(([x, y], i) => (
              <g key={i} className="wp">
                <circle cx={x} cy={y} r="11" fill="#121512" stroke={i === 0 ? "#7dff6a" : AMBER} strokeWidth="2" />
                <text x={x} y={y + 4} fontSize="10" textAnchor="middle" fill="#d8e0d0">{i === 0 ? "H" : i}</text>
              </g>
            ))}
            <g id="craft">
              <g transform="translate(-14 -14)">
                <circle cx="5" cy="5" r="5" fill="none" stroke={CYAN} strokeWidth="1.5" />
                <circle cx="23" cy="5" r="5" fill="none" stroke={CYAN} strokeWidth="1.5" />
                <circle cx="5" cy="23" r="5" fill="none" stroke={CYAN} strokeWidth="1.5" />
                <circle cx="23" cy="23" r="5" fill="none" stroke={CYAN} strokeWidth="1.5" />
                <path d="M5 5 L23 23 M23 5 L5 23" stroke={CYAN} strokeWidth="2" />
                <path d="M14 4 L18 10 L10 10Z" fill={CYAN} />
              </g>
            </g>
          </svg>
        </section>

        {/* Missions */}
        <section className={`${panel} p-4`}>
          <h2 className={`${cond.className} text-lg font-semibold`}>Missions</h2>
          <ul className="mt-3 divide-y divide-[#d8e0d0]/10">
            {projects.slice(0, 8).map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="flex items-baseline justify-between gap-3 py-2.5 hover:text-white">
                  <span>{p.title}</span>
                  <span className={`${cond.className} shrink-0 text-sm`} style={{ color: p.year === "Ongoing" ? "#7dff6a" : "#d8e0d0aa" }}>
                    {p.year === "Ongoing" ? "Active" : p.year}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/projects" className={`${cond.className} mt-3 inline-block`} style={{ color: AMBER }}>
            All {projects.length} missions
          </Link>
        </section>
      </div>

      <section className={`${panel} mt-3 p-4`}>
        <div className="flex items-center justify-between">
          <h2 className={`${cond.className} text-lg font-semibold`}>Telemetry</h2>
          <div className={`${cond.className} flex gap-4 text-sm`}>
            <span style={{ color: AMBER }}>Roll</span>
            <span style={{ color: CYAN }}>Pitch</span>
          </div>
        </div>
        <canvas ref={chart} className="mt-2 h-40 w-full" aria-hidden />
      </section>
      <ThemeBar />
    </div>
  );
}
