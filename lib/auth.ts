import "server-only";
import { redirect } from "next/navigation";
import { ALLOWED_EMAIL_DOMAIN, supabaseConfigured } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";

export type Role = "admin" | "editor" | "writer";

export type Viewer = {
  userId: string;
  email: string;
  name: string;
  role: Role;
  avatarUrl?: string;
};

export const ROLE_LABEL: Record<Role, string> = { admin: "Admin", editor: "Editor", writer: "Writer" };

/** What each role may do. The database enforces the same rules with row level security. */
export const can = {
  writePosts: (r: Role) => Boolean(r),
  reviewPosts: (r: Role) => r === "editor" || r === "admin",
  manageContent: (r: Role) => r === "editor" || r === "admin",
  manageMembers: (r: Role) => r === "admin",
  viewApplications: (r: Role) => r === "admin",
};

export function emailAllowed(email: string | undefined | null) {
  return Boolean(email && email.toLowerCase().endsWith(`@${ALLOWED_EMAIL_DOMAIN}`));
}

/** The signed-in member, or null (not signed in, wrong domain, or not on the list). */
export async function getViewer(): Promise<Viewer | null> {
  if (!supabaseConfigured) return null;
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !emailAllowed(user.email)) return null;

  const { data: member } = await supabase
    .from("members")
    .select("email, name, role")
    .eq("email", user.email!)
    .maybeSingle();
  if (!member) return null;

  const meta = user.user_metadata ?? {};
  return {
    userId: user.id,
    email: user.email!,
    name: member.name || meta.full_name || meta.name || user.email!.split("@")[0],
    role: member.role as Role,
    avatarUrl: meta.avatar_url ?? meta.picture,
  };
}

/** For admin pages and actions: the viewer, or a redirect to sign in. */
export async function requireViewer(check?: (r: Role) => boolean): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (check && !check(viewer.role)) redirect("/admin?denied=1");
  return viewer;
}
