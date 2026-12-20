const TABS = [
  { label: "AUTOPSY", href: "#problem", section: "the red-pen review", fill: "bg-cardstock" },
  { label: "DIFF", href: "#optimisation", section: "the strategy diff", fill: "bg-cardstock-alt" },
  { label: "RATES", href: "#providers", section: "the rate sheet", fill: "bg-cardstock" },
  { label: "CASES", href: "#cases", section: "the sample workloads", fill: "bg-cardstock-alt" },
];

/**
 * Index tabs cut from cardstock, tucked behind the invoice's left edge so 20px shows. Desktop (xl) only.
 * They stay in view while the sheet scrolls. Real links, so they work from the keyboard and need no script.
 */
export function CardstockTabs() {
  return (
    <div data-print="hide" className="desk-chrome absolute inset-y-0 -left-5 -z-[5] hidden w-8 xl:block print:hidden">
      <nav aria-label="Invoice sections" className="sticky top-28 pt-24">
        <ul className="flex flex-col gap-1.5">
          {TABS.map((tab) => (
            <li key={tab.href}>
              <a
                href={tab.href}
                className={`flex h-24 w-8 justify-center border border-hairline pr-[13px] ${tab.fill} font-mono text-[0.625rem] tracking-[0.12em] text-ink-soft transition-colors hover:bg-cardstock-hover hover:text-ink focus-visible:text-ink`}
                style={{ writingMode: "vertical-rl" }}
              >
                {tab.label}
                <span className="sr-only">, jump to {tab.section}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
