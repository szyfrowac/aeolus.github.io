"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { can, emailAllowed, requireViewer, type Role } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { ALLOWED_EMAIL_DOMAIN } from "@/lib/supabase/config";

const ROLES: Role[] = ["writer", "editor", "admin"];
const back = (q: string) => redirect(`/admin/members?${q}`);
const err = (m: string) => back(`error=${encodeURIComponent(m)}`);

export async function addMember(form: FormData) {
  const viewer = await requireViewer(can.manageMembers);
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim().slice(0, 120);
  const role = String(form.get("role")) as Role;
  if (!emailAllowed(email)) err(`Only @${ALLOWED_EMAIL_DOMAIN} emails can be added.`);
  if (!ROLES.includes(role)) err("Pick a role.");

  const supabase = await createSessionClient();
  const { error } = await supabase.from("members").insert({ email, name, role, added_by: viewer.email });
  if (error) err(/duplicate key/i.test(error.message) ? "That email is already on the list." : error.message);
  revalidatePath("/admin/members");
  back("added=1");
}

export async function setRole(email: string, form: FormData) {
  await requireViewer(can.manageMembers);
  const role = String(form.get("role")) as Role;
  if (!ROLES.includes(role)) err("Pick a role.");
  const supabase = await createSessionClient();
  const { error } = await supabase.from("members").update({ role }).eq("email", email);
  if (error) err(error.message);
  revalidatePath("/admin/members");
  back("updated=1");
}

export async function removeMember(email: string) {
  await requireViewer(can.manageMembers);
  const supabase = await createSessionClient();
  const { error } = await supabase.from("members").delete().eq("email", email);
  if (error) err(error.message);
  revalidatePath("/admin/members");
  back("removed=1");
}
