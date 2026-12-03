"use client";

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { Archivo, Archivo_Black } from "next/font/google";
import Matter from "matter-js";
import { ThemeBar } from "@/components/themes/theme-bar";

const black = Archivo_Black({ subsets: ["latin"], weight: "400" });
const archivo = Archivo({ subsets: ["latin"], weight: ["400", "600"] });

const BIG = ["BUILD.", "FLY.", "CRASH."];
const PARTS = ["props", "LiPo", "ESC", "zip ties", "spare arm", "hot glue", "XT60", "FPV cam", "solder", "GPS"];

const hazard = "repeating-linear-gradient(-45deg, #111 0 22px, #ffd400 22px 44px)";

export default function CrashPage() {
  const stage = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const bodiesRef = useRef<{ el: HTMLElement; body: Matter.Body; w: number; h: number }[]>([]);

  const drop = useCallback(() => {
    const box = stage.current;
    if (!box) return;
    const W = box.clientWidth;
    bodiesRef.current.forEach(({ body }, i) => {
      Matter.Body.setPosition(body, { x: W * 0.2 + Math.random() * W * 0.6, y: -150 - i * 90 });
      Matter.Body.setVelocity(body, { x: (Math.random() - 0.5) * 6, y: 0 });
      Matter.Body.setAngle(body, (Math.random() - 0.5) * 0.4);
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.04);
    });
  }, []);

  useEffect(() => {
    const box = stage.current;
    if (!box) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return; // words stay in their static, readable layout

    const { Engine, Runner, Bodies, Composite, Mouse, MouseConstraint, Events } = Matter;
    const W = box.clientWidth;
    const H = box.clientHeight;
    const engine = Engine.create({ gravity: { x: 0, y: 1.1 } });
    engineRef.current = engine;

    const wall = { isStatic: true, render: { visible: false } };
    Composite.add(engine.world, [
      Bodies.rectangle(W / 2, H + 50, W * 3, 100, wall),
      Bodies.rectangle(-50, H / 2, 100, H * 4, wall),
      Bodies.rectangle(W + 50, H / 2, 100, H * 4, wall),
    ]);

    const els = Array.from(box.querySelectorAll<HTMLElement>("[data-body]"));
    bodiesRef.current = els.map((el, i) => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const body = Bodies.rectangle(W / 2, -200 - i * 100, w, h, {
        chamfer: { radius: Math.min(12, h / 4) },
        restitution: 0.35,
        friction: 0.3,
        density: el.dataset.body === "big" ? 0.004 : 0.0015,
      });
      el.style.position = "absolute";
      el.style.left = "0";
      el.style.top = "0";
      return { el, body, w, h };
    });
    Composite.add(engine.world, bodiesRef.current.map((b) => b.body));

    // Dragging only on mouse/trackpad. On touch screens matter-js would swallow
    // every swipe and trap the page, so phones get "tap to crash" instead.
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (fine) {
      const mouse = Mouse.create(box);
      const m = mouse as unknown as { element: HTMLElement; mousewheel: EventListener };
      m.element.removeEventListener("wheel", m.mousewheel); // keep wheel scrolling the page
      const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
      Composite.add(engine.world, mc);
    } else {
      box.addEventListener("click", drop);
    }

    Events.on(engine, "afterUpdate", () => {
      for (const { el, body, w, h } of bodiesRef.current) {
        el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
      }
    });

    const runner = Runner.create();
    Runner.run(runner, engine);
    drop();

    return () => {
      box.removeEventListener("click", drop);
      Runner.stop(runner);
      Engine.clear(engine);
      Composite.clear(engine.world, false);
    };
  }, [drop]);

  return (
    <div className={`${archivo.className} min-h-screen bg-[#ffd400] text-[#111]`}>
      <div className="h-5" style={{ background: hazard }} />
      <header className="flex items-center justify-between px-6 py-5 md:px-12">
        <span className={`${black.className} text-2xl`}>AEOLUS</span>
        <nav className="flex items-center gap-6 font-semibold">
          <Link href="/projects" className="hover:underline">Projects</Link>
          <Link href="/team" className="hover:underline">Team</Link>
          <Link href="/join" className="bg-[#111] px-4 py-2 text-[#ffd400]">Apply</Link>
        </nav>
      </header>

      <section
        ref={stage}
        className="relative mx-4 h-[62vh] select-none md:h-[78vh] [@media(pointer:fine)]:touch-none overflow-hidden border-4 border-[#111] bg-[#ffd400] md:mx-12"
        aria-label="Physics playground: drag the words around"
      >
        {/* static fallback layout (used as-is when reduced motion is on) */}
        <div className="flex h-full flex-wrap content-end items-end gap-3 p-6">
          {BIG.map((w) => (
            <span
              key={w}
              data-body="big"
              className={`${black.className} cursor-grab whitespace-nowrap bg-[#111] px-5 py-1 text-[clamp(3rem,12vw,10rem)] leading-none text-[#ffd400] active:cursor-grabbing`}
            >
              {w}
            </span>
          ))}
          {PARTS.map((p, i) => (
            <span
              key={p}
              data-body="part"
              className={`cursor-grab whitespace-nowrap rounded-full border-[3px] border-[#111] px-4 py-2 text-lg font-semibold active:cursor-grabbing ${
                i % 3 === 0 ? "bg-[#ff4d2e] text-white" : "bg-white"
              }`}
            >
              {p}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={drop}
          className={`${black.className} absolute right-4 top-4 z-10 bg-[#111] px-4 py-2 text-[#ffd400] hover:bg-[#ff4d2e] hover:text-white`}
        >
          Crash it again
        </button>
        <p className="pointer-events-none absolute left-4 top-4 z-10 max-w-[50%] font-semibold">
          <span className="[@media(pointer:coarse)]:hidden">Grab anything and throw it.</span>
          <span className="hidden [@media(pointer:coarse)]:inline">Tap to crash it.</span>
        </p>
      </section>

      <section className="grid gap-10 px-6 py-20 md:grid-cols-3 md:px-12">
        <div className="md:col-span-2">
          <h2 className={`${black.className} text-4xl leading-tight md:text-6xl`}>
            The aerial robotics club of BPHC. We break things on purpose.
          </h2>
        </div>
        <p className="text-lg leading-relaxed">
          Frames snap, props shatter, LiPos puff. Every crash teaches something about the next build, and that loop is how
          Aeolus members learn to make drones that race, survive Aerothon and fly themselves.
        </p>
      </section>

      <section className="border-y-4 border-[#111] bg-[#111] px-6 py-16 text-[#ffd400] md:px-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className={`${black.className} text-5xl md:text-7xl`}>Join the crash test.</h2>
          <Link href="/join" className={`${black.className} bg-[#ffd400] px-8 py-4 text-xl text-[#111] hover:bg-white`}>
            Apply to join
          </Link>
        </div>
      </section>
      <div className="h-5" style={{ background: hazard }} />
      <div className="h-24" />
      <ThemeBar />
    </div>
  );
}
