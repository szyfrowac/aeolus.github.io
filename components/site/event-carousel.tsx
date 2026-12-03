"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { skipOptimise } from "@/lib/images";
import useEmblaCarousel from "embla-carousel-react";
import { Camera, ChevronLeft, ChevronRight } from "lucide-react";
import type { EventSlide } from "@/lib/events";

export function EventCarousel({
  slides,
  ariaLabel = "Event photo gallery",
}: {
  slides: EventSlide[];
  ariaLabel?: string;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: slides.length > 1, align: "start" });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
    setSelectedIndex(0);
    emblaApi.scrollTo(0, true);
  }, [slides, emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div role="region" aria-roledescription="carousel" aria-label={ariaLabel} className="w-full">
      <div ref={emblaRef} className="overflow-hidden rounded-sm border border-strut bg-night">
        <div className="flex touch-pan-y">
          {slides.map((slide, idx) => (
            <div key={`${slide.caption}-${idx}`} className="relative min-w-0 flex-[0_0_100%]">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-hull">
                {slide.src ? (
                  <Image
                    src={slide.src}
                    alt={slide.caption}
                    fill
                    sizes="(max-width: 768px) 100vw, 640px"
                    unoptimized={skipOptimise(slide.src)}
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-hull via-night to-strut/60 p-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-gate/60 bg-gate/10 text-gate">
                      <Camera className="h-5 w-5" />
                    </div>
                    <p className="mt-4 font-display text-sm font-semibold uppercase tracking-wider text-gate">
                      Photo Placeholder · {slide.year}
                    </p>
                    <p className="mt-1.5 max-w-sm text-sm text-fog">{slide.caption}</p>
                    {slide.placeholderNote && (
                      <p className="mt-1 text-xs text-haze">{slide.placeholderNote}</p>
                    )}
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/95 via-night/55 to-transparent px-4 pb-3.5 pt-10">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="truncate font-medium text-fog">{slide.caption}</span>
                    <span className="shrink-0 rounded bg-hull/90 px-2 py-0.5 font-display tabular-nums text-led">
                      {slide.year}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="mt-3 flex items-center justify-between gap-4">
          <div className="-ml-2 flex items-center" aria-label="Slide indicators">
            {slides.map((s, idx) => (
              <button
                key={`${s.caption}-${idx}`}
                type="button"
                aria-label={`Go to slide ${idx + 1}: ${s.caption}`}
                aria-current={idx === selectedIndex ? "true" : undefined}
                onClick={() => emblaApi?.scrollTo(idx)}
                className="group flex h-6 min-w-6 items-center justify-center px-1"
              >
                <span
                  aria-hidden
                  className={`block h-2 rounded-full transition-all ${
                    idx === selectedIndex ? "w-6 bg-gate" : "w-2 bg-strut group-hover:bg-haze"
                  }`}
                />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => emblaApi?.scrollPrev()}
              className="rounded border border-strut bg-hull p-1.5 text-fog hover:border-gate hover:text-gate"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => emblaApi?.scrollNext()}
              className="rounded border border-strut bg-hull p-1.5 text-fog hover:border-gate hover:text-gate"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
