"use client";

import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { FlickeringGrid } from "@/components/motion/FlickeringGrid";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { DESKTOP_QUERY } from "@/lib/motion";

/** The grid repeats every major rule, so drifting by up to one rule and wrapping is seamless. */
const MAJOR = 120;
/** The cutting mat drifts at this fraction of the page scroll, so it sits slightly below the paper. */
const DRIFT = 0.11;

/**
 * The drafting desk under the invoice: lamp falloff, matte grain, a cutting-mat grid and,
 * on wide screens, a ruler on the left edge and cells of the mat that flicker like figures being checked.
 * Purely decorative, fixed behind the page, never clickable, and left out of print. The flicker runs only
 * where the desk shows around the sheet (laptop widths and up) and is a still frame under reduced motion.
 */
export function DeskSurface() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (value) => -((value * DRIFT) % MAJOR));
  const wide = useMediaQuery(DESKTOP_QUERY);

  return (
    <div aria-hidden="true" data-print="hide" className="desk-chrome pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="desk-lamp absolute inset-0" />
      <div className="desk-mat-frame absolute inset-0">
        <m.div className="desk-mat absolute inset-x-0 top-0 h-[calc(100%+120px)] will-change-transform" style={reduce ? undefined : { y }}>
          {wide && <FlickeringGrid still={Boolean(reduce)} />}
        </m.div>
      </div>
      <div className="desk-grain absolute inset-0" />
      <div className="desk-ruler absolute inset-y-0 left-0 hidden w-4 xl:block" />
    </div>
  );
}
