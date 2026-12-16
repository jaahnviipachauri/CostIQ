import { ArrowDownNarrowWide, Clock, DatabaseZap, Handshake, Split } from "lucide-react";
import { findModel, MODELS } from "@/lib/catalog/models";
import { formatUsd } from "@/lib/format";
import { ladderFor, SAMPLE_TAGGING } from "@/lib/sample";
import { Section } from "./Section";

const ladder = ladderFor("classification", SAMPLE_TAGGING);
const dearest = ladder[0];
const cheapest = ladder.find((row) => row.isCheapestCapable);
const opus = findModel("claude-opus-5-5");
const batchProviders = [...new Set(MODELS.filter((model) => model.batch).map((model) => model.provider))];
const listNames = new Intl.ListFormat("en-GB");

const LEVERS = [
  {
    icon: ArrowDownNarrowWide,
    name: "Model downgrade",
    body: "Use a cheaper model that still meets your quality requirement for the task.",
    example:
      dearest && cheapest
        ? `Tagging 200,000 tickets costs ${formatUsd(dearest.monthlyCost)} on ${dearest.name} and ${formatUsd(cheapest.monthlyCost)} on ${cheapest.name}.`
        : null,
  },
  {
    icon: Split,
    name: "Intelligent routing",
    body: "Send easy requests to a small model and keep the hard ones where they are.",
    example: "If 40 of every 100 chats are simple, only the other 60 need to pay the higher price.",
  },
  {
    icon: DatabaseZap,
    name: "Prompt caching",
    body: "Pay less for the part of your prompt that repeats, such as a long system prompt.",
    example: opus?.cache
      ? `${opus.name} reads cached input at ${formatUsd(opus.cache.readPerM)} per million tokens instead of ${formatUsd(opus.inputPerM)}.`
      : null,
  },
  {
    icon: Clock,
    name: "Batch processing",
    body: "Get a lower price for work that can wait up to 24 hours.",
    example: `${listNames.format(batchProviders)} publish a 50% batch discount.`,
  },
  {
    icon: Handshake,
    name: "Committed capacity",
    body: "Commit to a volume through Meterline for a further discount.",
    example: "We assume a flat 20% and show it separately, so it never inflates your main savings figure.",
  },
];

export function Optimisation() {
  return (
    <Section
      id="optimisation"
      title="Five ways to spend less, applied in order"
      intro="Order matters. A caching saving on a model you are about to replace is not a real saving, so each step only counts what the one before it left behind."
    >
      <ol className="border-t border-line">
        {LEVERS.map(({ icon: Icon, name, body, example }) => (
          <li key={name} className="grid gap-x-10 gap-y-2 border-b border-line py-6 md:grid-cols-[15rem_1fr_1fr]">
            <h3 className="flex items-center gap-3 text-lg font-medium">
              <Icon className="size-5 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
              {name}
            </h3>
            <p className="leading-relaxed">{body}</p>
            {example && <p className="leading-relaxed text-text-soft">{example}</p>}
          </li>
        ))}
      </ol>
    </Section>
  );
}
