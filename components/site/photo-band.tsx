import Image from "next/image";
import type { Art } from "@/lib/page-art";

export type BandStat = { value: string; label: string };

/**
 * A full-width dark band between the light sections of a page: a big statement and a
 * row of figures, over a photo when one is given (see lib/page-art.ts), otherwise over
 * the dark bench with a warm glow. Place it directly inside a page's centred <main>.
 */
export function PhotoBand({
  eyebrow,
  title,
  stats,
  art,
  className = "",
}: {
  eyebrow: string;
  title: React.ReactNode;
  stats: BandStat[];
  art?: Art;
  className?: string;
}) {
  return (
    <section className={`force-dark relative ml-[calc(50%-50vw)] w-screen overflow-hidden bg-[#0b0d10] ${className}`}>
      {art ? (
        <>
          <Image
            src={art.src}
            alt=""
            fill
            sizes="100vw"
            quality={85}
            className="object-cover"
            style={{ objectPosition: art.position ?? "50% 50%" }}
          />
          <div aria-hidden className="photo-band-shade absolute inset-0" />
        </>
      ) : (
        <div aria-hidden className="band-glow absolute inset-0" />
      )}
      <div aria-hidden className="photo-intro-grid absolute inset-0" />

      <div className="relative mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <p data-reveal className="lab-label text-gate-hot">
          {eyebrow}
        </p>
        <h2
          data-reveal
          className="mt-4 max-w-4xl font-display text-[clamp(2rem,5vw,4rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.01em] text-fog [font-stretch:118%]"
        >
          {title}
        </h2>
        <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-fog/15 pt-10 md:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.label} data-reveal style={{ "--reveal-delay": `${i * 0.08}s` } as React.CSSProperties} className="flex flex-col-reverse justify-end">
              <dt className="mt-3 text-sm leading-snug text-fog/70">{s.label}</dt>
              <dd className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-extrabold leading-none tracking-[-0.02em] text-fog">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
