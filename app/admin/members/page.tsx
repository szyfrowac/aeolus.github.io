import { can, requireViewer, ROLE_LABEL, type Role } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { ALLOWED_EMAIL_DOMAIN } from "@/lib/supabase/config";
import { AdminHeading, Notice } from "@/components/admin/ui";
import { inputClass } from "@/components/admin/fields";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { addMember, removeMember, setRole } from "./actions";

export const metadata = { title: "Members & roles" };

const ROLE_HELP: Record<Role, string> = {
  writer: "Writes blog posts and sends them for review.",
  editor: "Reviews and publishes posts. Edits projects, team, events, sponsors and FAQ.",
  admin: "Everything an editor does, plus this page.",
};

type Row = { email: string; name: string; role: Role; added_by: string | null; created_at: string };

export default async function MembersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const viewer = await requireViewer(can.manageMembers);
  const q = await searchParams;
  const supabase = await createSessionClient();
  const { data } = await supabase.from("members").select("*").order("role").order("name");
  const rows = (data ?? []) as Row[];

  return (
    <>
      <AdminHeading kicker="Admin" title="Members & roles">
        Only people on this list can sign in, and only with their @{ALLOWED_EMAIL_DOMAIN} Google account.
      </AdminHeading>

      {q.added && <Notice>Member added. They can sign in now.</Notice>}
      {q.updated && <Notice>Role updated.</Notice>}
      {q.removed && <Notice>Member removed. Their posts stay on the site.</Notice>}
      {q.error && <Notice tone="error">{q.error}</Notice>}

      <dl className="mb-10 grid gap-3 sm:grid-cols-3">
        {(["writer", "editor", "admin"] as Role[]).map((r) => (
          <div key={r} className="border-l border-strut pl-4">
            <dt className="lab-label text-fog">{ROLE_LABEL[r]}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-haze">{ROLE_HELP[r]}</dd>
          </div>
        ))}
      </dl>

      <form action={addMember} className="lab-card mb-10 grid gap-4 p-6 md:grid-cols-[1.4fr_1fr_10rem_auto] md:items-end">
        <label className="lab-label text-fog/90">
          BITS email
          <input name="email" type="email" required placeholder={`f2024xxxx@${ALLOWED_EMAIL_DOMAIN}`} className={`${inputClass} normal-case tracking-normal`} />
        </label>
        <label className="lab-label text-fog/90">
          Name
          <input name="name" placeholder="Full name" className={`${inputClass} normal-case tracking-normal`} />
        </label>
        <label className="lab-label text-fog/90">
          Role
          <select name="role" defaultValue="writer" className={`${inputClass} normal-case tracking-normal`}>
            <option value="writer">Writer</option>
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <button className="min-h-[46px] rounded-sm bg-gate px-5 font-display text-sm font-bold text-night hover:bg-gate-hot">Add member</button>
      </form>

      <ul className="border-t border-strut">
        {rows.map((m) => {
          const self = m.email === viewer.email;
          return (
            <li key={m.email} className="grid gap-3 border-b border-strut px-2 py-4 md:grid-cols-[1fr_auto_auto] md:items-center">
              <div className="min-w-0">
                <p className="truncate font-display font-bold text-fog">
                  {m.name || m.email.split("@")[0]} {self && <span className="lab-label ml-2 text-haze">You</span>}
                </p>
                <p className="truncate text-sm text-haze">{m.email}</p>
              </div>
              <form action={setRole.bind(null, m.email)} className="flex items-center gap-2">
                <label className="sr-only" htmlFor={`role-${m.email}`}>Role for {m.email}</label>
                <select id={`role-${m.email}`} name="role" defaultValue={m.role} className={`${inputClass} !mt-0 py-1.5 text-sm`}>
                  <option value="writer">Writer</option>
                  <option value="editor">Editor</option>
                  <option value="admin">Admin</option>
                </select>
                <button className="rounded-sm border border-strut px-3 py-1.5 text-sm text-fog hover:border-fog">Save</button>
              </form>
              {self ? (
                <span className="text-sm text-haze/60">&nbsp;</span>
              ) : (
                <form action={removeMember.bind(null, m.email)}>
                  <ConfirmButton message={`Remove ${m.email}? They will not be able to sign in.`} className="text-sm text-haze hover:text-gate">
                    Remove
                  </ConfirmButton>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
