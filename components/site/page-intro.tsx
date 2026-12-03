"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { artFor } from "@/lib/page-art";
import { SplitHeadline } from "./split-headline";
import { DimensionLine } from "./lab";
import { sheetFor } from "./nav";

/**
 * The top of every inner page, drawn as the header of a sheet in the club's
 * drawing set: sheet number and title block, an expanded display title, and a
 * dimension line that draws itself once the page settles.
 *
 * Pages with a photo in lib/page-art.ts get the cinematic version: the same sheet,
 * drawn over a full-width dark photo, like the home page hero.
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
  const art = artFor(pathname);

  if (art) {
    return (
      <section className="photo-intro force-dark relative mb-14 ml-[calc(50%-50vw)] w-screen overflow-hidden bg-[#0b0d10] md:mb-20">
        <Image
          src={art.src}
          alt=""
          fill
          priority
          sizes="100vw"
          quality={85}
          className="photo-intro-img object-cover"
          style={{ objectPosition: art.position ?? "50% 50%" }}
        />
        <div aria-hidden className="photo-intro-shade absolute inset-0" />
        <div aria-hidden className="photo-intro-grid absolute inset-0" />

        <div className="relative mx-auto flex min-h-[min(80svh,760px)] w-full max-w-6xl flex-col px-5 pb-10 pt-24 md:px-8 md:pb-12 md:pt-28">
          <div className="flex items-center justify-between gap-6 border-y border-fog/20 py-2.5">
            <p className="lab-label flex items-center gap-3 text-fog/90">
              <span aria-hidden className="inline-block h-2 w-2 bg-gate" />
              Sheet {sheet.n}
              <span className="text-fog/60">/</span>
              <span className="text-fog/75">{sheet.name}</span>
            </p>
            <p aria-hidden className="lab-label hidden text-fog/70 sm:block">
              Aeolus BPHC · Drawn in F-Block
            </p>
          </div>

          <div className="mt-auto pt-20">
            {eyebrow && <p className="lab-label mb-5 text-gate-hot">{eyebrow}</p>}
            <SplitHeadline className="font-display text-[clamp(2.4rem,8vw,6.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.015em] text-fog [font-stretch:118%] [text-shadow:0_2px_30px_rgb(0_0_0/0.35)]">
              {title}
            </SplitHeadline>
            {children && (
              <div className="mt-6 max-w-2xl text-lg leading-relaxed text-fog/85">
                <span className="text-balance">{children}</span>
              </div>
            )}
          </div>

          <DimensionLine label={measure ?? `Sheet ${sheet.n} · Aeolus drawing set`} className="mt-10 md:mt-12" />
        </div>
      </section>
    );
  }

  return (
    <div className="relative pb-12 pt-28 md:pb-16 md:pt-36">
      {/* Title block strip */}
      <div className="flex items-center justify-between gap-6 border-y border-strut py-2.5">
        <p className="lab-label flex items-center gap-3 text-fog/80">
          <span aria-hidden className="inline-block h-2 w-2 bg-gate" />
          Sheet {sheet.n}
          <span className="text-haze">/</span>
          <span className="text-haze">{sheet.name}</span>
        </p>
        <p aria-hidden className="lab-label hidden text-haze sm:block">
          Aeolus BPHC · Drawn in F-Block
        </p>
      </div>

      <div className="relative mt-12 md:mt-16">
        <span aria-hidden className="reg-mark -left-7 -top-3 hidden md:block" />
        {eyebrow && <p className="lab-label mb-5 text-haze">{eyebrow}</p>}
        <SplitHeadline className="font-display text-[clamp(2.1rem,7vw,5.75rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.015em] text-fog [font-stretch:118%]">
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
