# Tests

Run the unit tests with `npm test`, or one file with `npx vitest run <file>`. Run the browser tests with `npm run test:e2e`; they need Google Chrome and are not part of CI yet.

| File | What it covers |
|---|---|
| `tests/unit/workload.test.ts` | Accepts a valid workload; rejects zero requests, negative tokens, shares above 100%, unknown models, empty workloads and more than 10 lines |
| `tests/unit/price.test.ts` | The cost engine: the brief's example (50,000 requests, 1,500 in, 400 out at $1/$5 gives $75 + $100 = $175 a month, $2,100 a year, $0.0035 a request), another provider's real price, zero output, a billion requests, split traffic, batch discounts, cache hits and misses, prefixes below the cache minimum, long-context prices, context limits, and refusing a model with no price |
| `tests/unit/intake.test.ts` | AI replies: a complete description, missing token counts kept as null, and rejection of unknown models, provider/model mismatches, shares above 100%, negative or fractional tokens, zero requests, extra fields and malformed replies. Also the form it fills, with Inferred, Assumed and Missing marks; the order of checks (length, rate limit, budget, one attempt, timeout, provider error); missing credentials; the prompt fence; and the JSON schema sent to the API |
| `tests/unit/sample-audit.test.ts` | The landing page samples: savings applied in the order model, routing, caching, batch add up exactly to the difference (no double counting), every lever off gives the baseline, the support sample's $1,400 baseline, and all 16 lever combinations; also the Code 128 barcode checksum and width |
| `tests/unit/intake-hints.test.ts` | The hints under Line 00: a provider or model family, a monthly volume (k, M and per-day forms, traffic nouns such as questions and invoices) and a token count are each recognised, and a number next to "tokens" is never read as a volume |
| `tests/unit/limits.test.ts` | The per-visitor hourly limit and the $2 daily budget, including that 1,000 reservations never exceed it |
| `tests/unit/catalog.test.ts` | Required providers, unique IDs, positive prices, dated sources, cache prices, evidence for every tier, and models that must never be recommended |
| `tests/unit/price-ladder.test.ts` | List-price cost, long-request prices, and finding the cheapest capable model |
| `tests/unit/workload-form.test.ts` | Reading typed numbers, error messages, and restoring or rejecting a saved draft |
| `tests/unit/env.test.ts` | Missing, incomplete and unsafe database settings |
| `tests/e2e/workload.spec.ts` | On desktop and mobile: landing page to priced workload, validation, saved state, totals that follow edits, the describe, review, fix and calculate flow, the loading state, undo, an intake error, the server refusing empty and over-long text, the price page, the landing invoice's strategy toggles and tear-off, a landing-page description reaching the review step without entering the URL, links, page width and console errors. Intake replies are recorded, so no AI call is made |
| `tests/unit/docs.test.ts` | PRICING_SOURCES.md and MODEL_TIERS.md list every model with its price, model ID or evidence; PROMPTS.md quotes the prompt the code sends |

`npm run docs:pricing:check` also fails if those two documents differ from the data the engine uses.

Not tested yet: the plain-English entry against the real Claude API (no key set up yet), and the savings engine's lever order and no-double-counting test, which arrive with the savings engine.
