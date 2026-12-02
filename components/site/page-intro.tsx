"use client";

import { usePathname } from "next/navigation";
import { SplitHeadline } from "./split-headline";
import { DimensionLine } from "./lab";
import { sheetFor } from "./nav";

/**
 * The top of every inner page, drawn as the header of a sheet in the club's
 * drawing set: sheet number and title block, an expanded display title, and a
 * dimension line that draws itself once the page settles.
 */
export function PageIntro({
  title,
  eyebrow,
  measure,
  children,
}: {
  title: string;
  eyebrow?: string;
  /** Text on the dimension line under the title. */
  measure?: string;
  /** Kept for older call sites; the lab palette uses one accent. */
  accent?: "gate" | "led" | "cyan";
  children?: React.ReactNode;
}) {
  const pathname = usePathname();
  const sheet = sheetFor(pathname);

  return (
    <div className="relative pb-12 pt-28 md:pb-16 md:pt-36">
      {/* Title block strip */}
      <div className="flex items-center justify-between gap-6 border-y border-strut py-2.5">
        <p className="lab-label flex items-center gap-3 text-fog/80">
          <span aria-hidden className="inline-block h-2 w-2 bg-gate" />
          Sheet {sheet.n}
          <span className="text-haze/60">/</span>
          <span className="text-haze">{sheet.name}</span>
        </p>
        <p aria-hidden className="lab-label hidden text-haze/70 sm:block">
          Aeolus BPHC · Drawn in F-Block
        </p>
      </div>

      <div className="relative mt-12 md:mt-16">
        <span aria-hidden className="reg-mark -left-7 -top-3 hidden md:block" />
        {eyebrow && <p className="lab-label mb-5 text-haze">{eyebrow}</p>}
        <SplitHeadline className="font-display text-[clamp(2.6rem,7vw,5.75rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.015em] text-fog [font-stretch:118%]">
          {title}
        </SplitHeadline>
        {/* Intro text is not animated: it is usually the largest text on screen, so it shows at once. */}
        {children && (
          <div className="mt-7 max-w-2xl text-lg leading-relaxed text-haze">
            <span className="text-balance">{children}</span>
          </div>
        )}
      </div>

      <DimensionLine label={measure ?? `Sheet ${sheet.n} · Aeolus drawing set`} className="mt-12 md:mt-14" />
    </div>
  );
}
