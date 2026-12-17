"use client";

import {
  SCENARIOS,
  type Assumptions,
  type ScenarioId,
} from "@/lib/optimise/simulate";

const IDS = Object.keys(SCENARIOS) as ScenarioId[];

interface ScenarioSimulatorProps {
  scenario: ScenarioId;
  assumptions: Assumptions;
  oneOffCost: string;
  onScenario: (id: ScenarioId) => void;
  onAssumptions: (next: Assumptions) => void;
  onOneOffCost: (value: string) => void;
}

function PercentField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (share: number) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm">
        {label}
      </label>
      <div className="mt-1 flex items-center gap-2">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={90}
          step={5}
          value={Math.round(value * 100)}
          onChange={(event) => {
            const parsed = Number(event.target.value);
            if (Number.isFinite(parsed))
              onChange(Math.min(90, Math.max(0, parsed)) / 100);
          }}
          className="w-20 rounded-sm border border-control bg-paper px-2.5 py-2 font-mono text-sm tabular-nums"
        />
        <span className="font-mono text-sm text-ink-soft">%</span>
      </div>
    </div>
  );
}

/** Section E: pick a scenario, then adjust the assumptions it rests on. Every change re-runs the calculation. */
export function ScenarioSimulator({
  scenario,
  assumptions,
  oneOffCost,
  onScenario,
  onAssumptions,
  onOneOffCost,
}: ScenarioSimulatorProps) {
  const preset = SCENARIOS[scenario].assumptions;
  const edited =
    preset.routedShare !== assumptions.routedShare ||
    preset.inputTrim !== assumptions.inputTrim ||
    preset.outputTrim !== assumptions.outputTrim;

  return (
    <section
      aria-labelledby="scenario-title"
      className="border border-ink bg-paper"
    >
      <div className="border-b border-hairline px-5 py-4 sm:px-6">
        <h3 id="scenario-title" className="font-mono text-xs">
          Scenario simulator
        </h3>
        <fieldset className="mt-3">
          <legend className="sr-only">Scenario</legend>
          <div className="flex flex-wrap gap-2">
            {IDS.map((id) => (
              <label
                key={id}
                className="inline-flex min-h-10 cursor-pointer items-center rounded-sm border border-ink px-4 font-mono text-sm has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-redline"
              >
                <input
                  type="radio"
                  name="scenario"
                  value={id}
                  checked={scenario === id}
                  onChange={() => onScenario(id)}
                  className="sr-only"
                />
                {SCENARIOS[id].label}
              </label>
            ))}
          </div>
        </fieldset>
        <p className="mt-3 max-w-3xl text-[0.9375rem] leading-relaxed text-ink-soft">
          {SCENARIOS[scenario].summary}
        </p>
      </div>
      <div className="grid gap-5 px-5 py-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <PercentField
          id="routed-share"
          label="Requests simple enough to route"
          value={assumptions.routedShare}
          onChange={(routedShare) =>
            onAssumptions({ ...assumptions, routedShare })
          }
        />
        <PercentField
          id="input-trim"
          label="Input tokens you could cut"
          value={assumptions.inputTrim}
          onChange={(inputTrim) => onAssumptions({ ...assumptions, inputTrim })}
        />
        <PercentField
          id="output-trim"
          label="Output tokens you could cut"
          value={assumptions.outputTrim}
          onChange={(outputTrim) =>
            onAssumptions({ ...assumptions, outputTrim })
          }
        />
        <div>
          <label htmlFor="one-off-cost" className="block text-sm">
            One-off cost to make the changes{" "}
            <span className="text-ink-soft">(optional)</span>
          </label>
          <div className="mt-1 flex items-center gap-2">
            <span className="font-mono text-sm text-ink-soft">$</span>
            <input
              id="one-off-cost"
              type="number"
              inputMode="decimal"
              min={0}
              value={oneOffCost}
              onChange={(event) => onOneOffCost(event.target.value)}
              className="w-32 rounded-sm border border-control bg-paper px-2.5 py-2 font-mono text-sm tabular-nums"
            />
          </div>
        </div>
      </div>
      <p className="border-t border-hairline px-5 py-3 text-sm text-ink-soft sm:px-6">
        {edited ? (
          <>
            You changed the {SCENARIOS[scenario].label.toLowerCase()}{" "}
            assumptions.{" "}
            <button
              type="button"
              onClick={() => onAssumptions(preset)}
              className="underline underline-offset-4 hover:text-ink"
            >
              Reset them
            </button>
          </>
        ) : (
          "These percentages are assumptions, not measurements. Change them to match what you know about your traffic."
        )}
      </p>
    </section>
  );
}
