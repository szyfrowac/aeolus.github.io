"use client";

import { FormEvent, useState } from "react";
import { DronePropLottie } from "@/components/site/drone-lottie";
import Link from "next/link";
import { ArrowUpRight, Loader2, Plus } from "lucide-react";
import { faq } from "@/lib/content";
import { PageIntro } from "@/components/site/page-intro";


type JoinFormData = {
  name: string;
  idNumber: string;
  email: string;
  whyJoin: string;
  team: string;
  githubLink: string;
  projectsWorkedOn: string;
};

const initialFormData: JoinFormData = {
  name: "",
  idNumber: "",
  email: "",
  whyJoin: "",
  team: "",
  githubLink: "",
  projectsWorkedOn: "",
};

const fieldClass =
  "mt-2 w-full rounded-sm border border-strut bg-night/80 px-3 py-2.5 text-fog placeholder:text-haze transition-colors focus:border-gate focus:outline-none focus:ring-2 focus:ring-gate/30";

const steps = [
  { n: "01", title: "Apply", body: "Five minutes, right here. Tell us why, and what you have tinkered with. Coursework counts." },
  { n: "02", title: "Talk", body: "A short interview with people from the sub-team you picked. Half technical, half getting to know you." },
  { n: "03", title: "Build", body: "Join a project team and get a mentor. Your first workshop takes you from sketch to hover." },
];

const answers = [
  { q: "No experience?", a: "Most members start with none. Workshops cover CAD, electronics and flight control from zero." },
  { q: "How much time?", a: "Usually 5 to 10 hours a week. More in the weeks before a competition." },
  { q: "Which branch?", a: "Any branch, any year. Nucleus also needs people who run events, money and outreach." },
];

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="lab-label text-fog/90">{label}</span>
      {hint && <span className="ml-2 text-xs text-haze">{hint}</span>}
      {children}
    </label>
  );
}

export default function JoinPage() {
  const [formData, setFormData] = useState<JoinFormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const set = (key: keyof JoinFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setFormData((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatusMessage(null);
    setIsError(false);

    try {
      const response = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(payload.message ?? "The application could not be sent. Check your connection and try again.");
      }

      setStatusMessage("Application sent. We will email you about next steps.");
      setFormData(initialFormData);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      setIsError(true);
      setStatusMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Apply to join" eyebrow="Recruitment open" measure="Apply → Talk → Build">
        Open to every BPHC student, any branch, any year. We read every application and invite shortlisted students to
        a short interview.
      </PageIntro>

      <ol className="grid gap-5 md:grid-cols-3">
        {steps.map((st, i) => (
          <li key={st.n} data-reveal style={{ "--reveal-delay": `${i * 0.08}s` } as React.CSSProperties} className="lab-card p-6">
            <p className="font-mono text-sm text-gate">{st.n}</p>
            <h2 className="lab-title mt-3 text-2xl">{st.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-haze">{st.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-16 grid gap-14 md:grid-cols-[1fr_2fr]">
        <aside className="space-y-6 text-haze md:pt-2">
          <div className="lab-card flex items-center gap-3.5 p-4">
            <DronePropLottie size={46} label="Spinning quadrotor recruitment indicator" />
            <div>
              <p className="lab-label text-fog/90">F-Block flight line</p>
              <p className="mt-0.5 text-xs text-haze">Applications open across all 3 sub-teams</p>
            </div>
          </div>
          <dl className="space-y-5 border-t border-strut pt-6">
            {answers.map((x) => (
              <div key={x.q}>
                <dt className="font-display font-bold text-fog">{x.q}</dt>
                <dd className="mt-1 text-sm leading-relaxed">{x.a}</dd>
              </div>
            ))}
          </dl>
          <p className="lab-label border-t border-strut pt-6 text-haze">The three sub-teams</p>
          <div>
            <h2 className="font-display text-lg font-bold text-fog">Nucleus</h2>
            <p className="mt-1 text-sm leading-relaxed">Runs the club: events, sponsorships, finances and outreach.</p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-fog">Mechanical</h2>
            <p className="mt-1 text-sm leading-relaxed">Airframes, CAD, structures, aerodynamics and fabrication.</p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-fog">Avionics</h2>
            <p className="mt-1 text-sm leading-relaxed">Flight controllers, electronics, firmware and autonomy software.</p>
          </div>
        </aside>

        <form onSubmit={handleSubmit} className="lab-card grid gap-6 p-6 md:p-8">
          <p className="lab-label flex items-center justify-between border-b border-strut pb-4 text-haze">
            <span>Application form</span>
            <span>Takes about 5 min</span>
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            <Field label="Full name">
              <input required name="name" autoComplete="name" value={formData.name} onChange={set("name")} className={fieldClass} />
            </Field>
            <Field label="BITS ID">
              <input required name="idNumber" placeholder="2024A3PS0000H" value={formData.idNumber} onChange={set("idNumber")} className={fieldClass} />
            </Field>
          </div>
          <Field label="BITS email">
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              placeholder="f2024xxxx@hyderabad.bits-pilani.ac.in"
              value={formData.email}
              onChange={set("email")}
              className={fieldClass}
            />
          </Field>
          <Field label="Sub-team you want to join">
            <select required name="team" value={formData.team} onChange={set("team")} className={fieldClass}>
              <option value="" disabled>
                Choose one
              </option>
              <option>Nucleus</option>
              <option>Mechanical</option>
              <option>Avionics</option>
              <option>Not sure yet</option>
            </select>
          </Field>
          <Field label="GitHub profile" hint="Optional">
            <input type="url" name="githubLink" placeholder="https://github.com/…" value={formData.githubLink} onChange={set("githubLink")} className={fieldClass} />
          </Field>
          <Field label="Why do you want to join Aeolus?">
            <textarea required name="whyJoin" rows={4} value={formData.whyJoin} onChange={set("whyJoin")} className={fieldClass} />
          </Field>
          <Field label="Projects or experience" hint="Anything counts, including coursework and hobbies">
            <textarea required name="projectsWorkedOn" rows={4} value={formData.projectsWorkedOn} onChange={set("projectsWorkedOn")} className={fieldClass} />
          </Field>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center justify-center gap-2 rounded-sm bg-gate px-6 py-3.5 font-display font-bold text-night transition-colors hover:bg-gate-hot disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSubmitting ? "Sending application…" : "Send application"}
          </button>

          <p role="status" aria-live="polite" className={`text-sm ${isError ? "text-error" : "text-led"}`}>
            {statusMessage}
          </p>
        </form>
      </div>

      {/* Full FAQ */}
      <section aria-labelledby="faq-title" className="mt-24 grid gap-10 md:grid-cols-[1fr_2fr]">
        <div>
          <h2 id="faq-title" className="lab-title text-3xl">
            Questions
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-haze">
            Anything else? Email{" "}
            <a href="mailto:aeolus@hyderabad.bits-pilani.ac.in" className="text-fog underline decoration-gate underline-offset-4">
              aeolus@hyderabad.bits-pilani.ac.in
            </a>
            .
          </p>
          <div className="mt-8 space-y-2 text-sm">
            {[
              { href: "/fleet", label: "See what we fly" },
              { href: "/learn", label: "Start the tutorials now" },
              { href: "/events", label: "Come to a workshop first" },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="flex items-center gap-1.5 text-fog/85 hover:text-gate">
                <ArrowUpRight className="h-3.5 w-3.5" />
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="border-t border-strut">
          {faq.map((item) => (
            <details key={item.q} className="group border-b border-strut">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-lg font-bold text-fog [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus className="h-4 w-4 shrink-0 text-haze transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <p className="pb-6 pr-8 leading-relaxed text-haze">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
