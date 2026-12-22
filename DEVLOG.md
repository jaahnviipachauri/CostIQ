# Development log

The technical record: what was built each day, the decisions behind it, and the commits. [`BUILD_LOG.md`](BUILD_LOG.md) is the daily diary with hours and reflections; this file follows the code. Every entry is taken from the Git history (`git log --date=short`) and the build log.

## 16 December: foundations (10 commits)

- `58a54be` Next.js App Router, strict TypeScript, Tailwind, ESLint, Vitest and a CI workflow for lint, types and tests.
- `6f6feee` A model catalogue with a source link and checked date for every price, and quality tiers for six tasks from public benchmarks (`MODEL_TIERS.md`).
- `d5682de` Workload validation with Zod, and list-price costing.
- `445b76a`, `50cc187` The COSTIQ identity, the landing page, and the workload form with several lines and saved drafts.
- `18e105b` Shortened the hero headline to the brief's ten-word limit.

**Decision:** prices live in code (`src/lib/catalog`) with a source per figure, and `PRICING_SOURCES.md` is generated from the same data, so the docs and the app cannot disagree. `npm run docs:pricing:check` fails if they drift.

## 17 December: cost engine and plain-English entry (6 commits)

- `5d3d4e8` The deterministic cost engine: monthly tokens, input and output cost, month, year and per request, with prompt caching, batch and long-context prices. It reproduces the brief's example ($75 + $100 = $175 a month).
- `bc9eebf` A server route that sends a description to Claude Haiku 5.5 with structured output, then checks the reply again with a strict Zod schema. Unknown values stay empty instead of being guessed.
- `5220803` A review step that marks every filled value as Inferred, Assumed or Missing before anything is priced.

**Decision:** AI reads and code counts. The model never sees a price and never picks a model, so a wrong AI answer can only put a wrong number in a form the person checks, never a wrong price.

**Decision:** every intake call has a length limit, a per-visitor hourly limit, a $2 daily budget and a 12-second timeout. The budget reserves the worst-case cost before the call and settles the actual cost after it.

## 18 December: savings, results and reports (11 commits)

- `ca1b0f2`, `f6f7dbb`, `96ce64d` The landing page as a sample invoice on a drafting desk, with a print-inspired motion system.
- `102b13b` Model comparison, quality-aware suggestions and the savings simulation.
- `68b1799` Shareable reports, report email through Resend, and the Meterline consultation form.
- `5e5f673` Migration `0002`: newer Supabase projects do not grant table access to the API roles, so the server role gets select and insert only.
- `3e9e994` Groq prices (priced but never recommended, since no benchmark score is published for its models) and short redirects for workflow routes.

**Decision:** strategies apply in a fixed order (model switch, routing, caching, batch, token reduction), each priced on the result of the ones before it, through one shared function. Adding standalone savings would count the same dollar twice.

**Decision:** a report is recomputed on the server from the submitted workload and frozen. The browser cannot send figures, and the public snapshot passes a schema that has no field for the description, email or company.

## 20 December: design system and deployment preparation (6 commits)

- `fae716f` The dark "editorial ledger" retheme through design tokens. Print and email switch back to light colours.
- `05eda93`, `9906e34` The new hero and the Intelligence Pulse, redrawn from an area chart to a ledger strip to match the page.
- `9691964` A flickering grid behind the landing page, adapted from a 21st.dev component: 12 frames a second, paused when hidden, still under reduced motion.
- `ed6fe84` Link previews fall back to Vercel's production address when `APP_URL` is not set.

**Deployment:** deployed to Vercel on 20 December at https://cost-iq-psi.vercel.app, with Supabase for storage. Plain-English entry stays off in Vercel production by design (see 21 December).

## 21 December: shared limits and hardening (6 commits)

- `2c801ab` Migration `0003` and `src/lib/server/rate-limit.ts`: rate limits for reports, report emails and consultation requests are counted in Supabase, so every server copy shares one count. A failed database call falls back to the in-memory count.
- `2ecf10e` Screen readers get the settled saving instead of the "$0" a count-up starts from, and every reply carries basic security headers.
- `7f80af4` All 25 models' base prices compared again with the provider pages; all matched.

**Decision:** the AI budget did not move to the database, so plain-English entry stays off on the live site. A per-process budget on a host that runs several copies could be exceeded several times over.

**Checked on the live site:** of 12 simultaneous calls to the rate-limit function with a limit of 5, exactly 5 were allowed.

## Test counts over time

| Day | Unit tests | Browser tests (desktop + phone) |
|---|---|---|
| 17 Dec | 130 | 22 |
| 18 Dec (Day 3) | 182 | 30 |
| 20 Dec | 219 | 58 |
| 21 Dec | 225 | 62 |
