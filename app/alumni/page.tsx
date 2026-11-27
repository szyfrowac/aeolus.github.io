import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { PersonCard } from "@/components/site/person-card";
import { alumniMembers, type RosterMember } from "@/lib/team";

export default function AlumniPage() {
  const grouped = alumniMembers.reduce<Record<string, RosterMember[]>>((acc, m) => {
    (acc[m.year] ??= []).push(m);
    return acc;
  }, {});
  const years = Object.entries(grouped).sort(([a], [b]) => Number(b) - Number(a));

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Alumni" eyebrow="Past Leadership" accent="led">
        The people who led Aeolus before us, listed by the year they led it. You can also browse every cohort side by
        side on the{" "}
        <Link href="/team" className="text-gate underline-offset-4 hover:underline">
          team page
        </Link>
        .
      </PageIntro>

      {years.map(([year, members]) => (
        <section key={year} className="mt-16 grid gap-8 md:grid-cols-[8rem_1fr]">
          <h2 className="font-display text-3xl font-semibold tabular-nums text-haze md:sticky md:top-24 md:self-start">
            {year}
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
            {members.map((m) => (
              <PersonCard
                key={m.id}
                person={{ name: m.name, role: m.role, group: m.dept, image: m.image, socials: m.socials }}
              />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
