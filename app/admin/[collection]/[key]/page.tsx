import { notFound } from "next/navigation";
import { can, requireViewer } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { getCollection } from "@/lib/admin/collections";
import { AdminHeading } from "@/components/admin/ui";
import { RecordForm } from "@/components/admin/record-form";

export default async function EditRecord({ params }: { params: Promise<{ collection: string; key: string }> }) {
  const { collection: id, key: rawKey } = await params;
  const collection = getCollection(id);
  if (!collection) notFound();
  await requireViewer(can.manageContent);

  const key = decodeURIComponent(rawKey);
  const isNew = key === "new";
  let record: Record<string, unknown> | null = null;
  if (!isNew) {
    const supabase = await createSessionClient();
    const { data } = await supabase.from(collection.table).select("*").eq(collection.key, key).maybeSingle();
    if (!data) notFound();
    record = data as Record<string, unknown>;
  }

  return (
    <>
      <AdminHeading
        kicker={collection.label}
        title={isNew ? `New ${collection.singular}` : String(record?.[collection.titleField] ?? key)}
      />
      <RecordForm collectionId={collection.id} originalKey={isNew ? null : key} record={record} />
    </>
  );
}
