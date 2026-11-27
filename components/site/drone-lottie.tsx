"use client";

import { useEffect, useState } from "react";
import { DotLottieReact, setWasmUrl, type DotLottie } from "@lottiefiles/dotlottie-react";

let wasmConfigured = false;

/**
 * Compact Lottie v5 vector animation of an Aeolus X-frame quadrotor spinning its 4 rotors.
 * Embedded inline so there is zero external network call.
 */
const QUAD_ROTOR_LOTTIE = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: 120,
  w: 120,
  h: 120,
  nm: "AeolusQuadSpin",
  ddd: 0,
  assets: [],
  layers: [
    ...[
      { nm: "RotorTL", p: [30, 30, 0], dir: 1, col: [0.949, 0.353, 0.839, 1] },
      { nm: "RotorTR", p: [90, 30, 0], dir: -1, col: [0.306, 0.902, 0.651, 1] },
      { nm: "RotorBL", p: [30, 90, 0], dir: -1, col: [0.306, 0.902, 0.651, 1] },
      { nm: "RotorBR", p: [90, 90, 0], dir: 1, col: [0.949, 0.353, 0.839, 1] },
    ].map((r, idx) => ({
      ddd: 0,
      ind: idx + 1,
      ty: 4,
      nm: r.nm,
      sr: 1,
      ks: {
        o: { a: 0, k: 95 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [0] },
            { t: 120, s: [720 * r.dir] },
          ],
        },
        p: { a: 0, k: r.p },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          nm: "BladeGroup",
          it: [
            {
              ty: "rc",
              d: 1,
              s: { a: 0, k: [34, 5] },
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 3 },
              nm: "BladeA",
            },
            {
              ty: "rc",
              d: 1,
              s: { a: 0, k: [5, 34] },
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 3 },
              nm: "BladeB",
            },
            {
              ty: "fl",
              c: { a: 0, k: r.col },
              o: { a: 0, k: 90 },
              r: 1,
              nm: "BladeFill",
            },
            {
              ty: "tr",
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
            },
          ],
        },
        {
          ty: "gr",
          nm: "DiscRing",
          it: [
            {
              ty: "el",
              d: 1,
              s: { a: 0, k: [38, 38] },
              p: { a: 0, k: [0, 0] },
              nm: "Ring",
            },
            {
              ty: "st",
              c: { a: 0, k: r.col },
              o: { a: 0, k: 38 },
              w: { a: 0, k: 2 },
              lc: 2,
              lj: 2,
              nm: "RingStroke",
            },
            {
              ty: "tr",
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
            },
          ],
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    })),
    {
      ddd: 0,
      ind: 10,
      ty: 4,
      nm: "Frame",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 45 },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          nm: "Arms",
          it: [
            { ty: "rc", d: 1, s: { a: 0, k: [88, 6] }, p: { a: 0, k: [0, 0] }, r: { a: 0, k: 3 }, nm: "Arm1" },
            { ty: "rc", d: 1, s: { a: 0, k: [6, 88] }, p: { a: 0, k: [0, 0] }, r: { a: 0, k: 3 }, nm: "Arm2" },
            { ty: "rc", d: 1, s: { a: 0, k: [22, 22] }, p: { a: 0, k: [0, 0] }, r: { a: 0, k: 5 }, nm: "Body" },
            { ty: "fl", c: { a: 0, k: [0.902, 0.918, 0.949, 1] }, o: { a: 0, k: 100 }, r: 1, nm: "FrameFill" },
            {
              ty: "tr",
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
            },
          ],
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
  ],
};

export function DronePropLottie({
  size = 44,
  label = "Quadrotor telemetry status",
  className = "",
}: {
  size?: number;
  label?: string;
  className?: string;
}) {
  const [dotLottie, setDotLottie] = useState<DotLottie | null>(null);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!wasmConfigured) {
      setWasmUrl("/dotlottie-player.wasm");
      wasmConfigured = true;
    }
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setReady(true);
  }, []);

  return (
    <div
      role="img"
      aria-label={label}
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      onMouseEnter={() => {
        if (!reduced) dotLottie?.setSpeed(2.4);
      }}
      onMouseLeave={() => {
        if (!reduced) dotLottie?.setSpeed(1);
      }}
    >
      {ready ? (
        <DotLottieReact
          data={QUAD_ROTOR_LOTTIE}
          loop={!reduced}
          autoplay={!reduced}
          dotLottieRefCallback={setDotLottie}
          style={{ width: size, height: size }}
        />
      ) : (
        <span className="h-3 w-3 rounded-full bg-gate/70" />
      )}
    </div>
  );
}
