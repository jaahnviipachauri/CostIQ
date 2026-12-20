import { SawtoothEdge } from "./SawtoothEdge";

/** An L-shaped drafting crop mark, 12px a side, just outside a top corner of the paper stack. */
function CropMark({ side }: { side: "left" | "right" }) {
  return (
    <span
      aria-hidden="true"
      className={`desk-chrome pointer-events-none absolute -top-5 hidden size-3 border-t border-chrome/60 lg:block print:hidden ${
        side === "left" ? "-left-5 border-l" : "-right-5 border-r"
      }`}
    />
  );
}

/**
 * A single sheet of invoice paper on the desk. Full width on phones, 960px on larger screens.
 * From lg up (where the desk shows 32px either side), two carbon copies peek out behind it; the top sheet itself is never rotated,
 * so every table and number stays level.
 */
export function InvoiceSheet({
  children,
  margin,
  className = "",
}: {
  children: React.ReactNode;
  /** Things tucked behind the sheet's edges, such as the cardstock section tabs. */
  margin?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative isolate mx-auto w-full max-w-[960px] ${className}`}>
      <div
        aria-hidden="true"
        data-print="hide"
        className="desk-chrome desk-sheet-back pointer-events-none absolute inset-x-0 top-[9px] bottom-[9px] -z-10 hidden border border-hairline bg-sheet-back lg:block"
        style={{ transform: "translate(6px, 6px) rotate(0.35deg)" }}
      />
      <div
        aria-hidden="true"
        data-print="hide"
        className="desk-chrome desk-sheet-back pointer-events-none absolute inset-x-0 top-[9px] bottom-[9px] -z-20 hidden border border-rule bg-cardstock-alt lg:block"
        style={{ transform: "translate(-5px, 10px) rotate(-0.22deg)" }}
      />
      {margin}
      <CropMark side="left" />
      <CropMark side="right" />
      <SawtoothEdge side="top" />
      <div className="relative border-x border-hairline bg-paper shadow-sheet print:border-0 print:shadow-none">
        {children}
      </div>
      <SawtoothEdge side="bottom" />
    </div>
  );
}

/** One numbered part of the invoice: a ruled label row, then its content. */
export function InvoiceSection({
  id,
  code,
  title,
  children,
  className = "",
}: {
  id?: string;
  code: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  const headingId = id ? `${id}-heading` : undefined;
  return (
    <section id={id} aria-labelledby={headingId} className={`border-t border-hairline px-5 py-10 sm:px-10 sm:py-12 ${className}`}>
      <p className="reveal font-mono text-xs text-ink-soft">{code}</p>
      <h2 id={headingId} className="reveal mt-2 font-serif text-[1.75rem] leading-tight sm:text-[2.125rem]">
        {title}
      </h2>
      <div className="reveal mt-7">{children}</div>
    </section>
  );
}
