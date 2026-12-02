import { NextResponse, type NextRequest } from "next/server";
import { createSessionClient } from "@/lib/supabase/server";
import { emailAllowed } from "@/lib/auth";

/** Google sends the visitor back here. We swap the code for a session, then make
 * sure the account is a BITS Hyderabad email that an admin has added. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const nextParam = url.searchParams.get("next") ?? "/admin";
  const next = nextParam.startsWith("/admin") ? nextParam : "/admin"; // never redirect off-site
  const fail = (reason: string) => NextResponse.redirect(new URL(`/login?error=${reason}`, url.origin));

  if (!code) return fail("missing-code");

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return fail("exchange");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !emailAllowed(user.email)) {
    await supabase.auth.signOut();
    return fail("domain");
  }

  const { data: member } = await supabase.from("members").select("email").eq("email", user.email!).maybeSingle();
  if (!member) {
    await supabase.auth.signOut();
    return fail("not-member");
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
