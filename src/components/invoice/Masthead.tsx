import { IntelligencePulse } from "@/components/motion/IntelligencePulse";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { BRAND } from "@/lib/brand";

const META = [
  ["Vendor", "Mixed LLM providers"],
  ["Status", "Un-audited"],
  ["Cycle", "Monthly"],
  ["Ref", "SAMPLE-2026"],
] as const;

/** The ledger header: a double rule, the billing details, then the headline beside the intelligence pulse. */
export function Masthead() {
  return (
    <header className="px-5 pt-8 sm:px-10 sm:pt-10">
      <div className="border-y-[3px] border-double border-ink py-2">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-[0.6875rem] sm:flex sm:flex-wrap sm:justify-between">
          {META.map(([term, value]) => (
            <div key={term} className="flex gap-1.5">
              <dt className="text-ink-soft">{term}:</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid items-end gap-10 pb-10 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div>
          <h1 className="font-serif text-[2.75rem] leading-[1.02] tracking-[-0.015em] sm:text-[4rem]">
            {BRAND.headlineLines.map((line, index) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <span className="line-reveal block" style={{ "--line": index } as React.CSSProperties}>
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p className="enter mt-5 max-w-[46ch] text-lg leading-relaxed text-ink-soft [--enter-delay:180ms]">
            {BRAND.supporting}
          </p>
          <div className="enter mt-7 flex flex-wrap items-center gap-3 [--enter-delay:260ms]">
            <ButtonLink href="/workload">{BRAND.secondaryCta}</ButtonLink>
            <ButtonLink href="#how" variant="secondary">
              How COSTIQ works
            </ButtonLink>
          </div>
          <p className="enter mt-4 text-sm text-ink-soft [--enter-delay:320ms]">
            {BRAND.trust}
          </p>
        </div>
        <IntelligencePulse />
      </div>
    </header>
  );
}
