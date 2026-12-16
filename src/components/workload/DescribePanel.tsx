"use client";

import { useState } from "react";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/workload/limits";

const EXAMPLE =
  "We run a support chatbot on GPT-4.1 with 50,000 requests a month, about 2,000 input tokens and 500 output tokens each. We also summarise 200,000 tickets every night.";

export function DescribePanel() {
  const [text, setText] = useState("");
  return (
    <section aria-labelledby="describe-title" className="rounded-lg border border-line p-5 sm:p-6">
      <h2 id="describe-title" className="font-medium">Describe it in plain English</h2>
      <p id="describe-status" className="mt-2 text-sm leading-relaxed text-warning">
        Not connected yet. For now, please use the form.
      </p>
      <label htmlFor="description" className="sr-only">Workload description</label>
      <textarea
        id="description"
        rows={6}
        maxLength={MAX_DESCRIPTION_LENGTH}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={EXAMPLE}
        aria-describedby="describe-status describe-count"
        className="mt-4 w-full resize-y rounded-md border border-control bg-bg p-3 text-[0.9375rem] leading-relaxed placeholder:text-text-soft"
      />
      <div className="mt-2 flex items-center justify-between gap-4">
        <p id="describe-count" className="font-mono text-sm text-text-soft">
          {text.length.toLocaleString("en-US")} / {MAX_DESCRIPTION_LENGTH.toLocaleString("en-US")}
        </p>
        <button type="button" disabled className="min-h-11 rounded-md border border-line px-4 text-text-soft">
          Fill in the form
        </button>
      </div>
    </section>
  );
}
