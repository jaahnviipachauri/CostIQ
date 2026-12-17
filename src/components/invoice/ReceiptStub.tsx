"use client";

import { AnimatePresence, m } from "motion/react";
import { useEffect, useState } from "react";
import { DURATION, EASE_MECHANICAL } from "@/lib/motion";
import { useSampleAudit } from "./SampleAuditContext";
import { usdWhole } from "./money";

/**
 * Once the masthead and Line 00 scroll away, a slim stub slides down from the top edge of the paper
 * with the sample's totals. It has no height of its own, so nothing below it moves.
 */
export function ReceiptStub({ watch }: { watch: string }) {
  const { audit } = useSampleAudit();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const target = document.getElementById(watch);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0), {
      rootMargin: "-52px 0px 0px 0px",
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [watch]);

  return (
    <div data-print="hide" className="sticky top-[52px] z-20 h-0">
      <AnimatePresence>
        {shown && (
          <m.div
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: DURATION.stub, ease: EASE_MECHANICAL }}
            className="absolute inset-x-0 top-0 flex h-[38px] items-center gap-3 overflow-hidden border-b border-ink bg-paper px-5 font-mono text-[0.6875rem] whitespace-nowrap sm:px-10 sm:text-xs"
          >
            <span className="hidden text-ink-soft sm:inline">REF: SAMPLE-2026</span>
            <span aria-hidden="true" className="hidden text-hairline sm:inline">|</span>
            <span>
              BASELINE: <span className="tabular-nums">{usdWhole(audit.baseline)}</span>
            </span>
            <span aria-hidden="true">→</span>
            <span>
              REDLINED: <span className="font-semibold tabular-nums">{usdWhole(audit.final)}</span>
            </span>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
