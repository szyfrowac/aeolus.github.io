export const navItems = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/fleet", label: "Fleet" },
  { href: "/team", label: "Team" },
  { href: "/events", label: "Events" },
  { href: "/learn", label: "Learn" },
  { href: "/blog", label: "Blog" },
  { href: "/sponsors", label: "Sponsors" },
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
  "/fleet": { n: "03", name: "Fleet" },
  "/team": { n: "04", name: "Team" },
  "/events": { n: "05", name: "Events" },
  "/learn": { n: "06", name: "Learn" },
  "/blog": { n: "07", name: "Blog" },
  "/sponsors": { n: "08", name: "Sponsors" },
  "/achievements": { n: "09", name: "Achievements" },
  "/alumni": { n: "10", name: "Alumni" },
  "/join": { n: "11", name: "Join Aeolus" },
  "/contact": { n: "12", name: "Contact" },
  "/privacy": { n: "P1", name: "Privacy" },
  "/terms": { n: "P2", name: "Terms" },
  "/login": { n: "M0", name: "Sign in" },
  "/admin": { n: "M1", name: "Members" },
};

export function sheetFor(pathname: string) {
  if (sheets[pathname]) return sheets[pathname];
  const base = "/" + (pathname.split("/")[1] ?? "");
  return sheets[base] ?? { n: "--", name: "Sheet" };
}
