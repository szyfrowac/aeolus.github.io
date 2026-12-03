import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CircleAlert, Info, Lightbulb, OctagonAlert, StickyNote } from "lucide-react";
import { markdownComponents } from "@/components/site/markdown";
import type { Segment } from "@/lib/learn";
import { CodeBlock } from "./code-block";
import { MermaidBlock } from "./mermaid-block";

const CALLOUT = {
  tip: { label: "Tip", Icon: Lightbulb, cls: "border-led/60 bg-led/[0.07]", icon: "text-led" },
  info: { label: "Note", Icon: Info, cls: "border-steel/60 bg-steel/[0.07]", icon: "text-steel" },
  note: { label: "Note", Icon: StickyNote, cls: "border-strut bg-hull/60", icon: "text-haze" },
  warning: { label: "Warning", Icon: CircleAlert, cls: "border-gate/60 bg-gate/[0.07]", icon: "text-gate" },
  danger: { label: "Danger", Icon: OctagonAlert, cls: "border-error/60 bg-error/[0.08]", icon: "text-error" },
} as const;

type Hn = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

/** Markdown for tutorial chapters: anchored headings, code blocks with a copy
 * button, Mermaid diagrams. Raw HTML stays escaped, as in the blog. */
function components(line: number, ids: Record<number, string>): Components {
  const heading = (Tag: Hn, cls: string): Components[Hn] => {
    const Heading: Components[Hn] = ({ node, children }) => {
      const id = node?.position ? ids[line + node.position.start.line - 1] : undefined;
      return (
        <Tag id={id} className={`group scroll-mt-24 ${cls}`}>
          {children}
          {id && (
            <a href={`#${id}`} aria-label="Link to this section" className="ml-2 text-haze/0 transition-colors group-hover:text-haze hover:!text-gate">
              #
            </a>
          )}
        </Tag>
      );
    };
    Heading.displayName = `Chapter${Tag}`;
    return Heading;
  };
  return {
    ...markdownComponents,
    h1: heading("h2", "read-h2 mt-14"),
    h2: heading("h2", "read-h2 mt-14"),
    h3: heading("h3", "read-h3 mt-10"),
    h4: heading("h4", "read-h4 mt-8"),
    pre: ({ children }) => <>{children}</>,
    code: ({ className, children }) => {
      const lang = className?.match(/language-([\w+-]+)/)?.[1];
      const text = String(children ?? "");
      const block = Boolean(className) || text.includes("\n");
      if (!block) return <code className="rounded-sm bg-hull px-1.5 py-0.5 font-mono text-[0.88em] text-led [overflow-wrap:break-word]">{children}</code>;
      if (lang === "mermaid") return <MermaidBlock code={text.trimEnd()} />;
      return (
        <CodeBlock lang={lang}>
          <code>{text.replace(/\n$/, "")}</code>
        </CodeBlock>
      );
    },
    a: ({ href, children }) => {
      const external = href?.startsWith("http");
      const empty = !children || (Array.isArray(children) && children.length === 0);
      return (
        <a
          href={href}
          className="text-fog underline decoration-gate underline-offset-4 hover:text-gate"
          {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}
        >
          {empty ? href?.split("/").pop()?.replace(/-/g, " ") : children}
        </a>
      );
    },
  };
}

function Md({ text, line, ids }: { text: string; line: number; ids: Record<number, string> }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components(line, ids)} skipHtml>
      {text}
    </ReactMarkdown>
  );
}

export function ChapterBody({ segments, headingIds }: { segments: Segment[]; headingIds: Record<number, string> }) {
  return (
    <div className="[&>*:first-child]:mt-0">
      {segments.map((s, i) => {
        if (s.kind === "md") return <Md key={i} text={s.text} line={s.line} ids={headingIds} />;
        const c = CALLOUT[s.type];
        return (
          <aside key={i} className={`my-7 rounded-sm border-l-2 px-5 py-4 ${c.cls}`}>
            <p className="lab-label flex items-center gap-2 text-fog/90">
              <c.Icon className={`h-3.5 w-3.5 ${c.icon}`} aria-hidden />
              {s.title ?? c.label}
            </p>
            <div className="[&>*:first-child]:mt-2 [&_li]:text-[1.0625rem] [&_p]:mt-3 [&_p]:text-[1.0625rem]">
              <Md text={s.text} line={s.line} ids={headingIds} />
            </div>
          </aside>
        );
      })}
    </div>
  );
}
