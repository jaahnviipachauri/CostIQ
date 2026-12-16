# Downshift Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a public web app that turns an LLM workload into a sourced, shareable cost-savings report.

**Architecture:** A pure TypeScript engine prices workloads from typed, sourced catalogues. A Next.js app provides the form, results, public reports and server endpoints. Supabase stores reports, leads and limits; Claude is used only to turn a description into form fields.

**Tech Stack:** Next.js (App Router), React, strict TypeScript, Tailwind, Zod, Vitest, Playwright, Supabase, Anthropic SDK, Resend, Vercel, npm.

**Spec:** `docs/superpowers/specs/2026-12-16-llm-cost-optimizer-design.md`

## Global Constraints

- Deadline: 2026-12-22, 11:59 PM IST. Commits on at least 5 distinct days, made when the work happens; never backdate.
- Never invent interviews, quotes, hours, reflections, prices or benchmark results.
- Lighthouse mobile: Performance >= 85, Accessibility >= 90, Best Practices >= 90.
- No secrets in the repo or client bundle. Server-only modules import `server-only`.
- AI never calculates costs or selects recommendations.
- Description max 2,000 characters; intake 10/IP/hour; leads 5/IP/hour; reports 20/IP/hour; intake timeout 12 seconds, no retry; AI budget $2/day across all visitors.
- No email request before results. No bonus features before the MVP works live.
- Meterline's 20% is always labelled an assumption and excluded from headline savings.
- Conventional Commits. `npm run lint`, `npm run typecheck` and `npm test` pass before each commit.
- A month is 30 days (43,200 minutes). Annual savings are monthly savings x 12.

## Review Focus

1. Intake returns a valid-looking but wrong magnitude ("40k" as 40): the user sees and can edit it before calculation. Tested in Task 6.
2. Prompts exceed a candidate's context limit or enter a higher price band: exclude the model or use the higher price. Tested in Task 2.
3. Saved form data is corrupt or names a removed model: show a usable default form, not a crash. Tested in Task 4.
4. A user double-clicks Share or Email: no duplicate report or email. Tested in Tasks 7 and 8.
5. A mixed workload has one large saving and one efficient line: the efficient line still says no change. Tested in Task 3.

## File Structure

| Path | Responsibility |
|---|---|
| `src/lib/workload/schema.ts` | Workload types, limits, validation |
| `src/lib/catalog/{types,models,tiers}.ts` | Prices, rules, tiers and sources |
| `src/lib/engine/{price,optimise,routing,reasons}.ts` | Pricing, lever order, splits, explanations |
| `src/lib/intake/{schema,prompt,service}.ts` | AI output validation, prompt, failure handling |
| `src/lib/server/{env,db,rate-limit,ai-budget,reports,leads,email}.ts` | Server-only services |
| `src/components/{workload,results,lead}/` | UI by feature |
| `src/app/` | Landing page, `/r/[id]`, preview image, API routes |
| `supabase/migrations/` | Tables, policies, atomic limit functions |
| `scripts/generate-pricing-doc.ts` | Generates and checks PRICING_SOURCES.md |
| `tests/unit/`, `tests/e2e/` | Vitest and Playwright tests |

---

## Day 2: Thu 17 Dec

### Task 1: Project, checks and sourced catalogues

**Files:** Create the Next.js project, `.github/workflows/ci.yml`, `.env.example`, `src/lib/workload/schema.ts`, `src/lib/catalog/*`, `scripts/generate-pricing-doc.ts`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `BUILD_LOG.md`, `TESTS.md`. Test: `tests/unit/{workload,catalog}.test.ts`.

**Interfaces produced:**

```ts
type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
type Quality = "frontier" | "good-enough" | "cheapest";
type Tier = 1 | 2 | 3; // 1 frontier, 2 capable, 3 basic

interface WorkloadLine {
  id: string; label?: string; modelId: string;
  requestsPerMonth: number; inputTokens: number; outputTokens: number;
  task: TaskType; quality: Quality;
  repeatedPrefixShare: number; batchableShare: number; // 0..1
  usesCaching: boolean; usesBatch: boolean;
}
interface Source { url: string; checkedOn: string }
interface CacheRule {
  mode: "automatic" | "explicit"; readPerM: number; writePerM: number;
  storagePerMHour: number; ttlMinutes: number; minPrefixTokens: number; source: Source;
}
interface Model {
  id: string; provider: string; name: string; size: "flagship" | "mid" | "small";
  inputPerM: number; outputPerM: number; contextTokens: number;
  longContext?: { aboveInputTokens: number; inputPerM: number; outputPerM: number };
  cache?: CacheRule;
  batch?: { discount: number; stacksWithCache: boolean; source: Source };
  source: Source;
}
interface TierPlacement { tier: Tier; sourceUrl: string; evidence: string; judgment?: string }
type TierTable = Record<TaskType, Partial<Record<string, TierPlacement>>>;
const workloadSchema: z.ZodType<WorkloadLine[]>; // 1..10 lines
const MODELS: readonly Model[]; const TIERS: TierTable; const CATALOG_VERSION: string;
```

Limits: requests 1 to 1 billion, input tokens 1 to 2 million, output tokens 0 to 200,000, label 60 characters.

- [ ] **Step 1:** Scaffold with current stable versions, strict TypeScript, and scripts `lint`, `typecheck`, `test`, `test:e2e`, `docs:pricing`, `docs:pricing:check`. CI runs `npm ci`, then lint, typecheck, test and the pricing-doc check on pushes to `main`. Commit `chore: scaffold app with lint, type-check and test CI`.
- [ ] **Step 2:** Write failing tests: valid line accepted; zero requests, share of 1.1 and unknown model rejected; model IDs unique; every price positive with an HTTPS source and ISO check date; OpenAI, Anthropic, Google, Mistral, DeepSeek and an open-weight host present; every model has a placement for every task.
- [ ] **Step 3:** Run `npm test`. Expected: failures for missing modules.
- [ ] **Step 4:** Implement the workload schema.
- [ ] **Step 5:** Read each official pricing page. Record input, output, cache, batch, context and higher-price bands. If a page cannot be read or is ambiguous, leave that model out and log why. If a provider lacks a size, document the gap rather than invent one.
- [ ] **Step 6:** Place models in tiers from public benchmarks or provider documentation. Every placement has evidence; every judgment is labelled.
- [ ] **Step 7:** Generate PRICING_SOURCES.md using the brief's exact line format. Write MODEL_TIERS.md.
- [ ] **Step 8:** Run all checks. Expected: pass. The candidate opens every pricing URL and compares at least one model per provider.
- [ ] **Step 9:** Commit `feat: add sourced model catalogue and quality tiers`.

### Task 2: Price one configuration

**Files:** Create `src/lib/engine/price.ts`, `tests/unit/fixtures.ts`. Test: `tests/unit/price.test.ts`.

**Interfaces produced:**

```ts
interface PriceConfig { portions: { model: Model; share: number }[]; caching: boolean; batch: boolean }
function canServe(line: WorkloadLine, model: Model): boolean;
function cacheHitRate(requestsPerMonth: number, ttlMinutes: number): number;
function priceLine(line: WorkloadLine, config: PriceConfig): number;
```

Fixtures: **A**, tier 1, $10/$30, cache read $1, write $12.50, 5-minute lifetime, 1,024-token minimum, batch discount 0.5 that does not stack. **B**, tier 2, $1/$3. **S**, tier 3, $0.10/$0.30. B and S have no cache or batch. Tests use fixtures so live price updates do not break them.

- [ ] **Step 1:** Write failing tests. Base usage is 100,000 requests, 1,000 input and 500 output tokens.

```ts
expect(priceLine(base, only(A))).toBeCloseTo(2500);
expect(priceLine(base, split(A, 0.6, S, 0.4))).toBeCloseTo(1510);
expect(priceLine({ ...base, batchableShare: 0.4 }, batched(A))).toBeCloseTo(2000);
// 1M requests, 4,000 input tokens, 0 output, half repeated
expect(priceLine(heavyPrefix, only(A))).toBeCloseTo(40000);
expect(priceLine(heavyPrefix, cached(A))).toBeCloseTo(22000, -1);
// Same shape at 100 requests/month: cache writes cost more than they save
expect(priceLine(sparse, cached(A))).toBeGreaterThan(priceLine(sparse, only(A)));
// Prefix below 1,024 tokens: caching changes nothing
expect(priceLine(shortPrefix, cached(A))).toBe(priceLine(shortPrefix, only(A)));
// Input above a price band uses that band; input + output above context fails canServe
// banded: $1/$3, rising to $2/$6 above 200,000 input tokens; 1,000 requests of 300,000 in, 0 out
expect(priceLine(longInput, only(banded))).toBeCloseTo(600);
expect(canServe(tooLong, small)).toBe(false);
```

- [ ] **Step 2:** Run `npx vitest run tests/unit/price.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Hit rate is `1 - exp(-(requestsPerMonth / (43200 / ttlMinutes)))`. Use each portion's own request rate. Misses pay the write price and hits the read price. Storage, where charged, is for the prefix over the full month. Batched requests receive cache prices only when `stacksWithCache` is true.
- [ ] **Step 4:** Run the test. Expected: PASS. Commit `feat: price workloads with caching and batch rules`.

### Task 3: Lever order and recommendations

**Files:** Create `src/lib/engine/{optimise,routing,reasons}.ts`. Test: `tests/unit/optimise.test.ts`.

**Interfaces produced:**

```ts
type Lever = "downgrade" | "routing" | "caching" | "batch";
interface ModelOption { modelId: string; tier: Tier; monthlyCost: number; tradeOff: string }
interface LineResult {
  lineId: string; currentCost: number; optimisedCost: number; recommendedModelId: string;
  levers: { lever: Lever; saving: number; note: string }[]; // always all four, in order
  options: ModelOption[]; reason: string; optionalRoutingSaving: number;
}
interface Report {
  lines: LineResult[]; currentCost: number; optimisedCost: number; monthlySavings: number;
  annualSavings: number; committedExtraSaving: number; outcome: "efficient" | "standard" | "high";
}
function optimiseLine(line: WorkloadLine, models: readonly Model[], tiers: TierTable): LineResult;
function optimise(lines: WorkloadLine[], models?: readonly Model[], tiers?: TierTable): Report;
const EASY_SHARE: Record<TaskType, number>;
```

Easy-request starting assumptions: classification 0.6, chat 0.4, summarisation 0.4, RAG 0.3, code 0.2, agentic 0.1. They are judgments, documented with reasoning in MODEL_TIERS.md.

Required tier: frontier = 1, good enough = 1 or 2, cheapest = any tier.

- [ ] **Step 1:** Write failing tests:
  - Frontier quality never recommends a tier 2 or 3 model; a cheaper tier 1 model is allowed.
  - Good enough moves A to B; cheapest moves A to S.
  - Routing is zero after a downgrade. For frontier lines its value appears only in `optionalRoutingSaving`.
  - **No double-counting:** with all levers available, lever savings sum to `currentCost - optimisedCost` within $0.000001, and caching is priced on B rather than A when B replaces A.
  - No lever is negative; batch is skipped when it costs more than cached traffic.
  - Already using caching or batch puts it in the current cost and gives that lever zero on an unchanged model.
  - `committedExtraSaving` equals 20% of optimised cost and is absent from `monthlySavings`.
  - Savings below $50 give `efficient`; exactly $1,000 gives `standard`; above $1,000 gives `high`.
  - A mixed workload leaves its efficient line unchanged with a no-change reason.
  - A model that cannot hold the request never appears in `options`.
- [ ] **Step 2:** Run the test. Expected: FAIL.
- [ ] **Step 3:** Implement the sequence below. A candidate must be cheaper before new caching or batch is added, then candidates rank by final cost. Show up to three options; do not pad the list.

```text
cost0 = current model with caching/batch only if already used
for each of downgrade, routing, caching, batch:
  proposed = previous configuration + this lever
  accept only if price(proposed) < price(previous)
  saving = price(previous) - price(accepted configuration)
```

- [ ] **Step 4:** Run all checks. Expected: PASS. Update TESTS.md. Commit `feat: recommend savings without double-counting levers`.

## Day 3: Fri 18 Dec

### Task 4: Workload form

**Files:** Create `src/components/workload/{WorkloadForm,LineEditor,useWorkloadDraft}.tsx`; modify `src/app/page.tsx`. Test: `tests/unit/draft.test.ts`, `tests/e2e/main-path.spec.ts`.

**Interfaces produced:**

```ts
type InferredFields = Partial<Record<keyof WorkloadLine, true>>;
interface DraftLine { value: WorkloadLine; inferred: InferredFields }
function parseDraft(raw: string | null): DraftLine[]; // safe default on invalid data
function WorkloadForm(props: { onConfirm(lines: WorkloadLine[]): void }): JSX.Element;
```

- [ ] **Step 1:** Write failing tests: malformed JSON and removed model IDs return the default; a valid draft round-trips; a browser reload preserves edits; editing an inferred field clears its mark.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Use the frontend-design skill, then build the form. Users can add, duplicate and remove lines. Shares display as percentages. Changing to an automatic-cache model turns on `usesCaching`. Errors are linked to fields. No calculation occurs before the "Show my savings" button.
- [ ] **Step 4:** Run the tests and complete the form using only the keyboard. Expected: PASS. Commit `feat: add persistent multi-line workload form`.

### Task 5: Results page and first deployment

**Files:** Create `src/components/results/{Results,Headline,LineBreakdown,OptionsTable,LeverChart,OutcomeCta}.tsx`. Test: extend `tests/e2e/main-path.spec.ts`.

**Interfaces:** `Results(props: { report: Report; lines: WorkloadLine[]; mode: "private" | "public" })`. Public mode never renders labels.

- [ ] **Step 1:** Write failing browser tests for high, standard and efficient outcomes. Assert three headline numbers, lever order, model options, the 20% assumption, and no email field before results.
- [ ] **Step 2:** Run `npm run test:e2e`. Expected: FAIL.
- [ ] **Step 3:** Use the dataviz skill, then build the page. Use an HTML/CSS chart with a text equivalent rather than a chart library. Show the lever order, why it is used, routing split and price check dates. The efficient outcome says no meaningful saving was found.
- [ ] **Step 4:** Run checks at 375px and 1280px. Expected: PASS with no horizontal page scrolling. Commit `feat: show explained savings results`.
- [ ] **Step 5:** With the candidate's approval and accounts, create the public GitHub repo, push, deploy to Vercel, and confirm CI is green and the live manual path works.

## Day 4: Sat 19 Dec

### Task 6: Plain-English intake with bounded cost

**Files:** Create `src/lib/intake/*`, `src/lib/server/{env,db,rate-limit,ai-budget}.ts`, `src/app/api/intake/route.ts`, `src/components/workload/DescribeBox.tsx`, `supabase/migrations/001_limits.sql`, `PROMPTS.md`. Test: `tests/unit/{intake,limits}.test.ts`; extend the browser test.

**Interfaces produced:**

```ts
type IntakeFailure = "disabled" | "too-long" | "rate-limited" | "budget" | "timeout" | "invalid" | "provider";
type IntakeResult = { ok: true; lines: DraftLine[] } | { ok: false; reason: IntakeFailure };
function parseIntake(raw: unknown): IntakeResult;
function runIntake(text: string, ipHash: string, deps: IntakeDeps): Promise<IntakeResult>;
interface IntakeDeps {
  complete(text: string, signal: AbortSignal): Promise<{ raw: unknown; costMicros: number }>;
  takeRateLimit(scope: "intake" | "lead" | "report", ipHash: string): Promise<boolean>;
  reserve(costMicros: number): Promise<string | null>; // null means budget unavailable
  settle(reservationId: string, actualMicros: number): Promise<void>;
}
```

SQL functions: `take_rate_limit(scope, ip_hash, limit)` and `reserve_ai_budget(cost_micros, cap_micros)`, both atomic; `settle_ai_budget(id, actual_micros)`. The budget day is UTC.

- [ ] **Step 1:** Write failing tests: valid output retains stated/inferred marks; unknown model, 120% share, extra keys and empty lines are invalid; malformed output, timeout, provider error and unavailable budget each return the right reason; no model call occurs after a refused limit or reservation; 2,001 characters is rejected; an injected instruction cannot produce a field outside the schema; "40k chats" displayed as 40 remains editable and uncalculated.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Read the claude-api skill and current official documentation, then choose the small model and structured-output method. Implement validation, reservation at worst-case cost, 12-second abort and no retry. On timeout, keep the full reservation because the provider may still charge.
- [ ] **Step 4:** Implement the atomic SQL. Run 50 simultaneous reservations against a test database. Expected: accepted cost never exceeds 2,000,000 micros.
- [ ] **Step 5:** Connect the box. Preserve the text on every failure and show the manual form with a reason-specific message.
- [ ] **Step 6:** Try at least 15 varied descriptions, including the brief's example. Record actual failures and prompt changes in PROMPTS.md; do not invent any. The candidate chooses one for RETRO.md.
- [ ] **Step 7:** Run all checks. Expected: PASS. Commit `feat: turn workload descriptions into reviewable fields`.

### Task 7: Stored public reports

**Files:** Create `supabase/migrations/002_reports_leads.sql`, `src/lib/server/reports.ts`, `src/app/api/reports/route.ts`, `src/app/r/[id]/page.tsx`. Test: `tests/unit/reports.test.ts`.

**Interfaces produced:**

```ts
interface PublicReport { id: string; lines: Omit<WorkloadLine, "label">[]; report: Report; catalogVersion: string; createdAt: string }
function createReport(lines: WorkloadLine[], requestId: string, ipHash: string): Promise<PublicReport>;
function getReport(id: string): Promise<PublicReport | null>;
```

- [ ] **Step 1:** Write failing tests: totals are recalculated on the server; labels are absent from stored public data; the same `requestId` returns the same report; unknown IDs return null; the 21st report in an hour is refused.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement with unguessable IDs, unique request IDs, row-level security enabled and no public database policies. Public pages are not indexed by search engines and end with "Check your own stack".
- [ ] **Step 4:** Run all checks and open a report in a private window. Expected: PASS, with no label or contact data in the page source. Commit `feat: save public snapshot reports`.

## Day 5: Sun 20 Dec

### Task 8: Leads and email

**Files:** Create `src/lib/server/{leads,email}.ts`, `src/app/api/leads/route.ts`, `src/components/lead/LeadForm.tsx`. Test: `tests/unit/leads.test.ts`.

**Interfaces produced:**

```ts
interface LeadInput { email: string; company?: string; role?: string; spendBand?: "under-500" | "500-5k" | "5k-50k" | "over-50k"; reportId: string; kind: "report" | "price-alert" | "call"; website: string }
function submitLead(input: LeadInput, ipHash: string): Promise<{ ok: true; emailSent: boolean } | { ok: false; reason: "invalid" | "rate-limited" | "unavailable" }>;
```

- [ ] **Step 1:** Write failing tests: invalid email refused; filled `website` trap stores and sends nothing; sixth submission in an hour refused; email failure keeps the lead and returns `emailSent: false`; repeating the same email, report and kind sends only once.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement the three form variants and transactional email. Price alerts are a signup only; the copy must not claim automated monitoring exists.
- [ ] **Step 4:** Run all checks. With the candidate's approval, send one live email to the candidate's own address. Commit `feat: capture leads and email report links`.

### Task 9: Sharing and interview-led changes

**Files:** Create `src/app/r/[id]/opengraph-image.tsx`, `src/components/results/ShareActions.tsx`; modify the report page. Test: `tests/e2e/share.spec.ts`.

- [ ] **Step 1:** Write failing tests: report metadata has absolute image and page URLs plus a large X card; the image endpoint returns a 1200x630 PNG; high-savings and efficient reports have different honest headlines; Copy link works.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement the image with annual savings, or "Already efficient" below $50/month. Add copy, X and LinkedIn actions.
- [ ] **Step 4:** Run tests and inspect the live preview. Commit `feat: add shareable savings cards`.
- [ ] **Step 5:** Make the changes supported by the candidate's real interview notes, with one commit per change. Log what changed and which conversation caused it.

## Day 6: Mon 21 Dec

### Task 10: Live quality pass

**Files:** Modify only what the findings require. Test: `tests/e2e/accessibility.spec.ts`.

- [ ] **Step 1:** Add automated accessibility checks for landing, results and public report pages. Fix serious findings.
- [ ] **Step 2:** Check the live main path, AI disabled, invalid report URL, 375px width and keyboard-only use.
- [ ] **Step 3:** Run Lighthouse mobile on the live landing and report pages. Expected: Performance >= 85, Accessibility >= 90, Best Practices >= 90.
- [ ] **Step 4:** Search the client build and git history for secret values. Expected: none. Commit each fix with a specific message.

### Task 11: Submission documents

**Files:** Create `README.md`, `ARCHITECTURE.md`, `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md`; finish `TESTS.md`, `PROMPTS.md`, `BUILD_LOG.md`.

- [ ] **Step 1:** Draft README and ARCHITECTURE with every item in the brief, three live screenshots and five real trade-offs.
- [ ] **Step 2:** Draft GTM (300-700 words), UNIT_ECONOMICS (300-700), LANDING_COPY and METRICS (200-500) on Days 3-5 as time allows. Label assumptions; reconcile all calculations. The candidate reviews and can defend every claim.
- [ ] **Step 3:** Format the candidate's notes into three conversation entries of 150-300 words, with at least three direct quotes each. If fewer than three happened, report the gap.
- [ ] **Step 4:** The candidate writes RETRO.md, 150-400 words per answer, using BUILD_LOG.md as evidence. Include the AI tools used.
- [ ] **Step 5:** Check the 14 required filenames, word limits, internal links, TESTS.md accuracy and CI status. Commit `docs: complete submission write-ups`.
- [ ] **Step 6:** On 22 December, retest the live URL in a private window. The candidate submits the form.

## Every working day

- [ ] Add one BUILD_LOG.md entry in the brief's exact format. The candidate supplies hours, learning and blockers before the entry is committed.
- [ ] Record assumptions and actual AI mistakes when they occur.

## Candidate prerequisites

| Needed by | Item |
|---|---|
| 17 Dec | First interview |
| 18 Dec | GitHub and Vercel access |
| 19 Dec | Supabase project and Anthropic key, entered directly by the candidate; all three interviews |
| 20 Dec | Resend account and verified domain |
| 21 Dec | Retro answers and demo video |
