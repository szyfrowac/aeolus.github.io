import type { Metadata } from "next";
import { PageIntro } from "@/components/site/page-intro";
import { getAllPosts } from "@/lib/posts";
import { PostsClient } from "./posts-client";

export const metadata: Metadata = {
  title: "Posts & Flight Notes",
  description: "Build logs, telemetry notes, and workshop write-ups from Aeolus at BITS Pilani Hyderabad.",
};

export default async function PostsPage() {
  const posts = await getAllPosts();

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Flight notes & posts" eyebrow="MDX Engineering Log" accent="cyan">
        Technical write-ups, race-night debriefs, and pre-flight procedures from the workshop. Sample entries below are
        marked as drafts ready for the club to replace or publish.
      </PageIntro>

      <PostsClient posts={posts} />
    </main>
  );
}
