"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { can, requireViewer } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { SLUG_RE, slugify } from "@/lib/admin/collections";
import { POST_CATEGORIES } from "@/lib/admin/posts-shared";

export type PostFormState = { error?: string } | undefined;
export type Intent = "draft" | "submit" | "publish" | "unpublish" | "reject";

const CATEGORIES: readonly string[] = POST_CATEGORIES;

export async function savePost(id: string | null, _prev: PostFormState, form: FormData): Promise<PostFormState> {
  const viewer = await requireViewer();
  const intent = String(form.get("intent") ?? "draft") as Intent;
  const reviewer = can.reviewPosts(viewer.role);
  if (["publish", "unpublish", "reject"].includes(intent) && !reviewer) return { error: "Only editors and admins can publish." };

  const title = String(form.get("title") ?? "").trim().slice(0, 200);
  const slug = (String(form.get("slug") ?? "").trim() || slugify(title)).slice(0, 80);
  const summary = String(form.get("summary") ?? "").trim().slice(0, 500);
  const category = CATEGORIES.includes(String(form.get("category"))) ? String(form.get("category")) : "Build log";
  const coverRaw = String(form.get("cover_url") ?? "").trim();
  const body = String(form.get("body_md") ?? "").slice(0, 100000);
  const reviewNote = String(form.get("review_note") ?? "").trim().slice(0, 2000);

  if (!title) return { error: "Give the post a title." };
  if (!SLUG_RE.test(slug)) return { error: "The web address can only use lowercase letters, numbers and dashes." };
  if (coverRaw && !/^(\/|https:\/\/)/.test(coverRaw)) return { error: "The cover must be an uploaded image or an https:// link." };
  if (intent !== "draft" && intent !== "unpublish" && intent !== "reject" && body.trim().length < 40) {
    return { error: "Write a little more before sending it for review." };
  }

  const status = { draft: "draft", submit: "submitted", publish: "published", unpublish: "draft", reject: "rejected" }[intent];
  const row: Record<string, unknown> = { title, slug, summary, category, cover_url: coverRaw || null, body_md: body, status };
  if (reviewer) {
    row.featured = form.get("featured") === "on";
    if (intent === "reject") row.review_note = reviewNote || "Please revise and resubmit.";
    if (intent === "publish") row.review_note = null;
    if (intent === "unpublish") row.published_at = null;
  }

  const supabase = await createSessionClient();
  let savedId = id;
  if (id) {
    const { data, error } = await supabase.from("posts").update(row).eq("id", id).select("id, slug");
    if (error) return { error: friendly(error.message) };
    if (!data?.length) return { error: "This post is published or not yours, so you cannot change it. Ask an editor." };
  } else {
    const { data, error } = await supabase
      .from("posts")
      .insert({ ...row, author_email: viewer.email, author_name: viewer.name })
      .select("id")
      .single();
    if (error) return { error: friendly(error.message) };
    savedId = data.id;
  }

  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  const done = { draft: "saved", submit: "submitted", publish: "published", unpublish: "unpublished", reject: "returned" }[intent];
  redirect(`/admin/posts/${savedId}?done=${done}`);
}

export async function deletePost(id: string) {
  await requireViewer();
  const supabase = await createSessionClient();
  const { data } = await supabase.from("posts").delete().eq("id", id).select("slug");
  if (data?.[0]) revalidatePath(`/blog/${data[0].slug}`);
  revalidatePath("/blog");
  redirect("/admin/posts?deleted=1");
}

function friendly(message: string) {
  if (/duplicate key/i.test(message)) return "Another post already uses that web address. Change it a little.";
  if (/row-level security|permission denied/i.test(message)) return "Your role does not allow this change.";
  return message;
}
