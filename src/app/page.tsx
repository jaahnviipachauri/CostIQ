import { ClosingCta } from "@/components/landing/ClosingCta";
import { Faq } from "@/components/landing/Faq";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ModelCoverage } from "@/components/landing/ModelCoverage";
import { Optimisation } from "@/components/landing/Optimisation";
import { Problem } from "@/components/landing/Problem";
import { Trust } from "@/components/landing/Trust";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Problem />
      <HowItWorks />
      <Optimisation />
      <ModelCoverage />
      <Trust />
      <Faq />
      <ClosingCta />
    </>
  );
}
