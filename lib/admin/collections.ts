/**
 * The club content editors manage from /admin. Each collection describes its
 * table, its fields and which public pages to refresh after a change. One
 * generic list, form and save action are built from these descriptions.
 */

export type FieldKind = "text" | "textarea" | "slug" | "list" | "image" | "select" | "number" | "checkbox" | "slides";

export type Field = {
  name: string; // column name
  label: string;
  kind: FieldKind;
  required?: boolean;
  hint?: string;
  options?: readonly string[];
  placeholder?: string;
  /** Only editable when creating (primary keys typed by people). */
  createOnly?: boolean;
  step?: string;
};

export type Collection = {
  id: string; // URL segment under /admin
  table: string;
  key: string; // primary key column
  keyIsGenerated: boolean; // uuid made by the database
  label: string;
  singular: string;
  blurb: string;
  titleField: string;
  subtitleFields: string[];
  order: { column: string; ascending?: boolean }[];
  fields: Field[];
  revalidate: string[]; // public paths to refresh; "[key]" is replaced with the record key
};

export const COLLECTIONS: Collection[] = [
  {
    id: "projects",
    table: "projects",
    key: "slug",
    keyIsGenerated: false,
    label: "Projects",
    singular: "project",
    blurb: "Competition builds, research tracks and workshops on the Projects pages.",
    titleField: "title",
    subtitleFields: ["codename", "year", "type"],
    order: [{ column: "sort" }, { column: "year", ascending: false }],
    revalidate: ["/", "/projects", "/projects/[key]"],
    fields: [
      { name: "title", label: "Title", kind: "text", required: true, placeholder: "SAE AeroTHON 2026" },
      { name: "slug", label: "Web address", kind: "slug", required: true, createOnly: true, hint: "Lowercase words joined by dashes. Becomes /projects/your-slug and cannot change later." },
      { name: "codename", label: "Codename", kind: "text", required: true, placeholder: "AEROTHON-IV" },
      { name: "year", label: "Year", kind: "text", required: true, hint: "A year like 2026, or Ongoing." },
      { name: "type", label: "Type", kind: "select", required: true, options: ["Competition", "Internal Research", "Internal Development", "Internal Infrastructure", "Workshop"] },
      { name: "hero_image", label: "Header image", kind: "image", required: true },
      { name: "objective", label: "Mission objective", kind: "textarea", required: true },
      { name: "summary", label: "Summary", kind: "textarea", required: true, hint: "One or two sentences shown at the top of the page." },
      { name: "details", label: "Write-up", kind: "list", hint: "One paragraph per line." },
      { name: "highlights", label: "Highlights", kind: "list", hint: "One highlight per line." },
      { name: "sort", label: "Order", kind: "number", hint: "Lower numbers show first. Leave 0 to sort by year." },
    ],
  },
  {
    id: "team",
    table: "team_members",
    key: "id",
    keyIsGenerated: true,
    label: "Team & alumni",
    singular: "person",
    blurb: "Everyone on the Team and Alumni pages, by year.",
    titleField: "name",
    subtitleFields: ["role", "dept", "cohort"],
    order: [{ column: "is_alumni" }, { column: "cohort", ascending: false }, { column: "sort" }, { column: "name" }],
    revalidate: ["/team", "/alumni"],
    fields: [
      { name: "name", label: "Full name", kind: "text", required: true },
      { name: "role", label: "Role", kind: "text", required: true, placeholder: "Avionics Lead" },
      { name: "dept", label: "Sub-team", kind: "select", required: true, options: ["Nucleus", "Mechanical", "Avionics"] },
      { name: "cohort", label: "Year", kind: "text", required: true, placeholder: "2025–26", hint: "The year tab they appear under, like 2025–26 or 2024." },
      { name: "is_alumni", label: "Alumni (show on the Alumni page)", kind: "checkbox" },
      { name: "image", label: "Photo", kind: "image", hint: "A portrait works best (4:5)." },
      { name: "bio", label: "Short bio", kind: "textarea" },
      { name: "linkedin", label: "LinkedIn URL", kind: "text" },
      { name: "github", label: "GitHub URL", kind: "text" },
      { name: "email", label: "Public email", kind: "text" },
      { name: "sort", label: "Order", kind: "number", hint: "Lower numbers show first within a year." },
    ],
  },
  {
    id: "timeline",
    table: "milestones",
    key: "id",
    keyIsGenerated: true,
    label: "Timeline",
    singular: "milestone",
    blurb: "The season-by-season history on the About page.",
    titleField: "title",
    subtitleFields: ["year"],
    order: [{ column: "sort" }],
    revalidate: ["/about"],
    fields: [
      { name: "year", label: "Year or season", kind: "text", required: true, placeholder: "2026–27" },
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "body", label: "What happened", kind: "textarea", required: true },
      { name: "tags", label: "Tags", kind: "list", hint: "One per line, for example SAE AeroTHON 2026." },
      { name: "link_href", label: "Link", kind: "text", placeholder: "/projects/sae-aerothon-2026" },
      { name: "link_label", label: "Link text", kind: "text" },
      { name: "placeholder", label: "Still being researched (shows as a dashed card)", kind: "checkbox" },
      { name: "sort", label: "Order", kind: "number", hint: "Lower numbers show first (oldest at the top)." },
    ],
  },
  {
    id: "events",
    table: "flight_sites",
    key: "id",
    keyIsGenerated: false,
    label: "Events & gallery",
    singular: "event site",
    blurb: "Pins on the About page globe, each with its photo gallery.",
    titleField: "name",
    subtitleFields: ["tag", "years"],
    order: [{ column: "sort" }],
    revalidate: ["/about"],
    fields: [
      { name: "name", label: "Name", kind: "text", required: true, placeholder: "ATMoS Night FPV Track" },
      { name: "id", label: "Short id", kind: "slug", required: true, createOnly: true, hint: "Lowercase words joined by dashes, like bphc-atmos." },
      { name: "region", label: "Place", kind: "text", required: true },
      { name: "lat", label: "Latitude", kind: "number", required: true, step: "any" },
      { name: "lng", label: "Longitude", kind: "number", required: true, step: "any" },
      { name: "coords_note", label: "Location note", kind: "text", hint: "For example: Approximate pin." },
      { name: "years", label: "Years", kind: "text", placeholder: "2022–2025" },
      { name: "tag", label: "Tag line", kind: "text", placeholder: "DRL ’22–’24 · ATMoS ’25" },
      { name: "summary", label: "Summary", kind: "textarea", required: true },
      { name: "slides", label: "Gallery photos", kind: "slides" },
      { name: "sort", label: "Order", kind: "number" },
    ],
  },
  {
    id: "sponsors",
    table: "sponsors",
    key: "id",
    keyIsGenerated: true,
    label: "Sponsors",
    singular: "sponsor",
    blurb: "Partners shown in their tier on the Sponsors page.",
    titleField: "name",
    subtitleFields: ["tier"],
    order: [{ column: "tier" }, { column: "sort" }],
    revalidate: ["/sponsors"],
    fields: [
      { name: "name", label: "Company or partner", kind: "text", required: true },
      { name: "tier", label: "Tier", kind: "select", required: true, options: ["flagship", "subsystem", "ecosystem"], hint: "Flagship: title partners. Subsystem: avionics, compute, propulsion. Ecosystem: software, fabrication, community." },
      { name: "logo_url", label: "Logo", kind: "image", hint: "A transparent PNG or SVG-like logo works best." },
      { name: "url", label: "Website", kind: "text" },
      { name: "blurb", label: "What they support", kind: "textarea" },
      { name: "sort", label: "Order", kind: "number" },
    ],
  },
  {
    id: "faq",
    table: "faq",
    key: "id",
    keyIsGenerated: true,
    label: "FAQ",
    singular: "question",
    blurb: "Questions and answers on the homepage.",
    titleField: "question",
    subtitleFields: [],
    order: [{ column: "sort" }],
    revalidate: ["/"],
    fields: [
      { name: "question", label: "Question", kind: "text", required: true },
      { name: "answer", label: "Answer", kind: "textarea", required: true },
      { name: "sort", label: "Order", kind: "number" },
    ],
  },
];

export const getCollection = (id: string) => COLLECTIONS.find((c) => c.id === id);

export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export type Slide = { caption: string; year: string; src?: string; placeholderNote?: string };
