"use client";

import { useOneShot } from "@/components/motion/useOneShot";
import { DURATION, EASE_STAMP_IMPACT } from "@/lib/motion";

/**
 * The red rubber stamp, tilted 2°. When the totals scroll into view it strikes once: a fast drop onto the paper,
 * then a 2px recoil. The tilt is the CSS `rotate` property, so the strike's transforms never undo it.
 */
export function VerificationStamp({ lines }: { lines: string[] }) {
  const scope = useOneShot<HTMLDivElement>(
    { amount: 0.7 },
    (element, animate) => void animate(element, { scale: 1.32, opacity: 0 }, { duration: 0 }),
    async (element, animate) => {
      await animate(element, { scale: 1, opacity: 0.92 }, { duration: DURATION.stampDrop, ease: EASE_STAMP_IMPACT });
      await animate(element, { y: [0, 2, 0] }, { duration: DURATION.stampRecoil, ease: "linear" });
    },
  );

  return (
    <div
      ref={scope}
      data-motion="stamp"
      role="img"
      aria-label={lines.join(". ")}
      className="inline-block -rotate-2 border-2 border-redline px-4 py-2.5 text-center font-mono text-redline select-none"
    >
      {lines.map((line, index) => (
        <p key={line} className={index === 0 ? "text-[0.8125rem] font-semibold tracking-[0.14em]" : "mt-1 text-[0.6875rem] tracking-[0.1em]"}>
          {line}
        </p>
      ))}
    </div>
  );
}
