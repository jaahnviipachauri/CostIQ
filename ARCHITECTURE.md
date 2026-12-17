# Architecture

This describes the app at the end of Day 2. Anything marked **planned** does not exist yet.

## Overview

COSTIQ is one Next.js app. Pages and server code live together, so there is one thing to deploy.

```mermaid
flowchart LR
  Visitor --> Describe[Plain-English box]
  Describe -->|POST /api/intake| Intake[Intake service]
  Intake --> AI[Claude API]
  Intake -->|checked fields| Form[Workload form]
  Visitor --> Form
  Form --> Engine[Cost engine]
  Catalogue[Price and tier catalogue] --> Engine
  Catalogue --> Prices[Price page]
  Catalogue --> Landing[Landing page]
  Engine -.-> Savings[Savings engine]
  Savings -.-> Report[Report]
  Report -.-> DB[(Supabase)]
  Report -.-> Email[Email]
```

Solid lines work today. Dotted lines are planned.

## Folders

| Folder | Contents |
|---|---|
| `src/app` | Pages, icons and API routes |
| `src/components` | Interface parts, grouped by brand, layout, landing, workload and shared UI |
| `src/lib/catalog` | Model prices, quality tiers and their sources |
| `src/lib/engine` | Cost calculations. `price.ts` is the cost engine |
| `src/lib/intake` | Plain-English entry: output schema, prompt, the service that runs the checks, and conversion to form lines |
| `src/lib/workload` | Form rules and the server-side schema |
| `src/lib/server` | Code that must never reach the browser |
| `src/lib/brand.ts` | Name, wording, colours and logo shape |

Colours used by the pages are in `src/app/globals.css`. To rename the product, change `brand.ts`.

## What works today

**Landing page and price page.** Both are built ahead of time as plain HTML. The price page at `/models` reads the catalogue directly, so it always shows the prices the engine uses, with each provider's source link and the date checked.

**Workload form.** The form stores what was typed in the browser's local storage, including unfinished numbers. Saved data is checked on load and discarded if it no longer fits. Nothing in the form is sent to the server.

The form receives only the price fields it needs from the server, so the full catalogue and the Zod library stay out of the browser. The browser has its own light validation, and a test confirms that its output passes the stricter server schema.

**Cost engine (`src/lib/engine/price.ts`).** Plain TypeScript functions, no AI. For one workload line:

- monthly input tokens = requests × input tokens per request, and the same for output
- input cost = monthly input tokens ÷ 1,000,000 × input price, and the same for output
- monthly cost = input + output (+ cache storage where a provider charges for it); yearly = monthly × 12; per request = monthly ÷ requests

The current cost includes caching and batch only where the person says they already use them. Caching follows each provider's rules: a prefix below the provider's minimum is never cached, the share of requests that find the cache warm is `1 - exp(-requests / (43,200 / lifetime in minutes))`, misses pay the write price and hits the read price. Batch discounts apply to the batchable share, and batched requests get cache prices only where the provider combines the two. Above a long-context threshold the higher price applies to the whole request, and cache prices rise by the same ratio. Values are kept at full precision and rounded only for display.

After the first Calculate, the form re-prices on every edit. If a field becomes invalid, the totals are replaced by a note to fix it rather than showing a stale number.

**Plain-English entry.** The flow, end to end:

1. The visitor types or picks an example in the box at the top of `/workload` and chooses Analyse workload.
2. The browser sends `POST /api/intake` with `{ "description": "..." }`.
3. `src/app/api/intake/route.ts` reads `AI_PROVIDER`, `AI_API_KEY` and `AI_MODEL` through `src/lib/server/intake-env.ts`. Without a key, or on the live site before the shared spending cap exists, it answers `503 disabled` and the page says the box is switched off.
4. `runIntake` in `src/lib/intake/service.ts` applies the checks in order: at least 10 and at most 2,000 characters, 10 descriptions per visitor per hour (keyed by a SHA-256 hash of the IP address), then a reservation of the worst-case cost against a $2 daily budget. Only then does it call the model, once, with a 12-second limit.
5. `src/lib/server/anthropic-intake.ts` calls Claude through the Anthropic SDK with structured output, so the reply is JSON in the expected shape. The cost is worked out from the token counts the API reports and settled against the budget.
6. `parseIntake` checks the reply again with a strict Zod schema (`src/lib/intake/schema.ts`): whole numbers in range, percentages from 0 to 100, models from the catalogue, a model that belongs to the stated provider, and no extra fields. Anything that fails is discarded. Missing values stay null.
7. The browser turns each line into a form line (`src/lib/intake/to-form.ts`). Missing numbers stay blank, and preferences that were not mentioned get a cautious default. Each field is marked Inferred, Assumed or Missing. Nothing is priced until the visitor chooses Calculate, and a blank field blocks the calculation.
8. The visitor can edit, reanalyse, undo back to what they had before, or ignore the box and use the form.

The provider sits behind one function, `complete(description, signal)`, in the `IntakeDeps` interface. Supporting another provider means writing that function and allowing its name in `intake-env.ts`. The rest of the flow does not change.

The rate limit and budget are kept in server memory for now (`src/lib/server/memory-limits.ts`). That protects one server process, which is fine locally but not on a host that runs several copies. This is why the live site keeps plain-English entry off until the database-backed versions exist.

**Catalogue.** Prices live in one typed file with a source link and the date checked. `PRICING_SOURCES.md` and `MODEL_TIERS.md` are generated from it, and CI fails if they are out of date.

**Health check.** `GET /api/health` reports whether the app is up and whether the database is configured. It does not test the database connection.

**Savings engine.** Everything lives in `src/lib/optimise/` as plain functions with no React. The workload page builds the optimiser's catalogue on the server (`catalogueFromCatalog`: prices, each model's tier placement and benchmark score per task, and the benchmark behind each task) and passes it to the browser, which recalculates instantly when a scenario or assumption changes. No AI is involved in any calculation.

1. **Model comparison** (`compare.ts`). `compareModels` prices the line on every catalogue model with the cost engine's `currentCost`, keeping the caching and batch the line already uses, and returns monthly input, output and total cost, yearly cost, cost per request, the difference and the saving as a share. Models with a missing or invalid price are left out and named. Each candidate is labelled: within the quality setting, below it, not recommended (no usable benchmark result, below the floor, or being shut down) or too long for its context window. Rows are ordered by that label, then by cost.
2. **Recommendations** (`recommend.ts`). Up to three cheaper models that are within the quality setting, cheapest first. "Must stay frontier" allows tier 1, "Good enough" tiers 1 and 2, "Cheapest that works" any tier above the floor, as in MODEL_TIERS.md. Each suggestion gives the saving, the reason, trade-offs (a lower benchmark score than the current model, another provider, a smaller context window, missing caching or batch the line relies on) and a confidence label. **Benchmark match** means it scores at least as well as the current model on the task's benchmark. **Provisional** means it scores lower, or the current model has no score. Every suggestion still says to test it on real prompts. The six task types stay as they were in Day 2 (support and general chat count as chat, extraction as classification).
3. **Strategies and simulation** (`simulate.ts`). Five strategies, always in this order: model switch, routing, caching, batch, token reduction. Each has an eligibility check that says why it does or does not apply: caching needs a repeated prefix, a published cache price and a prefix above the model's minimum; batch needs a batchable share and a published batch price; strategies already in use are already in today's cost. Eligible strategies go through `applyInOrder` (`src/lib/engine/levers.ts`), which prices the whole configuration after each one with `priceLine`. A saving is the difference between consecutive prices, so the savings add up exactly to current minus optimised and nothing is counted twice. A strategy that would raise the cost (for example a cache that is mostly written and rarely read) is left out and reported. Routing sends a stated share of simple requests to the cheapest model one tier below the quality setting. Token reduction trims input and output by stated percentages. Both are assumptions, labelled as such.
4. **Scenarios.** Conservative switches only to a benchmark match and uses no routing or trimming. Balanced switches to the best model the quality setting allows and assumes 20% routed and 10% less input. Aggressive assumes 40% routed, 20% less input and 15% shorter answers. These are inputs, not savings percentages: every figure is calculated from the workload and prices, and the visitor can change the percentages.
5. **Totals.** Monthly saving = current − optimised; annual = monthly × 12; share = monthly saving ÷ current; payback months = one-off cost ÷ monthly saving, only when the visitor enters a cost. Committed capacity is not included, because the catalogue holds no verified committed-use prices. Meterline's 20% is shown in its own panel above $1,000 a month and never added to the savings.

**Results dashboard.** `src/components/results/` renders, in order: the cost overview, the Meterline or small-bill note, the scenario simulator, a waterfall chart from current to optimised cost, one panel per strategy (saving, applicability per workload, difficulty, what it rests on, evidence type), the model comparison (top suggestions, then a table filtered by provider and quality setting) and a section listing price sources, benchmarks, assumptions, what needs testing and the formulas. It appears below the form after Calculate and follows every edit.

## Planned

**Reports and leads.** Supabase will hold two tables, `reports` and `leads`. Email and company will be stored only in `leads`, so a public report cannot reveal them. Only the server will access the database, and row-level security will have no public access rules. No tables or Supabase project exist yet.

## Security

In place:

- Server files import `server-only`, so the build fails if browser code uses them. The AI key is read only on the server, and a scan of the built browser files finds no key and no prompt text.
- Database settings must both be present, and the address must use HTTPS outside local development.
- `.env` files are ignored by Git.
- Descriptions are limited to 2,000 characters in the box and on the server, and the request body is size-checked before it is read.
- One AI attempt per description, stopped after 12 seconds. A timeout keeps the full reservation, because the provider may still charge.
- AI replies are validated before anyone sees them, and the description is fenced so text inside it cannot close the fence.
- 10 descriptions per visitor per hour and $2 a day for everyone, in server memory.

Planned before the AI or database features go live:

- The same hourly limits and daily budget in the database, so they hold across every server copy: 10 intakes, 5 leads and 20 reports per IP address per hour. If the budget cannot be checked, the AI call is refused.

## At 10,000 workloads a day

Pages are served as static files and prices are calculated in the browser, so most of today's features need little server work. Each plain-English description is one short server call. The main limits will be AI spend and database writes. The daily budget caps the first, and the form stays available once it is reached. This section will be updated with measurements when those features exist.
