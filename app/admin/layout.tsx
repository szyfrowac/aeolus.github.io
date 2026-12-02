import type { Metadata } from "next";
import Link from "next/link";
import { can, getViewer, ROLE_LABEL } from "@/lib/auth";
import { supabaseConfigured } from "@/lib/supabase/config";
import { COLLECTIONS } from "@/lib/admin/collections";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin | Aeolus" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!supabaseConfigured) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 pb-24 pt-32 md:px-8">
        <p className="lab-label text-haze">Admin</p>
        <h1 className="lab-title mt-4 text-4xl">Not connected yet</h1>
        <p className="mt-5 leading-relaxed text-haze">
          The admin area needs the club&apos;s Supabase project. Follow <code className="font-mono text-fog">docs/ADMIN-SETUP.md</code>{" "}
          to create it, then add the two keys to the site&apos;s environment.
        </p>
      </main>
    );
  }

  const viewer = await getViewer();
  if (!viewer) {
    // Pages below call requireViewer() and redirect; this keeps the shell from flashing.
    return <div className="pt-32">{children}</div>;
  }

  const items = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/posts", label: can.reviewPosts(viewer.role) ? "Blog posts & review" : "My blog posts" },
    ...(can.manageContent(viewer.role) ? COLLECTIONS.map((c) => ({ href: `/admin/${c.id}`, label: c.label })) : []),
    ...(can.viewApplications(viewer.role) ? [{ href: "/admin/applications", label: "Join applications" }] : []),
    ...(can.manageMembers(viewer.role) ? [{ href: "/admin/members", label: "Members & roles" }] : []),
  ];

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 pb-24 pt-28 md:grid-cols-[13rem_1fr] md:px-8 md:pt-32">
      <aside className="md:sticky md:top-24 md:self-start">
        <div className="lab-card p-4">
          <p className="lab-label text-haze">Signed in</p>
          <p className="mt-2 truncate font-display font-bold text-fog">{viewer.name}</p>
          <p className="truncate text-xs text-haze">{viewer.email}</p>
          <p className="lab-label mt-3 inline-flex items-center gap-2 text-fog">
            <span aria-hidden className="inline-block h-1.5 w-1.5 bg-gate" />
            {ROLE_LABEL[viewer.role]}
          </p>
          <form action="/auth/signout" method="post" className="mt-4 border-t border-strut pt-3">
            <button className="text-sm text-haze underline-offset-4 hover:text-fog hover:underline">Sign out</button>
          </form>
        </div>
        <AdminNav items={items} />
        <Link href="/" className="lab-label mt-6 block text-haze hover:text-fog">
          ← Back to the site
        </Link>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
