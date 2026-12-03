"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

export type NavPart = { title: string; chapters: { slug: string; title: string }[] };
export type NavSection = { id: string; text: string };

/** "3. TFTP: Loading…" → { n: "3", text: "TFTP: Loading…" } so numbers line up in their own column. */
function splitNumber(text: string) {
  const m = text.match(/^(\d+(?:\.\d+)*)\.?\s+(.*)$/);
  return m ? { n: m[1], text: m[2] } : { n: "", text };
}

/** Highlights the section currently being read. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0] ?? "");
  useEffect(() => {
    if (!ids.length) return;
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const line = 120; // just under the fixed header
      let current = els[0]?.id ?? "";
      for (const el of els) {
        if (el.getBoundingClientRect().top - line <= 0) current = el.id;
        else break;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ids]);
  return active;
}

function NavTree({
  track,
  parts,
  current,
  sections,
  active,
  onNavigate,
}: {
  track: string;
  parts: NavPart[];
  current: string;
  sections: NavSection[];
  active: string;
  onNavigate?: () => void;
}) {
  const currentRef = useRef<HTMLLIElement>(null);
  // Bring the current chapter into view inside the sidebar only (never the page).
  useEffect(() => {
    const el = currentRef.current;
    const box = el?.closest<HTMLElement>("[data-toc-scroll]");
    if (el && box) box.scrollTop = el.offsetTop - box.clientHeight / 3;
  }, []);

  let n = 0;
  return (
    <div className="space-y-6">
      {parts.map((part, pi) => (
        <div key={part.title}>
          <p className="lab-label flex items-baseline gap-2 text-haze">
            <span className="text-gate">{String(pi + 1).padStart(2, "0")}</span>
            <span className="!tracking-[0.08em]">{part.title}</span>
          </p>
          <ul className="mt-2 border-l border-strut">
            {part.chapters.map((c) => {
              n += 1;
              const here = c.slug === current;
              return (
                <li key={c.slug} ref={here ? currentRef : undefined}>
                  <Link prefetch={false}
                    href={`/learn/${track}/${c.slug}`}
                    onClick={onNavigate}
                    aria-current={here ? "page" : undefined}
                    className={`-ml-px flex gap-2.5 border-l-2 py-1.5 pl-3 pr-2 text-[0.9rem] leading-snug transition-colors ${
                      here ? "border-gate font-semibold text-fog" : "border-transparent text-haze hover:border-strut hover:text-fog"
                    }`}
                  >
                    <span className="w-5 shrink-0 pt-px font-mono text-xs text-haze">{String(n).padStart(2, "0")}</span>
                    <span>{c.title}</span>
                  </Link>
                  {here && sections.length > 0 && (
                    <ul className="mb-2 ml-[2.1rem] mt-1 space-y-0.5 border-l border-strut/70">
                      {sections.map((s) => {
                        const { n: sn, text } = splitNumber(s.text);
                        const on = s.id === active;
                        return (
                          <li key={s.id}>
                            <a
                              href={`#${s.id}`}
                              onClick={onNavigate}
                              className={`-ml-px flex gap-2 border-l py-1 pl-3 text-[0.84rem] leading-snug transition-colors ${
                                on ? "border-gate text-fog" : "border-transparent text-haze hover:text-fog"
                              }`}
                            >
                              <span className="w-3 shrink-0 font-mono text-xs text-haze">{sn}</span>
                              <span>{text}</span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** The track's contents: a sticky sidebar on wide screens, a drop-down on small ones. */
export function ChapterNav(props: { track: string; trackTitle: string; parts: NavPart[]; current: string; sections: NavSection[] }) {
  const active = useActiveSection(props.sections.map((s) => s.id));
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Wide screens */}
      <nav aria-label="Track contents" className="hidden lg:block">
        <div data-toc-scroll className="sticky top-24 max-h-[calc(100vh-7.5rem)] overflow-y-auto overscroll-contain pb-8 pr-3 [scrollbar-width:thin]">
          <Link prefetch={false} href={`/learn/${props.track}`} className="font-display text-base font-bold text-fog hover:text-gate">
            {props.trackTitle}
          </Link>
          <div className="mt-5">
            <NavTree {...props} active={active} />
          </div>
        </div>
      </nav>

      {/* Small screens */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between rounded-sm border border-strut bg-hull/70 px-4 py-3 text-left"
        >
          <span>
            <span className="lab-label block text-haze">Contents</span>
            <span className="mt-0.5 block font-display font-bold text-fog">{props.trackTitle}</span>
          </span>
          <ChevronDown className={`h-4 w-4 text-haze transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
        {open && (
          <div data-toc-scroll className="relative mt-2 max-h-[70vh] overflow-y-auto rounded-sm border border-strut bg-hull/70 p-4">
            <NavTree {...props} active={active} onNavigate={() => setOpen(false)} />
          </div>
        )}
      </div>
    </>
  );
}
