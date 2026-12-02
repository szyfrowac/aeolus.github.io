"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * One observer for the whole site: any element with [data-reveal] eases in once
 * when it enters the viewport, and any .dim-line draws itself. Re-scans on route
 * change. Without JS, nothing is hidden (the .js-reveal class is never added).
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      document.querySelectorAll("[data-reveal], .dim-line").forEach((el) => el.classList.add("is-in"));
      return;
    }
    root.classList.add("js-reveal");

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    const scan = () =>
      document.querySelectorAll("[data-reveal]:not(.is-in), .dim-line:not(.is-in)").forEach((el) => io.observe(el));
    scan();

    // Client components can render after this effect; pick them up too.
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    // Safety net: never leave content invisible if an observer misses something.
    const failsafe = window.setTimeout(() => {
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add("is-in");
      });
    }, 2500);

    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(failsafe);
    };
  }, [pathname]);

  return null;
}

/** A drafting dimension line: |<──── label ────>| that draws itself on scroll. */
export function DimensionLine({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div aria-hidden className={`dim-line relative flex h-5 items-center ${className}`}>
      <span className="dim-tick absolute left-0 top-0 h-5 w-px bg-haze/60" />
      <span className="dim-tick absolute right-0 top-0 h-5 w-px bg-haze/60" />
      <span className="dim-rule absolute inset-x-0 top-1/2 h-px origin-center bg-haze/45" />
      <span className="dim-text lab-label relative mx-auto bg-night px-3 text-haze">{label}</span>
    </div>
  );
}
