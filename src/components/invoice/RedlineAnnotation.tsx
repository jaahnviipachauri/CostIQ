"use client";

import { useEffect, useRef, useState } from "react";

const PATHS = {
  oval: "M52,3 C82,2 98,10 98,20 C98,32 76,38 48,38 C21,38 2,31 2,20 C2,9 24,2 58,4",
  strike: "M0,22 L100,18",
} as const;

/**
 * Dash length in screen pixels, longer than any mark. The stroke does not scale with the SVG, so its dashes are
 * measured on screen; a normalised pathLength would leave gaps in Chrome.
 */
const DASH = 2000;

/**
 * A red-pen mark drawn over its content when it scrolls into view. With reduced motion the mark is already drawn.
 * The mark is decorative; what it points out is also said in text beside it.
 */
export function RedlineAnnotation({
  kind,
  delay = 0,
  children,
}: {
  kind: keyof typeof PATHS;
  delay?: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setDrawn(true);
        observer.disconnect();
      },
      { threshold: 0.8 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const inset = kind === "oval" ? "-inset-x-3 -inset-y-2" : "-inset-x-1 inset-y-0";
  return (
    <span ref={ref} className={`relative inline-block ${kind === "strike" ? "whitespace-nowrap" : ""}`}>
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute ${inset} overflow-visible`}
        style={{ width: kind === "oval" ? "calc(100% + 1.5rem)" : "calc(100% + 0.5rem)", height: kind === "oval" ? "calc(100% + 1rem)" : "100%" }}
      >
        <path
          d={PATHS[kind]}
          fill="none"
          stroke="var(--color-redline)"
          strokeWidth={1.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="redline-path"
          style={{ strokeDasharray: DASH, strokeDashoffset: drawn ? 0 : DASH, transitionDelay: `${delay}ms` }}
        />
      </svg>
    </span>
  );
}
