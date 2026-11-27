import { PageIntro } from "@/components/site/page-intro";
import { PersonCard } from "@/components/site/person-card";

type AlumniMember = {
  id: string;
  name: string;
  role: string;
  year: string;
  image: string;
  bio: string;
  socials: {
    linkedin?: string;
    github?: string;
    email?: string;
  };
};

const alumniMembers: AlumniMember[] = [
  {
    id: "1",
    name: "Medha Nath",
    role: "President",
    year: "2024",
    image: "/medha.png",
    bio: "Led Aeolus through major competition cycles while mentoring newer batches.",
    socials: { linkedin: "#" },
  },
  {
    id: "2",
    name: "Malhar Rajurkar",
    role: "Vice-President",
    year: "2024",
    image: "/malhar.png",
    bio: "Contributed to systems integration and team operations across core projects.",
    socials: { linkedin: "#" },
  },
  {
    id: "3",
    name: "Bala Phanikar Challa",
    role: "Treasurer",
    year: "2024",
    image: "/phanikar.png",
    bio: "Managed club finance and logistics while supporting technical execution.",
    socials: { linkedin: "#", github: "#" },
  },
  {
    id: "4",
    name: "Aditya Ray Baruah",
    role: "Avionics Lead",
    year: "2024",
    image: "/adiray.png",
    bio: "Built and validated avionics architecture for multiple UAV prototypes.",
    socials: { linkedin: "#" },
  },
  {
    id: "5",
    name: "Aryaman Agarwal",
    role: "Mechanical Lead",
    year: "2024",
    image: "/aryaman.png",
    bio: "Drove mechanical design iterations with a focus on reliability and weight.",
    socials: { linkedin: "#" },
  },
  {
    id: "6",
    name: "Prayush Kansal",
    role: "President",
    year: "2023",
    image: "/prayush.png",
    bio: "Led foundational project tracks and expanded technical participation.",
    socials: { linkedin: "#" },
  },
  {
    id: "7",
    name: "Chaitanya Agarwal",
    role: "Vice President",
    year: "2023",
    image: "/chaitanya.png",
    bio: "Supported strategic planning and coordinated cross-team initiatives.",
    socials: { linkedin: "#" },
  },
  {
    id: "8",
    name: "Krishnendu Mathur",
    role: "Treasurer",
    year: "2023",
    image: "/krishnendu.png",
    bio: "Managed budgeting and procurement for workshop and competition needs.",
    socials: { linkedin: "#" },
  },
  {
    id: "9",
    name: "Siddhartha Mishra",
    role: "Avionics Lead",
    year: "2023",
    image: "/siddhartha.png",
    bio: "Worked on avionics integration and robust electronics deployment.",
    socials: { linkedin: "#" },
  },
  {
    id: "10",
    name: "JCS Krishna",
    role: "Mechanical Lead",
    year: "2023",
    image: "/jcs.png",
    bio: "Contributed to structural design and manufacturing process refinement.",
    socials: { linkedin: "#" },
  },
];

export default function AlumniPage() {
  const grouped = alumniMembers.reduce<Record<string, AlumniMember[]>>((acc, m) => {
    (acc[m.year] ??= []).push(m);
    return acc;
  }, {});
  const years = Object.entries(grouped).sort(([a], [b]) => Number(b) - Number(a));

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Alumni">The people who led Aeolus before us, listed by the year they led it.</PageIntro>

      {years.map(([year, members]) => (
        <section key={year} className="mt-16 grid gap-8 md:grid-cols-[8rem_1fr]">
          <h2 className="font-display text-3xl font-semibold tabular-nums text-haze md:sticky md:top-24 md:self-start">{year}</h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
            {members.map((m) => (
              <PersonCard key={m.id} person={{ name: m.name, role: m.role, image: m.image, socials: m.socials }} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
