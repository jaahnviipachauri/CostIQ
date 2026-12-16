import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { ANALYSE_PATH } from "@/components/layout/navigation";
import { BRAND } from "@/lib/brand";
import { SamplePreview } from "./SamplePreview";

export function Hero() {
  return (
    <section className="relative isolate border-b border-line">
      <div className="ledger-grid absolute inset-0 -z-10" aria-hidden="true" />
      <Container className="grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-24">
        <div>
          <h1 className="text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl lg:text-[4rem]">
            {BRAND.headline}
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-text-soft">{BRAND.supporting}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={ANALYSE_PATH}>{BRAND.primaryCta}</ButtonLink>
            <ButtonLink href="#how-it-works" variant="secondary">
              {BRAND.secondaryCta}
            </ButtonLink>
          </div>
          <p className="mt-6 text-sm text-text-soft">{BRAND.trust}</p>
        </div>
        <SamplePreview />
      </Container>
    </section>
  );
}
