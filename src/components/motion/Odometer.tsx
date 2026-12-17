"use client";

import { m } from "motion/react";
import { DURATION, EASE_MECHANICAL } from "@/lib/motion";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** One digit in a cash-register window: a 0–9 strip that slides to the current digit. */
function DigitSlot({ digit }: { digit: number }) {
  return (
    <span className="relative block h-[1.2em] overflow-hidden">
      <span className="invisible">0</span>
      <m.span
        data-motion="digit"
        className="absolute inset-x-0 top-0 flex flex-col"
        initial={false}
        animate={{ y: `${-digit * 1.2}em` }}
        transition={{ duration: DURATION.digit, ease: EASE_MECHANICAL }}
      >
        {DIGITS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </m.span>
    </span>
  );
}

/**
 * A formatted figure whose digits roll like a cash-register odometer when it changes. Slots are keyed from the
 * right, so units stay units when the figure gains a digit. Screen readers get the plain text.
 */
export function Odometer({ value }: { value: string }) {
  const chars = value.split("");
  return (
    <>
      <span className="sr-only">{value}</span>
      <span
        aria-hidden="true"
        className="inline-flex h-[1.2em] align-top leading-[1.2em]"
      >
        {chars.map((char, index) => {
          const fromRight = chars.length - index;
          return /\d/.test(char) ? (
            <DigitSlot key={`d${fromRight}`} digit={Number(char)} />
          ) : (
            <span key={`s${fromRight}`} className="block h-[1.2em]">
              {char}
            </span>
          );
        })}
      </span>
    </>
  );
}
