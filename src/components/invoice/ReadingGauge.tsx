"use client";

import { m, useReducedMotion, useScroll } from "motion/react";
import { useRef } from "react";
import { useHydrated } from "@/components/motion/useHydrated";

/** A 2px red hairline down the paper's right edge that fills as you read. Desktop only, never printed. */
export function ReadingGauge() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  if (hydrated && reduce) return null;
  return (
    <div ref={ref} aria-hidden="true" data-print="hide" className="pointer-events-none absolute inset-y-0 -right-px hidden w-[2px] lg:block">
      <m.div
        className="sticky top-[52px] h-[calc(100dvh-52px)] w-full origin-top bg-redline"
        style={{ scaleY: hydrated ? scrollYProgress : 0 }}
      />
    </div>
  );
}
