import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { getProjectBySlug, projects } from "@/lib/projects";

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
    title: project.title,
    description: project.summary,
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
      <div className="relative h-[55vh] min-h-[360px] w-full">
        <Image src={project.heroImage} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/50 to-night/20" />
        <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-4xl px-5 pb-10 md:px-8">
          <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-fog/80 hover:text-fog">
            <ArrowLeft className="h-4 w-4" />
            All projects
          </Link>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-fog md:text-6xl">{project.title}</h1>
          <p className="mt-3 text-fog/80">
            <span className={project.year === "Ongoing" ? "text-led" : ""}>{project.year}</span>
            <span className="mx-3 text-haze">/</span>
            {project.type}
          </p>
        </div>
      </div>

      <article className="mx-auto w-full max-w-4xl px-5 py-16 md:px-8">
        <div className="grid gap-12 md:grid-cols-[2fr_1fr]">
          <div>
            <p className="text-xl leading-relaxed text-fog">{project.summary}</p>
            <div className="mt-8 space-y-5">
              {project.details.map((paragraph) => (
                <p key={paragraph} className="leading-relaxed text-fog/80">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
          <aside>
            <h2 className="font-display text-sm font-semibold text-haze">Highlights</h2>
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
            <span className="block text-sm text-haze">Next project</span>
            <span className="mt-1 block font-display text-2xl font-semibold text-fog group-hover:text-gate">{next.title}</span>
          </span>
          <ArrowRight className="h-6 w-6 text-haze group-hover:text-gate" />
        </Link>
      </article>
    </main>
  );
}
