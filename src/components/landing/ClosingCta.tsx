import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { ANALYSE_PATH } from "@/components/layout/navigation";
import { BRAND } from "@/lib/brand";

export function ClosingCta() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
        <div>
          <h2 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">{BRAND.tagline}</h2>
          <p className="mt-4 text-lg text-text-soft">Start with the numbers you already have. Rough ones are fine.</p>
        </div>
        <ButtonLink href={ANALYSE_PATH}>{BRAND.primaryCta}</ButtonLink>
      </Container>
    </section>
  );
}
