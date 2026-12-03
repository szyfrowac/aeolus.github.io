"use client";

import { useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import type { FlightSite } from "@/lib/events";
import { useIsLight } from "./use-theme";

const BPHC_COORDS: [number, number] = [17.5449, 78.5718];

function coordsToAngles(lat: number, lng: number): [number, number] {
  return [
    Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2),
    (lat * Math.PI) / 180,
  ];
}

export function FlightGlobe({
  sites,
  activeId,
  onSelect,
  zoom = 1,
  className = "",
}: {
  sites: FlightSite[];
  activeId: string;
  onSelect?: (id: string) => void;
  zoom?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const light = useIsLight();
  const wrapRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(activeId);
  activeRef.current = activeId;
  const visibleRef = useRef(false);
  // Build the WebGL globe only once it is close to the screen.
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "300px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const targetAngles = useRef<[number, number]>(coordsToAngles(BPHC_COORDS[0], BPHC_COORDS[1]));
  const currentAngles = useRef<[number, number]>(coordsToAngles(BPHC_COORDS[0], BPHC_COORDS[1]));
  const targetScale = useRef(zoom);
  const currentScale = useRef(zoom);
  const dragDelta = useRef(0);
  const pointerX = useRef<number | null>(null);

  useEffect(() => {
    const active = sites.find((s) => s.id === activeId) ?? sites[0];
    if (active) {
      targetAngles.current = coordsToAngles(active.coords[0], active.coords[1]);
      dragDelta.current = 0;
    }
  }, [activeId, sites]);

  useEffect(() => {
    targetScale.current = zoom;
  }, [zoom]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !near) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 720px)").matches;
    // Phones get a lighter globe: fewer map dots and a capped pixel ratio.
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
    const activeId = activeRef.current;

    const markers = sites.map((s) => ({
      location: s.coords,
      size: s.id === activeId ? 0.095 : 0.055,
      color: (s.id === activeId ? [1, 0.42, 0.17] : [0.44, 0.83, 0.76]) as [number, number, number],
      id: s.id,
    }));

    const arcs = sites
      .filter((s) => s.coords[0] !== BPHC_COORDS[0] || s.coords[1] !== BPHC_COORDS[1])
      .map((s) => ({
        from: BPHC_COORDS,
        to: s.coords,
        color: [1, 0.42, 0.17] as [number, number, number],
      }));

    let width = canvas.offsetWidth || 360;
    const onResize = () => {
      if (canvas) width = canvas.offsetWidth || 360;
    };
    window.addEventListener("resize", onResize);

    let globe: ReturnType<typeof createGlobe> | null = null;
    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width: width * dpr,
        height: width * dpr,
        phi: currentAngles.current[0],
        theta: currentAngles.current[1],
        ...(light
          ? { dark: 0, diffuse: 1.2, mapBrightness: 2.2, baseColor: [0.95, 0.96, 0.97] as [number, number, number], markerColor: [0.76, 0.25, 0.05] as [number, number, number], glowColor: [0.86, 0.88, 0.91] as [number, number, number] }
          : { dark: 1, diffuse: 1.35, mapBrightness: 6.5, baseColor: [0.13, 0.15, 0.18] as [number, number, number], markerColor: [1, 0.42, 0.17] as [number, number, number], glowColor: [0.16, 0.18, 0.21] as [number, number, number] }),
        mapSamples: small ? 8000 : 14000,
        scale: currentScale.current,
        markers,
        arcs,
        arcColor: [1, 0.42, 0.17],
        arcWidth: 0.45,
        arcHeight: 0.22,
      });
    } catch {
      // Headless / no-WebGL fallback handled gracefully by container styling
      window.removeEventListener("resize", onResize);
      return;
    }

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      // Off screen: skip drawing entirely.
      if (!visibleRef.current) return;
      const activeId = activeRef.current;
      const lerp = reduced ? 1 : 0.08;
      const targetPhi = targetAngles.current[0] + dragDelta.current;
      const targetTheta = targetAngles.current[1];

      currentAngles.current[0] += (targetPhi - currentAngles.current[0]) * lerp;
      currentAngles.current[1] += (targetTheta - currentAngles.current[1]) * lerp;
      currentScale.current += (targetScale.current - currentScale.current) * lerp;

      globe?.update({
        phi: currentAngles.current[0],
        theta: currentAngles.current[1],
        scale: currentScale.current,
        width: width * dpr,
        height: width * dpr,
        markers: sites.map((s) => ({
          location: s.coords,
          size: s.id === activeId ? 0.095 : 0.055,
          color: (s.id === activeId ? [1, 0.42, 0.17] : [0.44, 0.83, 0.76]) as [number, number, number],
        })),
      });
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      globe?.destroy();
    };
  }, [sites, light, near]);

  return (
    <div ref={wrapRef} className={`relative mx-auto aspect-square w-full max-w-[440px] select-none ${className}`}>
      <canvas
        ref={canvasRef}
        aria-label="Interactive WebGL globe of Aeolus flight and competition locations"
        className="h-full w-full cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          pointerX.current = e.clientX;
        }}
        onPointerUp={() => {
          pointerX.current = null;
        }}
        onPointerLeave={() => {
          pointerX.current = null;
        }}
        onPointerMove={(e) => {
          if (pointerX.current !== null) {
            const dx = e.clientX - pointerX.current;
            pointerX.current = e.clientX;
            dragDelta.current += dx / 180;
          }
        }}
      />
      {onSelect && (
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {sites.map((s) => {
            const active = s.id === activeId;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(s.id)}
                className={`rounded-full px-3 py-1 font-display text-xs transition-colors ${
                  active
                    ? "bg-gate font-semibold text-night"
                    : "border border-strut bg-hull/80 text-haze hover:border-haze hover:text-fog"
                }`}
              >
                {s.tag.split("·")[0].trim()}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
