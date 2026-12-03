/**
 * Copies the Embedded Linux & Yocto notes (a separate VitePress project) into the
 * Learn section: content/learn/embedded-linux/*.md plus their images in
 * public/learn/embedded-linux/. Safe to re-run after the notes change.
 *   npx tsx scripts/import-embedded-linux-notes.ts [path-to-embedded-linux-notes]
 *
 * While copying it: drops the VitePress front page and the LaTeX-project overview,
 * points image and cross-chapter links at their new addresses, removes links to
 * files on someone's computer, and replaces personal home-folder paths.
 */
import fs from "node:fs";
import path from "node:path";

const src = path.resolve(process.argv[2] ?? path.join(__dirname, "..", "..", "embedded-linux-notes"));
const docs = path.join(src, "docs");
const outDir = path.join(__dirname, "..", "content", "learn", "embedded-linux");
const imgOut = path.join(__dirname, "..", "public", "learn", "embedded-linux");
const BASE = "/learn/embedded-linux";
const SKIP = new Set(["index.md", "overview.md"]);

if (!fs.existsSync(docs)) {
  console.error(`No docs/ folder in ${src}`);
  process.exit(1);
}
fs.rmSync(outDir, { recursive: true, force: true });
fs.rmSync(imgOut, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(imgOut, { recursive: true });

const chapters = new Set(fs.readdirSync(docs).filter((f) => f.endsWith(".md") && !SKIP.has(f)).map((f) => f.replace(/\.md$/, "")));
const images = new Set<string>();

for (const slug of chapters) {
  let md = fs.readFileSync(path.join(docs, `${slug}.md`), "utf8");

  // Links to local files (file:///home/...) become plain code text.
  md = md.replace(/\[([^\]]+)\]\(file:\/\/[^)]*\)/g, "$1");
  // Personal home-folder paths in commands become ~.
  md = md.replace(/\/home\/[A-Za-z0-9._-]+\/(?:[A-Za-z0-9._-]+\/)*?Projects\//g, "~/");
  // Images served from the notes' public/ folder.
  md = md.replace(/(!\[[^\]]*\]\()\/([^)\s]+\.(?:png|jpe?g|gif|svg|webp))/gi, (_m, pre: string, file: string) => {
    images.add(file);
    return `${pre}${BASE}/${file}`;
  });
  // Cross-chapter links: /slug, /slug.md, ./slug.md, each with an optional #anchor.
  md = md.replace(/\]\((?:\.\/|\/)([a-z0-9-]+)(?:\.md)?(#[^)]*)?\)/g, (m, s: string, hash = "") =>
    chapters.has(s) ? `](${BASE}/${s}${hash})` : m
  );

  fs.writeFileSync(path.join(outDir, `${slug}.md`), md);
}

for (const file of images) {
  const from = [path.join(docs, "public", file), path.join(src, "public", file)].find((p) => fs.existsSync(p));
  if (from) fs.copyFileSync(from, path.join(imgOut, path.basename(file)));
  else console.warn(`Image not found: ${file}`);
}

console.log(`Copied ${chapters.size} chapters and ${images.size} images.`);
