"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Instagram, Linkedin, Mail } from "lucide-react";
import { socials } from "./nav";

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
      { href: "/posts", label: "Flight notes & posts" },
      { href: "/sponsors", label: "Sponsors" },
      { href: "/documentation", label: "Technical docs" },
      { href: "/themes", label: "Theme lab" },
      { href: "/contact", label: "Support" },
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
  return (
    <footer className="border-t border-strut bg-night">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_2fr] md:px-8">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/AeolsuLogo-removebg-preview.png" alt="Aeolus" className="h-12 w-auto" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-haze">
            The aerial robotics club of BITS Pilani, Hyderabad Campus. Building and flying since 2019.
          </p>
          <div className="mt-6 flex gap-5 text-haze">
            <a href={socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-fog">
              <Instagram className="h-5 w-5" />
            </a>
            <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-fog">
              <Linkedin className="h-5 w-5" />
            </a>
            <a href={`mailto:${socials.email}`} aria-label="Email" className="hover:text-fog">
              <Mail className="h-5 w-5" />
            </a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="font-display text-sm font-semibold text-fog">{col.title}</h2>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-haze hover:text-fog">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-strut/60">
        <p className="mx-auto w-full max-w-6xl px-5 py-6 text-xs text-haze md:px-8">
          © {new Date().getFullYear()} Aeolus, BITS Pilani Hyderabad Campus
        </p>
      </div>
    </footer>
  );
}
