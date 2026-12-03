"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HERO_POSTER_URL, HERO_STATIC_GATES } from "@/lib/hero";

/* ------------------------------------------------------------------ */
/* Assets and timing                                                   */
/* ------------------------------------------------------------------ */

const VIDEO_URL = "/hero/build-scrub.mp4";
const VIDEO_BYTES = 1700203; // fallback when Content-Length is missing
const POSTER_URL = HERO_POSTER_URL;

/** Must match the static-hero media query in globals.css character for character. */
const GATES = HERO_STATIC_GATES;

/** Caption bands in hero progress (0..1). The first opens settled, the last stays settled. */
const BANDS: [number, number][] = [
  [0, 0.3],
  [0.35, 0.64],
  [0.72, 1],
];

/** The bill of materials ticks off as each part lands in the footage. */
const BOM = [
  { part: "Carbon frame", at: 0.19 },
  { part: "Motors ×4", at: 0.3 },
  { part: "Flight controller", at: 0.41 },
  { part: "Battery", at: 0.46 },
  { part: "Propellers ×4", at: 0.53 },
  { part: "Power on", at: 0.7 },
];

/* ------------------------------------------------------------------ */
/* Text splitting (seeded, so server and client render identically)    */
/* ------------------------------------------------------------------ */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;

/** Words that drift down into place, one after another (parts falling). */
function DriftWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <span key={i} className="w" style={{ "--th": (i / words.length) * 0.5 } as CSSVars}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}

/** Characters that slide sideways and click into reading order (parts snapping on). */
function SnapChars({ text, seed }: { text: string; seed: number }) {
  const r = rng(seed);
  const total = text.length;
  let ci = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((word, wi, arr) => {
          if (wi > 0) ci++; // the space between words
          return (
          <span key={wi} className="w">
            {[...word].map((ch) => {
              const idx = ci++;
              const dir = r() > 0.5 ? 1 : -1;
              return (
                <span
                  key={idx}
                  className="c"
                  style={
                    {
                      "--th": (idx / total) * 0.45 + r() * 0.06,
                      "--jx": `${dir * (18 + r() * 34)}px`,
                    } as CSSVars
                  }
                >
                  {ch}
                </span>
              );
            })}
            {wi < arr.length - 1 ? " " : ""}
          </span>
          );
        })}
      </span>
    </>
  );
}

/** Words that rise in reading order (the build coming to rest). */
function RiseWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <span key={i} className="w" style={{ "--th": (i / words.length) * 0.35 } as CSSVars}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* The hero                                                            */
/* ------------------------------------------------------------------ */

export function ScrubHero() {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hero = heroRef.current!;
    const stage = stageRef.current!;
    const video = videoRef.current!;
    const ring = ringRef.current;
    const readout = readoutRef.current!;
    const bandEls = Array.from(hero.querySelectorAll<HTMLElement>(".band"));
    const bomEls = Array.from(hero.querySelectorAll<HTMLElement>(".bom-row"));
    const bands = bandEls.map((el, i) => ({ el, a: BANDS[i][0], b: BANDS[i][1], op: -1, k: -1 }));
    const bomState = bomEls.map(() => false);

    let scrubOn = false;
    let heroOnScreen = true;
    let target = 0;
    let shown = 0;
    let rafId: number | null = null;
    let lastTick = 0;
    let seekBusy = false;
    let pendingTime: number | null = null;
    let initDone = false;
    let loadK = 0;
    let loadRaf: number | null = null;
    let lastLabel = "";
    let lastLabelAt = 0;
    let cueHidden = false;
    let aborted = false;
    const ctrl = new AbortController();

    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
    const smoothstep = (p: number, e0: number, e1: number) => {
      const t = clamp((p - e0) / (e1 - e0), 0, 1);
      return t * t * (3 - 2 * t);
    };

    const heroProgress = () => {
      const range = hero.offsetHeight - window.innerHeight;
      if (range <= 0) return 0;
      return clamp(-hero.getBoundingClientRect().top / range, 0, 1);
    };

    /* ---- captions, BOM and readout: delta-gated DOM writes ---- */
    function updateCaptions(p: number) {
      const last = bands.length - 1;
      bands.forEach((band, i) => {
        const { a, b } = band;
        const f = Math.min(0.02, (b - a) / 3);
        const fadeIn = i === 0 ? 1 : smoothstep(p, a, a + f);
        const fadeOut = i === last ? 1 : 1 - smoothstep(p, b - f, b);
        const op = Math.round(fadeIn * fadeOut * 1000) / 1000;
        const ramp = Number(band.el.dataset.ramp) || Math.min(0.025, (b - a) * 0.35);
        let k = clamp((p - a) / ramp, 0, 1);
        if (i === 0) k = Math.max(k, loadK); // opens settled after the load ramp
        if (Math.abs(op - band.op) > 0.004) {
          band.op = op;
          band.el.style.opacity = String(op);
          band.el.style.visibility = op <= 0.001 ? "hidden" : "visible";
        }
        if (Math.abs(k - band.k) > 0.008 || (k === 1 && band.k !== 1) || (k === 0 && band.k !== 0)) {
          band.k = k;
          band.el.style.setProperty("--k", String(k));
        }
      });

      const moved = p > 0.04;
      if (moved !== cueHidden) {
        cueHidden = moved;
        stage.classList.toggle("scrolled", moved);
      }

      bomEls.forEach((row, i) => {
        const on = p >= BOM[i].at;
        if (on !== bomState[i]) {
          bomState[i] = on;
          row.classList.toggle("on", on);
        }
      });

      const now = performance.now();
      const pct = Math.round(clamp(p / 0.7, 0, 1) * 100);
      const label = pct >= 100 ? "READY TO FLY" : `ASSEMBLY ${String(pct).padStart(3, "0")}%`;
      if (label !== lastLabel && (now - lastLabelAt > 100 || pct === 0 || pct === 100)) {
        lastLabel = label;
        lastLabelAt = now;
        readout.textContent = label;
      }
    }

    /* ---- gated seeks ---- */
    function requestSeek(t: number) {
      if (!video.duration || !Number.isFinite(video.duration)) return;
      if (seekBusy) {
        pendingTime = t;
        return;
      }
      seekBusy = true;
      video.currentTime = t;
    }
    const onSeeked = () => {
      seekBusy = false;
      if (pendingTime !== null) {
        const t = pendingTime;
        pendingTime = null;
        requestSeek(t);
      }
    };
    const onVideoError = () => {
      seekBusy = false;
      pendingTime = null;
      stage.classList.add("video-failed");
    };
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onVideoError);

    /* ---- the lerp loop that rests ---- */
    function tick(now: number) {
      const dt = Math.min(100, now - (lastTick || now));
      lastTick = now;
      const k = 0.16;
      shown += (target - shown) * (1 - Math.pow(1 - k, dt / 16.667));
      if (Math.abs(target - shown) < 0.0005) {
        shown = target;
        rafId = null;
        lastTick = 0;
      } else {
        rafId = requestAnimationFrame(tick);
      }
      if (video.duration) requestSeek(shown * Math.max(0, video.duration - 0.05));
      updateCaptions(shown);
    }

    function onScroll() {
      target = heroProgress();
      if (rafId === null && heroOnScreen) rafId = requestAnimationFrame(tick);
    }

    const io = new IntersectionObserver(([e]) => {
      heroOnScreen = e.isIntersecting;
      if (heroOnScreen && scrubOn) onScroll();
    });
    io.observe(hero);

    /* ---- band one opens settled: a one-time load ramp handed to scroll ---- */
    function runLoadRamp() {
      const start = performance.now();
      const step = (now: number) => {
        const t = clamp((now - start) / 1300, 0, 1);
        loadK = 1 - Math.pow(1 - t, 3);
        updateCaptions(shown);
        loadRaf = t < 1 ? requestAnimationFrame(step) : null;
      };
      loadRaf = requestAnimationFrame(step);
    }

    /* ---- streamed Blob loader with an honest ring ---- */
    async function loadHeroBlob() {
      let watchdog = window.setTimeout(() => ctrl.abort(), 20000);
      const res = await fetch(VIDEO_URL, { signal: ctrl.signal, priority: "low" } as RequestInit);
      if (!res.ok || !res.body) throw new Error("video fetch failed");
      const total = Number(res.headers.get("Content-Length")) || VIDEO_BYTES;
      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let got = 0;
      let lastRing = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        window.clearTimeout(watchdog);
        watchdog = window.setTimeout(() => ctrl.abort(), 20000);
        chunks.push(value);
        got += value.length;
        const frac = Math.min(1, got / total);
        const now = performance.now();
        if (ring && (now - lastRing > 100 || frac === 1)) {
          lastRing = now;
          ring.style.setProperty("--ld", String(Math.round(126 * (1 - frac))));
        }
      }
      window.clearTimeout(watchdog);
      if (aborted) return;
      ring?.style.setProperty("--ld", "0");
      video.src = URL.createObjectURL(new Blob(chunks as BlobPart[], { type: "video/mp4" }));
      video.load();
      video.addEventListener(
        "canplay",
        () => {
          requestSeek(heroProgress() * Math.max(0, video.duration - 0.05));
          stage.classList.add("video-ready");
        },
        { once: true }
      );
    }

    function failVideo() {
      if (aborted) return;
      stage.classList.add("video-failed");
    }

    function initHeroOnce() {
      if (initDone) return;
      initDone = true;
      let started = false;
      const startBlobFetch = () => {
        if (started) return;
        started = true;
        loadHeroBlob().catch(failVideo);
      };
      const posterImg = new Image();
      posterImg.onload = startBlobFetch;
      posterImg.onerror = startBlobFetch;
      posterImg.src = POSTER_URL;
      window.setTimeout(startBlobFetch, 4000);
    }

    /* ---- the five gates, decided live ---- */
    function enableScrub() {
      if (scrubOn) return;
      scrubOn = true;
      hero.classList.add("armed");
      initHeroOnce();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      bands.forEach((b) => {
        b.op = -1;
        b.k = -1;
      });
      bomState.fill(false);
      bomEls.forEach((r) => r.classList.remove("on"));
      lastLabel = "";
      target = shown = heroProgress();
      if (loadK === 0) runLoadRamp();
      updateCaptions(shown);
      onScroll();
    }

    function disableScrub() {
      if (!scrubOn) return;
      scrubOn = false;
      hero.classList.remove("armed");
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      // Hand the static layout back to CSS: clear every inline style the drive wrote.
      bands.forEach((b) => {
        b.el.style.removeProperty("opacity");
        b.el.style.removeProperty("visibility");
        b.el.style.removeProperty("--k");
      });
      bomEls.forEach((r) => r.classList.remove("on"));
      readout.textContent = "READY TO FLY";
    }

    const mqls = GATES.map((q) => window.matchMedia(q));
    // Data-saver or a slow connection: show the still hero instead of downloading the video.
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const lowData = Boolean(conn?.saveData || (conn?.effectiveType && /(^|-)2g|3g/.test(conn.effectiveType)));
    const applyHeroMode = () => {
      if (lowData || mqls.some((m) => m.matches)) {
        disableScrub();
        readout.textContent = "READY TO FLY"; // the static hero shows the finished build
      } else {
        enableScrub();
      }
    };
    mqls.forEach((m) => m.addEventListener("change", applyHeroMode));
    applyHeroMode();

    return () => {
      aborted = true;
      ctrl.abort();
      disableScrub();
      mqls.forEach((m) => m.removeEventListener("change", applyHeroMode));
      io.disconnect();
      if (loadRaf !== null) cancelAnimationFrame(loadRaf);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onVideoError);
      if (video.src.startsWith("blob:")) URL.revokeObjectURL(video.src);
    };
  }, []);

  return (
    <section ref={heroRef} className="scrub-hero force-dark" aria-label="Aeolus: build, fly, crash">
      <div ref={stageRef} className="scrub-stage">
        <div className="scrub-poster" aria-hidden />
        <video
          ref={videoRef}
          className="scrub-video"
          preload="none"
          muted
          playsInline
          aria-hidden="true"
          tabIndex={-1}
        />
        <div className="scrub-scrim" aria-hidden />

        <div className="scrub-frame" aria-hidden>
          <span className="reg-mark left-0 top-0" />
          <span className="reg-mark right-0 top-0" />
          <span className="reg-mark bottom-0 left-0" />
          <span className="reg-mark bottom-0 right-0" />
        </div>

        {/* Band 1: the parts are falling, so the words drift down */}
        <div className="band b1">
          <p className="lab-label band-kicker">Sheet 00 · Aeolus BPHC</p>
          <h1 className="band-title">
            <DriftWords text="Build. Fly. Crash." />
          </h1>
          <p className="band-sub">Then fix it and fly again.</p>
        </div>

        {/* Band 2: the parts click into place, so the letters do too */}
        <div className="band b2" data-ramp="0.05">
          <p className="lab-label band-kicker">Assembly</p>
          <h2 className="band-title band-title--md">
            <SnapChars text="Nothing arrives ready to fly." seed={7} />
          </h2>
          <p className="band-sub">
            Students design the airframe, wire the flight controller and tune every loop themselves.
          </p>
        </div>

        {/* Band 3: the build comes to rest, and so does the page */}
        <div className="band b3" data-ramp="0.06">
          <p className="lab-label band-kicker">Aerial robotics · BITS Pilani Hyderabad</p>
          <h2 className="band-title band-title--md">
            <RiseWords text="We build what we fly." />
          </h2>
          <p className="band-sub band-sub--late">
            Aeolus is the drone club where 90+ students design, build and race their own aircraft. No experience
            needed.
          </p>
          <div className="band-cta">
            <Link href="/join" className="hero-btn hero-btn--primary">
              Apply for membership
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/projects" className="hero-btn">
              See our projects
            </Link>
          </div>
        </div>

        {/* The bill of materials: ticks off as each part lands */}
        <aside className="bom chip" aria-label="Parts list">
          <p className="lab-label bom-head">
            <span>Bill of materials</span>
            <span>5″ quad</span>
          </p>
          <ol>
            {BOM.map((row, i) => (
              <li key={row.part} className="bom-row">
                <span className="bom-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="bom-part">{row.part}</span>
                <span className="bom-box" aria-hidden />
              </li>
            ))}
          </ol>
          <p className="lab-label bom-foot">
            <span ref={readoutRef}>ASSEMBLY 000%</span>
          </p>
        </aside>

        <div className="scrub-cue" aria-hidden>
          <svg ref={ringRef} className="load-ring" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" className="ring-track" />
            <circle cx="24" cy="24" r="20" className="ring-fill" />
          </svg>
          <span className="lab-label">Scroll to build</span>
        </div>
      </div>
    </section>
  );
}
