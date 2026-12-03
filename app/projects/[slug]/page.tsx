import Link from "next/link";
import { records } from "@/lib/records";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Crosshair } from "lucide-react";

import { getProject, getProjects } from "@/lib/data";
import { skipOptimise } from "@/lib/images";
import { MissionPatch } from "@/components/site/mission-patch";
import { SplitHeadline } from "@/components/site/split-headline";

export const revalidate = 300;
export const dynamicParams = true;

type ProjectDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    return {
      title: "Project Not Found | Aeolus",
      description: "The requested project could not be found.",
    };
  }

  return {
    title: `${project.title} (${project.codename})`,
    description: project.objective,
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    notFound();
  }

  const sorted = [...(await getProjects())];
  const idx = sorted.findIndex((p) => p.slug === project.slug);
  const next = sorted[(idx + 1) % sorted.length];

  return (
    <main>
      <div className="relative min-h-[440px] w-full overflow-hidden pt-28 md:min-h-[500px] md:pt-36">
        <Image src={project.heroImage} alt="" fill priority sizes="100vw" unoptimized={skipOptimise(project.heroImage)} className="object-cover grayscale-[35%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/80 to-night/50" />
        <span aria-hidden className="reg-mark left-5 top-24 md:left-8 md:top-32" />
        <span aria-hidden className="reg-mark right-5 top-24 md:right-8 md:top-32" />

        <div className="relative mx-auto flex w-full max-w-4xl flex-col justify-end px-5 pb-12 pt-10 md:px-8">
          <Link href="/projects" className="lab-label inline-flex w-fit items-center gap-2 text-fog/80 hover:text-fog">
            <ArrowLeft className="h-4 w-4" />
            All projects
          </Link>

          <div className="mt-6 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <MissionPatch
              slug={project.slug}
              codename={project.codename}
              year={project.year}
              type={project.type}
              size={132}
              className="drop-shadow-[0_12px_28px_rgba(8,9,11,0.85)]"
            />
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-sm border border-strut bg-night/80 px-2.5 py-1 font-mono text-xs tracking-[0.16em] text-fog">
                  <span aria-hidden className="mr-2 inline-block h-1.5 w-1.5 bg-gate align-middle" />
                  MISSION {project.codename}
                </span>
                <span className="font-mono text-sm text-fog/85">
                  <span className={project.year === "Ongoing" ? "text-gate" : ""}>{project.year}</span>
                  <span className="mx-2 text-haze">/</span>
                  {project.type}
                </span>
              </div>
              <SplitHeadline className="lab-title mt-3 text-4xl md:text-6xl">
                {project.title}
              </SplitHeadline>
            </div>
          </div>

          <div className="mt-7 rounded-sm border border-strut bg-hull/85 p-4 backdrop-blur-md md:px-5 md:py-4">
            <div className="flex items-start gap-3">
              <Crosshair className="mt-0.5 h-5 w-5 shrink-0 text-gate" />
              <p className="text-sm leading-relaxed text-fog md:text-base">
                <span className="lab-label mr-2 text-haze">
                  Mission objective:
                </span>
                <span className="text-balance">{project.objective}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <article className="mx-auto w-full max-w-4xl px-5 py-16 md:px-8">
        <div className="grid gap-12 md:grid-cols-[2fr_1fr]">
          <div>
            <p className="text-xl leading-relaxed text-fog">
              <span className="text-balance">{project.summary}</span>
            </p>
            <div className="mt-8 space-y-5">
              {project.details.map((paragraph) => (
                <p key={paragraph} className="leading-relaxed text-fog/80">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
          <aside>
            <h2 className="lab-label text-haze">Highlights</h2>
            <ul className="mt-4 border-t border-strut">
              {project.highlights.map((h, i) => (
                <li key={h} data-reveal className="flex gap-3 border-b border-strut py-3 text-fog">
                  <span className="font-mono text-xs leading-6 text-haze">{String(i + 1).padStart(2, "0")}</span>
                  {h}
                </li>
              ))}
            </ul>
            {records[project.slug] && (
              <section aria-labelledby="record-title" className="mt-10">
                <h2 id="record-title" className="lab-label text-haze">Official record</h2>
                <p className="mt-3 font-display text-lg font-bold text-gate">{records[project.slug].result}</p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-fog/85">
                  {records[project.slug].facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <p className="lab-label mt-4 text-haze">Sources</p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {records[project.slug].sources.map((src) => (
                    <li key={src.href}>
                      <a href={src.href} target="_blank" rel="noopener noreferrer" className="text-fog/85 underline decoration-strut underline-offset-4 hover:text-gate hover:decoration-gate">
                        {src.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>

        <Link
          href={`/projects/${next.slug}`}
          className="group mt-20 flex items-center justify-between border-t border-strut pt-8"
        >
          <span>
            <span className="lab-label block text-haze">Next mission · {next.codename}</span>
            <span className="lab-title mt-2 block text-2xl transition-colors group-hover:text-gate md:text-3xl">
              {next.title}
            </span>
          </span>
          <ArrowRight className="h-6 w-6 text-haze transition-transform group-hover:translate-x-1 group-hover:text-gate" />
        </Link>
      </article>
    </main>
  );
}
