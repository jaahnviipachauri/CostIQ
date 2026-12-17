"use client";

import { useState, type CSSProperties } from "react";

/**
 * A figure that washes ochre for a moment when it is re-printed with a new value, cascading 20ms per `row`.
 * Nothing flashes on first render. The wash is a CSS animation, so reduced motion and print simply skip it.
 */
export function Reprint({ value, row = 0, className }: { value: string; row?: number; className?: string }) {
  const [seen, setSeen] = useState({ value, changed: false });
  if (seen.value !== value) setSeen({ value, changed: true });
  return (
    <span key={value} className={`${seen.changed ? "cell-reprint" : ""} ${className ?? ""}`} style={{ "--row": row } as CSSProperties}>
      {value}
    </span>
  );
}
