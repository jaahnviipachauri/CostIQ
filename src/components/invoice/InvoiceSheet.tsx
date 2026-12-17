import { SawtoothEdge } from "./SawtoothEdge";

/** A single sheet of invoice paper on the desk. Full width on phones, 960px on larger screens. */
export function InvoiceSheet({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`mx-auto w-full max-w-[960px] ${className}`}>
      <SawtoothEdge side="top" />
      <div className="relative border-x border-hairline bg-paper print:border-0">{children}</div>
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
      <p className="font-mono text-xs text-ink-soft">{code}</p>
      <h2 id={headingId} className="mt-2 font-serif text-[1.75rem] leading-tight sm:text-[2.125rem]">
        {title}
      </h2>
      <div className="mt-7">{children}</div>
    </section>
  );
}
