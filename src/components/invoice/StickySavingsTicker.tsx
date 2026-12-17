"use client";

import { useSampleAudit } from "./SampleAuditContext";
import { usd, usdWhole } from "./money";
import { useAnimatedNumber } from "./useAnimatedNumber";

function Figure({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="truncate font-mono text-[0.625rem] text-ink-soft xl:text-[0.6875rem]">{label}</dt>
      <dd className={`mt-0.5 font-mono tabular-nums xl:mt-1 ${strong ? "text-sm font-semibold xl:text-xl" : "text-[0.8125rem] xl:text-sm"}`}>{value}</dd>
    </div>
  );
}

/** A till-roll subtotal in the desk margin on wide screens, and a slim bar at the bottom on smaller ones. */
export function StickySavingsTicker() {
  const { audit, scenario } = useSampleAudit();
  const baseline = useAnimatedNumber(audit.baseline);
  const redlined = useAnimatedNumber(audit.final);
  const annual = useAnimatedNumber((audit.baseline - audit.final) * 12);

  return (
    <aside
      aria-label="Sample subtotal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-paper px-4 py-2.5 print:hidden xl:sticky xl:inset-auto xl:top-20 xl:w-48 xl:border xl:px-4 xl:py-4"
    >
      <p className="hidden font-mono text-[0.6875rem] text-ink-soft xl:block">Sample estimate · {scenario.label}</p>
      <dl className="grid grid-cols-3 gap-2 xl:mt-3 xl:grid-cols-1 xl:gap-4 xl:border-t xl:border-dashed xl:border-hairline xl:pt-4">
        <Figure label="Baseline/mo" value={usd(baseline)} />
        <Figure label="Redlined/mo" value={usd(redlined)} />
        <Figure label="Annual savings" value={usdWhole(annual)} strong />
      </dl>
      <p aria-live="polite" className="sr-only">
        Sample annual savings {usdWhole((audit.baseline - audit.final) * 12)}
      </p>
    </aside>
  );
}
