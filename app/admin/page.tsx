import Link from "next/link";
import { can, requireViewer, ROLE_LABEL } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { COLLECTIONS } from "@/lib/admin/collections";
import { AdminHeading, Notice, PrimaryLink } from "@/components/admin/ui";

export const metadata = { title: "Overview" };

const ROLE_SUMMARY = {
  writer: "You can write blog posts and send them to an editor for review.",
  editor: "You can review and publish blog posts, and keep projects, team, events, sponsors and the FAQ up to date.",
  admin: "You can do everything an editor can, plus add members and set their roles.",
} as const;

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const viewer = await requireViewer();
  const { denied } = await searchParams;
  const supabase = await createSessionClient();

  const { data: mine } = await supabase.from("posts").select("status").eq("author_email", viewer.email);
  const counts = (mine ?? []).reduce<Record<string, number>>((acc, p) => ((acc[p.status] = (acc[p.status] ?? 0) + 1), acc), {});

  let queue = 0;
  if (can.reviewPosts(viewer.role)) {
    const { count } = await supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "submitted");
    queue = count ?? 0;
  }

  let newApplications = 0;
  if (can.viewApplications(viewer.role)) {
    const { count } = await supabase.from("applications").select("id", { count: "exact", head: true }).eq("status", "new");
    newApplications = count ?? 0;
  }

  return (
    <>
      <AdminHeading kicker={`${ROLE_LABEL[viewer.role]} · Overview`} title={`Hi, ${viewer.name.split(" ")[0]}`} action={<PrimaryLink href="/admin/posts/new">Write a blog post</PrimaryLink>}>
        {ROLE_SUMMARY[viewer.role]}
      </AdminHeading>

      {denied && <Notice tone="error">Your role does not include that section. Ask an admin if you need it.</Notice>}

      <div className="grid gap-5 md:grid-cols-2">
        <Link href="/admin/posts" className="lab-card group p-6">
          <p className="lab-label text-haze">My blog posts</p>
          <dl className="mt-4 grid grid-cols-4 gap-3 text-center">
            {[
              ["draft", "Drafts"],
              ["submitted", "In review"],
              ["rejected", "Changes"],
              ["published", "Live"],
            ].map(([k, label]) => (
              <div key={k}>
                <dt className="lab-label !text-[9.5px] text-haze">{label}</dt>
                <dd className="mt-1 font-mono text-2xl text-fog">{counts[k] ?? 0}</dd>
              </div>
            ))}
          </dl>
        </Link>

        {can.reviewPosts(viewer.role) && (
          <Link href="/admin/posts?view=review" className="lab-card group p-6">
            <p className="lab-label text-haze">Review queue</p>
            <p className="mt-4 font-mono text-4xl text-fog">{queue}</p>
            <p className="mt-1 text-sm text-haze">{queue === 1 ? "post is" : "posts are"} waiting for an editor.</p>
          </Link>
        )}
        {can.viewApplications(viewer.role) && (
          <Link href="/admin/applications?status=new" className="lab-card group p-6">
            <p className="lab-label text-haze">Join applications</p>
            <p className="mt-4 font-mono text-4xl text-fog">{newApplications}</p>
            <p className="mt-1 text-sm text-haze">new {newApplications === 1 ? "application" : "applications"} to review.</p>
          </Link>
        )}
      </div>

      {can.manageContent(viewer.role) && (
        <section className="mt-12">
          <p className="lab-label text-haze">Club pages</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COLLECTIONS.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/${c.id}`} className="lab-card block h-full p-5">
                  <span className="font-display font-bold text-fog">{c.label}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-haze">{c.blurb}</span>
                </Link>
              </li>
            ))}
            {can.manageMembers(viewer.role) && (
              <li>
                <Link href="/admin/members" className="lab-card block h-full p-5">
                  <span className="font-display font-bold text-fog">Members & roles</span>
                  <span className="mt-1 block text-sm leading-relaxed text-haze">Who can sign in, and what each person can do.</span>
                </Link>
              </li>
            )}
          </ul>
        </section>
      )}
    </>
  );
}
