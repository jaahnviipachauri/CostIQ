import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeskSurface } from "@/components/invoice/DeskSurface";
import { ConsultationForm } from "@/components/report/ConsultationForm";
import { ReportDocument } from "@/components/report/ReportDocument";
import { EmailReportForm, ShareControls } from "@/components/report/ShareControls";
import { BRAND } from "@/lib/brand";
import { formatUsd } from "@/lib/format";
import { reportReference } from "@/lib/report/id";
import type { PublicReport } from "@/lib/report/snapshot";
import { readEmailEnv } from "@/lib/server/email";
import { loadReport } from "@/lib/server/load-report";
import { getStore } from "@/lib/server/store";

type Props = { params: Promise<{ reportId: string }> };

/** Built only from figures, never from names: a workload name could be private and previews travel further than the page. */
function safeSummary(report: PublicReport): string {
  const { totals } = report;
  const saving =
    totals.monthlySaving > 0.005
      ? `an estimated ${formatUsd(totals.annualSaving)} a year (${Math.round(totals.savingShare * 100)}%) could be saved in the ${report.scenario.label.toLowerCase()} scenario`
      : "no saving was found with the settings used";
  return `LLM API spend of ${formatUsd(totals.monthly)} a month at list prices; ${saving}. Estimates, not guarantees.`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { reportId } = await params;
  const loaded = await loadReport(reportId);
  if (loaded.state !== "found") return { title: "Report not available", robots: { index: false, follow: false } };
  const { report } = loaded;
  const title = `LLM cost report ${reportReference(report.id)}`;
  const description = safeSummary(report);
  const path = `/report/${report.id}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    // Shared by link, not published: search engines are asked not to list reports.
    robots: { index: false, follow: false },
    openGraph: { type: "article", title: `${title} | ${BRAND.name}`, description, url: path, siteName: BRAND.name },
    twitter: { card: "summary_large_image", title: `${title} | ${BRAND.name}`, description },
  };
}

function NotConfigured() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-20">
      <h1 className="font-serif text-4xl">Shared reports are not set up here</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">
        This copy of {BRAND.name} has no report storage configured, so it cannot show saved reports. You can still run an analysis on the workload page.
      </p>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="mx-auto max-w-[960px] px-5 py-20" role="status">
      <p className="font-mono text-sm text-ink-soft">Loading report…</p>
    </div>
  );
}

async function ReportBody({ params }: Props) {
  const { reportId } = await params;
  const loaded = await loadReport(reportId);
  if (loaded.state === "not-configured") return <NotConfigured />;
  if (loaded.state === "missing") notFound();
  const { report } = loaded;
  const path = `/report/${report.id}`;
  const title = `${BRAND.name} LLM cost report ${reportReference(report.id)}`;
  const emailReady = readEmailEnv() !== null;
  return (
    <>
      <ReportDocument report={report} />
      <div className="mx-auto mt-10 grid max-w-[960px] gap-6 px-0 sm:px-0 lg:grid-cols-2 print:hidden" data-print="hide">
        <section aria-labelledby="share-title" className="border border-hairline bg-paper px-5 py-6 sm:px-8">
          <h2 id="share-title" className="font-serif text-2xl">Share this report</h2>
          <p className="mt-2 text-[0.9375rem] text-ink-soft">
            The report shows figures and the workload names chosen when it was made. It never includes descriptions, emails or keys.
          </p>
          <div className="mt-5">
            <ShareControls path={path} title={title} summary={safeSummary(report)} />
          </div>
          {emailReady ? (
            <EmailReportForm reportId={report.id} />
          ) : (
            <p className="mt-4 border-l-2 border-hairline pl-3 text-sm text-ink-soft">
              Sending from {BRAND.name} by email is not set up on this site (it needs an email provider key). Use your email app or copy the link.
            </p>
          )}
        </section>
        <section aria-labelledby="meterline-title" className="border border-ink bg-paper px-5 py-6 sm:px-8">
          <p className="font-mono text-xs text-ink-soft">Optional · Meterline, the company behind {BRAND.name}</p>
          <h2 id="meterline-title" className="mt-1 font-serif text-2xl">Get help putting these savings into practice</h2>
          <p className="mt-2 mb-5 text-[0.9375rem] text-ink-soft">
            Speak with an AI infrastructure specialist about this report. Leave your details and Meterline will reply by email.
          </p>
          <ConsultationForm reportId={report.id} available={getStore() !== null} />
        </section>
      </div>
    </>
  );
}

export default function ReportPage({ params }: Props) {
  return (
    <div className="desk-page overflow-x-clip px-0 pb-20 pt-0 sm:px-4 sm:pt-6">
      <DeskSurface />
      <Suspense fallback={<Skeleton />}>
        <ReportBody params={params} />
      </Suspense>
    </div>
  );
}
