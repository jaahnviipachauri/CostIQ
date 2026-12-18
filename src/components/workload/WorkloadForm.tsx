"use client";

import { Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { HANDOFF_KEY } from "@/lib/handoff";
import { canServe, currentCost } from "@/lib/engine/price";
import type { IntakeLine } from "@/lib/intake/schema";
import type { OptimiseCatalogue } from "@/lib/optimise/types";
import type { IntakeResult } from "@/lib/intake/service";
import { toFormLine } from "@/lib/intake/to-form";
import {
  emptyLine,
  validateLine,
  type FieldErrors,
  type FormLine,
  type MarkableField,
} from "@/lib/workload/form";
import { MAX_LINES } from "@/lib/workload/limits";
import type { WorkloadLine } from "@/lib/workload/schema";
import { OptimisationResults } from "@/components/results/OptimisationResults";
import { CostBreakdown } from "./CostBreakdown";
import { DescribePanel } from "./DescribePanel";
import { INTAKE_MESSAGES, type IntakeProblem } from "./intake-messages";
import { LineEditor } from "./LineEditor";
import { ReviewBanner } from "./ReviewBanner";
import { SpendSummary, type CostRow } from "./SpendSummary";
import type { ModelOption } from "./types";
import { useWorkloadDraft } from "./useWorkloadDraft";

/** Waits for React to render before moving focus to a new or remaining control. */
function focusSoon(id: string, scroll = true): void {
  requestAnimationFrame(() => {
    const element = document.getElementById(id);
    element?.focus({ preventScroll: !scroll });
    if (scroll) element?.scrollIntoView({ block: "center" });
  });
}

/** The element id each field's control uses inside LineEditor. */
const CONTROL_ID: Partial<Record<keyof FormLine, string>> = {
  modelId: "model",
};
const FIELD_ORDER: (keyof FormLine)[] = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "repeatedPrefixPercent",
  "batchablePercent",
  "label",
];
const controlId = (lineId: string, field: keyof FormLine) =>
  `${lineId}-${CONTROL_ID[field] ?? field}`;

type Evaluation =
  | { ok: true; row: CostRow; line: WorkloadLine }
  | { ok: false; errors: FieldErrors };

function evaluate(
  form: FormLine,
  position: number,
  model: ModelOption | undefined,
): Evaluation {
  const result = validateLine(form);
  if (!result.ok) return result;
  if (!model)
    return { ok: false, errors: { modelId: "Choose the model you use." } };
  const { line } = result;
  if (!canServe(line, model)) {
    return {
      ok: false,
      errors: {
        inputTokens: `${model.name} holds ${model.contextTokens.toLocaleString("en-US")} tokens per request, input and output together.`,
      },
    };
  }
  return {
    ok: true,
    line,
    row: {
      id: line.id,
      name: line.label ?? `Workload ${position}`,
      modelName: `${model.provider} ${model.name}`,
      requestsPerMonth: line.requestsPerMonth,
      cost: currentCost(line, model),
    },
  };
}

function isIntakeResult(value: unknown): value is IntakeResult {
  if (typeof value !== "object" || value === null || !("ok" in value))
    return false;
  return value.ok === true
    ? Array.isArray((value as { lines?: unknown }).lines)
    : typeof (value as { reason?: unknown }).reason === "string";
}

interface Review {
  count: number;
  notes: string[];
  previous: FormLine[];
}

interface WorkloadFormProps {
  models: ModelOption[];
  defaultModelId: string;
  intakeAvailable: boolean;
  /** Prices, tier placements and benchmarks for the savings dashboard. */
  catalogue: OptimiseCatalogue;
}

export function WorkloadForm({
  models,
  defaultModelId,
  intakeAvailable,
  catalogue,
}: WorkloadFormProps) {
  const modelsById = useMemo(
    () => new Map(models.map((model) => [model.id, model])),
    [models],
  );
  const modelIds = useMemo(() => new Set(modelsById.keys()), [modelsById]);
  const [lines, setLines] = useWorkloadDraft(modelIds, defaultModelId);
  /** Totals and errors show after the first Calculate, then follow every edit. */
  const [calculated, setCalculated] = useState(false);
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<IntakeProblem | null>(null);
  const [review, setReview] = useState<Review | null>(null);

  const evaluations = useMemo(
    () =>
      lines.map((line, index) =>
        evaluate(line, index + 1, modelsById.get(line.modelId)),
      ),
    [lines, modelsById],
  );
  const errors: Record<string, FieldErrors> = {};
  if (calculated) {
    evaluations.forEach((evaluation, index) => {
      if (!evaluation.ok) errors[lines[index]!.id] = evaluation.errors;
    });
  }
  const errorCount = Object.values(errors).reduce(
    (total, line) => total + Object.keys(line).length,
    0,
  );
  const rows =
    calculated && errorCount === 0
      ? evaluations.flatMap((evaluation) =>
          evaluation.ok ? [evaluation.row] : [],
        )
      : null;
  const ready = rows !== null;
  const validLines = useMemo(
    () => (ready ? evaluations.flatMap((evaluation) => (evaluation.ok ? [evaluation.line] : [])) : null),
    [evaluations, ready],
  );
  const lineNames = useMemo(
    () => Object.fromEntries((rows ?? []).map((row) => [row.id, row.name])),
    [rows],
  );

  const changeLine = (id: string, change: Partial<FormLine>) => {
    setLines(
      lines.map((line) => {
        if (line.id !== id) return line;
        const next = { ...line, ...change };
        if (line.marks) {
          const marks = { ...line.marks };
          for (const field of Object.keys(change))
            delete marks[field as keyof typeof marks];
          next.marks = Object.keys(marks).length > 0 ? marks : undefined;
        }
        return next;
      }),
    );
  };

  const addLine = (copyOf?: FormLine) => {
    const id = `line-${crypto.randomUUID()}`;
    const next = copyOf ? { ...copyOf, id } : emptyLine(id, defaultModelId);
    const usesCaching =
      copyOf?.usesCaching ??
      modelsById.get(defaultModelId)?.cachesAutomatically ??
      false;
    setLines([...lines, { ...next, usesCaching }]);
    focusSoon(`${id}-provider`);
  };

  const removeLine = (id: string) => {
    setLines(lines.filter((line) => line.id !== id));
    focusSoon("add-workload");
  };

  const firstProblemField = (): string | null => {
    for (const [index, evaluation] of evaluations.entries()) {
      if (evaluation.ok) continue;
      const field = FIELD_ORDER.find((name) => evaluation.errors[name]);
      if (field) return controlId(lines[index]!.id, field);
    }
    return null;
  };

  const calculate = () => {
    setCalculated(true);
    const invalid = firstProblemField();
    if (invalid) {
      focusSoon(invalid);
    } else {
      setReview(null);
      requestAnimationFrame(() =>
        document
          .getElementById("spend-title")
          ?.scrollIntoView({ block: "center" }),
      );
    }
  };

  const analyse = async (text = description) => {
    setBusy(true);
    setProblem(null);
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: text }),
      });
      const result: unknown = await response.json().catch(() => null);
      if (!isIntakeResult(result)) {
        setProblem(response.ok ? "invalid" : "provider");
        return;
      }
      if (!result.ok) {
        setProblem(
          result.reason in INTAKE_MESSAGES ? result.reason : "provider",
        );
        return;
      }
      const filled = result.lines.map((line: IntakeLine) =>
        toFormLine(line, `line-${crypto.randomUUID()}`, models),
      );
      setReview({
        count: filled.length,
        notes: result.notes,
        previous: review?.previous ?? lines,
      });
      setLines(filled);
      setCalculated(false);
      focusSoon("review-title");
    } catch {
      setProblem("network");
    } finally {
      setBusy(false);
    }
  };

  /** Goes to the first value that must be filled in, or else to the top of the first workload. */
  const editReviewed = () => {
    for (const line of lines) {
      const field = FIELD_ORDER.find(
        (name) => line.marks?.[name as MarkableField] === "missing",
      );
      if (field) return focusSoon(controlId(line.id, field));
    }
    focusSoon(`${lines[0]!.id}-provider`);
  };

  const undoReview = () => {
    if (!review) return;
    setLines(review.previous);
    setReview(null);
    setCalculated(false);
    focusSoon("description");
  };

  // A description typed on the landing page arrives once through sessionStorage.
  useEffect(() => {
    const handed = sessionStorage.getItem(HANDOFF_KEY);
    if (!handed) return;
    sessionStorage.removeItem(HANDOFF_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a one-time read of browser-only storage after hydration
    setDescription(handed);
    if (intakeAvailable) void analyse(handed);
    else focusSoon("description");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once on arrival
  }, []);

  return (
    <div className="space-y-8">
      <DescribePanel
        available={intakeAvailable}
        text={description}
        busy={busy}
        error={problem ? INTAKE_MESSAGES[problem] : null}
        onTextChange={(text) => {
          setDescription(text);
          setProblem(null);
        }}
        onAnalyse={() => void analyse()}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8">
        <div className="min-w-0 space-y-6">
          {review ? (
            <ReviewBanner
              count={review.count}
              notes={review.notes}
              busy={busy}
              onEdit={editReviewed}
              onReanalyse={() => {
                focusSoon("description");
                void analyse();
              }}
              onCalculate={calculate}
              onUndo={undoReview}
            />
          ) : (
            <h2
              id="manual"
              tabIndex={-1}
              className="scroll-mt-20 text-xl font-semibold tracking-tight"
            >
              {intakeAvailable ? "Or enter the details yourself" : "Enter your workload"}
            </h2>
          )}
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              calculate();
            }}
            aria-busy={busy || undefined}
            className={`space-y-6 transition-opacity duration-300 ${busy ? "opacity-50" : ""}`}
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
              <button
                type="submit"
                className="min-h-12 rounded-md bg-accent px-5 font-medium text-paper transition-colors hover:bg-redline-hover"
              >
                Calculate costs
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
              {errorCount > 0 &&
                `${errorCount} ${errorCount === 1 ? "field needs" : "fields need"} a correction.`}
            </p>
          </form>
          {rows && <CostBreakdown rows={rows} />}
        </div>
        <aside className="lg:sticky lg:top-24">
          <SpendSummary rows={rows} pendingFixes={errorCount} />
        </aside>
      </div>
      {validLines && validLines.length > 0 && (
        <OptimisationResults
          lines={validLines}
          names={lineNames}
          catalogue={catalogue}
        />
      )}
    </div>
  );
}
