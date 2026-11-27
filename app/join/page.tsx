"use client";

import { FormEvent, useState } from "react";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";

const DronePropLottie = dynamic(
  () => import("@/components/site/drone-lottie").then((m) => m.DronePropLottie),
  { ssr: false }
);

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
  "mt-2 w-full rounded border border-strut bg-night px-3 py-2.5 text-fog placeholder:text-haze/70 focus:border-gate focus:outline-none focus:ring-2 focus:ring-gate/40";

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
      <span className="font-display text-sm font-medium text-fog">{label}</span>
      {hint && <span className="ml-2 text-sm text-haze">{hint}</span>}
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
      <PageIntro title="Apply to join">
        Open to every BPHC student, any branch, any year. We read every application and invite shortlisted students
        to a short interview.
      </PageIntro>

      <div className="mt-12 grid gap-14 md:grid-cols-[1fr_2fr]">
        <aside className="space-y-6 text-haze md:pt-2">
          <div className="flex items-center gap-3.5 rounded-lg border border-strut bg-hull/60 p-4">
            <DronePropLottie size={46} label="Spinning quadrotor recruitment indicator" />
            <div>
              <p className="font-display text-xs font-semibold uppercase tracking-wider text-led">F-Block Flight Line</p>
              <p className="mt-0.5 text-xs text-haze">Applications open across all 3 sub-teams</p>
            </div>
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-fog">Nucleus</h2>
            <p className="mt-1 text-sm leading-relaxed">Runs the club: events, sponsorships, finances and outreach.</p>
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-fog">Mechanical</h2>
            <p className="mt-1 text-sm leading-relaxed">Airframes, CAD, structures, aerodynamics and fabrication.</p>
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-fog">Avionics</h2>
            <p className="mt-1 text-sm leading-relaxed">Flight controllers, electronics, firmware and autonomy software.</p>
          </div>
        </aside>

        <form onSubmit={handleSubmit} className="grid gap-6 rounded border border-strut bg-hull p-6 md:p-8">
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
            className="flex items-center justify-center gap-2 rounded bg-gate px-6 py-3 font-display font-semibold text-night transition-colors hover:bg-[#ff7be2] disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSubmitting ? "Sending application…" : "Send application"}
          </button>

          <p role="status" aria-live="polite" className={`text-sm ${isError ? "text-[#ff8a8a]" : "text-led"}`}>
            {statusMessage}
          </p>
        </form>
      </div>
    </main>
  );
}
