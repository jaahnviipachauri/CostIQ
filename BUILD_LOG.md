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

**Hours worked:** 1.5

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

**Hours worked:** 1.5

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

## Day 4 — 2026-12-18

Day 4 work was done on the same calendar day as Day 3.

**Hours worked:** 2

**Shipped today:**

- Shareable reports: "Generate shareable report" sends the checked workload to the server, which recomputes every figure, freezes it as a versioned snapshot and returns a link at `/report/[id]` with an unguessable 14-character ID.
- The report page: header with reference and dates, executive summary, workload profile, spend breakdown, model comparison with evidence labels, strategies with complexity and what each rests on, the three scenarios, methodology with dated pricing sources, and recommendations written from the figures. It prints cleanly for Save as PDF.
- Privacy: a separate public schema checked on every read, workload names only if ticked, no description, no browser IDs, read-only routes, and no names in link previews.
- Storage behind one interface: Supabase tables and a migration (row-level security, no public policies, reports cannot be updated), and a local folder for development. Without either, the routes say storage is not set up.
- Sharing: copy link with a fallback, the browser's share sheet where it exists, an email-app link, and server email through Resend that is switched off until it has a key.
- Meterline consultation form on the report page: required name, work email and consent, optional details, a bot trap, rate limit, 24-hour duplicate check, and the report's headline figures stored with it. No lead score.
- Link previews: title, description, canonical URL, noindex and a generated preview image with figures only.
- Tests: 217 unit tests and 48 browser tests pass; types, lint and the production build pass.

**Learned:**

- Recomputing the report on the server, rather than saving what the browser shows, means no one can post made-up savings under the COSTIQ name.
- With streaming pages, a missing report cannot return a 404 status once the page shell has been sent; Next.js keeps 200 and adds noindex.
- The preview image renderer supports only part of CSS: a `double` border broke it, and the error only showed in the server log.

**Stuck on:**

- No Supabase project or Resend account is connected yet, so reports and requests are stored only locally, and email is off.
- Rate limits are still in server memory.
- Not deployed yet.

**Tomorrow:**

- Connect Supabase and run the migration, then move the rate limits and AI spending cap into the database.
- First deployment and a Lighthouse run on the live site.

## Day 5 — 2026-12-20

**Hours worked:** 2

**Objective:** Turn the working app into a polished, consistent product: a new visual identity, refined pages, purposeful motion, and a full round of checks, without changing how anything is calculated.

**Shipped today:**

- New visual identity, Editorial Intelligence: a dark ledger in warm near-black, bone text and one signal red, with copper for advisories. Every text pair was checked for contrast; the brief's red (#D95736) was lightened slightly to #E26A49 because it reached only 4.2:1 on the cards. No blue, teal, green or purple.
- New type system: Instrument Serif for headings, Inter for interface text, IBM Plex Mono for figures.
- The design lives in tokens (colours, radii, shadows, fonts), so the whole app changed without touching component logic. Printing and Save as PDF switch the tokens back to ink on white; report emails stay light because many mail apps mangle dark backgrounds.
- New hero: "Your AI spending. Under control.", the supporting line, two calls to action, and the COSTIQ Intelligence Pulse, a ledger strip of the landing sample: one row per strategy, the remaining cost as a thin ink bar and each cut struck through in red pen, from the cost engine's sample audit. A first version as an area chart with a gradient fill looked like a generic dashboard, so it was redrawn to match the ledger.
- Motion: the headline rises line by line, supporting text and buttons follow in sequence, the pulse's red strikes draw row by row on load and again only when the sample changes, landing sections rise in as they scroll into view (CSS scroll timelines, no script), strategy and suggestion cards lift on hover, and the desk behind the landing page has a flickering grid adapted from a 21st.dev component, recoloured to the palette, slowed to 12 frames a second and paused when hidden. All of it is off under reduced motion and in print.
- Icons, the report preview image and the browser theme colour follow the new palette.
- Tests: 219 unit tests and 58 browser tests (desktop and phone) pass, including new ones for the hero, the pulse's figures and the desk grid. Types, lint and the production build pass.

**Checked by hand in the browser:**

- Landing, workload, results, report and price pages at 1440, 963, 768 and 375 pixels wide: no sideways scrolling; wide tables scroll inside their own frame.
- A 50,000-request Claude Opus 5.5 workload priced at $900 a month ($400 input, $500 output), matching the list prices.
- The phone menu, and no console errors.
- The report in print mode (Playwright print emulation): white page, dark ink, red only on the saving, site header and footer hidden.
- The built browser files, made with the real `.env.local`, contain neither the Supabase address nor its secret key.

**Learned:**

- Keeping the token names from the paper design (paper, ink, redline) made a full retheme a change of about forty values instead of edits to every component.
- A brand colour often needs adjusting for dark backgrounds: the same red that reads well on paper falls below contrast for small text on near-black.

**Stuck on:**

- Plain-English entry still has not run against the real API (no `AI_API_KEY`), so the analysis pulse was checked only by the browser tests.
- Resend is not configured, so email sending is untested beyond the stubbed provider.

**Tomorrow:**

- Day 6: Vercel deployment, production environment variables, live URL testing, SEO and metadata checks, demo preparation.

## Day 6 — 2026-12-21

**Hours worked:** 1.25

**Objective:** Put COSTIQ on a public address, check it there, and close the gaps that checking turned up, without changing the design.

The deployment, the live checks and the code below were done late on 20 December, after the Day 5 work. They were written up, checked again and committed on 21 December.

**Shipped:**

- The live site, on Vercel: https://cost-iq-psi.vercel.app. Link previews use the public address Vercel provides when `APP_URL` is not set.
- Rate limits for reports, report emails and consultation requests can now be counted in Supabase (`supabase/migrations/0003_rate_limits.sql`), so every copy of the server shares one count. If the database call fails, each copy falls back to its own count.
- The savings figure counts up from zero when it scrolls into view, so a screen reader could read "$0" before that. It now gets the real figure from the start.
- Basic security headers on every page and API reply.
- Every base input and output price, for all 25 models, compared again with the provider pages by an automated fetch. All matched.

**Checked on the live site (20 December, before the rate limit, screen reader and header changes):**

- The landing, workload and price pages, the redirects, and the health check, which reports the database as configured.
- A 50,000-request Claude Opus 5.5 workload: $900 a month, the same as locally.
- A report saved to Supabase and its public link, preview image and public data: no email, description or key in it.
- An empty consultation request is refused with field errors, and a missing report returns 404.

**Checked after the redeploy (21 December):**

- The security headers are sent, and the pages and health check respond.
- The `0003` migration on the real database: of 12 simultaneous calls with a limit of 5, exactly 5 were allowed. A request to the live consultation form is counted in Supabase.

**Learned:**

- Vercel can run several copies of the server, so a limit kept in memory protects only one of them.

**Stuck on:**

- Plain-English entry has still not run against the real API, and stays off on the live site until its spending cap moves to the database.
- Resend is not configured, so report emails are untested beyond the stubbed provider.

## 22 December 2026 — submission documents

**Hours worked:**

**Objective:** Add the seven required documents that were missing from the repository root.

**Shipped:**

- `DEVLOG.md`, `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md`, `LANDING_COPY.md` and `CUSTOMER_CONVERSATIONS.md`, written from the Git history, this build log, the live site's copy and the app's own price engine.
- `CUSTOMER_CONVERSATIONS.md` states that no interviews were completed. None were invented.
- `METRICS.md` defines the funnel but reports no usage numbers, because the site has no analytics.
