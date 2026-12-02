"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Instagram, Linkedin, Mail } from "lucide-react";
import { sheetFor, socials } from "./nav";

const columns = [
  {
    title: "Club",
    links: [
      { href: "/about", label: "About & history" },
      { href: "/projects", label: "Projects" },
      { href: "/team", label: "Team by year" },
      { href: "/alumni", label: "Alumni" },
      { href: "/join", label: "Apply to join" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/blog", label: "Blog" },
      { href: "/login", label: "Member sign in" },
      { href: "/sponsors", label: "Sponsors" },
      { href: "/documentation", label: "Technical docs" },
      { href: "/themes", label: "Theme lab" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/cookie", label: "Cookies" },
      { href: "/refund", label: "Refunds" },
    ],
  },
];

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/themes/")) return null;
  const sheet = sheetFor(pathname);
  return (
    <footer className="relative mt-10 border-t border-strut bg-night/80 backdrop-blur-[2px]">
      {/* The one call to action every page funnels toward */}
      {pathname !== "/join" && pathname !== "/" && (
        <div className="border-b border-strut">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-14 md:flex-row md:items-end md:justify-between md:px-8 md:py-16">
            <div data-reveal>
              <p className="lab-label text-haze">Open to every branch, every year</p>
              <p className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.95] text-fog [font-stretch:118%] md:text-5xl">
                No experience needed.
                <br />
                <span className="text-haze">Just show up and build.</span>
              </p>
            </div>
            <Link
              href="/join"
              data-reveal
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-sm bg-gate px-7 py-3.5 font-display font-bold text-night transition-colors hover:bg-gate-hot md:self-auto"
            >
              Apply to join
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_2fr] md:px-8">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/AeolsuLogo-removebg-preview.png" alt="Aeolus" className="h-12 w-auto" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-haze">
            The aerial robotics club of BITS Pilani, Hyderabad Campus. Building and flying since 2019.
          </p>
          <div className="mt-6 flex gap-5 text-haze">
            <a href={socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="transition-colors hover:text-gate">
              <Instagram className="h-5 w-5" />
            </a>
            <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="transition-colors hover:text-gate">
              <Linkedin className="h-5 w-5" />
            </a>
            <a href={`mailto:${socials.email}`} aria-label="Email" className="transition-colors hover:text-gate">
              <Mail className="h-5 w-5" />
            </a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="lab-label text-fog/80">{col.title}</h2>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-haze transition-colors hover:text-fog">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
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
              <dt className="lab-label !text-[10px] text-haze/70">{k}</dt>
              <dd className="mt-1 text-xs text-fog/85">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </footer>
  );
}
