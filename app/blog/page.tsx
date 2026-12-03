import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { getPublishedPosts } from "@/lib/data";
import { BlogClient } from "./blog-client";

export const metadata: Metadata = {
  title: "Blog",
  description: "Build logs, race-night debriefs and workshop write-ups from Aeolus, the drone and aerial robotics club at BITS Pilani Hyderabad.",
};

// Refreshed instantly when an editor publishes; this is a safety net.
export const revalidate = 300;

export default async function BlogPage() {
  // The list does not need post bodies, so keep them out of the page payload.
  const posts = (await getPublishedPosts()).map((p) => ({ ...p, bodyMd: "" }));

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Blog" eyebrow="Engineering log" measure="Written in the workshop">
        Build logs, race-night debriefs, and the checklists we fly by. Written by the people who did the work.
      </PageIntro>

      <BlogClient posts={posts} />

      <p className="mt-14 border-t border-strut pt-6 text-sm text-haze">
        Club member with something to write up?{" "}
        <Link href="/admin/posts/new" className="text-fog underline decoration-gate underline-offset-4 hover:text-gate">
          Write a post
        </Link>
        . An editor reviews it before it goes live.
      </p>
    </main>
  );
}
