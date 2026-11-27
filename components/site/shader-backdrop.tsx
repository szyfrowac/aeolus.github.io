"use client";

import { useEffect, useState } from "react";
import { GrainGradient } from "@paper-design/shaders-react";

type ShaderBackdropProps = {
  accent?: "gate" | "led" | "cyan";
  className?: string;
};

const PALETTES: Record<NonNullable<ShaderBackdropProps["accent"]>, string[]> = {
  gate: ["#131b2e", "#243049", "#6d2668", "#1c3b47"],
  led: ["#131b2e", "#1c3838", "#243049", "#215a49"],
  cyan: ["#131b2e", "#1b3352", "#243049", "#4a2459"],
};

/**
 * Subtle theme-coloured WebGL shader backdrop for non-3D pages.
 * Freezes motion under prefers-reduced-motion and caps pixel ratio on mobile.
 */
export function ShaderBackdrop({ accent = "gate", className = "" }: ShaderBackdropProps) {
  const [state, setState] = useState<{ mounted: boolean; reduced: boolean; mobile: boolean }>({
    mounted: false,
    reduced: false,
    mobile: false,
  });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    setState({ mounted: true, reduced, mobile });
  }, []);

  if (!state.mounted) return null;

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden opacity-45 ${className}`}
    >
      <GrainGradient
        style={{ width: "100%", height: "100%" }}
        colorBack="#0b1120"
        colors={PALETTES[accent]}
        softness={0.82}
        intensity={0.35}
        noise={0.18}
        shape="wave"
        speed={state.reduced ? 0 : 0.28}
        maxPixelCount={state.mobile ? 320 * 240 : 960 * 540}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-night/35 via-transparent to-night" />
    </div>
  );
}
