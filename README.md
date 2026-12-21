# COSTIQ

**Spend Smarter. Infer Better.**

COSTIQ helps developers, founders and engineering teams see what their LLM usage costs and where a cheaper option would still be good enough. It is a free tool from Meterline, a fictional seller of committed LLM capacity, built for a six-day web development assignment.

**Live site:** https://cost-iq-psi.vercel.app

## Status

Last updated on 21 December 2026 (Day 6 work).

| Feature | Status |
|---|---|
| Landing page as a dark sample ledger: hero with the Intelligence Pulse, Line 00 description box, red-pen review, strategy diff, sample workloads, all priced by the real engine and labelled as samples | Working |
| Manual workload form: up to 10 lines, validation, saved in the browser | Working |
| Plain-English workload entry: Claude fills the form, you review marked values, then calculate | Built and tested with recorded replies; not yet run against the real API. Needs `AI_API_KEY`. Stays off on the live site until the shared spending cap exists |
| Current cost per workload: tokens, input and output cost, month, year and per request, updating as you edit | Working |
| Caching and batch discounts you already use, and long-context prices, in the current cost | Working |
| Price page at `/models`: 25 models from seven providers, each with its source | Working |
| Quality tiers for six tasks | Working |
| Model comparison: your workload priced on every model, with monthly and yearly cost, per-request cost and savings, filtered by provider and quality setting | Working |
| Quality-aware suggestions: up to three cheaper models per workload that have benchmark evidence for the task and fit your quality setting, each with reasons, trade-offs and a Provisional or Benchmark match label | Working |
| Savings simulation: model switch, routing, caching, batch and token reduction applied in a fixed order with no double counting, in Conservative, Balanced and Aggressive scenarios with editable assumptions and an optional payback period | Working |
| Results dashboard: cost overview, waterfall chart, strategy panels, model comparison and a section listing sources and assumptions | Working |
| Meterline's 20% offer above $1,000 a month and an honest note below $50, shown apart from the savings | Working. The price-drop signup is not built |
| Committed-capacity discounts | Not included: the catalogue holds no verified committed-use prices |
| Shareable report at `/report/[id]`: a frozen, read-only snapshot with summary, workload profile, spend breakdown, model comparison, strategies, scenarios, methodology with dated sources, and recommendations. Workload names only if you tick the box | Working with local storage. Needs Supabase for public hosting (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and the migrations in `supabase/migrations`); tested on the live site |
| Sharing: copy link, the browser's share sheet where it exists, an email-app link, and Save as PDF through the browser's print dialog | Working |
| Emailing the report link from the server through Resend | Built and tested with a stubbed provider; switched off and labelled as such until `RESEND_API_KEY` and `REPORT_EMAIL_FROM` are set |
| Link previews: page title, description, canonical URL and a generated preview image with figures only; reports are marked noindex | Working |
| Meterline consultation form on the report page: name, work email and consent required, the rest optional; validated, rate-limited, deduplicated for 24 hours and stored with the report's headline figures (no lead score) | Working with local storage; needs Supabase for public hosting |
| Deployment | Not deployed |

The savings panel on the landing page is labelled sample data. It uses invented volumes with real list prices.

## Design

Editorial Intelligence: a dark ledger in warm near-black (`#111111`), bone text (`#F3F0E8`) and one signal red (`#E26A49`, a slightly lighter take on the brief's `#D95736` so small red text passes contrast on the cards), with copper (`#C58D63`) for advisories. No blue, teal, green or purple. Headings are Instrument Serif, interface text Inter, figures IBM Plex Mono. Every colour, radius and shadow is a token in `src/app/globals.css`; printing and Save as PDF switch the same tokens to ink on white. Motion uses one timing scale (`TIMING` in `src/lib/motion.ts`), moves only opacity and transform, and is finished and still under reduced motion and in print.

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
| `APP_URL` | Public address of the site, for absolute links in previews and emails. Optional |
| `SUPABASE_URL` | Address of the Supabase project, for reports and consultation requests |
| `SUPABASE_SECRET_KEY` | Server key for the database. Server only |
| `LOCAL_DATA_DIR` | A folder for reports and requests when there is no Supabase, for one machine only. `npm run dev` uses `./.data` without it |
| `RESEND_API_KEY` | Resend key for emailing report links. Server only. Without it the email option says it is not set up |
| `REPORT_EMAIL_FROM` | Sender, on a domain verified in Resend, such as `COSTIQ <reports@example.com>` |

**Setting up storage.** Create a Supabase project, run the files in `supabase/migrations` in its SQL editor, in order (`0001`; `0002`, which gives the server key access to the tables; `0003`, which keeps rate limits shared across server copies), then set `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Without them, `npm run dev` saves reports and requests as JSON in `./.data` (ignored by Git), and a production build saves nothing and says so.

## Deploying to Vercel

1. Import the GitHub repository in Vercel (Add New → Project). The defaults are right: framework Next.js, build `next build`, Node.js 22 or later. No `vercel.json` is needed.
2. In Project → Settings → Environment Variables, add for Production:
   - `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (the secret key, server only) for reports and consultation requests. The migrations in `supabase/migrations` must have been run on that project.
   - `APP_URL`: the production address, such as `https://costiq.vercel.app`, once you know it. Without it, link previews use the address Vercel provides.
   - Optional: `RESEND_API_KEY` and `REPORT_EMAIL_FROM` to email report links.
   - Leave `LOCAL_DATA_DIR` unset. `AI_API_KEY` can be set, but plain-English entry stays off in Vercel production until the database-backed spending cap exists.
   - Never use a `NEXT_PUBLIC_` prefix for any of these.
3. Deploy, then redeploy once after setting `APP_URL`.
4. Check: the landing page, `/workload` (calculate a workload), `/models`, `/api/health` (should report the database as configured), generating a report and opening its link in a private window.

## Limitations

- Plain-English entry is off on the live site until the AI spending cap and rate limits move from server memory to the database.
- Rate limits for reports, emails and consultation requests are kept in Supabase once `0003` has been run; before that, each server copy keeps its own count. The AI spending cap is still in server memory, which is why plain-English entry stays off on the live site.
- Email needs a Resend account and a verified sending domain.
- Committed-capacity discounts are not modelled: no verified prices exist.
- Prices are a dated snapshot (16 December 2026) and need checking by hand.

## Future improvements

- Database-backed rate limits and AI spending cap, then plain-English entry on the live site.
- A price-drop signup for small bills.
- Scheduled checks that flag provider price changes.

## Built with

Next.js, React, TypeScript in strict mode, Tailwind CSS, Zod, Lucide icons, the Anthropic TypeScript SDK, Vitest and Playwright. Supabase for storage and Vercel for hosting.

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
