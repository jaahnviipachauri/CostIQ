"use client";

import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ShareControls } from "@/components/report/ShareControls";
import { SCENARIOS, type Assumptions, type ScenarioId } from "@/lib/optimise/simulate";
import type { WorkloadLine } from "@/lib/workload/schema";

type Created = { id: string; reference: string; path: string; key: string };

const REASONS: Record<string, string> = {
  "not-configured": "This site has no report storage set up yet, so reports cannot be saved. Your results above are unaffected.",
  "rate-limited": "Too many reports from this connection in the last hour. Try again later.",
  "nothing-priced": "None of these workloads could be priced, so there is nothing to report.",
  invalid: "Some figures did not pass the server's checks. Recalculate and try again.",
  "too-large": "This workload is too large to save as one report.",
  storage: "The report could not be saved. Nothing was published; try again in a moment.",
};

const sameAssumptions = (a: Assumptions, b: Assumptions) =>
  a.switchTo === b.switchTo && a.routedShare === b.routedShare && a.inputTrim === b.inputTrim && a.outputTrim === b.outputTrim;

/** Step 06: saves a snapshot of the results on screen and hands back a public link. Nothing is sent until the button is pressed. */
export function ShareReportPanel({
  lines,
  names,
  scenario,
  assumptions,
}: {
  lines: readonly WorkloadLine[];
  names: Record<string, string>;
  scenario: ScenarioId;
  assumptions: Assumptions;
}) {
  const [includeNames, setIncludeNames] = useState(false);
  const [state, setState] = useState<{ status: "idle" | "saving" | "error"; message?: string }>({ status: "idle" });
  const [created, setCreated] = useState<Created | null>(null);

  const scenarioId = sameAssumptions(assumptions, SCENARIOS[scenario].assumptions) ? scenario : "custom";
  const payload = { lines, scenario: scenarioId, assumptions, names, includeNames };
  const key = JSON.stringify(payload);
  const stale = created !== null && created.key !== key;

  const onGenerate = async () => {
    setState({ status: "saving" });
    try {
      const response = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: key });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; id?: string; reference?: string; path?: string; reason?: string };
      if (response.ok && data.ok && data.id && data.path && data.reference) {
        setCreated({ id: data.id, reference: data.reference, path: data.path, key });
        setState({ status: "idle" });
      } else {
        setState({ status: "error", message: REASONS[data.reason ?? ""] ?? "The report could not be made. Try again in a moment." });
      }
    } catch {
      setState({ status: "error", message: "Could not reach the server. Check your connection and try again." });
    }
  };

  return (
    <section aria-labelledby="share-report-title" className="border-t-[3px] border-ink pt-8">
      <p className="font-mono text-xs text-ink-soft">06 Share</p>
      <h3 id="share-report-title" className="mt-1 font-serif text-2xl sm:text-3xl">
        Make a shareable report
      </h3>
      <p className="mt-3 max-w-3xl text-[0.9375rem] leading-relaxed text-ink-soft">
        Saves a snapshot of these results (figures, models, strategies and the {scenarioId === "custom" ? "custom" : SCENARIOS[scenario].label.toLowerCase()}{" "}
        scenario on screen) at a public link that anyone with it can open. Your plain-English description is never included, and the report does not
        change if prices change later.
      </p>

      <div className="mt-5 space-y-5">
          <label className="flex items-start gap-3 text-[0.9375rem]">
            <input type="checkbox" checked={includeNames} onChange={(event) => setIncludeNames(event.target.checked)} className="mt-1 size-4 accent-ink" />
            <span>
              Include my workload names
              <span className="block text-sm text-ink-soft">Off by default. When off, the report says &ldquo;Workload 1&rdquo;, &ldquo;Workload 2&rdquo; and so on.</span>
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onGenerate}
              disabled={state.status === "saving"}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-redline px-5 font-medium text-paper hover:bg-redline-hover disabled:opacity-60"
            >
              {state.status === "saving" && (
                <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              )}
              {state.status === "saving" ? "Saving report…" : created ? "Generate a new report" : "Generate shareable report"}
            </button>
            {state.status === "error" && (
              <p role="alert" className="enter-quick text-[0.9375rem] text-error">
                {state.message}
              </p>
            )}
          </div>

          {created && (
            <div key={created.reference} className="enter border border-ink bg-paper px-5 py-5 sm:px-6">
              <p role="status" className="font-medium">
                Report {created.reference} saved.{" "}
                <Link href={created.path} className="text-redline underline underline-offset-2">
                  Open the report
                </Link>
              </p>
              {stale && (
                <p className="mt-2 text-sm text-advisory-ink">
                  Your results have changed since this report was made. It still shows the earlier figures; generate a new one to include the changes.
                </p>
              )}
              <div className="mt-4">
                <ShareControls path={created.path} title={`COSTIQ LLM cost report ${created.reference}`} summary="An LLM API cost report made with COSTIQ." />
              </div>
            </div>
          )}
      </div>
    </section>
  );
}
