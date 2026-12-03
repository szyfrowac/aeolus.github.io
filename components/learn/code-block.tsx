"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/** A fenced code block with its language and a copy button. */
export function CodeBlock({ lang, children }: { lang?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  async function copy() {
    const text = ref.current?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  }

  return (
    <div className="group relative mt-6 overflow-hidden rounded-sm border border-strut bg-night/80">
      <div className="flex items-center justify-between border-b border-strut px-4 py-1.5">
        <span className="lab-label !text-xs text-haze">{lang ?? "text"}</span>
        <button
          type="button"
          onClick={copy}
          className="lab-label inline-flex items-center gap-1.5 !text-xs text-haze transition-colors hover:text-fog"
          aria-label="Copy code"
        >
          {copied ? <Check className="h-3 w-3 text-led" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre ref={ref} className="overflow-x-auto p-4 font-mono text-[14px] leading-relaxed text-fog/90">
        {children}
      </pre>
    </div>
  );
}
