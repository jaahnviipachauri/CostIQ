"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HANDOFF_KEY } from "@/lib/handoff";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/workload/limits";
import { EntityUnderlineBar } from "./EntityUnderlineBar";
import { useSampleAudit } from "./SampleAuditContext";

/** Line 00 of the invoice: the real plain-English box. Submitting carries the text to /workload, where it is analysed. */
export function IntakeLine({ available }: { available: boolean }) {
  const router = useRouter();
  const { scenarios, scenario, setScenarioId } = useSampleAudit();
  const [text, setText] = useState("");
  const [tooShort, setTooShort] = useState(false);

  // The storefront-to-workbench hand-off: the desk fades while the next page loads. Cleared once this page is gone.
  useEffect(
    () => () => void delete document.documentElement.dataset.leaving,
    [],
  );

  const submit = () => {
    if (text.trim().length < 10) {
      setTooShort(true);
      document.getElementById("line-00")?.focus();
      return;
    }
    sessionStorage.setItem(HANDOFF_KEY, text.trim());
    document.documentElement.dataset.leaving = "";
    router.push("/workload");
  };

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="border-y border-ink"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule px-5 py-3 sm:px-10">
        <label htmlFor="line-00" className="font-mono text-xs font-medium">
          Line 00 · Describe your workload
        </label>
        <span className="font-mono text-xs text-ink-soft" aria-live="polite">
          {text.length.toLocaleString("en-US")} /{" "}
          {MAX_DESCRIPTION_LENGTH.toLocaleString("en-US")}
        </span>
      </div>
      <div className="px-5 pt-4 sm:px-10">
        <textarea
          id="line-00"
          value={text}
          maxLength={MAX_DESCRIPTION_LENGTH}
          rows={4}
          placeholder={scenarios[0].description}
          aria-describedby="line-00-note"
          aria-invalid={tooShort || undefined}
          onChange={(event) => {
            setText(event.target.value);
            setTooShort(false);
          }}
          className="block w-full resize-y rounded-sm border border-control bg-paper px-3 py-2.5 font-mono text-sm leading-relaxed placeholder:text-ink-soft/80"
        />
        <div className="mt-2.5">
          <EntityUnderlineBar text={text} />
        </div>
        {tooShort && (
          <p role="alert" className="mt-2 text-sm text-redline">
            Describe your workload in a sentence or two first: which model, how
            many requests, and how long they are.
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1 text-sm">
          <span className="mr-1 text-ink-soft">Quick fill:</span>
          {scenarios.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={
                scenario.id === item.id && text === item.description
              }
              onClick={() => {
                setScenarioId(item.id);
                setText(item.description);
                setTooShort(false);
              }}
              className="rounded-sm px-1.5 py-1 font-mono text-[0.8125rem] underline decoration-hairline underline-offset-4 hover:decoration-ink aria-pressed:bg-advisory aria-pressed:decoration-ink"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-rule px-5 py-4 sm:px-10">
        <p
          id="line-00-note"
          className="max-w-md text-[0.8125rem] text-ink-soft"
        >
          {available
            ? "Your text goes to our server and to Anthropic's Claude to fill in the form. It is not stored. You check every value before anything is priced."
            : "Plain-English entry is switched off on this copy of COSTIQ. Your text will be waiting on the next page, beside the form."}
        </p>
        <div className="flex items-center gap-4">
          <a
            href="/workload#manual"
            className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            Switch to manual fields
          </a>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center rounded-sm bg-redline px-5 font-medium text-paper hover:bg-redline-hover"
          >
            Run cost audit →
          </button>
        </div>
      </div>
    </form>
  );
}
