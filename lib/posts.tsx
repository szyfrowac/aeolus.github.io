import fs from "node:fs/promises";
import path from "node:path";
import { compileMDX } from "next-mdx-remote/rsc";

export type PostFrontmatter = {
  title: string;
  date: string;
  author: string;
  category: string;
  featured: boolean;
  draft: boolean;
  summary: string;
};

export type PostMeta = PostFrontmatter & {
  slug: string;
};

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export function formatPostDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

const mdxComponents = {
  h2: (props: React.ComponentPropsWithoutRef<"h2">) => (
    <h2 className="mt-10 font-display text-2xl font-semibold text-fog md:text-3xl" {...props} />
  ),
  h3: (props: React.ComponentPropsWithoutRef<"h3">) => (
    <h3 className="mt-8 font-display text-xl font-semibold text-fog" {...props} />
  ),
  p: (props: React.ComponentPropsWithoutRef<"p">) => (
    <p className="mt-4 leading-relaxed text-fog/85" {...props} />
  ),
  ul: (props: React.ComponentPropsWithoutRef<"ul">) => (
    <ul className="mt-4 list-disc space-y-2 pl-6 text-fog/85" {...props} />
  ),
  ol: (props: React.ComponentPropsWithoutRef<"ol">) => (
    <ol className="mt-4 list-decimal space-y-2 pl-6 text-fog/85" {...props} />
  ),
  li: (props: React.ComponentPropsWithoutRef<"li">) => (
    <li className="leading-relaxed text-haze [&_strong]:text-fog" {...props} />
  ),
  blockquote: (props: React.ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      className="my-6 rounded-r-lg border-l-2 border-gate bg-hull/80 px-5 py-4 text-sm text-fog/90"
      {...props}
    />
  ),
  code: (props: React.ComponentPropsWithoutRef<"code">) => (
    <code className="rounded bg-hull px-1.5 py-0.5 font-mono text-sm text-led" {...props} />
  ),
};

export async function getAllPosts(): Promise<PostMeta[]> {
  const entries = await fs.readdir(POSTS_DIR);
  const mdxFiles = entries.filter((f) => f.endsWith(".mdx"));

  const posts = await Promise.all(
    mdxFiles.map(async (filename) => {
      const slug = filename.replace(/\.mdx$/, "");
      const source = await fs.readFile(path.join(POSTS_DIR, filename), "utf8");
      const { frontmatter } = await compileMDX<PostFrontmatter>({
        source,
        options: { parseFrontmatter: true },
      });
      return {
        slug,
        ...frontmatter,
      };
    })
  );

  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPostBySlug(slug: string) {
  const filePath = path.join(POSTS_DIR, `${slug}.mdx`);
  try {
    const source = await fs.readFile(filePath, "utf8");
    const { content, frontmatter } = await compileMDX<PostFrontmatter>({
      source,
      components: mdxComponents,
      options: { parseFrontmatter: true },
    });
    return { slug, content, frontmatter };
  } catch {
    return null;
  }
}
