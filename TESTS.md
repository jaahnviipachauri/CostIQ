# Tests

Run the unit tests with `npm test`, or one file with `npx vitest run <file>`. Run the browser tests with `npm run test:e2e`; they need Google Chrome and are not part of CI yet.

| File | What it covers |
|---|---|
| `tests/unit/workload.test.ts` | Accepts a valid workload; rejects out-of-range values, unknown models, empty workloads and more than 10 lines |
| `tests/unit/catalog.test.ts` | Required providers, unique IDs, positive prices, dated sources, cache prices, evidence for every tier, and models that must never be recommended |
| `tests/unit/price-ladder.test.ts` | List-price cost, long-request prices, and finding the cheapest capable model |
| `tests/unit/workload-form.test.ts` | Reading typed numbers, error messages, and restoring or rejecting a saved draft |
| `tests/unit/env.test.ts` | Missing, incomplete and unsafe database settings |
| `tests/e2e/workload.spec.ts` | On desktop and mobile: landing page to priced workload, validation, saved state, links, page width and console errors |
| `tests/unit/docs.test.ts` | PRICING_SOURCES.md and MODEL_TIERS.md list every model with its price or evidence |

`npm run docs:pricing:check` also fails if those two documents differ from the data the engine uses.
