"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";

/**
 * Loads only the DOM animation features and follows the visitor's reduced-motion setting everywhere.
 * Server components pass through as children, so the layout stays a server component.
 */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
