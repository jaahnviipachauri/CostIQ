"use client";

import { useOneShot } from "@/components/motion/useOneShot";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { DESKTOP_QUERY, SPRING_PAPERCLIP } from "@/lib/motion";

/** Resting tilt of the memo, in degrees. */
const REST = 0.8;

/**
 * Hangs the memo from its paperclip. On desktop it swings in once from 2.6°, overshoots to about 0.4° and settles
 * at 0.8°; on smaller screens it simply rests at 0.8°.
 */
export function MemoSwing({ className, children, ...rest }: React.ComponentProps<"aside">) {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const scope = useOneShot<HTMLElement>(
    { amount: 0.5, enabled: desktop },
    (element, animate) => void animate(element, { rotate: 2.6 }, { duration: 0 }),
    (element, animate) => animate(element, { rotate: REST }, SPRING_PAPERCLIP),
  );
  return (
    <aside
      ref={scope}
      data-motion="memo"
      className={className}
      style={{ transformOrigin: "2.75rem 0", transform: `rotate(${REST}deg)` }}
      {...rest}
    >
      {children}
    </aside>
  );
}
