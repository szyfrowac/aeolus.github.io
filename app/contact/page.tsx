import Link from "next/link";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { socials } from "@/components/site/nav";

const routes = [
  {
    n: "09.1",
    title: "Joining the club",
    body: "Recruitment, interviews, how much time it takes. Most answers are on the homepage FAQ.",
    link: { href: "/#join", label: "Read the FAQ" },
  },
  {
    n: "09.2",
    title: "Build help",
    body: "Flight controller setup, frame standards, the software stack, and bench safety rules.",
    link: { href: "/documentation", label: "Open the docs" },
  },
  {
    n: "09.3",
    title: "Sponsors & partners",
    body: "Hardware, funding, licences or a workshop on your product. Nucleus handles every partnership.",
    link: { href: "/sponsors", label: "See sponsor tiers" },
  },
];

export default function SupportPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Contact" eyebrow="Talk to the team" measure="Replies in 1 to 2 working days">
        Questions about joining, a build, a sponsorship, or something broken on this site. Write to us and a real person
        from the club will answer.
      </PageIntro>

      <section className="grid gap-5 md:grid-cols-3">
        {routes.map((r, i) => (
          <Link
            key={r.n}
            href={r.link.href}
            data-reveal
            style={{ "--reveal-delay": `${i * 0.08}s` } as React.CSSProperties}
            className="lab-card group flex flex-col p-6"
          >
            <span className="font-mono text-xs text-haze">{r.n}</span>
            <h2 className="lab-title mt-3 text-2xl">{r.title}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-haze">{r.body}</p>
            <span className="mt-6 inline-flex items-center gap-1.5 font-display text-sm font-semibold text-fog transition-colors group-hover:text-gate">
              {r.link.label}
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </section>

      <section data-reveal className="lab-card mt-16 grid gap-10 p-8 md:grid-cols-[1.3fr_1fr] md:p-12">
        <div>
          <p className="lab-label text-haze">Write to us</p>
          <h2 className="lab-title mt-3 text-3xl md:text-4xl">One inbox for everything.</h2>
          <p className="mt-4 max-w-lg leading-relaxed text-haze">
            Say who you are and what you need. For a safety problem in the workshop, tell a sub-team lead in person
            first, then email so there is a record.
          </p>
          <a
            href={`mailto:${socials.email}`}
            className="mt-7 inline-flex items-center gap-2 rounded-sm bg-gate px-6 py-3 font-display font-bold text-night transition-colors hover:bg-gate-hot"
          >
            <Mail className="h-4 w-4" />
            Email Aeolus
          </a>
        </div>
        <dl className="space-y-5 text-sm">
          <div>
            <dt className="lab-label text-haze">Email</dt>
            <dd className="mt-1 break-all text-fog">{socials.email}</dd>
          </div>
          <div className="border-t border-strut pt-5">
            <dt className="lab-label text-haze">Workshop</dt>
            <dd className="mt-1 flex items-start gap-2 text-fog">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-haze" />
              F-Block, BITS Pilani Hyderabad Campus, Jawahar Nagar, Shameerpet, Telangana
            </dd>
          </div>
          <div className="border-t border-strut pt-5">
            <dt className="lab-label text-haze">Elsewhere</dt>
            <dd className="mt-1 flex gap-5">
              <a href={socials.instagram} target="_blank" rel="noopener noreferrer" className="text-fog hover:text-gate">
                Instagram
              </a>
              <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" className="text-fog hover:text-gate">
                LinkedIn
              </a>
            </dd>
          </div>
        </dl>
      </section>

      <section data-reveal className="mt-16 border-t border-strut pt-10">
        <p className="lab-label text-haze">Found a bug on this site?</p>
        <p className="mt-3 max-w-2xl leading-relaxed text-fog/85">
          Email us with the page, what you expected, and a screenshot if you can. The web team reads every report.
        </p>
        <a
          href={`mailto:${socials.email}?subject=Website%20bug`}
          className="mt-5 inline-block rounded-sm border border-strut px-5 py-2.5 font-display text-sm font-bold text-fog transition-colors hover:border-fog"
        >
          Report a bug
        </a>
      </section>
    </main>
  );
}
