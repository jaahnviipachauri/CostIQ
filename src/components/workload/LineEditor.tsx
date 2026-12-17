import { Copy, Trash2 } from "lucide-react";
import { controlClass, describedBy, Field } from "@/components/ui/Field";
import { formatDate } from "@/lib/format";
import type { FieldErrors, FormLine, MarkableField } from "@/lib/workload/form";
import { MAX_LABEL_LENGTH, QUALITIES, QUALITY_NAMES, TASK_NAMES, TASK_TYPES } from "@/lib/workload/limits";
import { MarkBadge } from "./MarkBadge";
import type { ModelOption } from "./types";

interface LineEditorProps {
  line: FormLine;
  position: number;
  models: readonly ModelOption[];
  errors: FieldErrors;
  canRemove: boolean;
  canAdd: boolean;
  onChange(change: Partial<FormLine>): void;
  onDuplicate(): void;
  onRemove(): void;
}

type TextField =
  | "label"
  | "requestsPerMonth"
  | "inputTokens"
  | "outputTokens"
  | "repeatedPrefixPercent"
  | "batchablePercent";

export function LineEditor({
  line,
  position,
  models,
  errors,
  canRemove,
  canAdd,
  onChange,
  onDuplicate,
  onRemove,
}: LineEditorProps) {
  const model = models.find((option) => option.id === line.modelId);
  const providers = [...new Set(models.map((option) => option.provider))];
  const title = line.label.trim() || `Workload ${position}`;
  const fieldId = (name: string) => `${line.id}-${name}`;
  const badge = (field: MarkableField) => <MarkBadge mark={line.marks?.[field]} />;

  const selectModel = (next: ModelOption | undefined) => {
    if (next) onChange({ modelId: next.id, usesCaching: next.cachesAutomatically });
  };

  const textField = (
    name: TextField,
    label: string,
    options: { hint?: string; placeholder?: string; unit?: string; text?: boolean } = {},
  ) => {
    const id = fieldId(name);
    const { hint, unit, text } = options;
    // A sample value in an empty field could pass for one read from the description.
    const placeholder = line.marks?.[name as MarkableField] === "missing" ? "Not in your description" : options.placeholder;
    const error = errors[name];
    return (
      <Field id={id} label={label} hint={hint} error={error} badge={name === "label" ? undefined : badge(name)}>
        <div className="relative">
          <input
            {...describedBy({ id, hint, error })}
            className={`${controlClass} ${text ? "" : "font-mono"} ${unit ? "pr-16" : ""}`}
            value={line[name]}
            onChange={(event) => onChange({ [name]: event.target.value })}
            placeholder={placeholder}
            maxLength={text ? MAX_LABEL_LENGTH : 20}
            autoComplete="off"
          />
          {unit && (
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-text-soft">
              {unit}
            </span>
          )}
        </div>
      </Field>
    );
  };

  return (
    <fieldset className="rounded-lg border border-line bg-bg-raised">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-center justify-between gap-4 border-b border-line py-2 pl-5 pr-2 sm:pl-6">
        <h2 className="truncate font-medium">{title}</h2>
        <div className="flex shrink-0">
          <button
            type="button"
            onClick={onDuplicate}
            disabled={!canAdd}
            className="flex size-11 items-center justify-center rounded-md text-text-soft hover:text-text disabled:opacity-40"
            aria-label={`Duplicate ${title}`}
          >
            <Copy className="size-[1.125rem]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            disabled={!canRemove}
            className="flex size-11 items-center justify-center rounded-md text-text-soft hover:text-error disabled:opacity-40"
            aria-label={`Remove ${title}`}
          >
            <Trash2 className="size-[1.125rem]" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid gap-x-5 gap-y-6 p-5 sm:grid-cols-2 sm:p-6">
        <Field id={fieldId("provider")} label="Provider">
          <select
            id={fieldId("provider")}
            className={controlClass}
            value={model?.provider ?? ""}
            onChange={(event) => selectModel(models.find((option) => option.provider === event.target.value))}
          >
            {!model && (
              <option value="" disabled>
                Choose a provider
              </option>
            )}
            {providers.map((provider) => (
              <option key={provider}>{provider}</option>
            ))}
          </select>
        </Field>

        <Field
          id={fieldId("model")}
          label="Model"
          hint={model?.retiresOn ? `The provider shuts this model down on ${formatDate(model.retiresOn)}.` : undefined}
          error={errors.modelId}
          badge={badge("modelId")}
        >
          <select
            {...describedBy({ id: fieldId("model"), hint: model?.retiresOn, error: errors.modelId })}
            className={controlClass}
            value={line.modelId}
            onChange={(event) => selectModel(models.find((option) => option.id === event.target.value))}
          >
            {!model && (
              <option value="" disabled>
                Choose a provider first
              </option>
            )}
            {models
              .filter((option) => option.provider === model?.provider)
              .map((option) => (
                <option key={option.id} value={option.id}>{option.name}</option>
              ))}
          </select>
        </Field>

        <Field id={fieldId("task")} label="Type of task" badge={badge("task")}>
          <select
            id={fieldId("task")}
            className={controlClass}
            value={line.task}
            onChange={(event) => {
              const task = TASK_TYPES.find((value) => value === event.target.value);
              if (task) onChange({ task });
            }}
          >
            {TASK_TYPES.map((task) => (
              <option key={task} value={task}>{TASK_NAMES[task]}</option>
            ))}
          </select>
        </Field>

        {textField("requestsPerMonth", "Requests per month", {
          placeholder: "50,000",
          hint: "For a nightly job, multiply by 30.",
        })}
        {textField("inputTokens", "Average input per request", {
          placeholder: "2,000",
          unit: "tokens",
          hint: "Everything you send. 1,000 tokens is about 750 English words.",
        })}
        {textField("outputTokens", "Average output per request", {
          placeholder: "500",
          unit: "tokens",
          hint: "Everything you get back, including reasoning tokens.",
        })}

        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 flex flex-wrap items-center gap-2 text-[0.9375rem] font-medium">
            Quality you need {badge("quality")}
          </legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {QUALITIES.map((quality) => (
              <label
                key={quality}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border border-control px-3 text-[0.9375rem] has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name={fieldId("quality")}
                  className="size-4 accent-accent outline-none"
                  checked={line.quality === quality}
                  onChange={() => onChange({ quality })}
                />
                {QUALITY_NAMES[quality]}
              </label>
            ))}
          </div>
        </fieldset>

        {textField("repeatedPrefixPercent", "Input that repeats every time", {
          unit: "%",
          hint: "Such as a system prompt or shared context. Starts at 0.",
        })}
        {textField("batchablePercent", "Requests that can wait 24 hours", {
          unit: "%",
          hint: "Such as overnight jobs. Starts at 0.",
        })}

        <Toggle
          label="I already use prompt caching"
          note={model?.cachesAutomatically ? "This provider caches automatically, so it starts ticked." : undefined}
          checked={line.usesCaching}
          onChange={(usesCaching) => onChange({ usesCaching })}
        />
        <Toggle
          label="I already use batch pricing"
          checked={line.usesBatch}
          onChange={(usesBatch) => onChange({ usesBatch })}
        />

        <div className="sm:col-span-2">
          {textField("label", "Name this workload (optional)", { placeholder: "Support chat", text: true })}
        </div>
      </div>
    </fieldset>
  );
}

interface ToggleProps {
  label: string;
  note?: string;
  checked: boolean;
  onChange(checked: boolean): void;
}

function Toggle({ label, note, checked, onChange }: ToggleProps) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[0.9375rem]">
      <input
        type="checkbox"
        className="mt-1 size-4 shrink-0 accent-accent"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        {label}
        {note && <span className="mt-0.5 block text-sm text-text-soft">{note}</span>}
      </span>
    </label>
  );
}
