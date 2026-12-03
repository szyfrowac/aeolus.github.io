"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogIn, Menu, X } from "lucide-react";
import { navItems, sheetFor } from "./nav";
import { ThemeToggle } from "./theme-toggle";
import { BitsLogo, BITS_HYDERABAD_URL } from "./bits-logo";
import { useHeaderViewer, type HeaderViewer } from "./use-viewer";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(false);
  const inMembers = pathname === "/login" || pathname.startsWith("/admin");
  const viewer = useHeaderViewer();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      // While the dark hero video or a page's photo header is behind it, the header stays dark in both themes.
      const hero = document.querySelector(".scrub-hero, .photo-intro");
      setOverHero(Boolean(hero && hero.getBoundingClientRect().bottom > 64));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const [hasPhotoTop, setHasPhotoTop] = useState(false);
  useEffect(() => {
    setHasPhotoTop(Boolean(document.querySelector(".scrub-hero, .photo-intro")));
  }, [pathname]);
  const solid = !hasPhotoTop || scrolled || open;

  // Theme prototypes under /themes/* bring their own chrome.
  if (pathname.startsWith("/themes/")) return null;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${overHero && !open ? "force-dark " : ""}${
        solid ? "border-b border-strut/70 bg-night/85 backdrop-blur-md" : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 md:px-8">
        <div className="flex shrink-0 items-center gap-3">
          <Link href="/" aria-label="Aeolus home">
            <Image src="/AeolsuLogo-removebg-preview.png" alt="" width={72} height={36} priority className="logo-mark h-9 w-auto" />
          </Link>
          <span aria-hidden className="hidden h-8 w-px bg-strut sm:block" />
          <a
            href={BITS_HYDERABAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="BITS Pilani, Hyderabad Campus"
            className="hidden items-center opacity-90 transition-opacity hover:opacity-100 sm:flex"
          >
            <BitsLogo className="h-8 w-auto" priority />
          </a>
        </div>

        <nav aria-label="Main" className="hidden shrink-0 items-center gap-5 xl:flex 2xl:gap-7">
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
          <ThemeToggle className="-mx-2" />
          {viewer ? (
            <DashboardLink viewer={viewer} active={inMembers} />
          ) : (
            <>
              <Link
                href="/login"
                aria-label="Member sign in"
                aria-current={inMembers ? "page" : undefined}
                className={`lab-label inline-flex items-center gap-2 rounded-sm border px-3 py-2 transition-colors hover:border-gate hover:text-fog ${
                  inMembers ? "border-gate text-fog" : "border-strut text-haze"
                }`}
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden />
                <span>Members</span>
              </Link>
              <Link
                href="/join"
                className="whitespace-nowrap rounded-sm bg-gate px-4 py-2 font-display text-sm font-bold text-night transition-colors hover:bg-gate-hot"
              >
                Apply now
              </Link>
            </>
          )}
        </nav>

        <div className="-mr-2 flex items-center gap-1 xl:hidden">
          <ThemeToggle />
          <Link
            href={viewer ? "/admin" : "/login"}
            aria-label={viewer ? `Dashboard (signed in as ${viewer.firstName})` : "Member sign in"}
            aria-current={inMembers ? "page" : undefined}
            className={`rounded p-2 transition-colors hover:text-fog ${inMembers ? "text-gate" : "text-haze"}`}
          >
            {viewer ? <Avatar viewer={viewer} size="h-6 w-6" /> : <LogIn className="h-5 w-5" aria-hidden />}
          </Link>
        <button
          type="button"
          className="rounded p-2 text-fog"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-strut/70 bg-night px-5 pb-6 pt-2 xl:hidden">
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
          {viewer ? (
            <Link
              href="/admin"
              className="mt-5 flex items-center justify-center gap-3 rounded-sm border border-strut px-4 py-3 text-center font-display font-semibold text-fog transition-colors hover:border-gate"
            >
              <Avatar viewer={viewer} size="h-6 w-6" />
              Hi, {viewer.firstName} · Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/join"
                className="mt-5 block rounded-sm bg-gate px-4 py-3 text-center font-display font-bold text-night"
              >
                Apply now
              </Link>
              <Link
                href="/login"
                className="mt-3 flex items-center justify-center gap-2 rounded-sm border border-strut px-4 py-3 text-center font-display font-semibold text-fog transition-colors hover:border-gate"
              >
                <LogIn className="h-4 w-4" aria-hidden />
                Member sign in
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}

/** The signed-in member's photo, or their initial when Google gives none. */
function Avatar({ viewer, size }: { viewer: HeaderViewer; size: string }) {
  return viewer.avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={viewer.avatarUrl} alt="" referrerPolicy="no-referrer" className={`${size} rounded-full border border-strut object-cover`} />
  ) : (
    <span aria-hidden className={`${size} inline-flex items-center justify-center rounded-full bg-gate font-display text-xs font-bold text-night`}>
      {viewer.firstName.charAt(0).toUpperCase()}
    </span>
  );
}

/** Replaces "Members" and "Apply now" once someone is signed in. */
function DashboardLink({ viewer, active }: { viewer: HeaderViewer; active: boolean }) {
  return (
    <Link
      href="/admin"
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-2.5 rounded-sm border py-1.5 pl-1.5 pr-3.5 transition-colors hover:border-gate ${
        active ? "border-gate" : "border-strut"
      }`}
    >
      <Avatar viewer={viewer} size="h-7 w-7" />
      <span className="font-display text-sm font-bold text-fog">Hi, {viewer.firstName}</span>
      <LayoutDashboard className="h-3.5 w-3.5 text-haze" aria-hidden />
      <span className="sr-only">Open your dashboard</span>
    </Link>
  );
}
