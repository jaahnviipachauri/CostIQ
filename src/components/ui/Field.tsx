interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** Shown after the label text and read with it, such as a mark saying where a value came from. */
  badge?: React.ReactNode;
  children: React.ReactNode;
}

export const controlClass =
  "h-11 w-full rounded-md border border-control bg-bg px-3 text-text placeholder:text-text-soft aria-invalid:border-error";

/** Connects a control to its hint and error for screen readers. Spread the result onto the control. */
export function describedBy({ id, hint, error }: Pick<FieldProps, "id" | "hint" | "error">) {
  const ids = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ");
  return { id, "aria-invalid": error ? true : undefined, "aria-describedby": ids || undefined };
}

export function Field({ id, label, hint, error, badge, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.9375rem] font-medium">
        {label}
        {badge}
      </label>
      {children}
      {error && <p id={`${id}-error`} className="enter-quick mt-1.5 text-sm text-error">{error}</p>}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-text-soft">{hint}</p>}
    </div>
  );
}
