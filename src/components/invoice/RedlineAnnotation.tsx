"use client";

import { m, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { createContext, useContext, useRef } from "react";
import { useHydrated } from "@/components/motion/useHydrated";
import { PEN_SCROLL_OFFSET } from "@/lib/motion";

/**
 * Dash length in screen pixels, longer than any mark. The stroke does not scale with the SVG, so its dashes are
 * measured on screen; a normalised pathLength would leave gaps in Chrome.
 */
const DASH = 2000;

const PATHS = {
  oval: "M52,3 C82,2 98,10 98,20 C98,32 76,38 48,38 C21,38 2,31 2,20 C2,9 24,2 58,4",
  strike: "M0,22 L100,18",
} as const;

/** How far the current row has been scrolled through its drawing window, 0 to 1. */
const PenProgress = createContext<MotionValue<number> | null>(null);

/** A list item whose red-pen marks and margin note follow the scroll position, forwards and back. */
export function PenRow({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: PEN_SCROLL_OFFSET });
  return (
    <li ref={ref} className={className}>
      <PenProgress.Provider value={scrollYProgress}>{children}</PenProgress.Provider>
    </li>
  );
}

/** Maps the row's progress to a value, or holds the finished state when there is no row, before hydration, or with reduced motion. */
function usePenValue<T>(range: [number, number], output: [T, T]): MotionValue<T> | T {
  const row = useContext(PenProgress);
  const done = useMotionValue(1);
  const value = useTransform(row ?? done, range, output, { clamp: true });
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  return row && hydrated && !reduce ? value : output[1];
}

/** A red-pen mark over its content: an oval round waste, or a strike through a cancelled line. Decorative. */
export function RedlineAnnotation({
  kind,
  window = [0, 0.8],
  children,
}: {
  kind: keyof typeof PATHS;
  window?: [number, number];
  children: React.ReactNode;
}) {
  const offset = usePenValue(window, [DASH, 0]);
  const oval = kind === "oval";
  return (
    <span className={`relative inline-block ${oval ? "" : "whitespace-nowrap"}`}>
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute overflow-visible ${oval ? "-inset-x-3 -inset-y-2" : "-inset-x-1 inset-y-0"}`}
        style={{ width: oval ? "calc(100% + 1.5rem)" : "calc(100% + 0.5rem)", height: oval ? "calc(100% + 1rem)" : "100%" }}
      >
        <m.path
          data-motion="pen"
          d={PATHS[kind]}
          fill="none"
          stroke="var(--color-redline)"
          strokeWidth={1.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ strokeDasharray: DASH, strokeDashoffset: offset }}
        />
      </svg>
    </span>
  );
}

/** A margin note in red italic. With `arrow`, a hairline arrow reaches back towards the marked line first. */
export function MarginNote({ arrow = false, className = "", children }: { arrow?: boolean; className?: string; children: React.ReactNode }) {
  const arrowOffset = usePenValue([0.05, 0.45], [DASH, 0]);
  const opacity = usePenValue([0.15, 0.55], [0, 1]);
  const x = usePenValue([0.15, 0.55], [-4, 0]);
  return (
    <p className={`relative font-serif text-[0.9375rem] italic leading-snug text-redline ${className}`}>
      {arrow && (
        <svg aria-hidden="true" viewBox="0 0 28 20" className="absolute -left-7 top-1 hidden h-5 w-7 overflow-visible md:block">
          <m.path
            data-motion="pen"
            d="M26,4 C16,2 8,6 3,15 M3,15 L3,9 M3,15 L9,13"
            fill="none"
            stroke="var(--color-redline)"
            strokeWidth={1}
            strokeLinecap="round"
            style={{ strokeDasharray: DASH, strokeDashoffset: arrowOffset }}
          />
        </svg>
      )}
      <m.span data-motion="note" className="block" style={{ opacity, x }}>
        {children}
      </m.span>
    </p>
  );
}
