export const navItems = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/team", label: "Team" },
  { href: "/blog", label: "Blog" },
  { href: "/sponsors", label: "Sponsors" },
  { href: "/documentation", label: "Docs" },
];

export const socials = {
  instagram: "https://www.instagram.com/aeolusbphc/",
  linkedin: "https://www.linkedin.com/company/aeolus-bphc/",
  email: "aeolus@hyderabad.bits-pilani.ac.in",
};

/** Every page is a numbered sheet in the club's drawing set. */
export const sheets: Record<string, { n: string; name: string }> = {
  "/": { n: "00", name: "Index" },
  "/about": { n: "01", name: "About" },
  "/projects": { n: "02", name: "Projects" },
  "/team": { n: "03", name: "Team" },
  "/alumni": { n: "04", name: "Alumni" },
  "/blog": { n: "05", name: "Blog" },
  "/sponsors": { n: "06", name: "Sponsors" },
  "/documentation": { n: "07", name: "Docs" },
  "/join": { n: "08", name: "Apply" },
  "/contact": { n: "09", name: "Contact" },
  "/privacy": { n: "P1", name: "Privacy" },
  "/terms": { n: "P2", name: "Terms" },
  "/cookie": { n: "P3", name: "Cookies" },
  "/refund": { n: "P4", name: "Refunds" },
  "/login": { n: "M0", name: "Sign in" },
  "/admin": { n: "M1", name: "Members" },
};

export function sheetFor(pathname: string) {
  if (sheets[pathname]) return sheets[pathname];
  const base = "/" + (pathname.split("/")[1] ?? "");
  return sheets[base] ?? { n: "--", name: "Sheet" };
}
