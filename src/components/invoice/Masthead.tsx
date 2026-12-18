import { BRAND } from "@/lib/brand";

const META = [
  ["Vendor", "Mixed LLM providers"],
  ["Status", "Un-audited"],
  ["Cycle", "Monthly"],
  ["Ref", "SAMPLE-2026"],
] as const;

/** The invoice header: a double rule, the billing details, then the headline. */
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
      <h1 className="enter mt-8 max-w-[16ch] font-serif text-[2.5rem] leading-[1.05] tracking-[-0.01em] sm:text-[3.5rem]">
        {BRAND.headline}
      </h1>
      <p className="enter mt-4 mb-8 text-lg text-ink-soft [--enter-delay:90ms]">{BRAND.tagline}</p>
    </header>
  );
}
