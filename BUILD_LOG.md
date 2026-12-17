## Day 1 — 2026-12-16

**Hours worked:** 1

**Shipped today:**

- Established COSTIQ product identity and branding.
- Implemented the premium landing page.
- Built the initial workload input interface.
- Established the initial project architecture.
- Started LLM provider pricing research.

**Learned:**

- Understood how Next.js, TypeScript and Tailwind CSS work together to build a scalable frontend.
- Learned that LLM API pricing varies across providers, models, input/output tokens and pricing tiers.
- Understood the importance of verifying official pricing and exact model IDs before calculating costs.
- Explored cost-saving strategies such as model switching, prompt caching, batch processing and intelligent routing.

**Stuck on:**

- Comparing pricing accurately across providers because their pricing structures and tiers differ.
- Verifying exact model IDs and pricing conditions.
- AI-powered workload extraction is still pending and planned for Day 2.

**Tomorrow:**

- Implement AI-powered plain-English workload extraction.
- Build and validate structured workload parsing.
- Continue provider and model research.
- Start the deterministic cost calculation engine.

## Day 2 — 2026-12-17

**Hours worked:** 

**Shipped today:**

- Built the deterministic cost engine: monthly input and output tokens, input and output cost, monthly, yearly and per-request cost for each workload, including caching, batch and long-context prices. It reproduces the brief's example ($75 + $100 = $175 a month, $2,100 a year).
- Built plain-English workload entry: a server route that sends the description to Claude with structured output and checks every reply against a strict schema before using it. Missing values stay blank instead of being guessed.
- Added a review step that fills the form and marks each value as Inferred, Assumed or Missing, with Edit, Reanalyse, Calculate and Undo.
- Made the totals and the per-workload breakdown update as soon as an input changes.
- Added length limits, a per-visitor hourly limit, a $2 daily AI budget and a 12-second timeout.
- Added a page listing every model's prices with its source, and model IDs in PRICING_SOURCES.md.
- Wrote PROMPTS.md. Tests: 130 unit tests and 22 browser tests pass.

**Learned:**

- AI structured output does not enforce number ranges, so the server has to check the reply again before using it.
- A cache only saves money when requests arrive often enough to find it still warm; with rare requests, cache writes cost more than they save.
- Separating input and output cost makes each total easy to check by hand.

**Stuck on:**

- No API key is set up yet, so plain-English entry has only been tested with recorded replies, not with the real model.
- The hourly limit and daily budget live in server memory, which only protects one server. They need a database before the AI feature can go live.
- Together AI's prices have not been checked by hand yet.

**Tomorrow:**

- Build the savings engine: cheaper models, routing, caching and batch in a fixed order, with a test that nothing is counted twice.
- Build the results page and the Meterline offer.
- Deploy the first version.

## Day 3 — 2026-12-18

**Hours worked:** 

**Shipped today:**

- Redesigned the landing page as a sample LLM invoice on a drafting desk: Line 00 description box, red-pen review, tear-off perforation, strategy diff, rate sheet and sample workloads, all priced by the real cost engine and labelled as samples. Restyled the workload and price pages to match.
- Added a motion system for the invoice (scroll-linked red pen, receipt stub, odometer ticker, stamp, barcode, tear-off beats), with reduced motion and print showing the finished page.
- Built the model comparison: a workload priced on every catalogue model with monthly, yearly and per-request cost, savings and a suitability label, leaving out models without a valid price.
- Built quality-aware suggestions: up to three cheaper models per workload with benchmark evidence for the task inside the chosen quality setting, each with reasons, trade-offs and a Provisional or Benchmark match label.
- Built the savings simulation: model switch, routing, caching, batch and token reduction in a fixed order through one shared function, so savings add up exactly and nothing is counted twice. Strategies that would raise the cost are left out and reported.
- Added Conservative, Balanced and Aggressive scenarios with editable assumptions and an optional payback period.
- Built the results dashboard on the workload page: overview, waterfall chart, strategy panels, model comparison with filters, Meterline's offer above $1,000 a month, an honest note below $50, and a section listing sources and assumptions.
- Tests: 182 unit tests and 30 browser tests pass; types, lint and the production build pass.

**Learned:**

- Measuring each strategy against the price with the earlier ones already applied is what stops double counting; adding standalone savings overstates the total.
- Trimming tokens can push a repeated prefix below a provider's caching minimum, so a strategy can cancel another one. Pricing the whole setup after each step catches it.
- Public benchmarks can show that a cheaper model scores lower, but not that it will do as well on someone's own prompts, so every suggestion has to ask for a test.

**Stuck on:**

- The price-drop signup below $50 and the Meterline contact form need lead storage, which does not exist yet.
- Plain-English entry still has not been run against the real API, and Together AI's prices still need checking by hand.
- Not deployed yet.

**Tomorrow:**

- Supabase: daily AI spend cap and rate limits in the database, then stored reports.
- First deployment and a Lighthouse run on the live site.
