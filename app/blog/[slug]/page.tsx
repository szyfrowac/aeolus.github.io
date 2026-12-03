import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Star } from "lucide-react";

import { getPublishedPost, getPublishedPosts } from "@/lib/data";
import { skipOptimise } from "@/lib/images";
import { Markdown } from "@/components/site/markdown";
import { SplitHeadline } from "@/components/site/split-headline";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;
export const dynamicParams = true; // newly published posts render on first visit

export async function generateStaticParams() {
  return (await getPublishedPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPublishedPost((await params).slug);
  if (!post) return { title: "Post not found" };
  return {
    title: `${post.draft ? "[Draft] " : ""}${post.title}`,
    description: post.summary,
    openGraph: { title: post.title, description: post.summary, type: "article", images: post.coverUrl ? [post.coverUrl] : undefined },
  };
}

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getPublishedPost((await params).slug);
  if (!post) notFound();

  return (
    <main className="read-surface mx-auto w-full max-w-4xl px-5 pb-24 md:px-8">
      <header className="relative border-b border-strut pb-10 pt-28 md:pt-36">
        <Link href="/blog" className="lab-label inline-flex items-center gap-2 text-haze hover:text-fog">
          <ArrowLeft className="h-4 w-4" />
          All posts
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          {post.draft && <span className="lab-label rounded-sm border border-dashed border-haze/50 px-2 py-0.5 text-haze">Draft</span>}
          {post.featured && (
            <span className="lab-label inline-flex items-center gap-1 rounded-sm border border-gate/50 px-2 py-0.5 text-gate">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </span>
          )}
          <span className="lab-label text-haze">{post.category}</span>
          <span className="text-haze">·</span>
          <time dateTime={post.date} className="font-mono text-xs tabular-nums text-haze">
            {formatDate(post.date)}
          </time>
        </div>

        <SplitHeadline className="lab-title mt-5 text-3xl md:text-5xl">{post.title}</SplitHeadline>
        {post.summary && (
          <p className="mt-4 max-w-2xl text-lg text-haze">
            <span className="text-balance">{post.summary}</span>
          </p>
        )}
        <p className="lab-label mt-5 text-haze">Written by {post.authorName}</p>
      </header>

      {post.coverUrl && (
        <figure className="relative mt-10 aspect-[16/9] overflow-hidden rounded-sm border border-strut">
          <Image src={post.coverUrl} alt="" fill sizes="(min-width: 896px) 896px, 100vw" className="object-cover" unoptimized={skipOptimise(post.coverUrl)} />
        </figure>
      )}

      <article className="read-column read-serif mx-auto mt-10">
        <Markdown>{post.bodyMd}</Markdown>
      </article>
    </main>
  );
}
