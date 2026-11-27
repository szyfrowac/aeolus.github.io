export type Dept = "Nucleus" | "Mechanical" | "Avionics";

export type RosterMember = {
  id: string;
  name: string;
  role: string;
  dept: Dept;
  year: "2025–26" | "2024" | "2023";
  image?: string;
  bio?: string;
  socials?: {
    linkedin?: string;
    github?: string;
    email?: string;
  };
};

export const TEAM_YEARS = ["2025–26", "2024", "2023", "2019–2022"] as const;
export type TeamYearTab = (typeof TEAM_YEARS)[number];

export const currentTeamMembers: RosterMember[] = [
  {
    id: "cur-1",
    name: "Bala Phanikar Challa",
    role: "President",
    dept: "Nucleus",
    year: "2025–26",
    image: "/bala_phanikar_challa.png",
    socials: {
      linkedin: "https://www.linkedin.com/in/bala-phanikar-challa/",
      email: "f20230424@hyderabad.bits-pilani.ac.in",
    },
  },
  {
    id: "cur-2",
    name: "Rehaan Tahiliani",
    role: "Vice-President",
    dept: "Nucleus",
    year: "2025–26",
    image: "/rehaan.png",
    socials: { linkedin: "https://www.linkedin.com/in/rehaan-tahiliani-29111630b/" },
  },
  {
    id: "cur-3",
    name: "Valluru Ishaan",
    role: "Treasurer",
    dept: "Nucleus",
    year: "2025–26",
    image: "/ishaan.png",
    socials: { linkedin: "https://www.linkedin.com/in/valluru-ishaan-87b920392/" },
  },
  {
    id: "cur-4",
    name: "Ananya Kulkarni",
    role: "Management Lead",
    dept: "Nucleus",
    year: "2025–26",
    image: "/ananyakulkarni.png",
  },
  {
    id: "cur-5",
    name: "Aditya Sinha",
    role: "",
    dept: "Mechanical",
    year: "2025–26",
    image: "/aditya_sinha.png",
    socials: { linkedin: "https://www.linkedin.com/in/aditya-sinha-2a861930b/" },
  },
  {
    id: "cur-6",
    name: "Pranavi Shrimali",
    role: "",
    dept: "Mechanical",
    year: "2025–26",
    image: "/pranavi_shrimali.png",
    socials: { linkedin: "https://www.linkedin.com/in/pranavi-shrimali-5b0b81349/" },
  },
  {
    id: "cur-7",
    name: "Pavan Agrawal",
    role: "",
    dept: "Avionics",
    year: "2025–26",
    image: "/pavan_agrawal.png",
    socials: { linkedin: "https://www.linkedin.com/in/pavan-agrawal-833567311/" },
  },
  {
    id: "cur-8",
    name: "Srijan Nadimpalli",
    role: "",
    dept: "Mechanical",
    year: "2025–26",
    image: "/srijan.png",
    socials: { linkedin: "https://www.linkedin.com/in/srijan-nadimpalli-1734203ab/" },
  },
  {
    id: "cur-9",
    name: "Lavanya Agarwal",
    role: "",
    dept: "Mechanical",
    year: "2025–26",
  },
  {
    id: "cur-10",
    name: "Kaveesh Chaudhari",
    role: "",
    dept: "Mechanical",
    year: "2025–26",
  },
  {
    id: "cur-11",
    name: "Rishit Gotecha",
    role: "",
    dept: "Avionics",
    year: "2025–26",
    image: "/rishit.png",
    socials: { linkedin: "https://www.linkedin.com/in/rishit-gotecha-2965802b0/" },
  },
  {
    id: "cur-12",
    name: "Yarnav Tanwar",
    role: "",
    dept: "Avionics",
    year: "2025–26",
  },
  {
    id: "cur-13",
    name: "Aayush Bhore",
    role: "",
    dept: "Avionics",
    year: "2025–26",
  },
  {
    id: "cur-14",
    name: "Srujan Mishrikotkar",
    role: "",
    dept: "Avionics",
    year: "2025–26",
  },
];

export const alumniMembers: RosterMember[] = [
  {
    id: "alum-1",
    name: "Medha Nath",
    role: "President",
    dept: "Nucleus",
    year: "2024",
    image: "/medha.png",
    bio: "Led Aeolus through major competition cycles while mentoring newer batches.",
  },
  {
    id: "alum-2",
    name: "Malhar Rajurkar",
    role: "Vice-President",
    dept: "Nucleus",
    year: "2024",
    image: "/malhar.png",
    bio: "Contributed to systems integration and team operations across core projects.",
  },
  {
    id: "alum-3",
    name: "Bala Phanikar Challa",
    role: "Treasurer",
    dept: "Nucleus",
    year: "2024",
    image: "/phanikar.png",
    bio: "Managed club finance and logistics while supporting technical execution.",
    socials: {
      linkedin: "https://www.linkedin.com/in/bala-phanikar-challa/",
      email: "f20230424@hyderabad.bits-pilani.ac.in",
    },
  },
  {
    id: "alum-4",
    name: "Aditya Ray Baruah",
    role: "Avionics Lead",
    dept: "Avionics",
    year: "2024",
    image: "/adiray.png",
    bio: "Built and validated avionics architecture for multiple UAV prototypes.",
  },
  {
    id: "alum-5",
    name: "Aryaman Agarwal",
    role: "Mechanical Lead",
    dept: "Mechanical",
    year: "2024",
    image: "/aryaman.png",
    bio: "Drove mechanical design iterations with a focus on reliability and weight.",
  },
  {
    id: "alum-6",
    name: "Prayush Kansal",
    role: "President",
    dept: "Nucleus",
    year: "2023",
    image: "/prayush.png",
    bio: "Led foundational project tracks and expanded technical participation.",
  },
  {
    id: "alum-7",
    name: "Chaitanya Agarwal",
    role: "Vice President",
    dept: "Nucleus",
    year: "2023",
    image: "/chaitanya.png",
    bio: "Supported strategic planning and coordinated cross-team initiatives.",
  },
  {
    id: "alum-8",
    name: "Krishnendu Mathur",
    role: "Treasurer",
    dept: "Nucleus",
    year: "2023",
    image: "/krishnendu.png",
    bio: "Managed budgeting and procurement for workshop and competition needs.",
  },
  {
    id: "alum-9",
    name: "Siddhartha Mishra",
    role: "Avionics Lead",
    dept: "Avionics",
    year: "2023",
    image: "/siddhartha.png",
    bio: "Worked on avionics integration and robust electronics deployment.",
  },
  {
    id: "alum-10",
    name: "JCS Krishna",
    role: "Mechanical Lead",
    dept: "Mechanical",
    year: "2023",
    image: "/jcs.png",
    bio: "Contributed to structural design and manufacturing process refinement.",
  },
];

export const allRosterMembers: RosterMember[] = [...currentTeamMembers, ...alumniMembers];
