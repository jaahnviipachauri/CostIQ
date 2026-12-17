"use client";

import { useEffect, useRef, useState } from "react";

/** Rolls a figure towards its new value like a till, unless the visitor prefers reduced motion. */
export function useAnimatedNumber(target: number, durationMs = 450): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);

  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const began = performance.now();
    const step = (now: number) => {
      // A frame can be stamped slightly before the effect ran, so clamp at 0.
      const progress = instant ? 1 : Math.min(1, Math.max(0, (now - began) / durationMs));
      const eased = 1 - (1 - progress) ** 3;
      const value = start + (target - start) * eased;
      from.current = value;
      setShown(value);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return shown;
}
