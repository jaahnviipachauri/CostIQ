const STEPS = [
  { code: "01", title: "Describe", text: "Write what you run in plain English, or fill in the form. No account, no API key.", status: "Live" },
  { code: "02", title: "Verify", text: "Every value the AI read from your text is marked. You check and edit it before anything is priced.", status: "Live" },
  { code: "03", title: "Compare", text: "Cheaper models in a quality tier you accept, priced with exact arithmetic at list prices.", status: "In progress" },
  { code: "04", title: "Optimise and share", text: "Routing, caching and batch savings in a fixed order, then a public link with no email or company on it.", status: "In progress" },
];

/** How COSTIQ works, as one ruled row of four columns. */
export function ProcessLedger() {
  return (
    <ol className="grid border-y border-ink sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((step) => (
        <li key={step.code} className="border-b border-rule px-0 py-5 last:border-b-0 sm:px-5 sm:odd:pl-0 lg:border-b-0 lg:border-l lg:first:border-l-0 lg:first:pl-0">
          <p className="font-mono text-xs text-ink-soft">{step.code}</p>
          <h3 className="mt-1 text-base font-semibold">{step.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.text}</p>
          <p className="mt-3 font-mono text-[0.6875rem]">{step.status === "Live" ? "■ Live" : "□ In progress"}</p>
        </li>
      ))}
    </ol>
  );
}
