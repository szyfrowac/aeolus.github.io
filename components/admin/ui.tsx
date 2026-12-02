import Link from "next/link";

export function AdminHeading({ kicker, title, children, action }: { kicker: string; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-strut pb-6">
      <div>
        <p className="lab-label text-haze">{kicker}</p>
        <h1 className="lab-title mt-3 text-3xl md:text-4xl">{title}</h1>
        {children && <div className="mt-3 max-w-2xl text-sm leading-relaxed text-haze">{children}</div>}
      </div>
      {action}
    </div>
  );
}

export function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-[42px] items-center rounded-sm bg-gate px-5 font-display text-sm font-bold text-night transition-colors hover:bg-gate-hot">
      {children}
    </Link>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error"; children: React.ReactNode }) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`mb-6 border-l-2 py-1 pl-4 text-sm ${tone === "error" ? "border-gate text-fog" : "border-led text-fog/90"}`}>
      {children}
    </p>
  );
}

export const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  submitted: "Waiting for review",
  published: "Published",
  rejected: "Changes requested",
};

export function StatusChip({ status }: { status: string }) {
  const tone =
    status === "published" ? "border-led/60 text-led" : status === "submitted" ? "border-gate/60 text-gate" : status === "rejected" ? "border-fog/50 text-fog" : "border-strut text-haze";
  return <span className={`lab-label rounded-sm border px-2 py-0.5 !text-[10px] ${tone}`}>{STATUS_LABEL[status] ?? status}</span>;
}
