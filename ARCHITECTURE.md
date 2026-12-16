# Architecture

This describes the app at the end of Day 1. Anything marked **planned** does not exist yet.

## Overview

COSTIQ is one Next.js app. Pages and server code live together, so there is one thing to deploy.

```mermaid
flowchart LR
  Visitor --> Form[Workload form]
  Form --> Price[List-price calculation]
  Catalogue[Price and tier catalogue] --> Form
  Catalogue --> Landing[Landing page]
  Form -.-> Intake[Plain-English intake]
  Intake -.-> AI[Claude API]
  Form -.-> Engine[Savings engine]
  Engine -.-> Report[Report]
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
| `src/lib/engine` | Cost calculations |
| `src/lib/workload` | Form rules and the server-side schema |
| `src/lib/server` | Code that must never reach the browser |
| `src/lib/brand.ts` | Name, wording, colours and logo shape |

Colours used by the pages are in `src/app/globals.css`. To rename the product, change `brand.ts`.

## What works today

**Landing page.** It is built ahead of time as plain HTML. Only the mobile menu needs its own browser code. Its example prices are calculated from the catalogue, so they cannot drift from the sourced data.

**Workload form.** The form stores what was typed in the browser's local storage, including unfinished numbers. Saved data is checked on load and discarded if it no longer fits. Nothing is sent to the server.

The form receives only the price fields it needs. This keeps the full catalogue and the Zod library out of the browser. The browser has its own light validation, and a test confirms that its output passes the stricter server schema.

**Catalogue.** Prices live in one typed file with a source link and the date checked. `PRICING_SOURCES.md` and `MODEL_TIERS.md` are generated from it, and CI fails if they are out of date.

**Health check.** `GET /api/health` reports whether the app is up and whether the database is configured. It does not test the database connection.

## Planned

**Savings engine (Day 2).** Plain functions will apply the savings in this order:

1. cheaper model
2. routing
3. caching
4. batch
5. Meterline's flat 20%, shown separately

Each saving is the difference between the cost before and after that step. This means the savings add up to the total and nothing is counted twice. AI is not involved in any calculation.

**Plain-English intake.** The server will send the description to Claude and ask for structured output. The result is validated with the same schema as the form. The visitor then reviews it, with guessed values marked, before anything is calculated. If it fails, the form still works.

**Reports and leads.** Supabase will hold two tables, `reports` and `leads`. Email and company will be stored only in `leads`, so a public report cannot reveal them. Only the server will access the database, and row-level security will have no public access rules. No tables or Supabase project exist yet.

## Security

In place:

- Server files import `server-only`, so the build fails if browser code uses them.
- Database settings must both be present, and the address must use HTTPS outside local development.
- `.env` files are ignored by Git.

Planned before any AI or database feature goes live:

- Descriptions limited to 2,000 characters on the server as well as in the form.
- Hourly limits per IP address: 10 intakes, 5 leads and 20 reports.
- A $2 daily AI budget shared by all visitors. If the budget cannot be checked, the AI call is refused.

## At 10,000 workloads a day

Pages are served as static files and prices are calculated in the browser, so today's features need little server work. The main limits will be AI spend and database writes. The daily budget caps the first, and the form stays available once it is reached. This section will be updated with measurements when those features exist.
