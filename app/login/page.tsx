import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageIntro } from "@/components/site/page-intro";
import { getViewer } from "@/lib/auth";
import { ALLOWED_EMAIL_DOMAIN, supabaseConfigured } from "@/lib/supabase/config";
import { GoogleSignIn } from "./google-sign-in";

export const metadata: Metadata = { title: "Member sign in", robots: { index: false } };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  domain: `Use your BITS Hyderabad Google account (@${ALLOWED_EMAIL_DOMAIN}).`,
  "not-member": "That account is not on the members list yet. Ask a club admin to add your email.",
  exchange: "Google sign-in did not finish. Try again.",
  "missing-code": "Google sign-in did not finish. Try again.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  if (await getViewer()) redirect("/admin");
  const error = params.error ? ERRORS[params.error] ?? "Something went wrong. Try again." : null;

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Member sign in" eyebrow="Aeolus members only" measure="BITS Google account · admin-approved">
        Club members sign in here to write blog posts and keep the site up to date.
      </PageIntro>

      <section className="lab-card max-w-xl p-8">
        {!supabaseConfigured ? (
          <p className="text-haze">
            Sign-in is not connected yet. A web team admin needs to finish the setup in <code className="font-mono text-fog">docs/ADMIN-SETUP.md</code>.
          </p>
        ) : (
          <>
            {error && (
              <p role="alert" className="mb-6 border-l-2 border-gate pl-4 text-sm text-fog">
                {error}
              </p>
            )}
            {params["signed-out"] && !error && <p className="mb-6 text-sm text-haze">You are signed out.</p>}
            <GoogleSignIn domain={ALLOWED_EMAIL_DOMAIN} />
            <p className="mt-6 text-sm leading-relaxed text-haze">
              Only BITS Hyderabad accounts that a club admin has added can sign in. New to the club?{" "}
              <a href="/join" className="text-fog underline decoration-gate underline-offset-4">Apply to join</a> first.
            </p>
          </>
        )}
      </section>
    </main>
  );
}
