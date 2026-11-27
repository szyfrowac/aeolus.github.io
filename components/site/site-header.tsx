"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { navItems } from "./nav";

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
          <span className="hidden text-sm leading-tight text-haze sm:block">
            Aerial Robotics Club
            <br />
            BITS Pilani, Hyderabad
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
                className={`font-display text-[15px] font-medium transition-colors hover:text-fog ${
                  active ? "text-fog" : "text-haze"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/join"
            className="rounded bg-gate px-4 py-2 font-display text-sm font-semibold text-night transition-colors hover:bg-[#ff7be2]"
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
                <Link href={item.href} className="block border-b border-strut/50 py-3 font-display text-lg text-fog">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/join"
            className="mt-5 block rounded bg-gate px-4 py-3 text-center font-display font-semibold text-night"
          >
            Apply to join
          </Link>
        </nav>
      )}
    </header>
  );
}
