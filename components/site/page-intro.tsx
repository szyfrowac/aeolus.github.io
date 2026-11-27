import Balancer from "react-wrap-balancer";
import { SplitHeadline } from "./split-headline";
import { ShaderBackdrop } from "./shader-backdrop";

export function PageIntro({
  title,
  eyebrow,
  accent = "gate",
  children,
}: {
  title: string;
  eyebrow?: string;
  accent?: "gate" | "led" | "cyan";
  children?: React.ReactNode;
}) {
  return (
    <div className="relative -mx-5 overflow-hidden border-b border-strut px-5 pb-10 pt-32 md:-mx-8 md:px-8 md:pt-40">
      <ShaderBackdrop accent={accent} />
      <div className="relative">
        {eyebrow && (
          <p className="mb-3 font-display text-xs font-semibold uppercase tracking-[0.18em] text-gate">
            {eyebrow}
          </p>
        )}
        <SplitHeadline className="font-display text-4xl font-semibold tracking-tight text-fog md:text-6xl">
          {title}
        </SplitHeadline>
        {children && (
          <div className="mt-4 max-w-2xl text-lg leading-relaxed text-haze">
            <Balancer>{children}</Balancer>
          </div>
        )}
      </div>
    </div>
  );
}
