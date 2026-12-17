"use client";

import { m } from "motion/react";
import { useRef, useState } from "react";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { DURATION, EASE_MECHANICAL, HOVER_QUERY } from "@/lib/motion";

interface Band {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * A drafting ruler for a table: a recessed band slides behind the body row under the pointer, with a red tick on
 * its left edge. Desktop pointers only; touch screens and print get the plain table.
 */
export function RulerTable({ children }: { children: React.ReactNode }) {
  const enabled = useMediaQuery(HOVER_QUERY);
  const frame = useRef<HTMLDivElement>(null);
  const [band, setBand] = useState<Band | null>(null);

  function track(event: React.PointerEvent) {
    const row = (event.target as Element).closest("tbody tr");
    if (!row || !frame.current) return;
    const outer = frame.current.getBoundingClientRect();
    const rect = row.getBoundingClientRect();
    setBand({ top: rect.top - outer.top, left: rect.left - outer.left, width: rect.width, height: rect.height });
  }

  if (!enabled) return <>{children}</>;
  return (
    <div ref={frame} className="relative" onPointerOver={track} onPointerLeave={() => setBand(null)}>
      {band && (
        <m.div
          aria-hidden="true"
          data-print="hide"
          initial={{ y: band.top, opacity: 0 }}
          animate={{ y: band.top, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DURATION.ruler, ease: EASE_MECHANICAL }}
          className="pointer-events-none absolute top-0 bg-recessed"
          style={{ left: band.left, width: band.width, height: band.height }}
        >
          <span className="absolute inset-y-1 -left-px w-[2px] bg-redline" />
        </m.div>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}
