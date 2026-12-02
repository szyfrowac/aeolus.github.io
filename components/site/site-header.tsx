"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { navItems, sheetFor } from "./nav";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const onHome = pathname === "/";

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = !onHome || scrolled || open;

  // Theme prototypes under /themes/* bring their own chrome.
  if (pathname.startsWith("/themes/")) return null;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid ? "border-b border-strut/70 bg-night/85 backdrop-blur-md" : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Aeolus home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/AeolsuLogo-removebg-preview.png" alt="" className="h-9 w-auto" />
          <span className="lab-label hidden border-l border-strut pl-3 !text-[9.5px] leading-[1.6] text-haze sm:block">
            Aerial robotics
            <br />
            BITS Pilani · Hyderabad
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`lab-label relative py-1 transition-colors hover:text-fog ${active ? "text-fog" : "text-haze"}`}
              >
                {item.label}
                <span
                  aria-hidden
                  className={`absolute -bottom-0.5 left-0 h-px bg-gate transition-all duration-300 ${active ? "w-full" : "w-0"}`}
                />
              </Link>
            );
          })}
          <Link
            href="/join"
            className="rounded-sm bg-gate px-4 py-2 font-display text-sm font-bold text-night transition-colors hover:bg-gate-hot"
          >
            Apply to join
          </Link>
        </nav>

        <button
          type="button"
          className="-mr-2 rounded p-2 text-fog md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-strut/70 bg-night px-5 pb-6 pt-2 md:hidden">
          <ul>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="flex items-baseline justify-between border-b border-strut/50 py-3 font-display text-lg font-semibold text-fog">
                  {item.label}
                  <span className="lab-label text-haze">{sheetFor(item.href).n}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/join"
            className="mt-5 block rounded-sm bg-gate px-4 py-3 text-center font-display font-bold text-night"
          >
            Apply to join
          </Link>
        </nav>
      )}
    </header>
  );
}
