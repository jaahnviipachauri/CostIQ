"use client";

import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { listCost } from "@/lib/engine/list-price";
import { emptyLine, validateLine, type FieldErrors, type FormLine } from "@/lib/workload/form";
import { MAX_LINES } from "@/lib/workload/limits";
import { DescribePanel } from "./DescribePanel";
import { LineEditor } from "./LineEditor";
import { SpendSummary, type SpendLine } from "./SpendSummary";
import type { ModelOption } from "./types";
import { useWorkloadDraft } from "./useWorkloadDraft";

/** Waits for React to render before moving focus to a new or remaining control. */
function focusSoon(id: string): void {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

function priceLine(form: FormLine, position: number, model: ModelOption): SpendLine | FieldErrors {
  const result = validateLine(form);
  if (!result.ok) return result.errors;
  const { line } = result;
  if (line.inputTokens + line.outputTokens > model.contextTokens) {
    return { inputTokens: `${model.name} holds ${model.contextTokens.toLocaleString("en-US")} tokens per request, input and output together.` };
  }
  return {
    id: line.id,
    name: line.label ?? `Workload ${position}`,
    modelName: model.name,
    monthlyCost: listCost(model, line),
  };
}

const isPriced = (value: SpendLine | FieldErrors): value is SpendLine => "monthlyCost" in value;

export function WorkloadForm({ models, defaultModelId }: { models: ModelOption[]; defaultModelId: string }) {
  const modelsById = useMemo(() => new Map(models.map((model) => [model.id, model])), [models]);
  const modelIds = useMemo(() => new Set(modelsById.keys()), [modelsById]);
  const [lines, setLines] = useWorkloadDraft(modelIds, defaultModelId);
  const [errors, setErrors] = useState<Record<string, FieldErrors>>({});
  const [spend, setSpend] = useState<SpendLine[] | null>(null);
  const errorCount = Object.values(errors).reduce((total, line) => total + Object.keys(line).length, 0);

  const replaceLines = (next: FormLine[]) => {
    setLines(next);
    setSpend(null);
  };

  const changeLine = (id: string, change: Partial<FormLine>) => {
    replaceLines(lines.map((line) => (line.id === id ? { ...line, ...change } : line)));
    setErrors((previous) => {
      const remaining = { ...previous[id] };
      for (const field of Object.keys(change)) delete remaining[field as keyof FormLine];
      return { ...previous, [id]: remaining };
    });
  };

  const addLine = (copyOf?: FormLine) => {
    const id = `line-${crypto.randomUUID()}`;
    const next = copyOf ? { ...copyOf, id } : emptyLine(id, defaultModelId);
    const usesCaching = copyOf?.usesCaching ?? modelsById.get(defaultModelId)?.cachesAutomatically ?? false;
    replaceLines([...lines, { ...next, usesCaching }]);
    focusSoon(`${id}-provider`);
  };

  const removeLine = (id: string) => {
    replaceLines(lines.filter((line) => line.id !== id));
    setErrors((previous) => ({ ...previous, [id]: {} }));
    focusSoon("add-workload");
  };

  const calculate = () => {
    const found: Record<string, FieldErrors> = {};
    const priced: SpendLine[] = [];
    lines.forEach((line, index) => {
      const model = modelsById.get(line.modelId);
      if (!model) return;
      const outcome = priceLine(line, index + 1, model);
      if (isPriced(outcome)) priced.push(outcome);
      else found[line.id] = outcome;
    });
    setErrors(found);
    setSpend(priced.length === lines.length ? priced : null);

    const firstInvalid = lines.find((line) => found[line.id]);
    if (firstInvalid) {
      const order: (keyof FormLine)[] = ["requestsPerMonth", "inputTokens", "outputTokens", "repeatedPrefixPercent", "batchablePercent", "label"];
      const field = order.find((name) => found[firstInvalid.id]?.[name]);
      if (field) focusSoon(`${firstInvalid.id}-${field}`);
    } else {
      requestAnimationFrame(() => document.getElementById("spend-title")?.scrollIntoView({ block: "center" }));
    }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          calculate();
        }}
        className="min-w-0 space-y-6"
      >
        {lines.map((line, index) => (
          <LineEditor
            key={line.id}
            line={line}
            position={index + 1}
            models={models}
            errors={errors[line.id] ?? {}}
            canRemove={lines.length > 1}
            canAdd={lines.length < MAX_LINES}
            onChange={(change) => changeLine(line.id, change)}
            onDuplicate={() => addLine(line)}
            onRemove={() => removeLine(line.id)}
          />
        ))}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button type="submit" className="min-h-12 rounded-md bg-accent px-5 font-medium text-bg transition-colors hover:bg-accent-soft">
            Calculate current spend
          </button>
          <button
            id="add-workload"
            type="button"
            onClick={() => addLine()}
            disabled={lines.length >= MAX_LINES}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-control px-5 font-medium transition-colors hover:border-text disabled:opacity-40"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add another workload
          </button>
        </div>
        <p role="status" className="min-h-6 text-[0.9375rem] text-error">
          {errorCount > 0 && `${errorCount} ${errorCount === 1 ? "field needs" : "fields need"} a correction.`}
        </p>
      </form>
      <aside className="space-y-6 lg:sticky lg:top-24">
        <SpendSummary lines={spend} />
        <DescribePanel />
      </aside>
    </div>
  );
}
