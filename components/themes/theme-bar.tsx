"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { themes } from "./catalog";

/** Floating switcher shown on every theme prototype. */
export function ThemeBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Theme prototypes"
      className="fixed bottom-4 left-1/2 z-[100] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/70 p-1 text-sm text-white shadow-2xl backdrop-blur-md"
      style={{ fontFamily: "system-ui, sans-serif" }}
    >
      <Link href="/themes" className="whitespace-nowrap rounded-full px-3 py-1.5 text-white/70 hover:text-white">
        All themes
      </Link>
      {themes.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.slug}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 ${
              active ? "bg-white text-black" : "text-white/80 hover:bg-white/10"
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.swatches[t.slug === "crash" ? 0 : 3] }} />
            {t.name}
          </Link>
        );
      })}
    </nav>
  );
}
