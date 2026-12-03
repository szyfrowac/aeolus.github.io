import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * The Learn section. A track is a folder of Markdown chapters in content/learn/<track>/,
 * grouped into ordered parts below. The club handbook is a hand-built page at
 * /learn/handbook and is listed here only so the index can show it.
 */

export type Part = { title: string; chapters: string[] };

export type Track = {
  slug: string;
  title: string;
  kicker: string;
  summary: string;
  /** Set for tracks whose page is hand-built instead of generated from Markdown. */
  href?: string;
  parts: Part[];
  /** Where members can edit the source. */
  source?: string;
};

export const TRACKS: Track[] = [
  {
    slug: "handbook",
    title: "Club handbook",
    kicker: "Start here",
    summary: "How we design frames, wire flight controllers, run ROS 2 and simulation, and stay safe on the bench.",
    href: "/learn/handbook",
    parts: [],
  },
  {
    slug: "embedded-linux",
    title: "Embedded Linux & Yocto",
    kicker: "Onboard compute",
    summary:
      "From bare metal and RTOS to building your own Linux image with Buildroot and Yocto, kernel and device trees, U-Boot, board bring-up and Renode emulation.",
    source: "https://github.com/szyfrowac/embedded-linux-notes",
    parts: [
      { title: "Getting started", chapters: ["prerequisites-and-setup"] },
      {
        title: "Heterogeneous SoCs & avionics",
        chapters: ["polarfire-soc-chipwings-amp-guide", "07-zynq-yocto-dtc-tutorial-guide", "renode-emulation-guide"],
      },
      {
        title: "Architecture & fundamentals",
        chapters: ["01-introduction", "02-paradigms", "03-applications", "device-trees-dts-dtb-dtc", "kernel-customization-and-device-trees"],
      },
      {
        title: "Build systems: Buildroot & Yocto",
        chapters: [
          "04-build-methods",
          "05-buildroot-lab",
          "06-instructor-notes",
          "embedded-linux-yocto-foundations",
          "yocto-architecture-terminology-workflow",
          "yocto-releases-bsp-layers-wic",
        ],
      },
      {
        title: "Recipes, layers & packaging",
        chapters: [
          "bitbake-operators-and-layer-creation",
          "creating-custom-layers-and-recipes",
          "writing-recipes-and-c-apps",
          "custom-image-recipes-and-features",
          "autotools-and-cmake-build-systems",
          "cmake-recipes-and-devshell-debugging",
          "bitbake-tasks-devtool-and-custom-apps",
          "package-splitting-and-installed-vs-shipped",
          "static-and-dynamic-shared-libraries",
          "recipe-dependencies-depends-rdepends",
          "git-repositories-and-source-patching",
          "filespath-splashscreen-and-bbappends",
          "build-logs-debugging-makefiles",
        ],
      },
      {
        title: "Kernel, bootloaders & init",
        chapters: [
          "kernel-configuration-menuconfig",
          "uboot-tftp-nfs-booting",
          "init-systems-and-systemd",
          "busybox-deep-dive",
          "production-optimization-hardening-ota",
          "sdk-generation-package-management-licensing",
        ],
      },
      { title: "Board bring-up", chapters: ["beaglebone-black-hardware-bringup", "raspberry-pi-hardware-bringup"] },
      { title: "Reference", chapters: ["cheat-sheet", "glossary", "troubleshooting-faq"] },
    ],
  },
];

const ROOT = path.join(process.cwd(), "content", "learn");

export function getTrack(slug: string) {
  return TRACKS.find((t) => t.slug === slug && !t.href);
}

/** Markdown tracks only (the handbook has its own page). */
export function markdownTracks() {
  return TRACKS.filter((t) => !t.href);
}

export function trackChapters(track: Track) {
  return track.parts.flatMap((p) => p.chapters);
}

export type Heading = { depth: 2 | 3; text: string; id: string };

export type Chapter = {
  slug: string;
  title: string;
  /** The body without its leading # title. */
  body: string;
  headings: Heading[];
  /** Heading id by body line, for the renderer. */
  headingIds: Record<number, string>;
  minutes: number;
  prev?: { slug: string; title: string };
  next?: { slug: string; title: string };
};

/** Heading text as it reads on the page: no Markdown marks, no emoji. */
export function plainHeading(raw: string) {
  return raw
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\p{Extended_Pictographic}️?/gu, "")
    .trim();
}

export function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-") || "section"
  );
}

/** Gives repeated headings distinct ids, the same way on the server and in the TOC. */
export function makeSlugger() {
  const seen = new Map<string, number>();
  return (text: string) => {
    const base = slugify(text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return n ? `${base}-${n}` : base;
  };
}

function readRaw(track: string, slug: string) {
  const file = path.join(ROOT, track, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
}

function splitTitle(raw: string, slug: string) {
  const m = raw.match(/^\s*#\s+(.+)\s*\n/);
  // Drop the notes' own numbering ("07. ..."): the track numbers chapters itself.
  const title = (m ? plainHeading(m[1]) : slug.replace(/-/g, " ")).replace(/^\d+\.\s+/, "");
  return { title, body: m ? raw.slice(m.index! + m[0].length) : raw };
}

export function chapterTitle(track: string, slug: string) {
  const raw = readRaw(track, slug);
  return raw ? splitTitle(raw, slug).title : slug;
}

/** Every heading outside code fences, keyed by its 1-based line in the body, with
 * the id the page gives it. The renderer looks ids up by line, so the table of
 * contents and the page always agree. */
function scanHeadings(body: string) {
  const ids: Record<number, string> = {};
  const toc: Heading[] = [];
  const slug = makeSlugger();
  let fence = false;
  body.split("\n").forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) {
      fence = !fence;
      return;
    }
    if (fence) return;
    const m = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (!m) return;
    const text = plainHeading(m[2]);
    const id = slug(text);
    ids[i + 1] = id;
    const depth = m[1].length;
    if (depth === 2 || depth === 3) toc.push({ depth, text, id });
  });
  return { ids, toc };
}

export type Segment =
  | { kind: "md"; text: string; line: number }
  | { kind: "callout"; type: "tip" | "info" | "warning" | "danger" | "note"; title?: string; text: string; line: number };

/** Splits out VitePress-style ::: tip/info/warning/danger blocks (outside code fences). */
export function segment(body: string): Segment[] {
  const lines = body.split("\n");
  const out: Segment[] = [];
  let buf: string[] = [];
  let start = 1;
  let fence = false;
  let open: { type: string; title?: string } | null = null;
  const flush = (next: number) => {
    const text = buf.join("\n");
    if (open) out.push({ kind: "callout", type: (["tip", "info", "warning", "danger"].includes(open.type) ? open.type : "note") as never, title: open.title, text, line: start });
    else if (text.trim()) out.push({ kind: "md", text, line: start });
    buf = [];
    start = next;
  };
  lines.forEach((line, i) => {
    const n = i + 1;
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (!fence) {
      const opener = line.match(/^:::\s*([a-z]+)\s*(.*)$/);
      if (opener && !open) {
        flush(n + 1);
        open = { type: opener[1], title: opener[2].trim() || undefined };
        return;
      }
      if (/^:::\s*$/.test(line) && open) {
        flush(n + 1);
        open = null;
        return;
      }
    }
    buf.push(line);
  });
  flush(lines.length + 1);
  return out;
}

export function getChapter(track: Track, slug: string): Chapter | null {
  const order = trackChapters(track);
  const i = order.indexOf(slug);
  if (i < 0) return null;
  const raw = readRaw(track.slug, slug);
  if (raw === null) return null;
  const { title, body } = splitTitle(raw, slug);
  const { ids, toc } = scanHeadings(body);
  const words = body.replace(/```[\s\S]*?```/g, " ").split(/\s+/).length;
  const link = (s?: string) => (s ? { slug: s, title: chapterTitle(track.slug, s) } : undefined);
  return {
    slug,
    title,
    body,
    headings: toc,
    headingIds: ids,
    minutes: Math.max(1, Math.round(words / 220)),
    prev: link(order[i - 1]),
    next: link(order[i + 1]),
  };
}
