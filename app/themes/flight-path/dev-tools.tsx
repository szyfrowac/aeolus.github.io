"use client";

import { useControls } from "leva";
import { Perf } from "r3f-perf";

export type DevTuning = {
  windMultiplier: number;
  sunOverride: number;
};

/**
 * Dev-only R3F profiler + Leva controls.
 * Only imported behind `process.env.NODE_ENV === "development"`, so Next.js
 * dead-code-eliminates it from production bundles completely.
 */
export default function FlightPathDevTools({
  tuningRef,
}: {
  tuningRef: React.RefObject<DevTuning>;
}) {
  const { showPerf, windMultiplier, sunOverride } = useControls(
    "Flight Path Dev",
    {
      showPerf: { value: false, label: "Show GPU/FPS Perf" },
      windMultiplier: { value: 1, min: 0, max: 3, step: 0.1, label: "Wind Gusts" },
      sunOverride: { value: -1, min: -1, max: 1, step: 0.02, label: "Time Override (-1 = scroll)" },
    },
    { collapsed: true }
  );

  if (tuningRef.current) {
    tuningRef.current.windMultiplier = windMultiplier;
    tuningRef.current.sunOverride = sunOverride;
  }

  return showPerf ? <Perf position="bottom-right" minimal /> : null;
}
