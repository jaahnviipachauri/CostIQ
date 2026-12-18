"use client";

import { useState } from "react";
import { Field, controlClass, describedBy } from "@/components/ui/Field";
import { INTERESTS, SPEND_BANDS } from "@/lib/report/lead";

type Values = {
  name: string;
  email: string;
  company: string;
  role: string;
  monthlySpend: string;
  interest: string;
  message: string;
  consent: boolean;
  website: string;
};

const EMPTY: Values = { name: "", email: "", company: "", role: "", monthlySpend: "", interest: "", message: "", consent: false, website: "" };

const REASONS: Record<string, string> = {
  "rate-limited": "Too many requests from this connection. Try again in an hour.",
  "not-configured": "The contact form is not connected to a database on this site yet, so nothing was sent.",
  storage: "Your request could not be saved. Nothing was sent; please try again later.",
};

/** Optional, after the report: only name, work email and consent are required. */
export function ConsultationForm({ reportId, available }: { reportId: string; available: boolean }) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<{ status: "idle" | "sending" | "done" | "error"; message?: string }>({ status: "idle" });

  const set = <K extends keyof Values>(key: K) => (value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));

  if (!available) {
    return (
      <p className="border-l-2 border-ink pl-4 text-[0.9375rem] text-ink-soft">
        The contact form is not connected to a database on this site yet, so it is switched off rather than pretending to send. Once the site owner sets
        up storage, it will appear here.
      </p>
    );
  }

  if (state.status === "done") {
    return (
      <div role="status" className="border-l-2 border-ink pl-4">
        <p className="font-medium">{state.message}</p>
        <p className="mt-1 text-[0.9375rem] text-ink-soft">Meterline will reply to {values.email}. Nothing else was signed up for.</p>
      </div>
    );
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const local: Record<string, string> = {};
    if (!values.name.trim()) local.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) local.email = "Enter an email address like name@company.com.";
    if (!values.consent) local.consent = "Tick the box so Meterline may contact you.";
    setErrors(local);
    if (Object.keys(local).length > 0) {
      document.getElementById(`lead-${Object.keys(local)[0]}`)?.focus();
      return;
    }
    setState({ status: "sending" });
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          monthlySpend: values.monthlySpend || undefined,
          interest: values.interest || undefined,
          reportId,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; duplicate?: boolean; reason?: string; fields?: Record<string, string> };
      if (response.ok && data.ok) {
        setState({ status: "done", message: data.duplicate ? "We already have your request for this report." : "Request received." });
      } else if (data.reason === "invalid" && data.fields && Object.keys(data.fields).length > 0) {
        setErrors(data.fields);
        setState({ status: "idle" });
      } else {
        setState({ status: "error", message: REASONS[data.reason ?? ""] ?? "Your request could not be sent. Please check the fields and try again." });
      }
    } catch {
      setState({ status: "error", message: "Could not reach the server. Check your connection and try again." });
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="lead-name" label="Full name" error={errors.name}>
          <input type="text" autoComplete="name" value={values.name} onChange={(e) => set("name")(e.target.value)} className={controlClass} {...describedBy({ id: "lead-name", error: errors.name })} />
        </Field>
        <Field id="lead-email" label="Work email" error={errors.email}>
          <input type="email" autoComplete="email" value={values.email} onChange={(e) => set("email")(e.target.value)} className={controlClass} {...describedBy({ id: "lead-email", error: errors.email })} />
        </Field>
        <Field id="lead-company" label="Company (optional)" error={errors.company}>
          <input type="text" autoComplete="organization" value={values.company} onChange={(e) => set("company")(e.target.value)} className={controlClass} {...describedBy({ id: "lead-company", error: errors.company })} />
        </Field>
        <Field id="lead-role" label="Job role (optional)" error={errors.role}>
          <input type="text" autoComplete="organization-title" value={values.role} onChange={(e) => set("role")(e.target.value)} className={controlClass} {...describedBy({ id: "lead-role", error: errors.role })} />
        </Field>
        <Field id="lead-spend" label="Monthly AI spend (optional)">
          <select value={values.monthlySpend} onChange={(e) => set("monthlySpend")(e.target.value)} className={controlClass} id="lead-spend">
            <option value="">Choose one</option>
            {Object.entries(SPEND_BANDS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </Field>
        <Field id="lead-interest" label="Main interest (optional)">
          <select value={values.interest} onChange={(e) => set("interest")(e.target.value)} className={controlClass} id="lead-interest">
            <option value="">Choose one</option>
            {Object.entries(INTERESTS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field id="lead-message" label="Anything else (optional)" error={errors.message}>
        <textarea rows={4} value={values.message} onChange={(e) => set("message")(e.target.value)} className={`${controlClass} h-auto py-2`} {...describedBy({ id: "lead-message", error: errors.message })} />
      </Field>
      {/* A trap for form-filling bots: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="lead-website">Website</label>
        <input id="lead-website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set("website")(e.target.value)} />
      </div>
      <div>
        <label className="flex items-start gap-3 text-[0.9375rem]">
          <input
            id="lead-consent"
            type="checkbox"
            checked={values.consent}
            onChange={(e) => set("consent")(e.target.checked)}
            className="mt-1 size-4 accent-ink"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "lead-consent-error" : undefined}
          />
          <span>
            Meterline may contact me about this request. COSTIQ stores these details, with this report&rsquo;s headline figures, to pass them to Meterline.
            No newsletter, no account.
          </span>
        </label>
        {errors.consent && <p id="lead-consent-error" className="mt-1.5 text-sm text-error">{errors.consent}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={state.status === "sending"} className="inline-flex min-h-11 items-center justify-center rounded-sm bg-redline px-5 font-medium text-paper hover:bg-redline-hover disabled:opacity-60">
          {state.status === "sending" ? "Sending…" : "Request a consultation"}
        </button>
        <p role="status" aria-live="polite" className="text-sm text-error">
          {state.status === "error" ? state.message : ""}
        </p>
      </div>
    </form>
  );
}
