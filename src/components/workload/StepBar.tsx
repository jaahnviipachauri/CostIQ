const STEPS = [
  { code: "01", label: "Describe", live: true },
  { code: "02", label: "Verify", live: true },
  { code: "03", label: "Cost", live: true },
  { code: "04", label: "Compare", live: false },
  { code: "05", label: "Optimise", live: false },
  { code: "06", label: "Share", live: false },
];

/** Where the workload page sits in the audit. Steps 04–06 are still being built and say so. */
export function StepBar() {
  return (
    <nav aria-label="Audit steps" className="border-y border-hairline">
      <ol className="flex flex-wrap gap-x-6 gap-y-1 py-2.5 font-mono text-xs">
        {STEPS.map((step) => (
          <li key={step.code} className={step.live ? "text-ink" : "text-ink-soft"}>
            <span className="mr-1.5">{step.code}</span>
            {step.label}
            {!step.live && <span className="ml-1.5">(soon)</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
