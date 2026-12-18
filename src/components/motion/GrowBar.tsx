"use client";

import { m } from "motion/react";
import { EASE_MECHANICAL, TIMING } from "@/lib/motion";

/**
 * One bar of a chart. It grows to its value the first time the chart is on screen, one bar after another, and
 * glides when the value changes. Reduced motion shows it at full length; print always does.
 */
export function GrowBar({
  className,
  left,
  width,
  index,
  from = "left",
}: {
  className: string;
  /** Left edge and width, as percentages of the track. */
  left: number;
  width: number;
  index: number;
  /** The end the bar grows from: a saving is taken off from the right of the bill. */
  from?: "left" | "right";
}) {
  return (
    <m.span
      data-motion="bar"
      className={`${className} motion-safe:transition-[left,width] motion-safe:duration-[450ms] motion-safe:ease-out`}
      style={{ left: `${left}%`, width: `${width}%`, originX: from === "left" ? 0 : 1 }}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ duration: TIMING.enter, delay: index * TIMING.stagger, ease: EASE_MECHANICAL }}
    />
  );
}
