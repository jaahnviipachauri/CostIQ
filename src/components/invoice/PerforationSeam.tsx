"use client";

import { Scissors } from "lucide-react";
import { useState } from "react";
import { useSampleAudit } from "./SampleAuditContext";
import { usd } from "./money";

/** Waste above the dashed line, the bill you actually need below. Tearing moves the waste aside. */
export function PerforationSeam() {
  const { audit } = useSampleAudit();
  const [torn, setTorn] = useState(false);
  const waste = audit.baseline - audit.final;

  return (
    <div>
      <div
        className={`flex flex-wrap items-baseline justify-between gap-3 bg-diff-del px-5 py-6 motion-safe:transition-[opacity,transform] motion-safe:duration-500 sm:px-10 ${torn ? "translate-x-3 opacity-45" : ""}`}
      >
        <p className="font-mono text-xs">Bloated baseline</p>
        <p className="font-mono text-2xl">{usd(audit.baseline)}</p>
        <p className="w-full text-sm text-ink-soft">
          Of which unnecessary: <span className="font-mono text-redline">{usd(waste)}</span> a month
        </p>
      </div>

      <div className={`relative motion-safe:transition-[margin] motion-safe:duration-500 ${torn ? "my-8" : "my-0"}`}>
        <span aria-hidden="true" className="absolute -left-2.5 top-1/2 size-5 -translate-y-1/2 rounded-full bg-desk" />
        <span aria-hidden="true" className="absolute -right-2.5 top-1/2 size-5 -translate-y-1/2 rounded-full bg-desk" />
        <div className="perforation flex justify-center py-3">
          <button
            type="button"
            aria-pressed={torn}
            onClick={() => setTorn(!torn)}
            className="inline-flex items-center gap-2 rounded-sm border border-ink bg-paper px-3 py-1.5 font-mono text-[0.8125rem] hover:bg-ink hover:text-paper"
          >
            <Scissors className="size-4" strokeWidth={1.35} aria-hidden="true" />
            {torn ? "Restore waste" : "Tear off unnecessary spend"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-[3px] border-ink px-5 py-6 sm:px-10">
        <p className="font-mono text-xs">Optimised floor</p>
        <p className="font-mono text-2xl font-semibold">{usd(audit.final)}</p>
        <p className="w-full text-sm text-ink-soft" aria-live="polite">
          {torn ? `Torn off: ${usd(waste)} a month. This is the bill with the strategies you have switched on below.` : "Same requests, same answers, priced with the strategies switched on below."}
        </p>
      </div>
    </div>
  );
}
