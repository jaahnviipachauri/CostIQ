const COLUMNS = [
  {
    title: "What AI does",
    items: [
      "Reads your plain-English description and fills in the form.",
      "Marks every value it worked out, so you can check it.",
      "Nothing else. It never sees a price and never picks a model.",
    ],
  },
  {
    title: "What deterministic code does",
    items: [
      "Looks up list prices from a catalogue with a source link for every figure.",
      "Does the arithmetic exactly, the same way every time.",
      "Applies savings in a fixed order so none is counted twice.",
    ],
  },
];

/** The trust statement, as an inverted band inside the paper. */
export function Charter() {
  return (
    <section aria-labelledby="charter-heading" className="bg-ink px-5 py-10 text-paper sm:px-10 sm:py-12">
      <p className="font-mono text-xs text-paper/70">Auditor&apos;s charter</p>
      <h2 id="charter-heading" className="mt-2 font-serif text-[1.75rem] leading-tight sm:text-[2.125rem]">
        AI reads. Code counts.
      </h2>
      <div className="mt-8 grid gap-8 sm:grid-cols-2 sm:gap-0">
        {COLUMNS.map((column, index) => (
          <div key={column.title} className={index === 1 ? "sm:border-l sm:border-paper/30 sm:pl-8" : "sm:pr-8"}>
            <h3 className="font-mono text-sm font-medium">{column.title}</h3>
            <ul className="mt-3 space-y-2 text-[0.9375rem] leading-relaxed text-paper/85">
              {column.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-8 border-t border-paper/30 pt-4 text-sm text-paper/85">
        No login. No API key from you. Rankings come from list prices and public benchmarks; no provider pays to appear.
      </p>
    </section>
  );
}
