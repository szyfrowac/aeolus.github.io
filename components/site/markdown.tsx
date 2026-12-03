import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders member-written Markdown. Raw HTML is not allowed (react-markdown
 * escapes it by default), so a post cannot inject scripts or styles. */
export const markdownComponents: Components = {
  h1: (p) => <h2 className="read-h2 mt-14" {...p} />,
  h2: (p) => <h2 className="read-h2 mt-14" {...p} />,
  h3: (p) => <h3 className="read-h3 mt-10" {...p} />,
  h4: (p) => <h4 className="read-h4 mt-8" {...p} />,
  p: (p) => <p className="mt-6 text-[1.1875rem] leading-[1.72] text-fog/90" {...p} />,
  ul: (p) => <ul className="mt-6 list-disc space-y-3 pl-6 text-[1.1875rem] leading-[1.68] text-fog/90 marker:text-haze" {...p} />,
  ol: (p) => <ol className="mt-6 list-decimal space-y-3 pl-7 text-[1.1875rem] leading-[1.68] text-fog/90 marker:font-mono marker:text-[0.95rem] marker:text-haze" {...p} />,
  li: (p) => <li className="leading-relaxed [&_strong]:text-fog" {...p} />,
  blockquote: (p) => <blockquote className="my-7 border-l-2 border-gate bg-hull/70 px-5 py-4 text-fog/90 [&>p]:mt-0" {...p} />,
  a: ({ href, ...p }) => {
    const external = href?.startsWith("http");
    return <a href={href} className="text-fog underline decoration-gate underline-offset-4 hover:text-gate" {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})} {...p} />;
  },
  code: ({ className, ...p }) =>
    className ? <code className={`${className} font-mono text-sm`} {...p} /> : <code className="rounded-sm bg-hull px-1.5 py-0.5 font-mono text-[0.9em] text-led" {...p} />,
  pre: (p) => <pre className="mt-6 overflow-x-auto rounded-sm border border-strut bg-night/80 p-4 font-mono text-sm leading-relaxed text-fog/90" {...p} />,
  hr: () => <hr className="my-10 border-strut" />,
  // eslint-disable-next-line @next/next/no-img-element
  img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" className="mt-6 w-full rounded-sm border border-strut" />,
  table: (p) => (
    <div className="mt-6 overflow-x-auto font-body">
      <table className="w-full border-collapse text-left text-sm" {...p} />
    </div>
  ),
  th: (p) => <th className="border-b border-strut py-3 pr-4 text-left font-display text-[0.95rem] font-semibold text-fog" {...p} />,
  td: (p) => <td className="border-b border-strut/60 py-3 pr-4 align-top text-base leading-relaxed text-fog/90" {...p} />,
};

export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents} skipHtml>
      {children}
    </ReactMarkdown>
  );
}
