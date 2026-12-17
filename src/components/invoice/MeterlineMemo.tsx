import Link from "next/link";
import { MemoSwing } from "@/components/motion/MemoSwing";

/** A note from the company that pays for COSTIQ, clipped to the bottom of the invoice. */
export function MeterlineMemo({ href }: { href: string }) {
  return (
    <MemoSwing aria-labelledby="memo-heading" className="desk-chrome relative mx-auto -mt-2 w-[min(100%-2rem,560px)] border border-hairline bg-recessed px-6 pb-6 pt-7 shadow-[0_1px_1px_rgb(20_20_19/0.07),0_8px_14px_-8px_rgb(38_32_24/0.2)] print:shadow-none">
      <svg aria-hidden="true" viewBox="0 0 24 56" className="absolute -top-6 left-8 h-14 w-6" fill="none" stroke="var(--color-ink-soft)" strokeWidth="1">
        <path d="M8 40V10a5 5 0 0 1 10 0v34a8 8 0 0 1-16 0V16" />
      </svg>
      <p id="memo-heading" className="font-mono text-xs text-ink-soft">
        Attached note from Meterline
      </p>
      <p className="mt-3 font-serif text-[1.0625rem] italic leading-relaxed">
        Leaving significant spend uncaptured? Meterline sells committed LLM capacity, about 20% below list price, and
        helps teams set up routing, caching and migration tests without dropping quality.
      </p>
      <p className="mt-2 text-[0.8125rem] text-ink-soft">
        Meterline pays for COSTIQ. Its offer is always shown apart from your savings, never mixed into them.
      </p>
      <Link href={href} className="mt-4 inline-block text-sm font-medium text-redline underline underline-offset-4 hover:text-redline-hover">
        Check whether your bill qualifies →
      </Link>
    </MemoSwing>
  );
}
