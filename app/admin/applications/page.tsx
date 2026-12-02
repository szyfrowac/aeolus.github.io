import Link from "next/link";
import { can, requireViewer } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { APPLICATION_STATUSES, APPLICATION_STATUS_LABEL, type Application } from "@/lib/admin/applications-shared";
import { AdminHeading, Notice } from "@/components/admin/ui";
import { inputClass } from "@/components/admin/fields";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteApplication, updateApplication } from "./actions";

export const metadata = { title: "Join applications" };

const TONE: Record<string, string> = {
  new: "border-gate/60 text-gate",
  reviewing: "border-steel/60 text-steel",
  accepted: "border-led/60 text-led",
  declined: "border-strut text-haze",
};

function when(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireViewer(can.viewApplications);
  const q = await searchParams;
  const status = q.status && (APPLICATION_STATUSES as readonly string[]).includes(q.status) ? q.status : "all";
  const team = q.team ?? "all";
  const search = (q.q ?? "").trim().slice(0, 100);

  const supabase = await createSessionClient();
  const { data: all, error } = await supabase.from("applications").select("*").order("created_at", { ascending: false });
  const rows = (all ?? []) as Application[];

  const counts = rows.reduce<Record<string, number>>((acc, r) => ((acc[r.status] = (acc[r.status] ?? 0) + 1), acc), {});
  const teams = Array.from(new Set(rows.map((r) => r.team))).sort();
  const needle = search.toLowerCase();
  const shown = rows.filter(
    (r) =>
      (status === "all" || r.status === status) &&
      (team === "all" || r.team === team) &&
      (!needle || [r.name, r.email, r.id_number].some((v) => v.toLowerCase().includes(needle)))
  );

  const qs = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ status, team, ...(search ? { q: search } : {}), ...patch });
    for (const [k, v] of Array.from(p.entries())) if (v === "all" || v === "") p.delete(k);
    return `/admin/applications?${p.toString()}`;
  };
  const here = qs({}) + (qs({}).endsWith("?") ? "x=1" : "");

  return (
    <>
      <AdminHeading
        kicker="Admin"
        title="Join applications"
        action={
          <a href={`/admin/applications/export?${new URLSearchParams({ status, team }).toString()}`} className="inline-flex min-h-[42px] items-center rounded-sm border border-strut px-4 text-sm text-fog hover:border-fog">
            Download CSV
          </a>
        }
      >
        Everything submitted through the Apply to join form. Only admins can see this page.
      </AdminHeading>

      {q.saved && <Notice>Saved.</Notice>}
      {q.deleted && <Notice>Application deleted.</Notice>}
      {(q.error || error) && <Notice tone="error">{q.error ?? error?.message}</Notice>}

      <div className="mb-6 grid gap-4">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap items-center gap-2">
          {(["all", ...APPLICATION_STATUSES] as string[]).map((s) => (
            <Link
              key={s}
              href={qs({ status: s })}
              aria-current={status === s ? "true" : undefined}
              className={`rounded-sm px-3 py-1.5 font-mono text-[13px] transition-colors ${status === s ? "bg-fog text-night" : "border border-strut text-haze hover:border-haze hover:text-fog"}`}
            >
              {s === "all" ? "All" : APPLICATION_STATUS_LABEL[s as keyof typeof APPLICATION_STATUS_LABEL]}{" "}
              <span className="tabular-nums opacity-70">{s === "all" ? rows.length : counts[s] ?? 0}</span>
            </Link>
          ))}
        </div>
        <form className="flex flex-wrap items-end gap-3" action="/admin/applications">
          <input type="hidden" name="status" value={status} />
          <label className="lab-label text-haze">
            Sub-team
            <select name="team" defaultValue={team} className={`${inputClass} !mt-1 py-1.5 text-sm normal-case tracking-normal`}>
              <option value="all">All sub-teams</option>
              {teams.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="lab-label min-w-[14rem] flex-1 text-haze">
            Search
            <input name="q" defaultValue={search} placeholder="Name, email or ID number" className={`${inputClass} !mt-1 py-1.5 text-sm normal-case tracking-normal`} />
          </label>
          <button className="min-h-[38px] rounded-sm border border-strut px-4 text-sm text-fog hover:border-fog">Apply filters</button>
        </form>
      </div>

      {shown.length === 0 ? (
        <p className="border-y border-strut py-12 text-center text-haze">{rows.length === 0 ? "No applications yet." : "No applications match these filters."}</p>
      ) : (
        <ul className="border-t border-strut">
          {shown.map((a) => (
            <li key={a.id} id={`a-${a.id}`} className="border-b border-strut">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-2 py-4 transition-colors hover:bg-hull/60 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0">
                    <span className="block truncate font-display font-bold text-fog">{a.name}</span>
                    <span className="mt-0.5 block truncate text-sm text-haze">
                      {a.team} · {a.id_number} · {when(a.created_at)}
                    </span>
                  </span>
                  <span className={`lab-label shrink-0 rounded-sm border px-2 py-0.5 !text-[10px] ${TONE[a.status]}`}>{APPLICATION_STATUS_LABEL[a.status]}</span>
                </summary>

                <div className="grid gap-6 px-2 pb-6 md:grid-cols-[1.4fr_1fr]">
                  <dl className="grid gap-4 text-sm">
                    <div>
                      <dt className="lab-label text-haze">Email</dt>
                      <dd className="mt-1"><a href={`mailto:${a.email}`} className="text-fog underline decoration-gate underline-offset-4">{a.email}</a></dd>
                    </div>
                    {a.github_link && (
                      <div>
                        <dt className="lab-label text-haze">GitHub / portfolio</dt>
                        <dd className="mt-1 break-all">
                          {/^https?:\/\//.test(a.github_link) ? (
                            <a href={a.github_link} target="_blank" rel="noopener noreferrer nofollow" className="text-fog underline decoration-gate underline-offset-4">{a.github_link}</a>
                          ) : (
                            <span className="text-fog">{a.github_link}</span>
                          )}
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt className="lab-label text-haze">Why they want to join</dt>
                      <dd className="mt-1 whitespace-pre-wrap leading-relaxed text-fog/90">{a.why_join}</dd>
                    </div>
                    <div>
                      <dt className="lab-label text-haze">Projects worked on</dt>
                      <dd className="mt-1 whitespace-pre-wrap leading-relaxed text-fog/90">{a.projects_worked_on}</dd>
                    </div>
                  </dl>

                  <div className="lab-card self-start p-5">
                    <form action={updateApplication.bind(null, a.id, here)} className="grid gap-4">
                      <label className="lab-label text-fog/90">
                        Status
                        <select name="status" defaultValue={a.status} className={`${inputClass} normal-case tracking-normal`}>
                          {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{APPLICATION_STATUS_LABEL[s]}</option>)}
                        </select>
                      </label>
                      <label className="lab-label text-fog/90">
                        Private note
                        <textarea name="admin_note" rows={3} defaultValue={a.admin_note ?? ""} placeholder="Interview slot, who spoke to them…" className={`${inputClass} normal-case tracking-normal`} />
                      </label>
                      <button className="min-h-[40px] rounded-sm bg-gate px-4 font-display text-sm font-bold text-night hover:bg-gate-hot">Save</button>
                    </form>
                    {a.reviewed_by && <p className="mt-3 text-xs text-haze">Last updated by {a.reviewed_by}, {when(a.updated_at)}</p>}
                    <form action={deleteApplication.bind(null, a.id, here)} className="mt-4 border-t border-strut pt-3">
                      <ConfirmButton message={`Delete ${a.name}'s application? This cannot be undone.`} className="text-sm text-haze hover:text-gate">
                        Delete application
                      </ConfirmButton>
                    </form>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
