"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { can, requireViewer } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { APPLICATION_STATUSES } from "@/lib/admin/applications-shared";


export async function updateApplication(id: string, returnTo: string, form: FormData) {
  await requireViewer(can.viewApplications);
  const status = String(form.get("status"));
  const note = String(form.get("admin_note") ?? "").trim().slice(0, 4000);
  if (!(APPLICATION_STATUSES as readonly string[]).includes(status)) redirect(`${returnTo}&error=status`);
  const supabase = await createSessionClient();
  const { error } = await supabase.from("applications").update({ status, admin_note: note || null }).eq("id", id);
  revalidatePath("/admin/applications");
  redirect(`${returnTo}${error ? `&error=${encodeURIComponent(error.message)}` : "&saved=1"}#a-${id}`);
}

export async function deleteApplication(id: string, returnTo: string) {
  await requireViewer(can.viewApplications);
  const supabase = await createSessionClient();
  await supabase.from("applications").delete().eq("id", id);
  revalidatePath("/admin/applications");
  redirect(`${returnTo}&deleted=1`);
}
