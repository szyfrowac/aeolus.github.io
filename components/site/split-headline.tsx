"use client";

import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, useGSAP);

type SplitHeadlineProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
};

/**
 * Single-use per-page headline reveal powered by GSAP SplitText.
 * Leaves DOM untouched and static when prefers-reduced-motion is enabled.
 */
export function SplitHeadline({ children, className = "", delay = 0 }: SplitHeadlineProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(el, {
        type: "words",
        aria: "auto",
      });

      gsap.from(split.words, {
        yPercent: 42,
        opacity: 0,
        duration: 0.65,
        stagger: 0.045,
        delay,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      return () => {
        split.revert();
      };
    },
    { scope: ref }
  );

  return (
    <h1 ref={ref} className={className}>
      {children}
    </h1>
  );
}
