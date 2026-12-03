import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { PersonCard } from "@/components/site/person-card";
import type { RosterMember } from "@/lib/team";
import { getTeam } from "@/lib/data";

export const revalidate = 300;

export default async function AlumniPage() {
  const { alumni } = await getTeam();
  const grouped = alumni.reduce<Record<string, RosterMember[]>>((acc, m) => {
    (acc[m.year] ??= []).push(m);
    return acc;
  }, {});
  const years = Object.entries(grouped).sort(([a], [b]) => (parseInt(b, 10) || 0) - (parseInt(a, 10) || 0));

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Alumni" eyebrow="Past leadership" measure="Every board since 2023">
        The people who led Aeolus before us, listed by the year they led it. You can also browse every cohort side by
        side on the{" "}
        <Link href="/team" className="text-gate underline-offset-4 hover:underline">
          team page
        </Link>
        .
      </PageIntro>

      {years.map(([year, members], i) => (
        <section key={year} className={`${i === 0 ? "" : "mt-16 border-t border-strut pt-12"} grid gap-8 md:grid-cols-[8rem_1fr]`}>
          <h2 className="md:sticky md:top-24 md:self-start">
            <span className="lab-label block text-haze">Board of</span>
            <span className="mt-2 block font-mono text-3xl tabular-nums text-fog">{year}</span>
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
