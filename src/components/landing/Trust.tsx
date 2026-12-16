import { Section } from "./Section";

const PROMISES = [
  {
    title: "Code does the maths",
    body: "Fixed, tested formulas work out every cost. AI will only help turn a written description into form fields, and you will check those before anything is calculated.",
  },
  {
    title: "Every price has a source",
    body: "Each one links to the provider's own pricing page, with the date we read it.",
  },
  {
    title: "Results come before email",
    body: "There is no account to create. You see your numbers first, and saving a report is your choice.",
  },
  {
    title: "Shared reports leave you out",
    body: "When sharing arrives, public reports will show models, volumes and savings, but never your email or company.",
  },
  {
    title: "Sometimes the answer is no",
    body: "If your setup is already efficient, the report will say so rather than invent a saving.",
  },
];

export function Trust() {
  return (
    <Section title="Numbers you can check">
      <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {PROMISES.map((promise) => (
          <div key={promise.title}>
            <dt className="text-lg font-medium">{promise.title}</dt>
            <dd className="mt-2 leading-relaxed text-text-soft">{promise.body}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
