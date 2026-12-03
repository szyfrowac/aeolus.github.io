"use client";

import { useEffect, useId, useRef, useState } from "react";

/** Draws a Mermaid diagram in the browser; the source stays visible until it does
 * (and if it cannot be drawn). The library is loaded only on pages that need it. */
export function MermaidBlock({ code }: { code: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const box = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const draw = async () => {
      try {
        const { default: mermaid } = await import("mermaid");
        const dark = !document.documentElement.classList.contains("light");
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: dark ? "dark" : "neutral",
          fontFamily: "var(--font-plex-sans), system-ui, sans-serif",
        });
        const { svg } = await mermaid.render(`m${id}${Date.now()}`, code);
        if (!cancelled && box.current) {
          box.current.innerHTML = svg;
          setDrawn(true);
        }
      } catch {
        if (!cancelled) setDrawn(false);
      }
    };
    draw();
    // Redraw when the theme changes.
    const obs = new MutationObserver(draw);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      cancelled = true;
      obs.disconnect();
    };
  }, [code, id]);

  return (
    <figure className="mt-6 overflow-x-auto rounded-sm border border-strut bg-hull/60 p-5">
      <div ref={box} className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full" />
      {!drawn && <pre className="font-mono text-xs leading-relaxed text-haze">{code}</pre>}
    </figure>
  );
}
