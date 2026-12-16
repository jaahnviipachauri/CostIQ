# Downshift: LLM cost optimizer design

Status: approved 2026-12-16. Working name; changeable until the landing copy is final.
Brief received 2026-12-16. Deadline 2026-12-22, 11:59 PM IST.

## Intent

A free web app that tells an engineer or founder what their LLM workload costs, what it could cost, and why they should believe the answer. It also generates leads for the fictional company Meterline. It is a Round 1 hiring submission, so the reasoning, git history and required files count as much as the app.

## Goals

- All six MVP features working on a public URL.
- Every price and quality placement traceable to a source.
- Savings figures an engineer who owns an LLM budget would accept.
- Lighthouse mobile: Performance >= 85, Accessibility >= 90, Best Practices >= 90.

## Non-goals

Login, team accounts, currency conversion, fine-tuned or self-hosted models, and every bonus feature until the MVP works live.

## Anti-goals

- Inflated or double-counted savings.
- AI involved in any cost or recommendation.
- Invented interviews, hours, log entries or backdated commits.

## Approaches considered

| Approach | Trade-off | Outcome |
|---|---|---|
| Next.js on Vercel + Supabase | One TypeScript codebase for pages, server endpoints and preview images; needs care to keep client JavaScript small | Proposed |
| Vite single-page app + separate API | Small and simple client, but per-report link previews need separate server rendering | Rejected |
| SvelteKit on Cloudflare + D1 | Smaller bundles, but a tighter runtime and a less familiar stack to defend in an interview | Rejected |

## User flow

1. Landing page: headline, plain-English box, and the manual form on the same page.
2. The description becomes editable workload lines. Inferred values are marked until edited.
3. The user confirms. Only then are costs calculated.
4. Results appear without an email request blocking them.
5. "Share" creates a public link. "Email me this report" saves a lead and sends the link.
6. A shared report ends with a prompt to check your own workload. That is the growth loop.

Form state persists in localStorage.

## Workload line

Provider and model, requests/month, average input and output tokens, task type, quality requirement, repeated-prefix share, share that can wait 24 hours, and an optional private label.

One addition to the brief: **"already using caching"** and **"already using batch"** switches. Some providers cache automatically, so counting that as a new saving would be false. The caching switch defaults on for those providers.

## Cost engine

Pure TypeScript with no network, database or AI dependency. One function prices a line under a given configuration. Each lever changes the configuration, and its contribution is the difference between consecutive prices. Contributions therefore always sum to the total saving.

Order, and why:

1. **Model downgrade.** Decides which price list everything else uses.
2. **Routing.** Applies only when step 1 keeps the current model. Stacking two model changes is harder to trust.
3. **Caching.** Uses the chosen model's cache prices.
4. **Batch.** Applies to the waiting share of what remains.
5. **Committed capacity.** Meterline's assumed flat 20%, shown separately and excluded from the headline savings.

Rules:

- **Candidates:** must meet the required tier for the task and cost less than the current model at the same usage. They are ranked by final cost after caching and batch.
- **"Must stay frontier":** cheaper frontier-tier models are allowed. Routing some requests to a small model would contradict the user's choice, so it is shown as an optional extra and excluded from the headline.
- **Routing split:** a conservative starting assumption per task type, published on the results page and justified in MODEL_TIERS.md. It is a judgment, and labelled as one.
- **Cache hits:** estimated from request frequency and the provider's cache lifetime, as `1 - exp(-requests per lifetime window)`. This assumes evenly spread traffic. Write premiums, storage charges and minimum prefix sizes are included. If caching would cost more, it is not recommended.
- **Batch plus caching:** discounts combine only where the provider documents that they do.
- **No savings:** a lever that saves nothing contributes zero, with a reason.

## Data

One typed catalogue holds prices, cache rules, batch rules, context limits, source URLs and check dates. A second holds tiers per task type with sources. PRICING_SOURCES.md is generated from the price catalogue, and CI fails if they differ. Every price is read from the official page during the build; none come from memory.

Coverage: OpenAI, Anthropic, Google, Mistral, DeepSeek, and open-weight models on Groq or Together. Each gets a flagship, mid-tier and smallest model where it sells all three; any gap is documented.

## Plain-English intake

- A small Claude model called from the server, with structured output validated by a schema in code.
- Each extracted field carries a "stated" or "inferred" flag.
- Vague references such as "GPT-4-class" map to a listed model and are marked inferred.
- The description is treated as data. Output can only contain allowed models and bounded numbers.
- Failure, timeout, invalid output, rate limit, spent budget or AI switched off all lead to the manual form with a specific message and the user's text preserved.

## Results

- Current monthly spend, optimised monthly spend, annual savings.
- Per line: current model and cost, recommended change, saving and a one-sentence reason built from templates.
- Top three models per line: price, tier, trade-off. If fewer than three qualify, show fewer and say so.
- Lever contribution chart with a text equivalent.
- Over $1,000/month saved: prominent Meterline call offer.
- Under $50/month, or already efficient: an honest message and a price-drop signup.

## Storage and privacy

- `reports`: random public ID, workload inputs, calculated result, catalogue version, created date.
- `leads`: email, optional company, role and spend band, report reference, signup type.
- `usage_limits` and `ai_budget`: abuse protection.

The server recalculates every report from its inputs and never trusts totals from the browser. Reports are snapshots, so old links do not change when prices do. Private labels never reach the public page because they may name a company. Database access is server-only, with row-level security on.

## Abuse and cost protection

| Control | Starting value |
|---|---|
| Description length | 2,000 characters |
| Intake calls per IP | 10/hour |
| Lead submissions per IP | 5/hour |
| Report creation per IP | 20/hour |
| Intake timeout | 12 seconds, no automatic retry |
| Daily AI budget, all visitors | $2 |

Worst-case call cost is reserved atomically before each call and corrected afterwards, so simultaneous requests cannot exceed the budget. If the budget check is unavailable, the AI call is refused. IP addresses are stored only as salted hashes. The lead form also has a hidden trap field.

## Email

Resend sends the report link. A failed email does not lose the lead or report; the user still sees the link. Emailing anyone other than the account owner requires a verified domain.

## Testing

Unit tests cover current cost, downgrade tiers, routing rules, cache write costs and minimums, batch combinations, lever sums without double-counting, no-savings cases, and intake validation and fallback. A browser test covers the main path. CI runs lint, type-check and tests on every push to `main`.

## Schedule

| Day | Work | Candidate's part |
|---|---|---|
| 1, Wed 16 Dec | Design, repository, first commit | Approve design; contact interviewees; start accounts |
| 2, Thu 17 Dec | Price and tier research, cost engine, tests, CI | Spot-check prices; first conversation |
| 3, Fri 18 Dec | Form, results page, first deployment | Review design; second conversation |
| 4, Sat 19 Dec | Intake, storage, limits | Test with real descriptions; third conversation |
| 5, Sun 20 Dec | Sharing, preview images, email, interview-led changes | Verify email domain; review business files |
| 6, Mon 21 Dec | Accessibility, Lighthouse, documents, screenshots | Write retro; record demo video |
| Buffer, Tue 22 Dec | Final checks | Submit the Google Form |

Commits are made when the work happens. The candidate supplies their own hours and reflections.

## Candidate decisions and calls made here

Decided by the candidate: brief received 16 December 2026; design approved as written the same day.
Proposed here and open to change: the name, stack, limits, lever rules, "already using" switches and schedule.

Left to the builder: component structure, visual details, exact library choices, and wording within these rules.
