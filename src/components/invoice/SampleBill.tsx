"use client";

import { RedlineAnnotation } from "./RedlineAnnotation";
import { useSampleAudit } from "./SampleAuditContext";
import { Reprint } from "@/components/motion/Reprint";
import { millions, num, usd } from "./money";

/** The first rows of the sample bill, visible straight under Line 00. */
export function SampleBill() {
  const { scenario, fullAudit } = useSampleAudit();
  const { requestsPerMonth: requests, baselineModel: model } = scenario;

  return (
    <div className="px-5 py-6 sm:px-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm">
          <span className="font-medium">Sample bill:</span> {scenario.title}, {num(requests)} requests a month
        </p>
        <span className="border border-ink px-1.5 py-0.5 font-mono text-[0.6875rem] font-medium">SAMPLE ESTIMATE</span>
      </div>
      <table className="mt-4 w-full text-left text-sm">
        <caption className="sr-only">Sample monthly bill for {scenario.title}</caption>
        <thead>
          <tr className="border-b border-ink font-mono text-[0.6875rem] text-ink-soft">
            <th scope="col" className="py-2 font-normal">Item</th>
            <th scope="col" className="hidden py-2 text-right font-normal sm:table-cell">Quantity</th>
            <th scope="col" className="hidden py-2 text-right font-normal sm:table-cell">Rate</th>
            <th scope="col" className="py-2 text-right font-normal">Amount</th>
          </tr>
        </thead>
        <tbody className="font-mono">
          <tr className="border-b border-rule">
            <th scope="row" className="py-2.5 font-sans font-normal">Input tokens · {model.name}</th>
            <td className="hidden py-2.5 text-right sm:table-cell"><Reprint row={0} value={millions(requests * scenario.inputTokens)} /></td>
            <td className="hidden py-2.5 text-right sm:table-cell"><Reprint row={0} value={`${usd(model.inputPerM)} /M`} /></td>
            <td className="py-2.5 text-right"><Reprint row={0} value={usd(scenario.baselineInput)} /></td>
          </tr>
          <tr className="border-b border-rule">
            <th scope="row" className="py-2.5 font-sans font-normal">Output tokens · {model.name}</th>
            <td className="hidden py-2.5 text-right sm:table-cell"><Reprint row={1} value={millions(requests * scenario.outputTokens)} /></td>
            <td className="hidden py-2.5 text-right sm:table-cell"><Reprint row={1} value={`${usd(model.outputPerM)} /M`} /></td>
            <td className="py-2.5 text-right"><Reprint row={1} value={usd(scenario.baselineOutput)} /></td>
          </tr>
          <tr className="border-b border-rule">
            <th scope="row" className="py-2.5 font-sans font-normal">Subtotal at list price</th>
            <td className="hidden sm:table-cell" />
            <td className="hidden sm:table-cell" />
            <td className="py-2.5 text-right">
              <RedlineAnnotation kind="strike">
                <Reprint row={2} value={usd(fullAudit.baseline)} />
              </RedlineAnnotation>
            </td>
          </tr>
          <tr>
            <th scope="row" className="py-2.5 font-sans font-semibold">Redlined, every strategy applied</th>
            <td className="hidden sm:table-cell" />
            <td className="hidden sm:table-cell" />
            <td className="py-2.5 text-right font-semibold"><Reprint row={3} value={usd(fullAudit.final)} /></td>
          </tr>
        </tbody>
      </table>
      <p className="mt-3 text-[0.8125rem] text-ink-soft">
        Invented volumes at real list prices, checked 16 December 2026, priced by the same code that prices your workload.
      </p>
    </div>
  );
}
