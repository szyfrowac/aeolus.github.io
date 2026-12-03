import Link from "next/link";
import { can, requireViewer } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { AdminHeading, Notice, PrimaryLink, StatusChip } from "@/components/admin/ui";

export const metadata = { title: "Blog posts" };

type Row = { id: string; title: string; slug: string; status: string; author_name: string; author_email: string; updated_at: string };

export default async function PostsAdmin({ searchParams }: { searchParams: Promise<{ view?: string; deleted?: string }> }) {
  const viewer = await requireViewer();
  const { view = can.reviewPosts(viewer.role) ? "review" : "mine", deleted } = await searchParams;
  const reviewer = can.reviewPosts(viewer.role);
  const supabase = await createSessionClient();

  let query = supabase.from("posts").select("id,title,slug,status,author_name,author_email,updated_at").order("updated_at", { ascending: false });
  if (view === "mine" || !reviewer) query = query.eq("author_email", viewer.email);
  else if (view === "review") query = query.eq("status", "submitted");
  else if (view === "published") query = query.eq("status", "published");
  const { data } = await query;
  const rows = (data ?? []) as Row[];

  const tabs = reviewer
    ? [
        ["review", "Review queue"],
        ["mine", "My posts"],
        ["published", "Published"],
        ["all", "All posts"],
      ]
    : [["mine", "My posts"]];

  return (
    <>
      <AdminHeading kicker="Blog" title={reviewer ? "Blog posts & review" : "My blog posts"} action={<PrimaryLink href="/admin/posts/new">Write a post</PrimaryLink>}>
        {reviewer
          ? "Read what members submitted, then publish it or send it back with a note."
          : "Write a draft, then send it for review. An editor publishes it or sends it back with a note."}
      </AdminHeading>

      {deleted && <Notice>Post deleted.</Notice>}

      {tabs.length > 1 && (
        <div role="tablist" className="mb-6 flex flex-wrap gap-2">
          {tabs.map(([id, label]) => (
            <Link
              key={id}
              href={`/admin/posts?view=${id}`}
              role="tab"
              aria-selected={view === id}
              className={`rounded-sm px-3.5 py-1.5 font-mono text-[13px] transition-colors ${view === id ? "bg-fog text-night" : "border border-strut text-haze hover:border-haze hover:text-fog"}`}
            >
              {label}
            </Link>
          ))}
        </div>
      )}

      {rows.length === 0 ? (
        <p className="border-y border-strut py-12 text-center text-haze">
          {view === "review" ? "Nothing waiting for review." : "No posts here yet."}
        </p>
      ) : (
        <ul className="border-t border-strut">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/posts/${r.id}`} className="flex items-center justify-between gap-4 border-b border-strut px-2 py-4 transition-colors hover:bg-hull/60">
                <span className="min-w-0">
                  <span className="block truncate font-display font-bold text-fog">{r.title}</span>
                  <span className="mt-0.5 block truncate text-sm text-haze">
                    {r.author_email === viewer.email ? "You" : r.author_name} · updated {new Date(r.updated_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                  </span>
                </span>
                <StatusChip status={r.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
