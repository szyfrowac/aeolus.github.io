import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { themes } from "@/components/themes/catalog";

export default function ThemesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Theme lab" eyebrow="Interactive Prototypes">
        Six directions for the Aeolus site, each a working prototype. Open one, try it on your phone too, and pick what
        feels like the club.
      </PageIntro>

      <ul className="mt-12 border-t border-strut">
        {themes.map((t) => (
          <li key={t.slug} className="border-b border-strut">
            <Link href={t.href} className="group grid gap-6 py-10 md:grid-cols-[1fr_1.3fr] md:gap-12 md:px-3">
              <div>
                <h2 className="font-display text-3xl font-semibold text-fog group-hover:text-gate">{t.name}</h2>
                <div className="mt-4 flex h-10 overflow-hidden rounded">
                  {t.swatches.map((c) => (
                    <span key={c} className="flex-1" style={{ background: c }} title={c} />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-lg leading-relaxed text-fog">{t.pitch}</p>
                <p className="mt-2 text-haze">{t.mood}</p>
                <dl className="mt-5 grid grid-cols-[6rem_1fr] gap-y-1 text-sm">
                  <dt className="text-haze">Type</dt>
                  <dd className="text-fog">{t.type}</dd>
                  <dt className="text-haze">Built with</dt>
                  <dd className="text-fog">{t.tech.join(", ")}</dd>
                </dl>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
