import type { Metadata } from "next";
import { StepBar } from "@/components/workload/StepBar";
import { Container } from "@/components/ui/Container";
import type { ModelOption } from "@/components/workload/types";
import { WorkloadForm } from "@/components/workload/WorkloadForm";
import { MODELS } from "@/lib/catalog/models";
import { catalogueFromCatalog } from "@/lib/optimise/catalogue";
import { readIntakeEnv } from "@/lib/server/intake-env";

export const metadata: Metadata = {
  title: "Analyse your AI workload",
  description:
    "Describe your AI workload or enter your models, request volumes and token counts to see what you spend each month.",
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
  cache: model.cache,
  batch: model.batch,
  cachesAutomatically: model.cache?.mode === "automatic",
  retiresOn: model.retiresOn,
}));

export default function WorkloadPage() {
  return (
    <Container className="py-8 sm:py-10">
      <StepBar />
      <h1 className="mt-8 font-serif text-4xl leading-tight sm:text-5xl">
        Let&rsquo;s understand your AI workload.
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-text-soft">
        Tell us what you&rsquo;re running. We&rsquo;ll show where your money
        goes and where you could spend less. Form entries stay in this browser
        until you choose to make a shareable report.
      </p>
      <div className="mt-10">
        <WorkloadForm
          models={OPTIONS}
          defaultModelId={DEFAULT_MODEL_ID}
          intakeAvailable={readIntakeEnv().state === "ready"}
          catalogue={catalogueFromCatalog()}
        />
      </div>
    </Container>
  );
}
