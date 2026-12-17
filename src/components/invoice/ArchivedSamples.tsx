"use client";

import { RulerTable } from "./RulerTable";
import { useRef, useState } from "react";
import { useSampleAudit } from "./SampleAuditContext";
import { num, usd, usdWhole } from "./money";

/** Three sample workloads in a tabbed folder. Labelled as samples: there are no real audits yet. */
export function ArchivedSamples() {
  const { scenarios, setScenarioId } = useSampleAudit();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const scenario = scenarios[active];
  const baseline = scenario.audits["0000"].baseline;
  const routed = scenario.audits["1100"].final;
  const full = scenario.audits["1111"].final;

  const select = (index: number) => {
    const next = (index + scenarios.length) % scenarios.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Sample workloads"
        className="flex flex-wrap border-b border-ink"
      >
        {scenarios.map((item, index) => (
          <button
            key={item.id}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            id={`case-tab-${item.id}`}
            role="tab"
            type="button"
            aria-selected={index === active}
            aria-controls={`case-panel-${item.id}`}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") select(index + 1);
              if (event.key === "ArrowLeft") select(index - 1);
            }}
            className="-mb-px border border-transparent px-4 py-2 text-sm aria-selected:border-ink aria-selected:border-b-paper aria-selected:bg-paper aria-selected:font-medium"
          >
            {item.title}
          </button>
        ))}
      </div>
      <div
        id={`case-panel-${scenario.id}`}
        role="tabpanel"
        aria-labelledby={`case-tab-${scenario.id}`}
        className="pt-5"
      >
        <p className="max-w-[68ch] text-sm leading-relaxed text-ink-soft">
          <span className="mr-2 border border-ink px-1.5 py-0.5 font-mono text-[0.6875rem] font-medium text-ink">
            SAMPLE
          </span>
          {scenario.description}
        </p>
        <RulerTable>
          <table className="mt-5 w-full text-left text-sm">
            <caption className="sr-only">
              {scenario.title}: monthly cost before and after
            </caption>
            <tbody className="font-mono">
              <tr className="border-y border-rule">
                <th scope="row" className="py-3 font-sans font-normal">
                  Baseline · {scenario.baselineModel.name},{" "}
                  {num(scenario.requestsPerMonth)} req/mo
                </th>
                <td className="py-3 text-right">{usd(baseline)}</td>
              </tr>
              <tr className="border-b border-rule">
                <th scope="row" className="py-3 font-sans font-normal">
                  Switched and routed · {scenario.switchToName} +{" "}
                  {scenario.routeToName}
                </th>
                <td className="py-3 text-right">{usd(routed)}</td>
              </tr>
              <tr className="border-b border-rule">
                <th scope="row" className="py-3 font-sans font-normal">
                  Plus caching and batch
                </th>
                <td className="py-3 text-right">{usd(full)}</td>
              </tr>
              <tr className="border-b-[3px] border-ink">
                <th scope="row" className="py-3 font-sans font-semibold">
                  Annual recovery
                </th>
                <td className="py-3 text-right text-lg font-semibold">
                  {usdWhole((baseline - full) * 12)}
                </td>
              </tr>
            </tbody>
          </table>
        </RulerTable>
        <button
          type="button"
          onClick={() => {
            setScenarioId(scenario.id);
            document.getElementById("top")?.scrollIntoView();
          }}
          className="mt-4 text-sm underline underline-offset-4 hover:text-redline"
        >
          Load this sample into the bill
        </button>
      </div>
    </div>
  );
}
