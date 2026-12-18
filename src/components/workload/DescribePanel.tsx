"use client";

import { LoaderCircle } from "lucide-react";
import { AnalysisPulse } from "@/components/motion/AnalysisPulse";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/workload/limits";

export const EXAMPLES = [
  {
    title: "Support chatbot",
    text: "I run a customer support chatbot for an e-commerce website. It receives around 50,000 requests every month. Each request uses approximately 1,500 input tokens and generates 400 output tokens. I currently use GPT-6.1 Terra.",
  },
  {
    title: "Nightly summaries",
    text: "Every night we summarise about 200,000 support tickets with Claude Sonnet 5.5. A ticket is around 3,000 tokens and each summary is about 250 tokens. None of it is urgent.",
  },
  {
    title: "Coding assistant",
    text: "Our coding assistant runs on Claude Opus 5.5 and handles 8,000 requests a day. Every request starts with the same 6,000-token system prompt, plus about 2,000 tokens of code, and returns roughly 800 tokens. It has to stay top quality.",
  },
] as const;

interface DescribePanelProps {
  available: boolean;
  text: string;
  busy: boolean;
  error: string | null;
  onTextChange(text: string): void;
  onAnalyse(): void;
}

export function DescribePanel({ available, text, busy, error, onTextChange, onAnalyse }: DescribePanelProps) {
  if (!available) return <DescribeOff text={text} />;
  const status = "We send this text to our server and to Anthropic's Claude to fill in the form. We do not store it.";
  return (
    <section aria-labelledby="describe-title" className="rounded-lg border border-line bg-bg-raised p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_17rem] lg:gap-8">
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (available && !busy) onAnalyse();
          }}
        >
          <h2 id="describe-title" className="text-xl font-semibold tracking-tight">Describe your AI workload.</h2>
          <p className="mt-2 max-w-prose leading-relaxed text-text-soft">
            Say which model you use, how many requests you send and how long they are. We turn it into the form below for
            you to check. Nothing is calculated until you confirm.
          </p>
          <label htmlFor="description" className="sr-only">Workload description</label>
          <textarea
            id="description"
            rows={6}
            maxLength={MAX_DESCRIPTION_LENGTH}
            value={text}
            onChange={(event) => onTextChange(event.target.value)}
            placeholder={EXAMPLES[0].text}
            aria-describedby="describe-status describe-count"
            aria-invalid={error ? true : undefined}
            disabled={busy}
            className="mt-4 w-full resize-y rounded-md border border-control bg-bg p-3 text-[0.9375rem] leading-relaxed placeholder:text-text-soft aria-invalid:border-error disabled:opacity-60"
          />
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p id="describe-count" className="font-mono text-sm text-text-soft">
              {text.length.toLocaleString("en-US")} / {MAX_DESCRIPTION_LENGTH.toLocaleString("en-US")}
            </p>
            <button
              type="submit"
              disabled={!available || busy}
              aria-describedby="describe-status"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 font-medium text-paper transition-colors hover:bg-redline-hover disabled:border disabled:border-hairline disabled:bg-recessed disabled:text-ink-soft"
            >
              {busy && <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
              {busy ? "Analysing…" : "Analyse workload"}
            </button>
          </div>
          {busy && <AnalysisPulse />}
          <p id="describe-status" className="mt-3 text-sm leading-relaxed text-text-soft">
            {status}
          </p>
          <p key={error ?? ""} role="alert" className="enter-quick text-[0.9375rem] leading-relaxed text-error empty:hidden">{error}</p>
        </form>

        <div>
          <h3 className="text-sm font-medium text-text-soft">Try an example</h3>
          <ul className="mt-3 space-y-2">
            {EXAMPLES.map((example) => (
              <li key={example.title}>
                <button
                  type="button"
                  onClick={() => onTextChange(example.text)}
                  disabled={busy}
                  className="w-full rounded-md border border-line px-3 py-2.5 text-left transition-colors hover:border-control disabled:opacity-60"
                >
                  <span className="block text-[0.9375rem] font-medium">{example.title}</span>
                  <span className="mt-0.5 line-clamp-2 text-sm text-text-soft">{example.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/**
 * When plain-English entry is switched off, it steps aside so the form leads. A description carried over from the
 * landing page is kept on screen, so its numbers can be copied into the form.
 */
function DescribeOff({ text }: { text: string }) {
  return (
    <section aria-labelledby="describe-title" className="border-l-2 border-advisory-ink py-1 pl-4">
      <h2 id="describe-title" className="text-[0.9375rem] font-medium">
        Plain-English entry is switched off on this copy of COSTIQ
      </h2>
      <p id="describe-status" className="mt-1 max-w-2xl text-[0.9375rem] leading-relaxed text-text-soft">
        It needs an AI key on the server. Enter your workload in the form below instead: a model, requests a month and
        tokens per request are enough to start.
      </p>
      {text.trim() !== "" && (
        <blockquote id="description" tabIndex={-1} className="mt-3 max-w-2xl bg-advisory px-4 py-3 text-[0.9375rem] leading-relaxed">
          <p className="font-mono text-xs text-advisory-ink">Your description</p>
          <p className="mt-1 whitespace-pre-wrap break-words">{text}</p>
        </blockquote>
      )}
    </section>
  );
}
