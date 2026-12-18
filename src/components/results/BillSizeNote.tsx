import { formatUsd } from "@/lib/format";

/** Meterline's committed-capacity offer above $1,000 a month; an honest note below $50. Never part of the savings. */
export function BillSizeNote({
  baseline,
  optimised,
}: {
  baseline: number;
  optimised: number;
}) {
  if (baseline >= 1_000) {
    const discount = optimised * 0.2;
    return (
      <aside
        aria-labelledby="meterline-title"
        className="bg-ink px-5 py-6 text-paper sm:px-8"
      >
        <p className="font-mono text-xs text-paper/70">
          Shown separately · not part of the savings above
        </p>
        <h3
          id="meterline-title"
          className="mt-2 font-serif text-2xl sm:text-3xl"
        >
          Meterline could take about {formatUsd(discount)} more off each month.
        </h3>
        <p className="mt-3 max-w-3xl leading-relaxed text-paper/85">
          Meterline, which makes COSTIQ, sells committed LLM capacity at about
          20% below list price. On your optimised bill of {formatUsd(optimised)}{" "}
          a month, that is about {formatUsd(discount)} a month, or{" "}
          {formatUsd(discount * 12)} a year. This is Meterline&rsquo;s own
          offer, not a published provider price, so it is never added to the
          figures above. To talk to Meterline, make a shareable report below;
          its page has an optional contact form.
        </p>
      </aside>
    );
  }
  if (baseline < 50) {
    return (
      <aside
        aria-labelledby="small-bill-title"
        className="border-l-2 border-ink bg-paper px-5 py-4"
      >
        <h3 id="small-bill-title" className="font-medium">
          Your bill is already small.
        </h3>
        <p className="mt-1 max-w-3xl text-[0.9375rem] leading-relaxed text-ink-soft">
          At {formatUsd(baseline)} a month, the savings below are real but
          small. Changing models or code may cost more in time than it saves; it
          may be worth revisiting when your volume grows.
        </p>
      </aside>
    );
  }
  return null;
}
