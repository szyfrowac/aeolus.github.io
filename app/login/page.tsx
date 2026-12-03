import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, CircleAlert, CircleCheck, PenLine, ShieldCheck, Stamp } from "lucide-react";
import { BitsLogo } from "@/components/site/bits-logo";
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

/** What each role can do once inside (kept in step with docs/ADMIN-SETUP.md). */
const ROLES = [
  { role: "Writer", Icon: PenLine, text: "Write blog posts and send them to an editor for review." },
  { role: "Editor", Icon: Stamp, text: "Review and publish posts, and keep projects, team, timeline, events, sponsors and FAQ up to date." },
  { role: "Admin", Icon: ShieldCheck, text: "Add members, set roles, and handle join applications." },
];

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  if (await getViewer()) redirect("/admin");
  const error = params.error ? ERRORS[params.error] ?? "Something went wrong. Try again." : null;
  const signedOut = Boolean(params["signed-out"]) && !error;

  return (
    <main className="mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col px-5 pb-16 pt-24 md:px-8 md:pt-28">
      {/* Sheet strip, as on every page of the drawing set */}
      <div className="flex items-center justify-between gap-6 border-y border-strut py-2.5">
        <p className="lab-label flex items-center gap-3 text-fog/80">
          <span aria-hidden className="inline-block h-2 w-2 bg-gate" />
          Sheet M0
          <span className="text-haze">/</span>
          <span className="text-haze">Sign in</span>
        </p>
        <p className="lab-label hidden text-haze sm:block">Members only · BITS Google account</p>
      </div>

      <div className="grid flex-1 items-center gap-10 py-10 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-16 md:py-12">
        {/* The access card */}
        <section aria-labelledby="signin-title" className="lab-card relative p-7 sm:p-10">
          <div className="flex items-center gap-4">
            <Image src="/AeolsuLogo-removebg-preview.png" alt="Aeolus" width={96} height={48} className="logo-mark h-10 w-auto" />
            <span aria-hidden className="h-9 w-px bg-strut" />
            <BitsLogo className="h-10 w-auto" />
          </div>

          <h1
            id="signin-title"
            className="mt-9 font-display text-4xl font-extrabold uppercase leading-[0.95] text-fog [font-stretch:118%] sm:text-5xl"
          >
            Members&rsquo; hangar
          </h1>
          <p className="mt-4 max-w-md leading-relaxed text-haze">
            Sign in to write for the blog and keep the club&rsquo;s pages up to date.
          </p>

          <div className="mt-8">
            {!supabaseConfigured ? (
              <p className="border-l-2 border-gate pl-4 text-sm text-haze">
                Sign-in is not connected yet. A web team admin needs to finish the setup in{" "}
                <code className="font-mono text-fog">docs/ADMIN-SETUP.md</code>.
              </p>
            ) : (
              <>
                {error && (
                  <p role="alert" className="mb-5 flex items-start gap-3 rounded-sm border border-gate/50 bg-gate/10 px-4 py-3 text-sm text-fog">
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-gate" aria-hidden />
                    {error}
                  </p>
                )}
                {signedOut && (
                  <p role="status" className="mb-5 flex items-start gap-3 rounded-sm border border-strut px-4 py-3 text-sm text-haze">
                    <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-led" aria-hidden />
                    You are signed out.
                  </p>
                )}
                <GoogleSignIn domain={ALLOWED_EMAIL_DOMAIN} />
              </>
            )}
          </div>

          <p className="lab-label mt-7 border-t border-strut pt-5 !normal-case !tracking-normal text-haze">
            Only <span className="text-fog/90">@{ALLOWED_EMAIL_DOMAIN}</span> accounts that a club admin has added.
          </p>
        </section>

        {/* What members get */}
        <section aria-labelledby="inside-title">
          <h2 id="inside-title" className="lab-label text-haze">
            What&rsquo;s inside
          </h2>
          <ol className="mt-5 border-t border-strut">
            {ROLES.map(({ role, Icon, text }, i) => (
              <li key={role} className="flex gap-5 border-b border-strut py-5">
                <span className="lab-label pt-1 text-gate">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="flex items-center gap-2 font-display text-lg font-bold text-fog">
                    <Icon className="h-4 w-4 text-haze" aria-hidden />
                    {role}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-haze">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-haze">
            Admins choose each member&rsquo;s role. Not in the club yet?
          </p>
          <Link
            href="/join"
            className="mt-3 inline-flex items-center gap-2 font-display font-bold text-fog underline decoration-gate decoration-2 underline-offset-[6px] hover:text-gate"
          >
            Apply to join
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </main>
  );
}
