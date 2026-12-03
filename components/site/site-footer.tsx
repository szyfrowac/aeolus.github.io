"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Instagram, Linkedin, Mail } from "lucide-react";
import { sheetFor, socials } from "./nav";
import { BitsLogo, BITS_HYDERABAD_URL } from "./bits-logo";
import { footerArtFor } from "@/lib/page-art";

const columns = [
  {
    title: "Club",
    links: [
      { href: "/about", label: "About & history" },
      { href: "/achievements", label: "Achievements" },
      { href: "/projects", label: "Projects" },
      { href: "/fleet", label: "Fleet" },
      { href: "/team", label: "Team by year" },
      { href: "/alumni", label: "Alumni" },
    ],
  },
  {
    title: "Get involved",
    links: [
      { href: "/join", label: "Join Aeolus" },
      { href: "/events", label: "Events & workshops" },
      { href: "/learn", label: "Learn" },
      { href: "/blog", label: "Blog" },
      { href: "/sponsors", label: "Sponsor us" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Members",
    links: [
      { href: "/login", label: "Member sign in" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/themes/")) return null;
  const sheet = sheetFor(pathname);
  const bandArt = footerArtFor(pathname);
  return (
    <footer className="relative mt-10 border-t border-strut bg-night/80 backdrop-blur-[2px]">
      {/* The one call to action every page funnels toward */}
      {pathname !== "/join" && pathname !== "/" && (
        <div className="force-dark relative overflow-hidden border-b border-strut bg-[#0b0d10]">
          <Image
            src={bandArt.src}
            alt=""
            fill
            sizes="100vw"
            quality={85}
            className="object-cover"
            style={{ objectPosition: bandArt.position ?? "50% 50%" }}
          />
          <div aria-hidden className="photo-band-shade absolute inset-0" />
          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-20 md:flex-row md:items-end md:justify-between md:px-8 md:py-28">
            <div data-reveal>
              <p className="lab-label text-gate-hot">Open to every branch, every year</p>
              <p className="mt-4 font-display text-4xl font-extrabold uppercase leading-[0.92] text-fog [font-stretch:118%] md:text-6xl">
                No experience needed.
                <br />
                <span className="text-fog/60">Just show up and build.</span>
              </p>
            </div>
            <Link prefetch={false}
              href="/join"
              data-reveal
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-sm bg-gate px-7 py-3.5 font-display font-bold text-night transition-colors hover:bg-gate-hot md:self-auto"
            >
              Apply for membership
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      <div className="mx-auto grid w-full max-w-6xl gap-14 px-5 pb-10 pt-16 md:grid-cols-[1.2fr_2fr] md:px-8">
        {/* Who we are, and whose */}
        <div>
          <div className="flex items-center gap-5">
            <Image src="/AeolsuLogo-removebg-preview.png" alt="Aeolus" width={96} height={48} className="logo-mark h-12 w-auto" />
            <span className="h-10 w-px bg-strut" aria-hidden />
            <a href={BITS_HYDERABAD_URL} target="_blank" rel="noopener noreferrer" aria-label="BITS Pilani, Hyderabad Campus" className="opacity-90 transition-opacity hover:opacity-100">
              <BitsLogo />
            </a>
          </div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-haze">
            The aerial robotics club of BITS Pilani, Hyderabad Campus. Students designing, building and flying their own
            aircraft since 2019.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            {[
              { href: socials.instagram, label: "Instagram", Icon: Instagram, external: true },
              { href: socials.linkedin, label: "LinkedIn", Icon: Linkedin, external: true },
              { href: `mailto:${socials.email}`, label: "Email", Icon: Mail, external: false },
            ].map(({ href, label, Icon, external }) => (
              <a
                key={label}
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="inline-flex items-center gap-2 rounded-sm border border-strut px-3 py-2 text-xs text-haze transition-colors hover:border-gate hover:text-fog"
              >
                <Icon className="h-4 w-4" />
                {label}
              </a>
            ))}
          </div>
        </div>

        {/* Index of sheets */}
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
          {columns.map((col, ci) => (
            <div key={col.title}>
              <h2 className="lab-label flex items-center gap-2 border-b border-strut pb-3 text-fog/80">
                <span className="text-gate">{String(ci + 1).padStart(2, "0")}</span>
                {col.title}
              </h2>
              <ul className="mt-4 space-y-1">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link prefetch={false} href={l.href} className="group flex items-center justify-between py-1.5 text-sm text-haze transition-colors hover:text-fog">
                      {l.label}
                      <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:text-gate group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Oversized wordmark, cropped like a drawing border */}
      <div className="relative mx-auto w-full max-w-6xl overflow-hidden px-5 md:px-8" aria-hidden>
        <div className="flex items-end justify-between gap-4 pb-2 font-mono text-xs uppercase tracking-[0.2em] text-haze">
          <span>17.5449° N · 78.5718° E</span>
          <span className="hidden sm:inline">Scale 1:1 · Dimensions in mm</span>
        </div>
        <p className="footer-wordmark select-none font-display font-extrabold uppercase leading-[0.78] [font-stretch:125%]">
          Aeolus
        </p>
      </div>

      {/* Drawing title block */}
      <div className="border-t border-strut">
        <dl className="mx-auto grid w-full max-w-6xl grid-cols-2 px-5 md:grid-cols-4 md:px-8">
          {[
            ["Drawn by", "Aeolus BPHC"],
            ["Sheet", `${sheet.n} · ${sheet.name}`],
            ["Location", "F-Block, BITS Hyderabad"],
            ["Rev", `© ${new Date().getFullYear()}`],
          ].map(([k, v], i) => (
            <div key={k} className={`border-strut py-4 ${i % 2 ? "pl-4" : "pr-4"} ${i > 0 ? "md:border-l md:pl-4" : ""} ${i < 2 ? "border-b md:border-b-0" : ""}`}>
              <dt className="lab-label !text-xs text-haze">{k}</dt>
              <dd className="mt-1 text-xs text-fog/85">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </footer>
  );
}
