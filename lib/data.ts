import "server-only";
import fs from "node:fs/promises";
import path from "node:path";

import { supabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";
import { projects as bundledProjects, type Project } from "@/lib/projects";
import { alumniMembers, currentTeamMembers, type Dept, type RosterMember } from "@/lib/team";
import { FLIGHT_SITES, type FlightSite } from "@/lib/events";
import { faq as bundledFaq, milestones as bundledMilestones, type Milestone } from "@/lib/content";

/**
 * Every public page reads through here. With Supabase configured the database is
 * the source of truth; without it the site serves the content bundled in lib/.
 * Failures fall back to the bundled content so a database hiccup never blanks a page.
 */

export type Sponsor = {
  id: string;
  name: string;
  tier: "flagship" | "subsystem" | "ecosystem";
  logoUrl?: string;
  url?: string;
  blurb?: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  coverUrl?: string;
  bodyMd: string;
  authorName: string;
  date: string; // ISO date (YYYY-MM-DD)
  featured: boolean;
  draft: boolean; // only ever true for the bundled sample posts
};

export type FaqItem = { q: string; a: string };

const db = () => (supabaseConfigured ? createPublicClient() : null);

async function attempt<T>(label: string, run: () => Promise<T>, fallback: () => T | Promise<T>): Promise<T> {
  if (!supabaseConfigured) return fallback();
  try {
    return await run();
  } catch (err) {
    console.error(`[data] ${label} failed, serving bundled content`, err);
    return fallback();
  }
}

/* ------------------------------- Projects -------------------------------- */

type ProjectRow = {
  slug: string;
  codename: string;
  title: string;
  year: string;
  type: string;
  hero_image: string;
  objective: string;
  summary: string;
  details: string[];
  highlights: string[];
};

const toProject = (r: ProjectRow): Project => ({
  slug: r.slug,
  codename: r.codename,
  title: r.title,
  year: r.year,
  type: r.type,
  heroImage: r.hero_image,
  objective: r.objective,
  summary: r.summary,
  details: r.details ?? [],
  highlights: r.highlights ?? [],
});

export function getProjects(): Promise<Project[]> {
  return attempt(
    "projects",
    async () => {
      const { data, error } = await db()!.from("projects").select("*").order("sort").order("year", { ascending: false });
      if (error) throw error;
      return (data as ProjectRow[]).map(toProject);
    },
    () => bundledProjects
  );
}

export async function getProject(slug: string): Promise<Project | null> {
  const all = await getProjects();
  return all.find((p) => p.slug === slug) ?? null;
}

/* --------------------------------- Team ---------------------------------- */

type TeamRow = {
  id: string;
  name: string;
  role: string;
  dept: Dept;
  cohort: string;
  is_alumni: boolean;
  image: string | null;
  bio: string | null;
  linkedin: string | null;
  github: string | null;
  email: string | null;
};

const toMember = (r: TeamRow): RosterMember => ({
  id: r.id,
  name: r.name,
  role: r.role,
  dept: r.dept,
  year: r.cohort,
  image: r.image ?? undefined,
  bio: r.bio ?? undefined,
  socials: { linkedin: r.linkedin ?? undefined, github: r.github ?? undefined, email: r.email ?? undefined },
});

export function getTeam(): Promise<{ current: RosterMember[]; alumni: RosterMember[] }> {
  return attempt(
    "team",
    async () => {
      const { data, error } = await db()!.from("team_members").select("*").order("sort").order("name");
      if (error) throw error;
      const rows = data as TeamRow[];
      return {
        current: rows.filter((r) => !r.is_alumni).map(toMember),
        alumni: rows.filter((r) => r.is_alumni).map(toMember),
      };
    },
    () => ({ current: currentTeamMembers, alumni: alumniMembers })
  );
}

/* ------------------------- Flight sites & timeline ------------------------ */

type SiteRow = {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  coords_note: string | null;
  years: string;
  tag: string;
  summary: string;
  slides: FlightSite["slides"];
  campus_zone: FlightSite["campusZone"] | null;
};

export function getFlightSites(): Promise<FlightSite[]> {
  return attempt(
    "flight_sites",
    async () => {
      const { data, error } = await db()!.from("flight_sites").select("*").order("sort");
      if (error) throw error;
      const rows = data as SiteRow[];
      return rows.map((r) => ({
        id: r.id,
        name: r.name,
        region: r.region,
        coords: [r.lat, r.lng] as [number, number],
        coordsNote: r.coords_note ?? undefined,
        years: r.years,
        tag: r.tag,
        summary: r.summary,
        slides: Array.isArray(r.slides) ? r.slides : [],
        campusZone: r.campus_zone ?? undefined,
      }));
    },
    () => FLIGHT_SITES
  );
}

type MilestoneRow = {
  year: string;
  title: string;
  body: string;
  tags: string[];
  link_href: string | null;
  link_label: string | null;
  placeholder: boolean;
};

export function getMilestones(): Promise<Milestone[]> {
  return attempt(
    "milestones",
    async () => {
      const { data, error } = await db()!.from("milestones").select("*").order("sort");
      if (error) throw error;
      return (data as MilestoneRow[]).map((r) => ({
        year: r.year,
        title: r.title,
        body: r.body,
        tags: r.tags ?? [],
        placeholder: r.placeholder,
        link: r.link_href ? { href: r.link_href, label: r.link_label || "Read more" } : undefined,
      }));
    },
    () => bundledMilestones
  );
}

/* --------------------------- Sponsors and FAQ ----------------------------- */

export function getSponsors(): Promise<Sponsor[]> {
  return attempt(
    "sponsors",
    async () => {
      const { data, error } = await db()!.from("sponsors").select("*").order("sort");
      if (error) throw error;
      return (data as { id: string; name: string; tier: Sponsor["tier"]; logo_url: string | null; url: string | null; blurb: string | null }[]).map(
        (r) => ({ id: r.id, name: r.name, tier: r.tier, logoUrl: r.logo_url ?? undefined, url: r.url ?? undefined, blurb: r.blurb ?? undefined })
      );
    },
    () => []
  );
}

export function getFaq(): Promise<FaqItem[]> {
  return attempt(
    "faq",
    async () => {
      const { data, error } = await db()!.from("faq").select("question, answer").order("sort");
      if (error) throw error;
      return (data as { question: string; answer: string }[]).map((r) => ({ q: r.question, a: r.answer }));
    },
    () => bundledFaq
  );
}

/* ---------------------------------- Blog ---------------------------------- */

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

/** Minimal frontmatter reader for the bundled sample posts (key: "value" lines). */
function parseFrontmatter(source: string) {
  const m = source.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {} as Record<string, string>, body: source };
  const data: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].trim().replace(/^"(.*)"$/, "$1");
  }
  return { data, body: m[2] };
}

async function bundledPosts(): Promise<BlogPost[]> {
  try {
    const files = (await fs.readdir(POSTS_DIR)).filter((f) => f.endsWith(".mdx") || f.endsWith(".md"));
    const posts = await Promise.all(
      files.map(async (f) => {
        const { data, body } = parseFrontmatter(await fs.readFile(path.join(POSTS_DIR, f), "utf8"));
        return {
          slug: f.replace(/\.mdx?$/, ""),
          title: data.title ?? f,
          summary: data.summary ?? "",
          category: data.category ?? "Build log",
          bodyMd: body.trim(),
          authorName: data.author ?? "Aeolus",
          date: data.date ?? "2025-01-01",
          featured: data.featured === "true",
          draft: data.draft === "true",
        } satisfies BlogPost;
      })
    );
    return posts.sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    return [];
  }
}

type PostRow = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  cover_url: string | null;
  body_md: string;
  author_name: string;
  featured: boolean;
  published_at: string | null;
  created_at: string;
};

const toPost = (r: PostRow): BlogPost => ({
  slug: r.slug,
  title: r.title,
  summary: r.summary,
  category: r.category,
  coverUrl: r.cover_url ?? undefined,
  bodyMd: r.body_md,
  authorName: r.author_name,
  date: (r.published_at ?? r.created_at).slice(0, 10),
  featured: r.featured,
  draft: false,
});

/** Published posts only (row level security also enforces this). */
export function getPublishedPosts(): Promise<BlogPost[]> {
  return attempt(
    "posts",
    async () => {
      const { data, error } = await db()!
        .from("posts")
        .select("slug,title,summary,category,cover_url,body_md,author_name,featured,published_at,created_at")
        .eq("status", "published")
        .order("published_at", { ascending: false });
      if (error) throw error;
      return (data as PostRow[]).map(toPost);
    },
    bundledPosts
  );
}

export async function getPublishedPost(slug: string): Promise<BlogPost | null> {
  return attempt(
    "post",
    async () => {
      const { data, error } = await db()!
        .from("posts")
        .select("slug,title,summary,category,cover_url,body_md,author_name,featured,published_at,created_at")
        .eq("status", "published")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data ? toPost(data as PostRow) : null;
    },
    async () => (await bundledPosts()).find((p) => p.slug === slug) ?? null
  );
}
