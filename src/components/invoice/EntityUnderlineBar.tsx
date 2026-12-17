"use client";

import { m } from "motion/react";
import { detectIntakeHints } from "@/lib/intake-hints";
import { DURATION, EASE_MECHANICAL } from "@/lib/motion";

const HINTS = [
  { key: "provider", label: "Provider" },
  { key: "volume", label: "Volume" },
  { key: "tokens", label: "Tokens" },
] as const;

/** Three quiet indicators under Line 00 that underline themselves as the description names each detail. */
export function EntityUnderlineBar({ text }: { text: string }) {
  const found = detectIntakeHints(text);
  return (
    <ul aria-label="Details found so far" className="flex gap-5 font-mono text-[0.6875rem] tracking-[0.08em] uppercase">
      {HINTS.map(({ key, label }) => (
        <li key={key} className={`relative pb-1 ${found[key] ? "text-ink" : "text-ink-soft/70"}`}>
          {label}
          <span className="sr-only">{found[key] ? ": found" : ": not found yet"}</span>
          <m.span
            aria-hidden="true"
            data-motion="entity"
            initial={false}
            animate={{ scaleX: found[key] ? 1 : 0 }}
            transition={{ duration: DURATION.patch, ease: EASE_MECHANICAL }}
            className="absolute inset-x-0 bottom-0 h-px origin-left bg-ink"
          />
        </li>
      ))}
    </ul>
  );
}
