import { Github, Linkedin, Mail } from "lucide-react";
import Image from "next/image";
import { skipOptimise } from "@/lib/images";

export type Person = {
  name: string;
  role?: string;
  group?: string;
  image?: string;
  socials?: { linkedin?: string; github?: string; email?: string };
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

const real = (url?: string) => (url && url !== "#" ? url : undefined);

export function PersonCard({ person }: { person: Person }) {
  const linkedin = real(person.socials?.linkedin);
  const github = real(person.socials?.github);
  const email = person.socials?.email;
  const hasPhoto = person.image && person.image !== "/";

  return (
    <article data-reveal className="group">
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm border border-strut bg-hull">
        {hasPhoto ? (
          <Image
            src={person.image!}
            alt={person.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 280px"
            unoptimized={skipOptimise(person.image!)}
            className="object-cover grayscale-[85%] contrast-[1.05] transition-[filter,transform] duration-500 group-hover:scale-[1.03] group-hover:grayscale-0"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-hull to-strut">
            <span className="font-display text-5xl font-extrabold text-haze [font-stretch:120%]">{initials(person.name)}</span>
          </div>
        )}
        {person.group && (
          <span className="lab-label absolute left-2 top-2 rounded-sm bg-night/80 px-1.5 py-0.5 !text-[9.5px] text-fog/80 backdrop-blur-sm">
            {person.group}
          </span>
        )}
        <span aria-hidden className="absolute bottom-0 left-0 h-[2px] w-0 bg-gate transition-all duration-500 group-hover:w-full" />
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold leading-snug text-fog">{person.name}</h2>
          <p className="text-sm text-haze">{[person.role, person.group].filter(Boolean).join(", ")}</p>
        </div>
        <div className="-mr-1.5 -mt-1 flex shrink-0 gap-0.5 text-haze">
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on LinkedIn`} className="inline-flex h-7 w-7 items-center justify-center rounded-sm hover:text-gate">
              <Linkedin className="h-4 w-4" />
            </a>
          )}
          {github && (
            <a href={github} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on GitHub`} className="inline-flex h-7 w-7 items-center justify-center rounded-sm hover:text-gate">
              <Github className="h-4 w-4" />
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} aria-label={`Email ${person.name}`} className="inline-flex h-7 w-7 items-center justify-center rounded-sm hover:text-gate">
              <Mail className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
