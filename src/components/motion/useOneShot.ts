"use client";

import { useAnimate, useReducedMotion, type AnimationScope } from "motion/react";
import { useEffect, useRef } from "react";

type Animate = ReturnType<typeof useAnimate>[1];

/**
 * Plays an entrance once, the first time the element scrolls into view.
 * The server HTML is the finished state. After hydration, an element still below the fold is quietly put into
 * its starting state; one already on screen, or any element with reduced motion, simply stays finished.
 * Visibility is measured on the parent, because a starting state such as a full clip-path hides the element itself
 * from the browser's intersection check.
 */
export function useOneShot<T extends Element>(
  { amount, enabled = true }: { amount: number; enabled?: boolean },
  prepare: (element: T, animate: Animate) => void,
  play: (element: T, animate: Animate) => unknown,
): AnimationScope<T> {
  const [scope, animate] = useAnimate<T>();
  const reduce = useReducedMotion();
  const done = useRef(false);

  useEffect(() => {
    const element = scope.current;
    const watched = element?.parentElement;
    if (!element || !watched || !enabled || reduce || done.current) return;
    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return;

    prepare(element, animate);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || entry.intersectionRatio < amount) return;
        observer.disconnect();
        done.current = true;
        void play(element, animate);
      },
      { threshold: amount },
    );
    observer.observe(watched);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- arm once per mount, when enabled
  }, [enabled, reduce]);

  return scope;
}
