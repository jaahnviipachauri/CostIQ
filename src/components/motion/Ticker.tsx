"use client";

import { animate, m, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { EASE_MECHANICAL, TIMING } from "@/lib/motion";

interface TickerProps {
  value: number;
  format(amount: number): string;
  /** Count up from this figure the first time the ticker scrolls into view. Leave out to start at the value. */
  from?: number;
}

/**
 * A figure that glides to its new value when it changes, so a scenario switch reads as a change rather than a
 * swap. Only the text changes, so the layout never moves. With reduced motion it simply shows the value.
 * While it moves it carries data-ticking; data-value always holds the settled figure, and a count-up gives
 * screen readers the settled figure from the start.
 */
export function Ticker({ value, format, from }: TickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const amount = useMotionValue(from ?? value);
  const text = useTransform(amount, format);

  useEffect(() => {
    const element = ref.current;
    if (reduce) return amount.jump(value);
    // A count-up waits until the figure is on screen; later changes play at once.
    if (from !== undefined && !seen) return;
    if (amount.get() === value) return;
    element?.setAttribute("data-ticking", "");
    const controls = animate(amount, value, { duration: TIMING.reveal, ease: EASE_MECHANICAL });
    void controls.then(() => element?.removeAttribute("data-ticking"));
    return () => {
      controls.stop();
      element?.removeAttribute("data-ticking");
    };
  }, [value, reduce, seen, from, amount]);

  const settled = format(value);
  // A count-up starts at the `from` figure until it scrolls into view, so screen readers get the settled
  // figure from hidden text instead of the moving one. Nothing visible changes.
  if (from !== undefined) {
    return (
      <>
        <span className="sr-only">{settled}</span>
        <m.span ref={ref} data-value={settled} aria-hidden="true">
          {text}
        </m.span>
      </>
    );
  }

  return (
    <m.span ref={ref} data-value={settled}>
      {text}
    </m.span>
  );
}
