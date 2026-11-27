"use client";

import { useState } from "react";
import { PageIntro } from "@/components/site/page-intro";
import { PersonCard } from "@/components/site/person-card";

// --- Team Data ---
const teamMembers = [
  {
    id: "1",
    name: "Bala Phanikar Challa",
    role: "President",
    dept: "Nucleus",
    image: "/bala_phanikar_challa.png", // Replace with actual paths in /public/team/
    socials: { linkedin: "https://www.linkedin.com/in/bala-phanikar-challa/", email: "f20230424@hyderabad.bits-pilani.ac.in" }
  },
  {
    id: "2",
    name: "Rehaan Tahiliani",
    role: "Vice-President",
    dept: "Nucleus",
    image: "/rehaan.png",
    socials: { linkedin: "https://www.linkedin.com/in/rehaan-tahiliani-29111630b/" }
  },
  {
    id: "3",
    name: "Valluru Ishaan",
    role: "Treasurer",
    dept: "Nucleus",
    image: "/ishaan.png",
    socials: { linkedin: "https://www.linkedin.com/in/valluru-ishaan-87b920392/" }
  },
  {
    id: "4",
    name: "Ananya Kulkarni",
    role: "Management Lead",
    dept: "Nucleus",
    image: "/ananyakulkarni.png",
    socials: { linkedin: "#" }
  },
  {
    id: "5",
    name: "Aditya Sinha",
    role: "",
    dept: "Mechanical",
    image: "/aditya_sinha.png",
    socials: { linkedin: "https://www.linkedin.com/in/aditya-sinha-2a861930b/" }
  },
  {
    id: "6",
    name: "Pranavi Shrimali",
    role: "",
    dept: "Mechanical",
    image: "/pranavi_shrimali.png",
    socials: { linkedin: "https://www.linkedin.com/in/pranavi-shrimali-5b0b81349/" }
  },
  {
    id: "7",
    name: "Pavan Agrawal",
    role: "",
    dept: "Avionics",
    image: "/pavan_agrawal.png",
    socials: { linkedin: "https://www.linkedin.com/in/pavan-agrawal-833567311/" }
  },
  {
    id: "8",
    name: "Srijan Nadimpalli",
    role: "",
    dept: "Mechanical",
    image: "/srijan.png",
    socials: { linkedin: "https://www.linkedin.com/in/srijan-nadimpalli-1734203ab/" }
  },
  {
    id: "9",
    name: "Lavanya Agarwal",
    role: "",
    dept: "Mechanical",
    image: "",
    socials: { linkedin: "#" }
  },
  {
    id: "10",
    name: "Kaveesh Chaudhari",
    role: "",
    dept: "Mechanical",
    image: "",
    socials: { linkedin: "#" }
  },
  {
    id: "11",
    name: "Rishit Gotecha",
    role: "",
    dept: "Avionics",
    image: "/rishit.png",
    socials: { linkedin: "https://www.linkedin.com/in/rishit-gotecha-2965802b0/" }
  },
  {
    id: "12",
    name: "Yarnav Tanwar",
    role: "",
    dept: "Avionics",
    image: "",
    socials: { linkedin: "#" }
  },
  {
    id: "13",
    name: "Aayush Bhore",
    role: "",
    dept: "Avionics",
    image: "",
    socials: { linkedin: "#" }
  },
  {
    id: "14",
    name: "Srujan Mishrikotkar",
    role: "",
    dept: "Avionics",
    image: "",
    socials: { linkedin: "#" }
  }
];

export default function TeamPage() {
  const [activeDept, setActiveDept] = useState("All");
  const departments = ["All", "Nucleus", "Mechanical", "Avionics"];
  const filteredTeam = teamMembers.filter((m) => activeDept === "All" || m.dept === activeDept);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="The team">
        The students running Aeolus this year. Nucleus leads the club; Mechanical and Avionics build the aircraft.
      </PageIntro>

      <div role="group" aria-label="Filter by sub-team" className="mt-10 flex flex-wrap gap-2">
        {departments.map((dept) => (
          <button
            key={dept}
            type="button"
            aria-pressed={activeDept === dept}
            onClick={() => setActiveDept(dept)}
            className={`rounded px-4 py-2 font-display text-sm font-medium transition-colors ${
              activeDept === dept ? "bg-fog text-night" : "border border-strut text-haze hover:border-haze hover:text-fog"
            }`}
          >
            {dept}
          </button>
        ))}
      </div>

      <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
        {filteredTeam.map((m) => (
          <PersonCard key={m.id} person={{ name: m.name, role: m.role, group: m.dept, image: m.image, socials: m.socials }} />
        ))}
      </div>
    </main>
  );
}
