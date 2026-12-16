# COSTIQ

**Spend Smarter. Infer Better.**

COSTIQ helps developers, founders and engineering teams see what their LLM usage costs and where a cheaper option would still be good enough. It is a free tool from Meterline, a fictional seller of committed LLM capacity, built for a six-day web development assignment.

## Status

Last updated on Day 1, 16 December 2026.

| Feature | Status |
|---|---|
| Landing page | Working |
| Manual workload form: up to 10 lines, validation, saved in the browser | Working |
| Current spend at list price | Working |
| Sourced prices for 23 models and quality tiers for six tasks | Working |
| Savings from cheaper models, routing, caching, batch and commitment | Not built |
| Plain-English workload entry | Interface only; not connected to AI |
| Saved reports, email and public share links | Not built |
| Deployment | Not deployed |

The savings panel on the landing page is labelled sample data. It uses invented volumes with real list prices.

## Quick start

You need Node.js 24.

```bash
npm ci
npm run dev
```

Then open http://localhost:3000. No environment variables are needed yet.

| Command | What it does |
|---|---|
| `npm run lint` | Checks code style |
| `npm run typecheck` | Checks types |
| `npm test` | Runs unit tests |
| `npm run test:e2e` | Builds the app and tests it in Google Chrome, which must be installed |
| `npm run build` | Makes the production build |
| `npm run docs:pricing` | Regenerates the pricing and tier documents |

## Environment variables

Copy `.env.example` to `.env.local`. Both values are used only on the server, and the app runs without them.

| Name | Purpose |
|---|---|
| `SUPABASE_URL` | Address of the Supabase project |
| `SUPABASE_SECRET_KEY` | Server key for the database |

## Built with

Next.js, React, TypeScript in strict mode, Tailwind CSS, Zod, Lucide icons, Vitest and Playwright. Supabase is planned for storage and Vercel for hosting.

## Documents

- [ARCHITECTURE.md](ARCHITECTURE.md): how it fits together
- [PRICING_SOURCES.md](PRICING_SOURCES.md): every price, its source and the date checked
- [MODEL_TIERS.md](MODEL_TIERS.md): quality tiers and their evidence
- [TESTS.md](TESTS.md): what the tests cover
- [BUILD_LOG.md](BUILD_LOG.md): daily progress
- [Requirements checklist](docs/REQUIREMENTS_CHECKLIST.md): what is done and what is left

## Screenshots, demo and decisions

The screenshots, demo video, deployed URL and five main trade-offs will be added before submission.
