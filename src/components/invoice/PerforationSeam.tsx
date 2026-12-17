"use client";

import { Scissors } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Reprint } from "@/components/motion/Reprint";
import { DURATION, EASE_MECHANICAL } from "@/lib/motion";
import { useSampleAudit } from "./SampleAuditContext";
import { usd } from "./money";

/** How far the optimised floor drops when torn. The space is always reserved below it, so nothing else moves. */
const SHEAR_PX = 20;

/**
 * Waste above the dashed line, the bill you actually need below. Tearing runs in three beats: a red hairline snips
 * along the perforation, the halves shear apart to show the desk, then the optimised floor snaps into bold.
 * Restoring runs the beats backwards. Only transform, opacity and clip-path move.
 */
export function PerforationSeam() {
  const { audit } = useSampleAudit();
  const reduce = useReducedMotion();
  const [torn, setTorn] = useState(false);
  const [settled, setSettled] = useState(false);
  const waste = audit.baseline - audit.final;

  const snipEnd = reduce ? 0 : DURATION.snip;
  const shearEnd = reduce ? 0 : DURATION.snip + DURATION.shear;

  // Beat three: the floor total takes its bold emphasis only once the halves have parted.
  useEffect(() => {
    if (!torn) return;
    const timer = window.setTimeout(() => setSettled(true), shearEnd * 1000);
    return () => window.clearTimeout(timer);
  }, [torn, shearEnd]);

  function toggle() {
    if (torn) setSettled(false);
    setTorn(!torn);
  }

  const cut = { duration: reduce ? 0 : DURATION.snip, ease: EASE_MECHANICAL, delay: torn ? 0 : reduce ? 0 : DURATION.shear };
  const shear = { duration: reduce ? 0 : DURATION.shear, ease: EASE_MECHANICAL, delay: torn ? snipEnd : 0 };

  return (
    <div className="group/seam">
      <m.div
        data-motion="waste"
        initial={false}
        animate={torn ? { x: 16, rotate: 0.4, opacity: 0.42 } : { x: 0, rotate: 0, opacity: 1 }}
        transition={shear}
        className="origin-left"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 bg-diff-del px-5 py-6 motion-safe:transition-transform motion-safe:duration-150 sm:px-10 group-has-[button:hover]/seam:-translate-y-px">
          <p className="font-mono text-xs">Bloated baseline</p>
          <p className="font-mono text-2xl">
            <Reprint value={usd(audit.baseline)} />
          </p>
          <p className="w-full text-sm text-ink-soft">
            Of which unnecessary: <Reprint className="font-mono text-redline" value={usd(waste)} /> a month
          </p>
        </div>
      </m.div>

      <div className="relative">
        <span aria-hidden="true" className="absolute -left-2.5 top-1/2 z-10 size-5 -translate-y-1/2 rounded-full bg-desk" />
        <span aria-hidden="true" className="absolute -right-2.5 top-1/2 z-10 size-5 -translate-y-1/2 rounded-full bg-desk" />
        <m.span
          aria-hidden="true"
          data-motion="snip"
          data-print="hide"
          initial={false}
          animate={{ scaleX: torn ? 1 : 0 }}
          transition={cut}
          className="absolute inset-x-0 top-1/2 h-[2px] origin-left -translate-y-1/2 bg-redline"
        />
        <div className="perforation flex justify-center py-3">
          <button
            type="button"
            aria-pressed={torn}
            onClick={toggle}
            className="group/cut relative inline-flex items-center gap-2 rounded-sm border border-ink bg-paper px-3 py-1.5 font-mono text-[0.8125rem] hover:bg-ink hover:text-paper"
          >
            <Scissors
              className="size-4 motion-safe:transition-transform motion-safe:duration-200 group-hover/cut:translate-x-1.5"
              strokeWidth={1.35}
              aria-hidden="true"
            />
            {torn ? "Restore waste" : "Tear off unnecessary spend"}
          </button>
        </div>
      </div>

      {/* The desk shows through the gap the floor leaves behind; the paper below it is always reserved. */}
      <div className="relative" style={{ paddingBottom: SHEAR_PX }}>
        <m.span
          aria-hidden="true"
          data-motion="desk"
          initial={false}
          animate={{ scaleY: torn ? 1 : 0 }}
          transition={shear}
          className="absolute inset-x-0 top-0 origin-top bg-desk"
          style={{ height: SHEAR_PX }}
        />
        <m.div data-motion="floor" initial={false} animate={{ y: torn ? SHEAR_PX : 0 }} transition={shear} className="relative bg-paper">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-[3px] border-ink px-5 py-6 motion-safe:transition-transform motion-safe:duration-150 sm:px-10 group-has-[button:hover]/seam:translate-y-0.5">
            <p className="font-mono text-xs">Optimised floor</p>
            <p
              className={`font-mono text-2xl ${settled ? "font-semibold text-ink" : "text-ink-soft"}`}
            >
              <Reprint value={usd(audit.final)} />
            </p>
            <p className="w-full text-sm text-ink-soft" aria-live="polite">
              {torn
                ? `Torn off: ${usd(waste)} a month. This is the bill with the strategies you have switched on below.`
                : "Same requests, same answers, priced with the strategies switched on below."}
            </p>
          </div>
        </m.div>
      </div>
    </div>
  );
}
