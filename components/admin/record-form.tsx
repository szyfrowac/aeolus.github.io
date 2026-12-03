"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { deleteRecord, saveRecord, type FormState } from "@/lib/admin/actions";
import { getCollection, slugify, type Slide } from "@/lib/admin/collections";
import { FieldShell, ImageField, inputClass, SlidesField } from "./fields";

export function RecordForm({ collectionId, originalKey, record }: { collectionId: string; originalKey: string | null; record: Record<string, unknown> | null }) {
  const collection = getCollection(collectionId)!;
  const [state, action, pending] = useActionState<FormState, FormData>(saveRecord.bind(null, collectionId, originalKey), undefined);
  const errors = state?.fieldErrors ?? {};
  const isNew = originalKey === null;

  // Suggest the slug/id from the title while creating.
  const slugField = collection.fields.find((f) => f.kind === "slug");
  const [slug, setSlug] = useState(String(record?.[slugField?.name ?? ""] ?? ""));
  const [slugTouched, setSlugTouched] = useState(false);

  const value = (name: string) => record?.[name];

  return (
    <>
      <form action={action} className="lab-card grid gap-6 p-6 md:p-8">
        {state?.error && <p role="alert" className="border-l-2 border-gate pl-4 text-sm text-fog">{state.error}</p>}

        {collection.fields.map((f) => {
          const id = `f-${f.name}`;
          const err = errors[f.name];
          switch (f.kind) {
            case "slug":
              return (
                <FieldShell key={f.name} label={f.label} hint={f.hint} error={err} htmlFor={id}>
                  {isNew ? (
                    <input id={id} name={f.name} required value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} className={`${inputClass} font-mono`} />
                  ) : (
                    <p className="mt-2 font-mono text-sm text-haze">{String(value(f.name))}</p>
                  )}
                </FieldShell>
              );
            case "textarea":
              return (
                <FieldShell key={f.name} label={f.label} hint={f.hint} error={err} htmlFor={id}>
                  <textarea id={id} name={f.name} required={f.required} rows={4} defaultValue={String(value(f.name) ?? "")} className={inputClass} />
                </FieldShell>
              );
            case "list":
              return (
                <FieldShell key={f.name} label={f.label} hint={f.hint} error={err} htmlFor={id}>
                  <textarea id={id} name={f.name} rows={f.name === "details" ? 7 : 4} defaultValue={((value(f.name) as string[] | undefined) ?? []).join("\n")} className={inputClass} />
                </FieldShell>
              );
            case "select":
              return (
                <FieldShell key={f.name} label={f.label} hint={f.hint} error={err} htmlFor={id}>
                  <select id={id} name={f.name} required={f.required} defaultValue={String(value(f.name) ?? "")} className={inputClass}>
                    <option value="" disabled>Choose one</option>
                    {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </FieldShell>
              );
            case "number":
              return (
                <FieldShell key={f.name} label={f.label} hint={f.hint} error={err} htmlFor={id}>
                  <input id={id} name={f.name} type="number" step={f.step ?? "1"} required={f.required} defaultValue={value(f.name) === undefined || value(f.name) === null ? (f.required ? "" : "0") : String(value(f.name))} className={`${inputClass} max-w-[12rem] font-mono`} />
                </FieldShell>
              );
            case "checkbox":
              return (
                <label key={f.name} className="flex items-center gap-3 text-sm text-fog">
                  <input type="checkbox" name={f.name} defaultChecked={value(f.name) === true} className="h-4 w-4 accent-[var(--color-gate)]" />
                  {f.label}
                </label>
              );
            case "image":
              return <ImageField key={f.name} name={f.name} label={f.label} hint={f.hint} error={err} required={f.required} defaultValue={(value(f.name) as string) ?? ""} folder={collection.id} />;
            case "slides":
              return <SlidesField key={f.name} name={f.name} label={f.label} error={err} defaultValue={(value(f.name) as Slide[]) ?? []} />;
            default:
              return (
                <FieldShell key={f.name} label={f.label} hint={f.hint} error={err} htmlFor={id}>
                  <input
                    id={id}
                    name={f.name}
                    required={f.required}
                    placeholder={f.placeholder}
                    defaultValue={String(value(f.name) ?? "")}
                    onChange={isNew && slugField && f.name === collection.titleField && !slugTouched ? (e) => setSlug(slugify(e.target.value)) : undefined}
                    className={inputClass}
                  />
                </FieldShell>
              );
          }
        })}

        <div className="flex flex-wrap items-center gap-3 border-t border-strut pt-6">
          <button type="submit" disabled={pending} className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-gate px-6 font-display font-bold text-night transition-colors hover:bg-gate-hot disabled:opacity-60">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {isNew ? `Add ${collection.singular}` : "Save changes"}
          </button>
          <a href={`/admin/${collection.id}`} className="px-3 text-sm text-haze hover:text-fog">Cancel</a>
        </div>
      </form>

      {!isNew && (
        <form
          action={deleteRecord.bind(null, collectionId, originalKey!)}
          onSubmit={(e) => {
            if (!confirm(`Delete this ${collection.singular}? This cannot be undone.`)) e.preventDefault();
          }}
          className="mt-6"
        >
          <button className="text-sm text-haze underline-offset-4 hover:text-gate hover:underline">Delete this {collection.singular}</button>
        </form>
      )}
    </>
  );
}
