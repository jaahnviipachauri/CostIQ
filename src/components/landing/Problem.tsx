import { EyeOff, Scale, Tags } from "lucide-react";
import { Section } from "./Section";

const PROBLEMS = [
  {
    icon: Scale,
    title: "Models too big for the job",
    body: "Tagging a ticket and planning a migration often go to the same frontier model, at the same price.",
  },
  {
    icon: Tags,
    title: "Discounts nobody switched on",
    body: "Caching and batch prices are published, but someone has to notice them and change the code.",
  },
  {
    icon: EyeOff,
    title: "No clear view of the options",
    body: "Prices and benchmarks sit on different sites, so the first model a team picks tends to stay.",
  },
];

export function Problem() {
  return (
    <Section title="You're paying frontier prices for everyday tasks.">
      <ul className="grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-line">
        {PROBLEMS.map(({ icon: Icon, title, body }) => (
          <li key={title} className="md:px-8 md:first:pl-0 md:last:pr-0">
            <Icon className="size-5 text-accent" strokeWidth={1.75} aria-hidden="true" />
            <h3 className="mt-4 text-lg font-medium">{title}</h3>
            <p className="mt-2 leading-relaxed text-text-soft">{body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
