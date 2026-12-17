# COSTIQ

**Spend Smarter. Infer Better.**

COSTIQ helps developers, founders and engineering teams see what their LLM usage costs and where a cheaper option would still be good enough. It is a free tool from Meterline, a fictional seller of committed LLM capacity, built for a six-day web development assignment.

## Status

Last updated on Day 2, 17 December 2026.

| Feature | Status |
|---|---|
| Landing page as a sample invoice: Line 00 description box, red-pen review, strategy diff, sample workloads, all priced by the real engine and labelled as samples | Working |
| Manual workload form: up to 10 lines, validation, saved in the browser | Working |
| Plain-English workload entry: Claude fills the form, you review marked values, then calculate | Built and tested with recorded replies; not yet run against the real API. Needs `AI_API_KEY`. Stays off on the live site until the shared spending cap exists |
| Current cost per workload: tokens, input and output cost, month, year and per request, updating as you edit | Working |
| Caching and batch discounts you already use, and long-context prices, in the current cost | Working |
| Price page at `/models`: 23 models from six providers, each with its source | Working |
| Quality tiers for six tasks | Working |
| Model comparison: your workload priced on every model, with monthly and yearly cost, per-request cost and savings, filtered by provider and quality setting | Working |
| Quality-aware suggestions: up to three cheaper models per workload that have benchmark evidence for the task and fit your quality setting, each with reasons, trade-offs and a Provisional or Benchmark match label | Working |
| Savings simulation: model switch, routing, caching, batch and token reduction applied in a fixed order with no double counting, in Conservative, Balanced and Aggressive scenarios with editable assumptions and an optional payback period | Working |
| Results dashboard: cost overview, waterfall chart, strategy panels, model comparison and a section listing sources and assumptions | Working |
| Meterline's 20% offer above $1,000 a month and an honest note below $50, shown apart from the savings | Working. The contact form and the price-drop signup are not built |
| Committed-capacity discounts | Not included: the catalogue holds no verified committed-use prices |
| Saved reports, email and public share links | Not built |
| Deployment | Not deployed |

The savings panel on the landing page is labelled sample data. It uses invented volumes with real list prices.

## Quick start

You need Node.js 24.

```bash
npm ci
npm run dev
```

Then open http://localhost:3000. Everything except plain-English entry works without environment variables.

To switch on plain-English entry, copy `.env.example` to `.env.local` and set `AI_API_KEY` to an Anthropic API key from https://platform.claude.com. Restart `npm run dev` after changing it. Each description costs well under one cent with the default model, and the server stops at $2 a day.

| Command | What it does |
|---|---|
| `npm run lint` | Checks code style |
| `npm run typecheck` | Checks types |
| `npm test` | Runs unit tests |
| `npm run test:e2e` | Builds the app and tests it in Google Chrome, which must be installed |
| `npm run build` | Makes the production build |
| `npm run docs:pricing` | Regenerates the pricing and tier documents |

## Environment variables

Copy `.env.example` to `.env.local`. Every value is used only on the server, and the app runs without them. Never commit real values.

| Name | Purpose |
|---|---|
| `AI_PROVIDER` | AI service for plain-English entry. Only `anthropic` is supported; this is the default |
| `AI_API_KEY` | API key for that service. Without it, plain-English entry is switched off and says so |
| `AI_MODEL` | Model ID, default `claude-haiku-5-5`. Must be an Anthropic model in the catalogue, so the budget can be priced |
| `SUPABASE_URL` | Address of the Supabase project |
| `SUPABASE_SECRET_KEY` | Server key for the database |

## Built with

Next.js, React, TypeScript in strict mode, Tailwind CSS, Zod, Lucide icons, the Anthropic TypeScript SDK, Vitest and Playwright. Supabase is planned for storage and Vercel for hosting.

## Documents

- [ARCHITECTURE.md](ARCHITECTURE.md): how it fits together
- [PRICING_SOURCES.md](PRICING_SOURCES.md): every price, its source and the date checked
- [MODEL_TIERS.md](MODEL_TIERS.md): quality tiers and their evidence
- [PROMPTS.md](PROMPTS.md): the plain-English entry prompt and its checks
- [TESTS.md](TESTS.md): what the tests cover
- [BUILD_LOG.md](BUILD_LOG.md): daily progress
- [Requirements checklist](docs/REQUIREMENTS_CHECKLIST.md): what is done and what is left

## Screenshots, demo and decisions

The screenshots, demo video, deployed URL and five main trade-offs will be added before submission.
