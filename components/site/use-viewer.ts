"use client";

import { useEffect, useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { ALLOWED_EMAIL_DOMAIN, supabaseConfigured } from "@/lib/supabase/config";

export type HeaderViewer = { firstName: string; avatarUrl?: string };

/**
 * Who is signed in, for the header only. It reads the session already stored in
 * the browser (no request on public pages), so pages stay static; the admin area
 * still checks membership and role on the server.
 */
export function useHeaderViewer(): HeaderViewer | null {
  const [viewer, setViewer] = useState<HeaderViewer | null>(null);

  useEffect(() => {
    if (!supabaseConfigured) return;
    const supabase = createBrowserSupabase();
    const read = (user: { email?: string; user_metadata?: Record<string, unknown> } | null | undefined) => {
      if (!user?.email || !user.email.toLowerCase().endsWith(`@${ALLOWED_EMAIL_DOMAIN}`)) return setViewer(null);
      const meta = user.user_metadata ?? {};
      const full = String(meta.full_name ?? meta.name ?? user.email.split("@")[0]);
      setViewer({
        firstName: full.split(/\s+/)[0],
        avatarUrl: (meta.avatar_url ?? meta.picture) as string | undefined,
      });
    };
    supabase.auth.getSession().then(({ data }) => read(data.session?.user));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => read(session?.user));
    return () => data.subscription.unsubscribe();
  }, []);

  return viewer;
}
