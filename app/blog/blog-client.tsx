"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Balancer from "react-wrap-balancer";
import { ArrowUpRight, Star } from "lucide-react";
import type { BlogPost } from "@/lib/data";

type SortMode = "newest" | "featured";

function formatDisplayDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function BlogClient({ posts }: { posts: Omit<BlogPost, "bodyMd">[] }) {
  const [sortBy, setSortBy] = useState<SortMode>("newest");

  const sorted = useMemo(() => {
    const list = [...posts];
    if (sortBy === "featured") {
      return list.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });
    }
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [posts, sortBy]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-strut pb-6">
        <div role="group" aria-label="Sort posts" className="flex items-center gap-2">
          <span className="lab-label mr-2 text-haze">Sort by</span>
          {(
            [
              { id: "newest", label: "Newest first" },
              { id: "featured", label: "Featured first" },
            ] as const
          ).map((opt) => {
            const active = sortBy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSortBy(opt.id)}
                className={`rounded-sm px-4 py-2 font-mono text-[13px] transition-colors ${
                  active
                    ? "bg-fog text-night"
                    : "border border-strut text-haze hover:border-haze hover:text-fog"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className="lab-label text-haze" aria-live="polite">
          {sorted.length} {sorted.length === 1 ? "entry" : "entries"} · Sorted by{" "}
          {sortBy === "newest" ? "newest" : "featured"}
        </p>
      </div>

      {sorted.length === 0 && (
        <p className="py-16 text-center text-haze">No posts yet. The first build log is on its way.</p>
      )}

      <ol className="mt-6 space-y-6">
        {sorted.map((post) => (
          <li key={post.slug} data-reveal>
            <Link
              href={`/blog/${post.slug}`}
              className="lab-card group block p-6 md:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {post.draft && (
                    <span className="lab-label rounded-sm border border-dashed border-haze/50 px-2 py-0.5 text-haze">Draft</span>
                  )}
                  {post.featured && (
                    <span className="lab-label inline-flex items-center gap-1 rounded-sm border border-gate/50 px-2 py-0.5 text-gate">
                      <Star className="h-3 w-3 fill-current" />
                      Featured
                    </span>
                  )}
                  <span className="lab-label text-haze">{post.category}</span>
                </div>
                <time dateTime={post.date} className="font-mono text-sm tabular-nums text-haze">
                  {formatDisplayDate(post.date)}
                </time>
              </div>

              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-fog transition-colors group-hover:text-white md:text-3xl">
                    <Balancer>{post.title}</Balancer>
                  </h2>
                  <p className="mt-2.5 max-w-3xl leading-relaxed text-haze">{post.summary}</p>
                  <p className="mt-4 text-xs text-haze/80">By {post.authorName}</p>
                </div>
                <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-haze transition-colors group-hover:text-gate" />
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
