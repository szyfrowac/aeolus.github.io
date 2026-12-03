"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { can, requireViewer } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { getCollection, SLUG_RE, type Collection, type Field, type Slide } from "./collections";

export type FormState = { error?: string; fieldErrors?: Record<string, string> } | undefined;

const MAX_TEXT = 20000;

function parseField(field: Field, form: FormData): { value: unknown; error?: string } {
  const raw = form.get(field.name);
  const str = typeof raw === "string" ? raw.trim().slice(0, MAX_TEXT) : "";

  switch (field.kind) {
    case "checkbox":
      return { value: raw === "on" };
    case "number": {
      if (str === "") return field.required ? { value: null, error: "Required." } : { value: 0 };
      const n = Number(str);
      if (!Number.isFinite(n)) return { value: null, error: "Enter a number." };
      return { value: field.step === "any" ? n : Math.round(n) };
    }
    case "list":
      return { value: str.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 100) };
    case "slug":
      if (!SLUG_RE.test(str)) return { value: null, error: "Use lowercase letters, numbers and single dashes." };
      return { value: str };
    case "slides": {
      try {
        const arr = JSON.parse(str || "[]") as Slide[];
        if (!Array.isArray(arr)) throw new Error();
        const slides = arr
          .slice(0, 40)
          .map((s) => ({
            caption: String(s.caption ?? "").trim().slice(0, 300),
            year: String(s.year ?? "").trim().slice(0, 20),
            ...(s.src ? { src: String(s.src).trim().slice(0, 1000) } : {}),
            ...(s.placeholderNote ? { placeholderNote: String(s.placeholderNote).trim().slice(0, 300) } : {}),
          }))
          .filter((s) => s.caption);
        return { value: slides };
      } catch {
        return { value: [], error: "The gallery could not be read. Reload the page and try again." };
      }
    }
    case "image":
    case "text":
    case "textarea":
    case "select":
    default:
      if (!str) return field.required ? { value: null, error: "Required." } : { value: null };
      if (field.kind === "select" && field.options && !field.options.includes(str)) return { value: null, error: "Pick one of the options." };
      if (field.kind === "image" && !/^(\/|https:\/\/)/.test(str)) return { value: null, error: "Upload an image or paste an https:// link." };
      return { value: str };
  }
}

function refresh(collection: Collection, key: string) {
  for (const p of collection.revalidate) {
    if (p.includes("[key]")) {
      revalidatePath(p.replace("[key]", key));
    } else {
      revalidatePath(p);
    }
  }
}

export async function saveRecord(collectionId: string, originalKey: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  await requireViewer(can.manageContent);
  const collection = getCollection(collectionId);
  if (!collection) return { error: "Unknown section." };

  const row: Record<string, unknown> = {};
  const fieldErrors: Record<string, string> = {};
  for (const field of collection.fields) {
    if (field.createOnly && originalKey) continue; // keys never change after creation
    const { value, error } = parseField(field, form);
    if (error) fieldErrors[field.name] = error;
    else row[field.name] = value;
  }
  if (Object.keys(fieldErrors).length) return { error: "Check the highlighted fields.", fieldErrors };
  row.updated_at = new Date().toISOString();

  const supabase = await createSessionClient();
  let key = originalKey;
  if (originalKey) {
    const { error } = await supabase.from(collection.table).update(row).eq(collection.key, originalKey);
    if (error) return { error: friendly(error.message) };
  } else {
    const { data, error } = await supabase.from(collection.table).insert(row).select(collection.key).single();
    if (error) return { error: friendly(error.message) };
    key = String((data as unknown as Record<string, unknown>)[collection.key]);
  }

  refresh(collection, key!);
  redirect(`/admin/${collection.id}?saved=1`);
}

export async function deleteRecord(collectionId: string, key: string) {
  await requireViewer(can.manageContent);
  const collection = getCollection(collectionId);
  if (!collection) return;
  const supabase = await createSessionClient();
  const { error } = await supabase.from(collection.table).delete().eq(collection.key, key);
  if (error) redirect(`/admin/${collection.id}?error=${encodeURIComponent(friendly(error.message))}`);
  refresh(collection, key);
  redirect(`/admin/${collection.id}?deleted=1`);
}

function friendly(message: string) {
  if (/duplicate key/i.test(message)) return "That web address or id is already used. Pick another.";
  if (/row-level security|permission denied/i.test(message)) return "Your role does not allow this change.";
  return message;
}
