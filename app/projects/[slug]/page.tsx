import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Balancer from "react-wrap-balancer";
import { ArrowLeft, ArrowRight, Crosshair } from "lucide-react";

import { getProjectBySlug, projects } from "@/lib/projects";
import { MissionPatch } from "@/components/site/mission-patch";
import { SplitHeadline } from "@/components/site/split-headline";

type ProjectDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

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
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const sorted = [...projects];
  const idx = sorted.findIndex((p) => p.slug === project.slug);
  const next = sorted[(idx + 1) % sorted.length];

  return (
    <main>
      <div className="relative min-h-[440px] w-full overflow-hidden pt-28 md:min-h-[500px] md:pt-36">
        <Image src={project.heroImage} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/75 to-night/45" />

        <div className="relative mx-auto flex w-full max-w-4xl flex-col justify-end px-5 pb-12 pt-10 md:px-8">
          <Link href="/projects" className="inline-flex w-fit items-center gap-2 text-sm text-fog/80 hover:text-fog">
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
              className="drop-shadow-[0_12px_28px_rgba(11,17,32,0.85)]"
            />
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded border border-gate/60 bg-night/80 px-2.5 py-1 font-display text-xs font-semibold tracking-[0.16em] text-gate">
                  MISSION {project.codename}
                </span>
                <span className="font-display text-sm text-fog/85">
                  <span className={project.year === "Ongoing" ? "text-led" : ""}>{project.year}</span>
                  <span className="mx-2 text-haze">/</span>
                  {project.type}
                </span>
              </div>
              <SplitHeadline className="mt-3 font-display text-4xl font-bold tracking-tight text-fog md:text-6xl">
                {project.title}
              </SplitHeadline>
            </div>
          </div>

          <div className="mt-7 rounded-lg border border-strut bg-hull/85 p-4 backdrop-blur-md md:px-5 md:py-4">
            <div className="flex items-start gap-3">
              <Crosshair className="mt-0.5 h-5 w-5 shrink-0 text-led" />
              <p className="text-sm leading-relaxed text-fog md:text-base">
                <span className="mr-2 font-display text-xs font-semibold uppercase tracking-wider text-led">
                  Mission objective:
                </span>
                <Balancer>{project.objective}</Balancer>
              </p>
            </div>
          </div>
        </div>
      </div>

      <article className="mx-auto w-full max-w-4xl px-5 py-16 md:px-8">
        <div className="grid gap-12 md:grid-cols-[2fr_1fr]">
          <div>
            <p className="text-xl leading-relaxed text-fog">
              <Balancer>{project.summary}</Balancer>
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
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-haze">Highlights</h2>
            <ul className="mt-4 border-t border-strut">
              {project.highlights.map((h) => (
                <li key={h} className="border-b border-strut py-3 text-fog">
                  {h}
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <Link
          href={`/projects/${next.slug}`}
          className="group mt-20 flex items-center justify-between border-t border-strut pt-8"
        >
          <span>
            <span className="block text-sm text-haze">Next mission · {next.codename}</span>
            <span className="mt-1 block font-display text-2xl font-semibold text-fog group-hover:text-gate">
              {next.title}
            </span>
          </span>
          <ArrowRight className="h-6 w-6 text-haze group-hover:text-gate" />
        </Link>
      </article>
    </main>
  );
}
