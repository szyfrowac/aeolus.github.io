import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Balancer from "react-wrap-balancer";
import { ArrowLeft, Star } from "lucide-react";

import { formatPostDate, getAllPosts, getPostBySlug } from "@/lib/posts";
import { SplitHeadline } from "@/components/site/split-headline";
import { ShaderBackdrop } from "@/components/site/shader-backdrop";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post Not Found" };
  return {
    title: `${post.frontmatter.draft ? "[Draft] " : ""}${post.frontmatter.title}`,
    description: post.frontmatter.summary,
  };
}

export default async function PostDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const { frontmatter, content } = post;

  return (
    <main className="mx-auto w-full max-w-4xl px-5 pb-24 md:px-8">
      <header className="relative -mx-5 overflow-hidden border-b border-strut px-5 pb-10 pt-32 md:-mx-8 md:px-8 md:pt-40">
        <ShaderBackdrop accent="cyan" />
        <div className="relative">
          <Link href="/posts" className="inline-flex items-center gap-2 text-sm text-haze hover:text-fog">
            <ArrowLeft className="h-4 w-4" />
            All posts
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {frontmatter.draft && (
              <span className="rounded border border-amber-400/50 bg-amber-400/10 px-2.5 py-0.5 font-display text-xs font-semibold uppercase tracking-wider text-amber-300">
                Sample Draft
              </span>
            )}
            {frontmatter.featured && (
              <span className="inline-flex items-center gap-1 rounded border border-gate/50 bg-gate/10 px-2.5 py-0.5 font-display text-xs font-semibold text-gate">
                <Star className="h-3 w-3 fill-current" />
                Featured
              </span>
            )}
            <span className="font-display text-xs text-led">{frontmatter.category}</span>
            <span className="text-haze">·</span>
            <time dateTime={frontmatter.date} className="font-display text-xs tabular-nums text-haze">
              {formatPostDate(frontmatter.date)}
            </time>
          </div>

          <SplitHeadline className="mt-4 font-display text-3xl font-bold leading-tight text-fog md:text-5xl">
            {frontmatter.title}
          </SplitHeadline>
          <p className="mt-4 max-w-2xl text-lg text-haze">
            <Balancer>{frontmatter.summary}</Balancer>
          </p>
          <p className="mt-4 text-xs text-haze/80">Author: {frontmatter.author}</p>
        </div>
      </header>

      <article className="mt-10 max-w-none">{content}</article>
    </main>
  );
}
