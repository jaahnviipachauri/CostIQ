import { MARK_MEANINGS, MarkBadge } from "./MarkBadge";

interface ReviewBannerProps {
  count: number;
  notes: string[];
  busy: boolean;
  onEdit(): void;
  onReanalyse(): void;
  onCalculate(): void;
  onUndo(): void;
}

export function ReviewBanner({ count, notes, busy, onEdit, onReanalyse, onCalculate, onUndo }: ReviewBannerProps) {
  return (
    <section aria-labelledby="review-title" className="rounded-lg border border-accent/40 bg-surface p-5 sm:p-6">
      <h2 id="review-title" tabIndex={-1} className="font-medium">
        Check what we filled in
      </h2>
      <p className="mt-2 leading-relaxed text-text-soft">
        We turned your description into {count === 1 ? "one workload" : `${count} workloads`}. Review every field, then
        calculate.
      </p>
      <ul className="mt-3 space-y-1.5 text-sm text-text-soft">
        {MARK_MEANINGS.map(({ mark, meaning }) => (
          <li key={mark} className="flex flex-wrap items-center gap-2">
            <MarkBadge mark={mark} />
            {meaning}
          </li>
        ))}
      </ul>
      {notes.length > 0 && (
        <div className="mt-4 border-t border-line pt-4">
          <h3 className="text-sm font-medium">Notes from the AI</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-text-soft">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={onCalculate} className="min-h-11 rounded-md bg-accent px-4 font-medium text-paper transition-colors hover:bg-redline-hover">
          Calculate costs
        </button>
        <button type="button" onClick={onEdit} className="min-h-11 rounded-md border border-control px-4 font-medium transition-colors hover:border-text">
          Edit workload
        </button>
        <button
          type="button"
          onClick={onReanalyse}
          disabled={busy}
          className="min-h-11 rounded-md border border-control px-4 font-medium transition-colors hover:border-text disabled:opacity-40"
        >
          Reanalyse description
        </button>
        <button type="button" onClick={onUndo} className="min-h-11 rounded-md px-3 text-text-soft underline-offset-4 hover:text-text hover:underline">
          Undo
        </button>
      </div>
    </section>
  );
}
