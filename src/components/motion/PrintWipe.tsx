"use client";

import { useOneShot } from "@/components/motion/useOneShot";
import { DURATION, EASE_THERMAL } from "@/lib/motion";

/** Reveals its content left to right, like a thermal printer feeding a slip. Once, after the stamp. */
export function PrintWipe({ children }: { children: React.ReactNode }) {
  const scope = useOneShot<HTMLDivElement>(
    { amount: 0.6 },
    (element, animate) => void animate(element, { clipPath: "inset(0 100% 0 0)" }, { duration: 0 }),
    (element, animate) =>
      animate(element, { clipPath: "inset(0 0% 0 0)" }, { duration: DURATION.barcodeWipe, delay: DURATION.barcodeDelay, ease: EASE_THERMAL }),
  );
  return (
    <div ref={scope} data-motion="wipe">
      {children}
    </div>
  );
}
