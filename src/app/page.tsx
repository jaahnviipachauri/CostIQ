import { ArchivedSamples } from "@/components/invoice/ArchivedSamples";
import { AutopsyLines } from "@/components/invoice/AutopsyLines";
import { BarcodeSvg } from "@/components/invoice/BarcodeSvg";
import { CardstockTabs } from "@/components/invoice/CardstockTabs";
import { Charter } from "@/components/invoice/Charter";
import { DiffStrategyTable } from "@/components/invoice/DiffStrategyTable";
import { Disclosures } from "@/components/invoice/Disclosures";
import { IntakeLine } from "@/components/invoice/IntakeLine";
import { InvoiceTotals } from "@/components/invoice/InvoiceFinale";
import { DeskSurface } from "@/components/invoice/DeskSurface";
import { ParetoMat, RegistrationStrip, TitleBlock } from "@/components/invoice/DeskMarginMarks";
import { InvoiceSection, InvoiceSheet } from "@/components/invoice/InvoiceSheet";
import { Masthead } from "@/components/invoice/Masthead";
import { MeterlineMemo } from "@/components/invoice/MeterlineMemo";
import { ReadingGauge } from "@/components/invoice/ReadingGauge";
import { ReceiptStub } from "@/components/invoice/ReceiptStub";
import { PerforationSeam } from "@/components/invoice/PerforationSeam";
import { ProcessLedger } from "@/components/invoice/ProcessLedger";
import { RateSheet } from "@/components/invoice/RateSheet";
import { SampleAuditProvider } from "@/components/invoice/SampleAuditContext";
import { SampleBill } from "@/components/invoice/SampleBill";
import { StickySavingsTicker } from "@/components/invoice/StickySavingsTicker";
import { VerificationStamp } from "@/components/invoice/VerificationStamp";
import { readIntakeEnv } from "@/lib/server/intake-env";
import { buildSampleTable } from "@/lib/sample-table";

/** The serial printed on the sample invoice. It identifies the sample, not a real report. */
const SAMPLE_SERIAL = "CIQ-2026-84F2";

export default function HomePage() {
  const intakeAvailable = readIntakeEnv().state === "ready";

  return (
    <div className="desk-page overflow-x-clip pb-28 pt-0 sm:pt-6 xl:pb-16">
      <DeskSurface />
      <ParetoMat />
      <TitleBlock />
      <SampleAuditProvider scenarios={buildSampleTable()}>
        <div className="mx-auto grid max-w-[1320px] gap-x-6 sm:px-4 xl:grid-cols-[1fr_minmax(0,960px)_12rem]">
          <div aria-hidden="true" className="hidden xl:block" />
          <div className="min-w-0">
            <InvoiceSheet margin={<CardstockTabs />}>
              <ReceiptStub watch="top" />
              <ReadingGauge />
              <div id="top" className="scroll-mt-20">
                <Masthead />
                <IntakeLine available={intakeAvailable} />
                <SampleBill />
              </div>

              <InvoiceSection id="problem" code="Section A · Red-pen review" title="Four lines nobody questioned">
                <AutopsyLines />
              </InvoiceSection>

              <section aria-label="Waste compared with what you need" className="border-t border-hairline py-10">
                <p className="px-5 pb-4 font-mono text-xs text-ink-soft sm:px-10">Section B · Perforated</p>
                <PerforationSeam />
              </section>

              <InvoiceSection id="optimisation" code="Section C · Strategy diff" title="What changes, line by line">
                <DiffStrategyTable />
              </InvoiceSection>

              <InvoiceSection id="how" code="Section D · Itemised process" title="How COSTIQ works">
                <ProcessLedger />
              </InvoiceSection>

              <InvoiceSection id="providers" code="Section E · Indexed rate sheet" title="Seven providers, one ledger">
                <RateSheet />
              </InvoiceSection>

              <InvoiceSection id="cases" code="Section F · Sample workloads" title="Three workloads, priced end to end">
                <ArchivedSamples />
              </InvoiceSection>

              <Charter />

              <InvoiceSection id="faq" code="Section G · Notes and disclosures" title="Before you trust a number">
                <Disclosures />
              </InvoiceSection>

              <section aria-label="Totals" className="grid gap-10 border-t border-hairline px-5 py-10 sm:px-10 md:grid-cols-[1fr_auto]">
                <InvoiceTotals />
                <div className="flex flex-col items-start gap-8 md:items-end">
                  <VerificationStamp lines={["DETERMINISTIC · ZERO LOGIN", "Prices checked 16 Dec 2026"]} />
                  <div className="text-left md:text-right">
                    <p className="font-mono text-[0.6875rem] text-ink-soft">Serial</p>
                    <BarcodeSvg value={SAMPLE_SERIAL} />
                  </div>
                </div>
              </section>
            </InvoiceSheet>
            <MeterlineMemo href="/workload" />
          </div>
          <div>
            <RegistrationStrip />
            <StickySavingsTicker />
          </div>
        </div>
      </SampleAuditProvider>
    </div>
  );
}
