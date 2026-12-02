"use client";

import { useId, useRef, useState } from "react";
import { ImagePlus, Loader2, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import type { Slide } from "@/lib/admin/collections";

export const inputClass =
  "mt-2 w-full rounded-sm border border-strut bg-night/80 px-3 py-2.5 text-fog placeholder:text-haze/60 transition-colors focus:border-gate focus:outline-none focus:ring-2 focus:ring-gate/30";

export function FieldShell({ label, hint, error, htmlFor, children }: { label: string; hint?: string; error?: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="lab-label text-fog/90">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs leading-relaxed text-haze">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-gate">{error}</p>}
    </div>
  );
}

const MAX_BYTES = 8 * 1024 * 1024;

/** Uploads to the public `media` bucket and returns the public URL. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Pick an image file.");
  if (file.size > MAX_BYTES) throw new Error("Images must be under 8 MB.");
  const supabase = createBrowserSupabase();
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(error.message);
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}

export function ImageField({ name, label, hint, error, defaultValue, folder, required }: { name: string; label: string; hint?: string; error?: string; defaultValue?: string; folder: string; required?: boolean }) {
  const id = useId();
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setUploadError(null);
    try {
      setUrl(await uploadImage(file, folder));
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <FieldShell label={label} hint={hint} error={error ?? uploadError ?? undefined} htmlFor={id}>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-strut bg-night/80">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus aria-hidden className="h-6 w-6 text-haze" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <input id={id} name={name} value={url} onChange={(e) => setUrl(e.target.value)} required={required} placeholder="/photo.jpg or https://…" className={`${inputClass} !mt-0`} />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="inline-flex items-center gap-2 rounded-sm border border-strut px-3 py-1.5 text-sm text-fog hover:border-fog disabled:opacity-60">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
              {busy ? "Uploading…" : "Upload image"}
            </button>
            {url && (
              <button type="button" onClick={() => setUrl("")} className="rounded-sm px-3 py-1.5 text-sm text-haze hover:text-fog">
                Remove
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => onFile(e.target.files?.[0])} />
        </div>
      </div>
    </FieldShell>
  );
}

/** Repeatable gallery rows, serialised into one hidden JSON input. */
export function SlidesField({ name, label, error, defaultValue }: { name: string; label: string; error?: string; defaultValue?: Slide[] }) {
  const [slides, setSlides] = useState<Slide[]>(defaultValue ?? []);
  const [busyIndex, setBusyIndex] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const update = (i: number, patch: Partial<Slide>) => setSlides((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: number) =>
    setSlides((s) => {
      const j = i + d;
      if (j < 0 || j >= s.length) return s;
      const c = [...s];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });

  return (
    <FieldShell label={label} error={error ?? uploadError ?? undefined} hint="Each photo needs a caption. Photos without an image show a 'coming soon' card.">
      <input type="hidden" name={name} value={JSON.stringify(slides)} />
      <ol className="mt-3 space-y-3">
        {slides.map((s, i) => (
          <li key={i} className="grid gap-3 rounded-sm border border-strut bg-night/50 p-3 sm:grid-cols-[6rem_1fr_auto]">
            <label className="relative flex h-16 w-24 cursor-pointer items-center justify-center overflow-hidden rounded-sm border border-strut bg-night/80">
              {busyIndex === i ? (
                <Loader2 className="h-4 w-4 animate-spin text-haze" />
              ) : s.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.src} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus aria-hidden className="h-5 w-5 text-haze" />
              )}
              <span className="sr-only">Upload photo {i + 1}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setBusyIndex(i);
                  setUploadError(null);
                  try {
                    update(i, { src: await uploadImage(f, "gallery") });
                  } catch (err) {
                    setUploadError(err instanceof Error ? err.message : "Upload failed.");
                  } finally {
                    setBusyIndex(null);
                  }
                }}
              />
            </label>
            <div className="grid gap-2 sm:grid-cols-[1fr_6rem]">
              <input aria-label="Caption" value={s.caption} onChange={(e) => update(i, { caption: e.target.value })} placeholder="Caption" className={`${inputClass} !mt-0`} />
              <input aria-label="Year" value={s.year} onChange={(e) => update(i, { year: e.target.value })} placeholder="Year" className={`${inputClass} !mt-0`} />
            </div>
            <div className="flex items-start gap-1">
              <button type="button" aria-label="Move up" onClick={() => move(i, -1)} className="rounded-sm p-2 text-haze hover:text-fog"><ArrowUp className="h-4 w-4" /></button>
              <button type="button" aria-label="Move down" onClick={() => move(i, 1)} className="rounded-sm p-2 text-haze hover:text-fog"><ArrowDown className="h-4 w-4" /></button>
              <button type="button" aria-label="Remove photo" onClick={() => setSlides((x) => x.filter((_, j) => j !== i))} className="rounded-sm p-2 text-haze hover:text-gate"><Trash2 className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setSlides((s) => [...s, { caption: "", year: String(new Date().getFullYear()) }])} className="mt-3 inline-flex items-center gap-2 rounded-sm border border-strut px-3 py-1.5 text-sm text-fog hover:border-fog">
        <Plus className="h-3.5 w-3.5" /> Add photo
      </button>
    </FieldShell>
  );
}
