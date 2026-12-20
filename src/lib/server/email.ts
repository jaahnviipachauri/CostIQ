import "server-only";
import { BRAND, PRINT_COLORS } from "@/lib/brand";
import { formatUsd } from "@/lib/format";
import { reportReference } from "@/lib/report/id";
import type { PublicReport } from "@/lib/report/snapshot";

export interface EmailEnv {
  apiKey: string;
  from: string;
}

/** Reads RESEND_API_KEY and REPORT_EMAIL_FROM. Null when either is missing: the email option then says it is not set up. */
export function readEmailEnv(source: Record<string, string | undefined> = process.env): EmailEnv | null {
  const apiKey = source.RESEND_API_KEY?.trim();
  const from = source.REPORT_EMAIL_FROM?.trim();
  if (!apiKey || !from) return null;
  return { apiKey, from };
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

/** Fixed wording: the sender can choose only the recipient, so the form cannot be used to send someone arbitrary text. */
export function reportEmail(report: PublicReport, url: string) {
  const reference = reportReference(report.id);
  const subject = `${BRAND.name} report ${reference}: LLM cost optimisation`;
  const saving =
    report.totals.monthlySaving > 0.005
      ? `an estimated ${formatUsd(report.totals.annualSaving)} a year (${Math.round(report.totals.savingShare * 100)}%) in the ${report.scenario.label.toLowerCase()} scenario`
      : "no saving with the settings used";
  const summary = `Current spend is ${formatUsd(report.totals.monthly)} a month at list prices, with ${saving}. Savings are estimates, not guarantees.`;
  const text = `Someone shared a ${BRAND.name} LLM cost report with you.\n\n${summary}\n\nOpen the report: ${url}\n\nReference ${reference}. ${BRAND.name} by Meterline. You received this because someone entered your address on ${BRAND.name}; no account or mailing list was created.`;
  const html = `<!doctype html><html><body style="margin:0;background:#F6F2EA;font-family:Georgia,serif;color:${PRINT_COLORS.text}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:${PRINT_COLORS.background};border:1px solid ${PRINT_COLORS.border}">
<tr><td style="padding:28px 32px;border-bottom:3px solid ${PRINT_COLORS.text}"><span style="font-family:Arial,sans-serif;font-weight:700;letter-spacing:.08em">${BRAND.name}</span>
<div style="font-family:'Courier New',monospace;font-size:12px;color:${PRINT_COLORS.textSoft};margin-top:6px">Report ${escapeHtml(reference)}</div></td></tr>
<tr><td style="padding:28px 32px"><h1 style="font-size:24px;font-weight:400;margin:0 0 12px">An LLM cost report was shared with you</h1>
<p style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;margin:0 0 24px">${escapeHtml(summary)}</p>
<a href="${escapeHtml(url)}" style="display:inline-block;background:${PRINT_COLORS.accent};color:${PRINT_COLORS.background};font-family:Arial,sans-serif;font-size:15px;text-decoration:none;padding:12px 20px">Open the report</a>
<p style="font-family:Arial,sans-serif;font-size:12px;line-height:1.6;color:${PRINT_COLORS.textSoft};margin:28px 0 0">You received this because someone entered your address on ${BRAND.name}. No account or mailing list was created. ${BRAND.name} is made by Meterline.</p>
</td></tr></table></td></tr></table></body></html>`;
  return { subject, text, html };
}

export type SendResult = { ok: true; id: string } | { ok: false; reason: "provider" | "timeout" };

/** Sends through Resend's HTTP API. Success only when Resend answers with a message ID. */
export async function sendWithResend(
  env: EmailEnv,
  message: { to: string; subject: string; text: string; html: string },
  fetcher: typeof fetch = fetch,
): Promise<SendResult> {
  try {
    const response = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env.from, to: [message.to], subject: message.subject, text: message.text, html: message.html }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return { ok: false, reason: "provider" };
    const data = (await response.json().catch(() => null)) as { id?: unknown } | null;
    return typeof data?.id === "string" ? { ok: true, id: data.id } : { ok: false, reason: "provider" };
  } catch (error) {
    return { ok: false, reason: error instanceof DOMException && error.name === "TimeoutError" ? "timeout" : "provider" };
  }
}
