import { notFound } from "next/navigation";
import { can, requireViewer } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { AdminHeading, Notice, StatusChip } from "@/components/admin/ui";
import { PostEditor, type EditablePost } from "@/components/admin/post-editor";

const DONE: Record<string, string> = {
  saved: "Draft saved.",
  submitted: "Sent for review. An editor will publish it or send it back with a note.",
  published: "Published. It is live on the blog now.",
  unpublished: "Taken off the blog and moved back to drafts.",
  returned: "Sent back to the writer with your note.",
};

export default async function EditPost({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ done?: string }> }) {
  const viewer = await requireViewer();
  const { id } = await params;
  const { done } = await searchParams;
  const isNew = id === "new";

  let post: EditablePost | null = null;
  if (!isNew) {
    const supabase = await createSessionClient();
    const { data } = await supabase
      .from("posts")
      .select("id,title,slug,summary,category,cover_url,body_md,status,review_note,featured,author_name,author_email")
      .eq("id", id)
      .maybeSingle();
    if (!data) notFound();
    post = data as EditablePost;
  }

  const reviewer = can.reviewPosts(viewer.role);
  const isOwn = !post || post.author_email === viewer.email;
  const locked = !!post && post.status === "published" && !reviewer;

  return (
    <>
      <AdminHeading kicker="Blog" title={isNew ? "New post" : post!.title} action={post ? <StatusChip status={post.status} /> : undefined}>
        {post && !isOwn ? `Written by ${post.author_name}.` : null}
      </AdminHeading>
      {done && DONE[done] && <Notice>{DONE[done]}</Notice>}
      {post?.status === "rejected" && post.review_note && (
        <Notice tone="error">
          <strong className="font-semibold">Editor&apos;s note:</strong> {post.review_note}
        </Notice>
      )}
      {locked && <Notice>This post is live, so only editors can change it now.</Notice>}
      <PostEditor post={post} reviewer={reviewer} locked={locked} />
    </>
  );
}
