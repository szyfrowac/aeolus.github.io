export function PageIntro({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="border-b border-strut pb-10 pt-32 md:pt-40">
      <h1 className="font-display text-4xl font-semibold tracking-tight text-fog md:text-6xl">{title}</h1>
      {children && <div className="mt-4 max-w-2xl text-lg leading-relaxed text-haze">{children}</div>}
    </div>
  );
}
