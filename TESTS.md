# Tests

Run everything with `npm test`. Run one file with `npx vitest run <file>`.

| File | What it covers |
|---|---|
| `tests/unit/workload.test.ts` | Accepts a valid workload; rejects out-of-range values, unknown models, empty workloads and more than 10 lines |
| `tests/unit/catalog.test.ts` | Required providers, unique IDs, positive prices, dated sources, cache prices, evidence for every tier, and models that must never be recommended |
| `tests/unit/docs.test.ts` | PRICING_SOURCES.md and MODEL_TIERS.md list every model with its price or evidence |

`npm run docs:pricing:check` also fails if those two documents differ from the data the engine uses.
