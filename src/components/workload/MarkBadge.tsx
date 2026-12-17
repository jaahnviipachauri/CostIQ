import type { FieldMark } from "@/lib/workload/form";

const STYLES: Record<FieldMark, { text: string; className: string }> = {
  inferred: { text: "Inferred", className: "border-ink/60 bg-paper text-ink" },
  assumed: { text: "Assumed", className: "border-advisory-ink/50 bg-advisory text-advisory-ink" },
  missing: { text: "Missing", className: "border-redline bg-diff-del text-redline" },
};

/** Says where a value filled from a description came from. Unknown values from an old draft show nothing. */
export function MarkBadge({ mark }: { mark: FieldMark | undefined }) {
  const style = mark ? STYLES[mark] : undefined;
  if (!style) return null;
  return (
    <span className={`rounded-sm border px-2 py-px text-xs font-normal leading-5 ${style.className}`}>
      <span className="sr-only">, </span>
      {style.text}
    </span>
  );
}

export const MARK_MEANINGS: { mark: FieldMark; meaning: string }[] = [
  { mark: "inferred", meaning: "worked out from your words. Check it." },
  { mark: "assumed", meaning: "not mentioned, so we used a cautious default." },
  { mark: "missing", meaning: "needed before we can calculate." },
];
