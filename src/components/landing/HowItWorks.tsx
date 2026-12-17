import { Section } from "./Section";

const STEPS = [
  {
    title: "Describe your workload",
    body: "Describe it in plain English, or pick your model and enter how many requests you send and how long they are. You check every value before we calculate.",
    status: "Working now",
  },
  {
    title: "Discover your options",
    body: "We compare your model with others that score well enough for the task, then check caching, batch and routing.",
    status: "Being built",
  },
  {
    title: "See your potential savings",
    body: "You get one report with the saving for each change and the reason behind it.",
    status: "Being built",
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works" title="From a rough description to a clear number" raised>
      <ol className="grid md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="relative border-l border-control pb-10 pl-7 last:pb-0 md:border-l-0 md:border-t md:pb-0 md:pl-0 md:pr-10 md:pt-8"
          >
            <span
              className={`absolute -left-[5px] top-1.5 size-2.5 md:-top-[5px] md:left-0 ${index === 0 ? "bg-accent" : "bg-control"}`}
              aria-hidden="true"
            />
            <h3 className="text-xl font-medium">
              <span className="mr-2.5 font-mono text-base text-text-soft">{index + 1}</span>
              {step.title}
            </h3>
            <p className="mt-2.5 leading-relaxed text-text-soft">{step.body}</p>
            <p className={`mt-4 text-sm ${index === 0 ? "text-accent" : "text-text-soft"}`}>{step.status}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
