import Link from "next/link";
import Balancer from "react-wrap-balancer";
import { Cpu, Layers, Mail, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { socials } from "@/components/site/nav";

type Tier = {
  name: string;
  accent: string;
  badge: string;
  perks: string;
  slots: { code: string; label: string }[];
  cols: string;
};

const TIERS: Tier[] = [
  {
    name: "Title & Flagship Mission Partners",
    accent: "#f25ad6",
    badge: "Tier 01 · Flagship",
    perks: "Primary airframe & canopy branding at SAE AeroTHON and ATMoS DRL night races, campus workshop sessions, and technical recruitment visibility.",
    cols: "md:grid-cols-2",
    slots: [
      { code: "SLOT-T1", label: "Title Partner Placeholder" },
      { code: "SLOT-T2", label: "Co-Title Partner Placeholder" },
    ],
  },
  {
    name: "Avionics, Compute & Propulsion Partners",
    accent: "#4ee6a6",
    badge: "Tier 02 · Subsystem",
    perks: "In-kind or financial backing for STM32 flight stacks, onboard edge-compute modules, brushless propulsion, LiPo packs, and 3K carbon-fibre composites.",
    cols: "sm:grid-cols-2 md:grid-cols-3",
    slots: [
      { code: "SLOT-A1", label: "Avionics Partner Placeholder" },
      { code: "SLOT-A2", label: "Propulsion Partner Placeholder" },
      { code: "SLOT-A3", label: "Composites Partner Placeholder" },
    ],
  },
  {
    name: "CAD, Simulation & Workshop Support",
    accent: "#59d0ff",
    badge: "Tier 03 · Ecosystem",
    perks: "EDA/CAD licences, CNC & 3D-printing consumables, test equipment, and support for campus-wide student drone workshops.",
    cols: "grid-cols-2 md:grid-cols-4",
    slots: [
      { code: "SLOT-S1", label: "Software Partner Placeholder" },
      { code: "SLOT-S2", label: "Fabrication Placeholder" },
      { code: "SLOT-S3", label: "Instrumentation Placeholder" },
      { code: "SLOT-S4", label: "Community Partner Placeholder" },
    ],
  },
];

function PlaceholderLogo({ code, label, accent }: { code: string; label: string; accent: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-strut bg-hull/45 px-5 py-8 text-center transition-colors hover:border-haze/60">
      <svg width="140" height="44" viewBox="0 0 140 44" aria-hidden className="opacity-85">
        <rect x="1.5" y="1.5" width="137" height="41" rx="6" fill="#0b1120" stroke={accent} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 4" />
        <circle cx="24" cy="22" r="9" fill="none" stroke={accent} strokeWidth="1.8" />
        <circle cx="24" cy="22" r="2.5" fill={accent} />
        <text
          x="78"
          y="26"
          textAnchor="middle"
          fill="#e6eaf2"
          fontSize="11"
          fontWeight="600"
          letterSpacing="1.6"
          style={{ fontFamily: "var(--font-chakra), ui-sans-serif, sans-serif" }}
        >
          {code}
        </text>
      </svg>
      <p className="mt-3 font-display text-xs font-medium uppercase tracking-wider text-haze">{label}</p>
    </div>
  );
}

export default function SponsorsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Sponsors & partners" eyebrow="Back Student Flight" accent="gate">
        Every airframe we take to SAE AeroTHON, every LED gate on our ATMoS night track, and every student workshop is
        built by undergraduates in our F-Block lab. Partner logos below are clearly marked placeholders awaiting
        official sponsor artwork.
      </PageIntro>

      {/* Why partner highlights */}
      <section className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-strut bg-hull/60 p-5">
            <item.icon className="h-5 w-5 text-gate" />
            <h2 className="mt-3 font-display text-lg font-semibold text-fog">{item.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-haze">{item.body}</p>
          </div>
        ))}
      </section>

      {/* Sponsorship Tiers */}
      <section aria-label="Sponsorship tiers" className="mt-20 space-y-16">
        {TIERS.map((tier) => (
          <div key={tier.name} className="border-t border-strut pt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <span className="font-display text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: tier.accent }}>
                  {tier.badge}
                </span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-fog md:text-3xl">
                  <Balancer>{tier.name}</Balancer>
                </h2>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-haze">{tier.perks}</p>

            <div className={`mt-8 grid gap-4 ${tier.cols}`}>
              {tier.slots.map((slot) => (
                <PlaceholderLogo key={slot.code} code={slot.code} label={slot.label} accent={tier.accent} />
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Sponsor Us Contact Block */}
      <section
        id="sponsor-us"
        className="mt-24 rounded-2xl border border-strut bg-gradient-to-br from-hull via-hull to-night p-8 md:p-12"
      >
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-led">Sponsor Us</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-fog md:text-4xl">
              <Balancer>Put your hardware or brand on our next flight line.</Balancer>
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-haze">
              We welcome financial sponsorships, in-kind avionics/propulsion hardware, composite materials, and
              software licences. Email our Nucleus team for our current sponsorship brochure and AeroTHON 2026–27 build
              roadmap.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={`mailto:${socials.email}?subject=Aeolus%20BPHC%20Sponsorship%20Inquiry`}
                className="inline-flex items-center gap-2 rounded bg-gate px-6 py-3 font-display font-semibold text-night transition-colors hover:bg-[#ff7be2]"
              >
                <Mail className="h-4 w-4" />
                Email sponsorship team
              </a>
              <Link
                href="/projects"
                className="rounded border border-strut bg-night/60 px-6 py-3 font-display font-semibold text-fog transition-colors hover:border-fog"
              >
                Inspect our projects
              </Link>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-strut bg-night/70 p-6 text-sm">
            <div>
              <p className="font-display text-xs uppercase tracking-wider text-haze">Direct Contact</p>
              <a
                href={`mailto:${socials.email}`}
                className="mt-1 block break-all font-medium text-fog underline-offset-4 hover:text-gate hover:underline"
              >
                {socials.email}
              </a>
            </div>
            <div className="border-t border-strut pt-4">
              <p className="font-display text-xs uppercase tracking-wider text-haze">Club Leadership</p>
              <p className="mt-1 text-fog">Nucleus Sub-team · Aeolus BPHC</p>
              <Link href="/team" className="mt-1 inline-block text-xs text-gate hover:underline">
                Meet the current board →
              </Link>
            </div>
            <div className="border-t border-strut pt-4">
              <p className="font-display text-xs uppercase tracking-wider text-haze">Workshop Address</p>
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
