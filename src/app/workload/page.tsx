import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import type { ModelOption } from "@/components/workload/types";
import { WorkloadForm } from "@/components/workload/WorkloadForm";
import { MODELS } from "@/lib/catalog/models";

export const metadata: Metadata = {
  title: "Analyse your AI workload",
  description: "Enter your models, request volumes and token counts to see what you spend each month at list price.",
};

const DEFAULT_MODEL_ID = "claude-opus-5-5";

const OPTIONS: ModelOption[] = MODELS.map((model) => ({
  id: model.id,
  provider: model.provider,
  name: model.name,
  inputPerM: model.inputPerM,
  outputPerM: model.outputPerM,
  contextTokens: model.contextTokens,
  longContext: model.longContext,
  cachesAutomatically: model.cache?.mode === "automatic",
  retiresOn: model.retiresOn,
}));

export default function WorkloadPage() {
  return (
    <Container className="py-12 sm:py-16">
      <h1 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Let&rsquo;s understand your AI workload.</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-text-soft">
        Tell us what you&rsquo;re running. We&rsquo;ll identify where your money is going. Your entries stay in this browser.
      </p>
      <div className="mt-10">
        <WorkloadForm models={OPTIONS} defaultModelId={DEFAULT_MODEL_ID} />
      </div>
    </Container>
  );
}
