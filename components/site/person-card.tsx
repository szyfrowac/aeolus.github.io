import { Github, Linkedin, Mail } from "lucide-react";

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
    <article className="group">
      <div className="relative aspect-[4/5] overflow-hidden rounded bg-hull">
        {hasPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={person.image}
            alt={person.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-hull to-strut">
            <span className="font-display text-5xl font-semibold text-haze">{initials(person.name)}</span>
          </div>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold leading-snug text-fog">{person.name}</h3>
          <p className="text-sm text-haze">{[person.role, person.group].filter(Boolean).join(", ")}</p>
        </div>
        <div className="flex shrink-0 gap-3 pt-1 text-haze">
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on LinkedIn`} className="hover:text-gate">
              <Linkedin className="h-4 w-4" />
            </a>
          )}
          {github && (
            <a href={github} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on GitHub`} className="hover:text-gate">
              <Github className="h-4 w-4" />
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} aria-label={`Email ${person.name}`} className="hover:text-gate">
              <Mail className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
