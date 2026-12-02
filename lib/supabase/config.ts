/** Supabase settings come from env. Until they are set the site serves the
 * content bundled in lib/ and the admin area explains how to connect. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** Only Google accounts on this domain may sign in (checked again server-side). */
export const ALLOWED_EMAIL_DOMAIN = "hyderabad.bits-pilani.ac.in";
