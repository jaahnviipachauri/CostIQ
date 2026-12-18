"use client";

import { useEffect, useState } from "react";

/**
 * The COSTIQ analysis pulse, shown only while a description is really being analysed. A red scan line crosses a
 * ledger ruler and a clock counts the real seconds. It claims no steps: the server does the work in one request
 * and reports nothing until it is done, so there is no progress to show beyond time passing.
 */
export function AnalysisPulse() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div role="status" className="enter-quick mt-4 border border-hairline bg-paper px-4 py-3">
      <div aria-hidden="true" className="relative h-6 overflow-hidden [container-type:inline-size]">
        <span className="absolute inset-x-0 bottom-0 h-px bg-hairline" />
        <span
          className="absolute inset-x-0 bottom-0 h-2"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to right, var(--color-hairline) 0 1px, transparent 1px 8px), repeating-linear-gradient(to right, var(--color-ink-soft) 0 1px, transparent 1px 64px)",
            backgroundSize: "100% 6px, 100% 8px",
            backgroundPosition: "bottom",
            backgroundRepeat: "repeat-x",
          }}
        />
        <span className="pulse-scan absolute inset-y-0 left-0 flex w-16 items-stretch justify-end">
          <span className="w-full bg-gradient-to-r from-transparent to-redline/15" />
          <span className="w-px bg-redline" />
        </span>
      </div>
      <p className="mt-2 flex items-baseline justify-between gap-4 text-sm">
        <span>Reading your description and filling in the form.</span>
        {/* Hidden from screen readers, or every second would be announced. */}
        <span aria-hidden="true" className="font-mono tabular-nums text-ink-soft">
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </span>
      </p>
    </div>
  );
}
