# Architecture

This describes the app at the end of Day 6. Anything marked **planned** does not exist yet.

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

Colours, radii, shadows and fonts are tokens in `src/app/globals.css`. The token names come from the original paper invoice (`paper` is now the ledger sheet, `recessed` a card, `ink` the main text), so the dark theme is a change of values, not of components. A `@media print` block sets the same tokens back to ink on white. `brand.ts` holds the name, wording and the colours CSS cannot reach (icons, preview images); emails use its light `PRINT_COLORS`, because many mail apps mangle dark backgrounds. To rename the product, change `brand.ts`.

**Motion.** `MotionRoot` wraps the app in `motion`'s `LazyMotion` and `MotionConfig reducedMotion="user"`. Small, frequent motion is CSS (`enter`, `line-reveal`, `reveal`, `page-enter`, `pulse-scan` in `globals.css`), applied only under `prefers-reduced-motion: no-preference` and switched off in print. The landing sections use a scroll-driven `reveal` (CSS view timelines), so no script runs on scroll; browsers without view timelines show the finished section. Figures that change (`Ticker`), chart bars (`GrowBar`) and the hero's Intelligence Pulse use `motion`. The pulse (`src/components/motion/IntelligencePulse.tsx`) sets the landing sample out as a ledger strip from the engine's sample audit: one ruled row per stage, a thin ink bar for what is still spent and the cut struck through in red pen. The strikes draw row by row on load and again only when the sample changes. Behind the landing sheet, `FlickeringGrid` (adapted from Magic UI's Flickering Grid on 21st.dev) lights and fades cells on the desk mat's dots in bone, with a few in signal red. It is a canvas that redraws 12 times a second, pauses while the tab is hidden or off screen, mounts only at 1024 pixels and wider (where the desk shows), and draws one still frame under reduced motion. The analysis pulse (`AnalysisPulse`) appears only while a description is really being analysed and shows elapsed seconds, not invented steps.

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

The intake rate limit and budget are still kept in server memory (`src/lib/server/memory-limits.ts`). That protects one server process, which is fine locally but not on a host that runs several copies. This is why the live site keeps plain-English entry off until the budget moves to the database too.

**Catalogue.** Prices live in one typed file with a source link and the date checked. `PRICING_SOURCES.md` and `MODEL_TIERS.md` are generated from it, and CI fails if they are out of date.

**Health check.** `GET /api/health` reports whether the app is up and whether the database is configured. It does not test the database connection.

**Savings engine.** Everything lives in `src/lib/optimise/` as plain functions with no React. The workload page builds the optimiser's catalogue on the server (`catalogueFromCatalog`: prices, each model's tier placement and benchmark score per task, and the benchmark behind each task) and passes it to the browser, which recalculates instantly when a scenario or assumption changes. No AI is involved in any calculation.

1. **Model comparison** (`compare.ts`). `compareModels` prices the line on every catalogue model with the cost engine's `currentCost`, keeping the caching and batch the line already uses, and returns monthly input, output and total cost, yearly cost, cost per request, the difference and the saving as a share. Models with a missing or invalid price are left out and named. Each candidate is labelled: within the quality setting, below it, not recommended (no usable benchmark result, below the floor, or being shut down) or too long for its context window. Rows are ordered by that label, then by cost.
2. **Recommendations** (`recommend.ts`). Up to three cheaper models that are within the quality setting, cheapest first. "Must stay frontier" allows tier 1, "Good enough" tiers 1 and 2, "Cheapest that works" any tier above the floor, as in MODEL_TIERS.md. Each suggestion gives the saving, the reason, trade-offs (a lower benchmark score than the current model, another provider, a smaller context window, missing caching or batch the line relies on) and a confidence label. **Benchmark match** means it scores at least as well as the current model on the task's benchmark. **Provisional** means it scores lower, or the current model has no score. Every suggestion still says to test it on real prompts. The six task types stay as they were in Day 2 (support and general chat count as chat, extraction as classification).
3. **Strategies and simulation** (`simulate.ts`). Five strategies, always in this order: model switch, routing, caching, batch, token reduction. Each has an eligibility check that says why it does or does not apply: caching needs a repeated prefix, a published cache price and a prefix above the model's minimum; batch needs a batchable share and a published batch price; strategies already in use are already in today's cost. Eligible strategies go through `applyInOrder` (`src/lib/engine/levers.ts`), which prices the whole configuration after each one with `priceLine`. A saving is the difference between consecutive prices, so the savings add up exactly to current minus optimised and nothing is counted twice. A strategy that would raise the cost (for example a cache that is mostly written and rarely read) is left out and reported. Routing sends a stated share of simple requests to the cheapest model one tier below the quality setting. Token reduction trims input and output by stated percentages. Both are assumptions, labelled as such.
4. **Scenarios.** Conservative switches only to a benchmark match and uses no routing or trimming. Balanced switches to the best model the quality setting allows and assumes 20% routed and 10% less input. Aggressive assumes 40% routed, 20% less input and 15% shorter answers. These are inputs, not savings percentages: every figure is calculated from the workload and prices, and the visitor can change the percentages.
5. **Totals.** Monthly saving = current − optimised; annual = monthly × 12; share = monthly saving ÷ current; payback months = one-off cost ÷ monthly saving, only when the visitor enters a cost. Committed capacity is not included, because the catalogue holds no verified committed-use prices. Meterline's 20% is shown in its own panel above $1,000 a month and never added to the savings.

**Results dashboard.** `src/components/results/` renders, in order: the cost overview, the Meterline or small-bill note, the scenario simulator, a waterfall chart from current to optimised cost, one panel per strategy (saving, applicability per workload, difficulty, what it rests on, evidence type), the model comparison (top suggestions, then a table filtered by provider and quality setting) and a section listing price sources, benchmarks, assumptions, what needs testing and the formulas. It appears below the form after Calculate and follows every edit.

**Shareable reports.** The flow:

1. After Calculate, the visitor presses Generate shareable report (`src/components/results/ShareReportPanel.tsx`). The browser sends `POST /api/reports` with the checked form lines, the scenario and assumptions on screen, and line names with an `includeNames` flag (off by default). The plain-English description is never sent.
2. `createReport` (`src/lib/server/report-handlers.ts`) rate-limits by IP hash (20 an hour, shared through the database; see Limits), caps the body at 16 KB and validates it with a strict Zod schema (`src/lib/report/request.ts`). Unknown fields are refused, so the browser cannot supply figures.
3. `buildReport` (`src/lib/report/build.ts`) recomputes everything on the server with the same engine as the dashboard: current cost per line, comparison rows, the simulation for the chosen scenario and all three named scenarios, strategy totals, dated sources and benchmarks, and a short recommendation list written from the figures. Names are cleaned of control characters, or replaced by "Workload 1" and so on. The browser's line IDs are dropped.
4. The result is a `PublicReport` (`src/lib/report/snapshot.ts`), version 1, which must pass its own strict schema before it is saved. It is a snapshot: the page renders stored figures and never recomputes, so a report keeps its numbers when prices change, and it records the catalogue date it used.
5. The ID is 14 characters from a 32-letter alphabet without look-alike characters (about 70 bits from `crypto.getRandomValues`), so reports cannot be found by guessing. The printed reference, such as `CIQ-7K2M-9QXA`, is derived from it.

**Storage** (`src/lib/server/store.ts`). One `Store` interface with three backends. Supabase is used when `SUPABASE_URL` and `SUPABASE_SECRET_KEY` are set; the tables are in `supabase/migrations/0001_reports_and_leads.sql`, with row-level security on and no policies; `0002_server_role_grants.sql` gives the server role select and insert only, and the public roles nothing and a trigger that refuses updates to reports. `0003_rate_limits.sql` adds the shared rate-limit table and its `take_rate_limit` function, for the server role only. Without Supabase, a local folder is used in `next dev` (`./.data`) or when `LOCAL_DATA_DIR` is set; files are written with an exclusive flag so a report is never overwritten. Otherwise there is no store, and the report, email and contact routes answer `503 not-configured`, which the page shows as such. The local folder is not public hosting: it exists only on that machine.

**Public and private data.** The `PublicReport` holds only figures, model names, strategy text, sources and, if chosen, workload names. Every read goes through `toPublicReport`, which parses the stored value against the strict public schema and returns null if it has any extra field, so a backend row with other data in it is not served (404). `GET /api/reports/[id]` returns `{ ok, report }` and nothing else, checks the ID format first (400), and there are no PUT, PATCH or DELETE handlers (405). Leads live in their own table or folder and no route returns them.

**Report page** (`src/app/report/[reportId]/page.tsx`). Partly prerendered: the desk background is static and the report streams in inside a Suspense boundary. `loadReport` (`src/lib/server/load-report.ts`) is wrapped in React `cache`, so the page, metadata and preview image share one read. Sections A to I are in `src/components/report/ReportDocument.tsx`, on the same invoice sheet as the landing page. Print styles hide the site header, footer, desk and share panels, so Save as PDF gives a clean document. A missing report shows the segment's not-found page; because it is streamed, the HTTP status stays 200 with a `noindex` tag, which is how Next.js handles not-found after streaming starts.

**Sharing.** `ShareControls` builds the absolute link in the browser, copies it with the Clipboard API (selecting the text for a manual copy if that fails), shows a Share button only where `navigator.share` exists, offers a `mailto:` link and a print button. `EmailReportForm` appears only when email is configured.

**Email** (`src/lib/server/email.ts`). `POST /api/reports/[id]/email` takes only a recipient address. The message is fixed: the report link, reference and headline figures, never the workload names. It is sent through Resend's HTTP API with a 10-second timeout and counts as sent only when Resend returns a message ID. 5 emails per IP an hour. The address is not stored by COSTIQ.

**Consultation requests.** `POST /api/leads` validates name, work email and consent (required), and company, role, spend band, interest and message (optional), with a hidden field that bots fill. Requests are deduplicated for 24 hours by a hash of email and report ID, limited to 5 per IP an hour, and stored with the linked report's headline figures (spend, saving, number of workloads, providers, strategies that apply). There is no lead score. Errors are logged without any field values.

**Link previews.** Report pages set a title with the reference, a description built from figures only, a canonical URL, Open Graph and Twitter tags, and `noindex, nofollow`, since reports are shared by link rather than published. `opengraph-image.tsx` draws a 1200×630 card with the brand, reference, monthly spend and estimated saving. `APP_URL` sets the base for absolute URLs.

## Planned

- Database-backed rate limits and the AI spending cap, shared across server copies.
- The price-drop signup below $50.

## Security

In place:

- Server files import `server-only`, so the build fails if browser code uses them. The AI key is read only on the server, and a scan of the built browser files finds no key and no prompt text.
- Database settings must both be present, and the address must use HTTPS outside local development.
- `.env` files are ignored by Git.
- Descriptions are limited to 2,000 characters in the box and on the server, and the request body is size-checked before it is read.
- One AI attempt per description, stopped after 12 seconds. A timeout keeps the full reservation, because the provider may still charge.
- AI replies are validated before anyone sees them, and the description is fenced so text inside it cannot close the fence.
- 10 descriptions per visitor per hour and $2 a day for everyone, in server memory.

- Reports: strict request schema, server-side recomputation, a public schema checked on every read, unguessable IDs, no update or delete routes, and a database trigger that refuses updates.
- Leads and email: validated input, a bot trap, deduplication, and no field values in logs. The Supabase and Resend keys are read only on the server.
- Limits per IP address per hour: 20 reports, 5 emails, 5 consultation requests. `src/lib/server/rate-limit.ts` counts them in Supabase through `take_rate_limit`, so every server copy shares one count. Each row holds the endpoint, a SHA-256 hash of the address (never the address) and the time, and rows older than a day are deleted. If the database is missing or the call fails, it falls back to the in-memory count for that copy, so a fault never blocks everyone.

Known limits:

- The AI intake's rate limit and daily budget are still in server memory, so they protect one server process. They need to move to the database before plain-English entry can go live.
- Anyone with a report link can read it; links are not secret from people they are forwarded to.
- The email endpoint can send the fixed message to any address, limited to 5 an hour per IP.
- The Supabase backend has not yet been run against a real project.

Planned before the AI feature goes live:

- The same hourly limits and daily budget in the database, so they hold across every server copy. If the budget cannot be checked, the AI call is refused.

## At 10,000 workloads a day

Pages are served as static files and prices are calculated in the browser, so most of today's features need little server work. Each plain-English description is one short server call. The main limits will be AI spend and database writes. The daily budget caps the first, and the form stays available once it is reached. This section will be updated with measurements when those features exist.
