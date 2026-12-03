"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { deletePost, savePost, type PostFormState } from "@/app/admin/posts/actions";
import { slugify } from "@/lib/admin/collections";
import { POST_CATEGORIES } from "@/lib/admin/posts-shared";
import { FieldShell, ImageField, inputClass, uploadImage } from "./fields";

export type EditablePost = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  category: string;
  cover_url: string | null;
  body_md: string;
  status: "draft" | "submitted" | "published" | "rejected";
  review_note: string | null;
  featured: boolean;
  author_name: string;
  author_email: string;
};

const STARTER = `Start with what you were trying to do.

## What we built

## What broke

## What we changed
`;

export function PostEditor({ post, reviewer, locked }: { post: EditablePost | null; reviewer: boolean; locked: boolean }) {
  const [state, action, pending] = useActionState<PostFormState, FormData>(savePost.bind(null, post?.id ?? null), undefined);
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [body, setBody] = useState(post?.body_md ?? STARTER);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const status = post?.status ?? "draft";

  async function insertImage(file?: File) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadImage(file, "posts");
      setBody((b) => `${b.trimEnd()}\n\n![${file.name.replace(/\.[^.]+$/, "")}](${url})\n`);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  const btn = "inline-flex min-h-[44px] items-center gap-2 rounded-sm px-5 font-display text-sm font-bold transition-colors disabled:opacity-60";

  return (
    <>
      <form action={action} className="grid gap-6">
        {state?.error && <p role="alert" className="border-l-2 border-gate pl-4 text-sm text-fog">{state.error}</p>}
        <fieldset disabled={locked || pending} className="grid gap-6">
          <div className="lab-card grid gap-6 p-6 md:p-8">
            <FieldShell label="Title" htmlFor="p-title">
              <input
                id="p-title"
                name="title"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
                placeholder="How we cut 40 g off the AeroTHON frame"
                className={`${inputClass} font-display text-lg`}
              />
            </FieldShell>
            <div className="grid gap-6 md:grid-cols-[1fr_14rem]">
              <FieldShell label="Web address" htmlFor="p-slug" hint={`aeolus site/blog/${slug || "your-post"}`}>
                <input id="p-slug" name="slug" value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} className={`${inputClass} font-mono text-sm`} />
              </FieldShell>
              <FieldShell label="Category" htmlFor="p-cat">
                <select id="p-cat" name="category" defaultValue={post?.category ?? "Build log"} className={inputClass}>
                  {POST_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </FieldShell>
            </div>
            <FieldShell label="Summary" htmlFor="p-sum" hint="One or two sentences for the blog list and link previews.">
              <textarea id="p-sum" name="summary" rows={2} maxLength={500} defaultValue={post?.summary ?? ""} className={inputClass} />
            </FieldShell>
            <ImageField name="cover_url" label="Cover image (optional)" defaultValue={post?.cover_url ?? ""} folder="posts" />
          </div>

          <div className="lab-card p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-strut px-4 py-2">
              <div role="tablist" className="flex gap-1">
                {(["write", "preview"] as const).map((t) => (
                  <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-sm px-3 py-1.5 font-mono text-[13px] capitalize ${tab === t ? "bg-fog text-night" : "text-haze hover:text-fog"}`}>
                    {t}
                  </button>
                ))}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm px-3 py-1.5 text-sm text-haze hover:text-fog">
                {uploading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {uploading ? "Uploading…" : "Add image"}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => { insertImage(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
            </div>
            {uploadError && <p className="px-4 pt-3 text-xs text-gate">{uploadError}</p>}
            <input type="hidden" name="body_md" value={body} />
            {tab === "write" ? (
              <textarea
                aria-label="Post body (Markdown)"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={22}
                className="block w-full resize-y bg-transparent px-5 py-4 font-mono text-[14px] leading-relaxed text-fog focus:outline-none"
              />
            ) : (
              <div className="min-h-[24rem] px-6 py-4 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:mt-6 [&_h3]:font-bold [&_p]:mt-4 [&_p]:leading-relaxed [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_img]:mt-4 [&_img]:rounded-sm [&_blockquote]:mt-4 [&_blockquote]:border-l-2 [&_blockquote]:border-gate [&_blockquote]:pl-4 [&_code]:font-mono [&_code]:text-led [&_a]:underline text-fog/90">
                <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml>{body}</ReactMarkdown>
              </div>
            )}
            <p className="border-t border-strut px-5 py-2 text-xs text-haze">
              Markdown: <code className="font-mono">## Heading</code>, <code className="font-mono">**bold**</code>, <code className="font-mono">- list</code>, <code className="font-mono">[link](https://…)</code>.
            </p>
          </div>

          {reviewer && (
            <div className="lab-card grid gap-4 p-6">
              <p className="lab-label text-haze">Editor controls</p>
              <label className="flex items-center gap-3 text-sm text-fog">
                <input type="checkbox" name="featured" defaultChecked={post?.featured} className="h-4 w-4 accent-[var(--color-gate)]" />
                Feature at the top of the blog
              </label>
              <FieldShell label="Note to the writer (when sending back)" htmlFor="p-note">
                <textarea id="p-note" name="review_note" rows={2} defaultValue={post?.review_note ?? ""} className={inputClass} placeholder="What to change before it can go live." />
              </FieldShell>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {status !== "published" && (
              <button name="intent" value="draft" className={`${btn} border border-strut text-fog hover:border-fog`}>
                Save draft
              </button>
            )}
            {!reviewer && status !== "published" && (
              <button name="intent" value="submit" className={`${btn} bg-gate text-night hover:bg-gate-hot`}>
                {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                {status === "submitted" ? "Update submission" : "Send for review"}
              </button>
            )}
            {reviewer && (
              <button name="intent" value="publish" className={`${btn} bg-gate text-night hover:bg-gate-hot`}>
                {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                {status === "published" ? "Save live post" : "Publish"}
              </button>
            )}
            {reviewer && post && status === "submitted" && (
              <button name="intent" value="reject" className={`${btn} border border-strut text-fog hover:border-gate`}>
                Send back with note
              </button>
            )}
            {reviewer && status === "published" && (
              <button name="intent" value="unpublish" className={`${btn} text-haze hover:text-fog`}>
                Unpublish
              </button>
            )}
            {status === "published" && post && (
              <a href={`/blog/${post.slug}`} target="_blank" className="px-3 text-sm text-haze underline-offset-4 hover:text-fog hover:underline">
                View live ↗
              </a>
            )}
          </div>
        </fieldset>
      </form>

      {post && (reviewer || status !== "published") && (
        <form
          action={deletePost.bind(null, post.id)}
          onSubmit={(e) => { if (!confirm("Delete this post? This cannot be undone.")) e.preventDefault(); }}
          className="mt-8"
        >
          <button className="text-sm text-haze underline-offset-4 hover:text-gate hover:underline">Delete post</button>
        </form>
      )}
    </>
  );
}
