"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Balancer from "react-wrap-balancer";
import { ArrowUpRight, Star } from "lucide-react";
import type { PostMeta } from "@/lib/posts";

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

export function PostsClient({ posts }: { posts: PostMeta[] }) {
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
    <div className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-strut pb-6">
        <div role="group" aria-label="Sort posts" className="flex items-center gap-2">
          <span className="mr-2 font-display text-sm text-haze">Sort by</span>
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
                className={`rounded px-4 py-2 font-display text-sm font-medium transition-colors ${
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
        <p className="text-sm text-haze" aria-live="polite">
          {sorted.length} {sorted.length === 1 ? "entry" : "entries"} · Sorted by{" "}
          {sortBy === "newest" ? "newest" : "featured"}
        </p>
      </div>

      <ol className="mt-6 space-y-6">
        {sorted.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/posts/${post.slug}`}
              className="group block rounded-xl border border-strut bg-hull/60 p-6 transition-colors hover:border-gate/60 hover:bg-hull md:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {post.draft && (
                    <span className="rounded border border-amber-400/50 bg-amber-400/10 px-2.5 py-0.5 font-display text-xs font-semibold uppercase tracking-wider text-amber-300">
                      Sample Draft
                    </span>
                  )}
                  {post.featured && (
                    <span className="inline-flex items-center gap-1 rounded border border-gate/50 bg-gate/10 px-2.5 py-0.5 font-display text-xs font-semibold text-gate">
                      <Star className="h-3 w-3 fill-current" />
                      Featured
                    </span>
                  )}
                  <span className="font-display text-xs text-led">{post.category}</span>
                </div>
                <time dateTime={post.date} className="font-display text-sm tabular-nums text-haze">
                  {formatDisplayDate(post.date)}
                </time>
              </div>

              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-fog group-hover:text-gate md:text-3xl">
                    <Balancer>{post.title}</Balancer>
                  </h2>
                  <p className="mt-2.5 max-w-3xl leading-relaxed text-haze">{post.summary}</p>
                  <p className="mt-4 text-xs text-haze/80">By {post.author}</p>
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
