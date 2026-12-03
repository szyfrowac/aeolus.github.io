import Link from "next/link";
import { notFound } from "next/navigation";
import { can, requireViewer } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { getCollection } from "@/lib/admin/collections";
import { AdminHeading, Notice, PrimaryLink } from "@/components/admin/ui";

export default async function CollectionList({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
}) {
  const { collection: id } = await params;
  const collection = getCollection(id);
  if (!collection) notFound();
  await requireViewer(can.manageContent);
  const flags = await searchParams;

  const supabase = await createSessionClient();
  let query = supabase.from(collection.table).select("*");
  for (const o of collection.order) query = query.order(o.column, { ascending: o.ascending ?? true });
  const { data, error } = await query;
  const rows = (data ?? []) as Record<string, unknown>[];

  return (
    <>
      <AdminHeading kicker="Club pages" title={collection.label} action={<PrimaryLink href={`/admin/${collection.id}/new`}>Add {collection.singular}</PrimaryLink>}>
        {collection.blurb} Changes go live as soon as you save.
      </AdminHeading>

      {flags.saved && <Notice>Saved. The public page is updated.</Notice>}
      {flags.deleted && <Notice>Deleted.</Notice>}
      {(flags.error || error) && <Notice tone="error">{flags.error ?? error?.message}</Notice>}

      {rows.length === 0 ? (
        <p className="border-y border-strut py-12 text-center text-haze">Nothing here yet.</p>
      ) : (
        <ul className="border-t border-strut">
          {rows.map((row) => {
            const key = String(row[collection.key]);
            return (
              <li key={key}>
                <Link
                  href={`/admin/${collection.id}/${encodeURIComponent(key)}`}
                  className="flex items-baseline justify-between gap-4 border-b border-strut px-2 py-4 transition-colors hover:bg-hull/60"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-display font-bold text-fog">{String(row[collection.titleField] ?? key)}</span>
                    {collection.subtitleFields.length > 0 && (
                      <span className="mt-0.5 block truncate text-sm text-haze">
                        {collection.subtitleFields
                          .map((f) => row[f])
                          .filter((v) => v !== null && v !== undefined && v !== "")
                          .join(" · ")}
                        {row.is_alumni === true ? " · Alumni" : ""}
                      </span>
                    )}
                  </span>
                  <span className="lab-label shrink-0 text-haze">Edit →</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
