import Link from "next/link";
import { ArrowUpRight, Cpu, FileText, Layers, Mail, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { socials } from "@/components/site/nav";
import { getSponsors, type Sponsor } from "@/lib/data";

type Tier = {
  id: Sponsor["tier"];
  name: string;
  accent: string;
  badge: string;
  perks: string;
  slots: { code: string; label: string }[];
  cols: string;
};

const TIERS: Tier[] = [
  {
    id: "flagship",
    name: "Title & Flagship Mission Partners",
    accent: "var(--color-gate)",
    badge: "Tier 01 · Flagship",
    perks: "Primary airframe & canopy branding at SAE AeroTHON and ATMoS DRL night races, campus workshop sessions, and technical recruitment visibility.",
    cols: "md:grid-cols-2",
    slots: [
      { code: "SLOT-T1", label: "Open · title partner" },
      { code: "SLOT-T2", label: "Open · co-title partner" },
    ],
  },
  {
    id: "subsystem",
    name: "Avionics, Compute & Propulsion Partners",
    accent: "var(--color-led)",
    badge: "Tier 02 · Subsystem",
    perks: "In-kind or financial backing for STM32 flight stacks, onboard edge-compute modules, brushless propulsion, LiPo packs, and 3K carbon-fibre composites.",
    cols: "sm:grid-cols-2 md:grid-cols-3",
    slots: [
      { code: "SLOT-A1", label: "Open · avionics partner" },
      { code: "SLOT-A2", label: "Open · propulsion partner" },
      { code: "SLOT-A3", label: "Open · composites partner" },
    ],
  },
  {
    id: "ecosystem",
    name: "CAD, Simulation & Workshop Support",
    accent: "var(--color-steel)",
    badge: "Tier 03 · Ecosystem",
    perks: "EDA/CAD licences, CNC & 3D-printing consumables, test equipment, and support for campus-wide student drone workshops.",
    cols: "grid-cols-2 md:grid-cols-4",
    slots: [
      { code: "SLOT-S1", label: "Open · software partner" },
      { code: "SLOT-S2", label: "Open · fabrication" },
      { code: "SLOT-S3", label: "Open · instrumentation" },
      { code: "SLOT-S4", label: "Open · community partner" },
    ],
  },
];

function PlaceholderLogo({ code, label, accent }: { code: string; label: string; accent: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-strut bg-hull/45 px-5 py-8 text-center transition-colors hover:border-haze/60">
      <svg width="140" height="44" viewBox="0 0 140 44" aria-hidden className="opacity-85">
        <rect x="1.5" y="1.5" width="137" height="41" rx="6" className="fill-night" style={{ stroke: accent }} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 4" />
        <circle cx="24" cy="22" r="9" fill="none" style={{ stroke: accent }} strokeWidth="1.8" />
        <circle cx="24" cy="22" r="2.5" style={{ fill: accent }} />
        <text
          x="78"
          y="26"
          textAnchor="middle"
          className="fill-fog"
          fontSize="11"
          fontWeight="600"
          letterSpacing="1.6"
          style={{ fontFamily: "var(--font-plex-mono), ui-monospace, monospace" }}
        >
          {code}
        </text>
      </svg>
      <p className="mt-3 lab-label text-haze">{label}</p>
    </div>
  );
}

function SponsorCard({ sponsor, accent }: { sponsor: Sponsor; accent: string }) {
  const inner = (
    <>
      <div className="flex h-16 w-full items-center justify-center">
        {sponsor.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={sponsor.logoUrl} alt={sponsor.name} loading="lazy" className="max-h-16 max-w-[80%] object-contain" />
        ) : (
          <span className="font-display text-xl font-extrabold uppercase text-fog [font-stretch:115%]">{sponsor.name}</span>
        )}
      </div>
      <p className="mt-4 font-display text-sm font-bold text-fog">{sponsor.name}</p>
      {sponsor.blurb && <p className="mt-1 text-xs leading-relaxed text-haze">{sponsor.blurb}</p>}
    </>
  );
  const cls = "lab-card flex flex-col items-center justify-center px-5 py-8 text-center";
  return sponsor.url ? (
    <a href={sponsor.url} target="_blank" rel="noopener noreferrer" className={cls} style={{ borderTopColor: accent }}>
      {inner}
    </a>
  ) : (
    <div className={cls} style={{ borderTopColor: accent }}>{inner}</div>
  );
}

export const revalidate = 300;

export default async function SponsorsPage() {
  const sponsors = await getSponsors();
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Sponsors & partners" eyebrow="Back student flight" measure="3 tiers · slots open">
        Every airframe we take to SAE AeroTHON, every LED gate on the ATMoS night track, and every workshop is built by
        undergraduates in our F-Block lab. Your support goes straight into hardware, and your name flies with it.
      </PageIntro>

      {/* Why partner highlights */}
      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Wrench,
            title: "90+ active builders",
            body: "Students across Mechanical, Avionics, and Nucleus designing and flying year-round.",
          },
          {
            icon: ShieldCheck,
            title: "National competitions",
            body: "Multi-year campaigns at SAE AeroTHON, ISDC, QUARK, and VLSID 2026 research.",
          },
          {
            icon: Layers,
            title: "Campus flagship events",
            body: "350 m+ illuminated night FPV tracks during ATMoS and hands-on TechWeek workshops.",
          },
          {
            icon: Cpu,
            title: "Hardware in the loop",
            body: "Direct testing of carbon structures, STM32 stacks, ELRS radios, and onboard compute.",
          },
        ].map((item, i) => (
          <div key={item.title} data-reveal style={{ "--reveal-delay": `${i * 0.07}s` } as React.CSSProperties} className="lab-card p-5">
            <item.icon className="h-5 w-5 text-haze" />
            <h2 className="mt-4 font-display text-lg font-bold text-fog">{item.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-haze">{item.body}</p>
          </div>
        ))}
      </section>

      {/* Proof of work */}
      <section aria-label="Our record" className="mt-10 grid gap-px overflow-hidden rounded-sm border border-strut bg-strut sm:grid-cols-3">
        {[
          { href: "/achievements", label: "Competition record", body: "Every campaign since ISDC 2019" },
          { href: "/fleet", label: "The fleet", body: "Aircraft your support would fly on" },
          { href: "/events", label: "Events & workshops", body: "Where your name is seen on campus" },
        ].map((l) => (
          <Link key={l.href} href={l.href} className="group flex items-center justify-between gap-4 bg-night/90 p-5 transition-colors hover:bg-hull">
            <span>
              <span className="block font-display font-bold text-fog">{l.label}</span>
              <span className="mt-0.5 block text-xs text-haze">{l.body}</span>
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-haze transition-colors group-hover:text-gate" />
          </Link>
        ))}
      </section>

      {/* Partners over the years: only once there are any to show */}
      {sponsors.length > 0 && (
        <section aria-labelledby="partners-title" className="mt-16">
          <h2 id="partners-title" className="lab-label text-haze">
            Partners over the years
          </h2>
          <ul className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-6">
            {sponsors.map((sp) => (
              <li key={sp.id} className="opacity-80 grayscale transition hover:opacity-100 hover:grayscale-0">
                {sp.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={sp.logoUrl} alt={sp.name} loading="lazy" className="h-10 w-auto object-contain" />
                ) : (
                  <span className="font-display text-lg font-extrabold uppercase text-fog">{sp.name}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Sponsorship Tiers */}
      <section aria-label="Sponsorship tiers" className="mt-20 space-y-16">
        {TIERS.map((tier) => (
          <div key={tier.name} data-reveal className="border-t border-strut pt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <span className="lab-label flex items-center gap-2 text-haze">
                  <span aria-hidden className="inline-block h-2 w-2" style={{ background: tier.accent }} />
                  {tier.badge}
                </span>
                <h2 className="lab-title mt-3 text-2xl md:text-3xl">
                  <span className="text-balance">{tier.name}</span>
                </h2>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-haze">{tier.perks}</p>

            <div className={`mt-8 grid gap-4 ${tier.cols}`}>
              {sponsors
                .filter((sp) => sp.tier === tier.id)
                .map((sp) => (
                  <SponsorCard key={sp.id} sponsor={sp} accent={tier.accent} />
                ))}
              {/* Open slots fill the rest of the row. */}
              {tier.slots.slice(sponsors.filter((sp) => sp.tier === tier.id).length).map((slot) => (
                <PlaceholderLogo key={slot.code} code={slot.code} label={slot.label} accent={tier.accent} />
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Sponsor Us Contact Block */}
      <section
        id="sponsor-us"
        className="lab-card mt-24 p-8 md:p-12"
      >
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <p className="lab-label text-haze">Sponsor us</p>
            <h2 className="lab-title mt-3 text-3xl md:text-4xl">
              <span className="text-balance">Put your hardware or brand on our next flight line.</span>
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-haze">
              We welcome financial sponsorships, in-kind avionics/propulsion hardware, composite materials, and
              software licences. Email our Nucleus team for our current sponsorship brochure and AeroTHON 2026–27 build
              roadmap.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={`mailto:${socials.email}?subject=Aeolus%20BPHC%20Sponsorship%20Inquiry`}
                className="inline-flex items-center gap-2 rounded-sm bg-gate px-6 py-3 font-display font-bold text-night transition-colors hover:bg-gate-hot"
              >
                <Mail className="h-4 w-4" />
                Email sponsorship team
              </a>
              <a
                href={`mailto:${socials.email}?subject=Aeolus%20BPHC%20sponsorship%20prospectus%20request`}
                className="inline-flex items-center gap-2 rounded-sm border border-strut bg-night/60 px-6 py-3 font-display font-bold text-fog transition-colors hover:border-fog"
              >
                <FileText className="h-4 w-4" />
                Request the prospectus
              </a>
            </div>
          </div>

          <div className="space-y-4 rounded-sm border border-strut bg-night/70 p-6 text-sm">
            <div>
              <p className="lab-label text-haze">Direct Contact</p>
              <a
                href={`mailto:${socials.email}`}
                className="mt-1 block break-all font-medium text-fog underline-offset-4 hover:text-gate hover:underline"
              >
                {socials.email}
              </a>
            </div>
            <div className="border-t border-strut pt-4">
              <p className="lab-label text-haze">Club Leadership</p>
              <p className="mt-1 text-fog">Nucleus Sub-team · Aeolus BPHC</p>
              <Link href="/team" className="mt-1 inline-block text-xs text-gate hover:underline">
                Meet the current board →
              </Link>
            </div>
            <div className="border-t border-strut pt-4">
              <p className="lab-label text-haze">Workshop Address</p>
              <p className="mt-1 flex items-start gap-2 text-haze">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gate" />
                <span>F-Block Workshop, BITS Pilani, Hyderabad Campus, Jawahar Nagar, Shameerpet, Telangana</span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
