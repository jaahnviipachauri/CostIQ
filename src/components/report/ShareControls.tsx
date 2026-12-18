"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { controlClass } from "@/components/ui/Field";

const subscribe = () => () => {};

const button =
  "inline-flex min-h-11 items-center justify-center rounded-sm border border-ink px-4 font-medium text-ink transition-colors hover:bg-ink hover:text-paper disabled:opacity-50";

type Feedback = { tone: "ok" | "error"; text: string } | null;

/** Copies text, falling back to selecting it for a manual copy where the Clipboard API is missing or blocked. */
export async function copyText(text: string, input?: HTMLInputElement | null): Promise<boolean> {
  try {
    if (!navigator.clipboard) throw new Error("No clipboard");
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    input?.focus();
    input?.select();
    return false;
  }
}

/** Copy, native share (where the browser has it), email-app link and print. Everything here runs in the browser. */
export function ShareControls({ path, title, summary }: { path: string; title: string; summary: string }) {
  const inputId = useId();
  const [feedback, setFeedback] = useState<Feedback>(null);
  /** True for a moment after a successful copy, so the button itself confirms it. */
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);
  // The server does not know the address the visitor used, so the full link is built in the browser.
  const url = useSyncExternalStore(subscribe, () => new URL(path, window.location.origin).href, () => path);
  const canShare = useSyncExternalStore(subscribe, () => typeof navigator.share === "function", () => false);

  const onCopy = async () => {
    const input = document.getElementById(inputId) as HTMLInputElement | null;
    const ok = await copyText(url, input);
    setCopied(ok);
    setFeedback(ok ? { tone: "ok", text: "Link copied." } : { tone: "error", text: "Could not copy automatically. The link is selected: press Ctrl+C or ⌘C." });
  };

  const onShare = async () => {
    try {
      await navigator.share({ title, text: summary, url });
      setFeedback({ tone: "ok", text: "Shared." });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setFeedback({ tone: "error", text: "Sharing did not work in this browser. Copy the link instead." });
    }
  };

  const mailto = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${summary}\n\n${url}`)}`;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-[0.9375rem] font-medium">
        Public link
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id={inputId} readOnly value={url} className={`${controlClass} font-mono text-sm`} onFocus={(event) => event.currentTarget.select()} />
        <button type="button" onClick={onCopy} className={`${button} shrink-0 gap-2 bg-ink text-paper hover:bg-ink/85`}>
          {copied ? (
            <Check key="done" className="enter-quick size-4" aria-hidden="true" />
          ) : (
            <Copy key="copy" className="size-4" aria-hidden="true" />
          )}
          Copy link
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {canShare && (
          <button type="button" onClick={onShare} className={button}>
            Share…
          </button>
        )}
        <a href={mailto} className={button}>
          Open in your email app
        </a>
        <button type="button" onClick={() => window.print()} className={button}>
          Save as PDF
        </button>
      </div>
      <p className="mt-2 text-sm text-ink-soft">
        Anyone with the link can read the report. &ldquo;Save as PDF&rdquo; opens your browser&rsquo;s print dialog; choose &ldquo;Save as PDF&rdquo; there.
      </p>
      <p role="status" aria-live="polite" className={`mt-2 min-h-5 text-sm ${feedback?.tone === "error" ? "text-error" : "text-ink"}`}>
        {feedback?.text}
      </p>
    </div>
  );
}

const EMAIL_ERRORS: Record<string, string> = {
  "invalid-email": "Enter an email address like name@company.com.",
  "rate-limited": "Too many emails from this connection. Try again in an hour, or copy the link.",
  "not-configured": "Email sending is not set up on this site. Copy the link or use your email app instead.",
  "not-found": "This report could not be found.",
  timeout: "The email service did not answer in time. Nothing was confirmed as sent; try again or copy the link.",
  provider: "The email service refused the message. Nothing was sent; copy the link instead.",
};

/** Sends the report link from the server. Shown only when email sending is configured. */
export function EmailReportForm({ reportId }: { reportId: string }) {
  const [to, setTo] = useState("");
  const [state, setState] = useState<{ status: "idle" | "sending" | "sent" | "error"; message?: string }>({ status: "idle" });

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setState({ status: "sending" });
    try {
      const response = await fetch(`/api/reports/${reportId}/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; reason?: string };
      if (response.ok && data.ok) setState({ status: "sent", message: `Sent to ${to}.` });
      else setState({ status: "error", message: EMAIL_ERRORS[data.reason ?? ""] ?? "The email could not be sent. Copy the link instead." });
    } catch {
      setState({ status: "error", message: "Could not reach the server. Check your connection and try again." });
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6">
      <label htmlFor="email-to" className="mb-1.5 block text-[0.9375rem] font-medium">
        Email the link
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="email-to"
          type="email"
          autoComplete="email"
          required
          value={to}
          onChange={(event) => setTo(event.target.value)}
          className={controlClass}
          aria-describedby="email-to-hint"
          aria-invalid={state.status === "error" && state.message === EMAIL_ERRORS["invalid-email"] ? true : undefined}
        />
        <button type="submit" disabled={state.status === "sending"} className={`${button} shrink-0`}>
          {state.status === "sending" ? "Sending…" : "Send link"}
        </button>
      </div>
      <p id="email-to-hint" className="mt-1.5 text-sm text-ink-soft">
        One message with the link and headline figures. COSTIQ does not store the address; it goes to our email provider, Resend, to deliver it.
      </p>
      <p role="status" aria-live="polite" className={`mt-2 min-h-5 text-sm ${state.status === "error" ? "text-error" : "text-ink"}`}>
        {state.message}
      </p>
    </form>
  );
}
