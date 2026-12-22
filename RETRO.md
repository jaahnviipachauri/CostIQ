# Retrospective

A look back at the six days, 16 to 21 December 2026. The lessons below are taken from the "Learned" and "Stuck on" sections the author wrote each day in [`BUILD_LOG.md`](BUILD_LOG.md), and the outcomes from the Git history and the checks run on the live site. Nothing here is a reflection that was not logged at the time.

## What was delivered

- A live site, https://cost-iq-psi.vercel.app, deployed on Vercel with Supabase storage.
- A deterministic cost engine, model comparison, quality-aware suggestions and a savings simulation that never counts a saving twice.
- Public, read-only reports that hold figures and models only.
- 225 unit tests and 62 browser tests (desktop and phone), lint and type checks, all passing.
- 9.25 hours logged over six days, with commits on five distinct days (16, 17, 18, 20 and 21 December).

## What went well

- **Keeping AI away from the numbers.** The AI only fills in a form the person checks; prices and arithmetic are code. Day 2's log notes that structured output does not enforce number ranges, so the server checks every reply again. That boundary made the whole tool easier to trust and to test.
- **Fixing the order of savings early.** Day 3's log records the key lesson: each strategy has to be priced after the ones before it, or the total overstates the saving. Building one shared function for it is why the scenarios always add up.
- **Recomputing reports on the server.** Day 4: saving what the browser showed would let anyone publish made-up savings under the COSTIQ name.
- **Design tokens.** Day 5: because components used token names (paper, ink, redline), the full dark retheme was a change of about forty values.

## What did not go to plan

- **No customer interviews.** The brief asks for three. An interview kit was ready on Day 1, but no one was contacted, so no product decision rests on what a user said. See [`CUSTOMER_CONVERSATIONS.md`](CUSTOMER_CONVERSATIONS.md).
- **Plain-English entry never ran against the real API.** It was planned for Day 2 and logged as stuck every day after: no API key was set up, so it was tested only with recorded replies. On the live site it stays off because its spending cap is still in server memory.
- **Deployment came late.** It was planned for Day 3 and happened on Day 5 (20 December). Problems that only show on a real host, such as several server copies each keeping their own rate-limit count, were found on the last day.
- **Some checklist items were never done:** a Lighthouse run on the live site, README screenshots and a demo video, report emails through Resend (no account), and hand-checking Together AI's prices (they were checked by an automated fetch instead).
- **Day 3 and Day 4 fell on the same calendar day,** so the plan's day numbers and the dates drifted apart.

## What to do differently next time

- Book the interviews on the first day, before building, so they can change what gets built.
- Deploy a bare version on the first day, so hosting problems show up early.
- Get API keys and service accounts (Anthropic, Resend) on the first day, so features can be tested for real as they are built.
- Move limits and budgets into the database from the start on any app meant for serverless hosting.

## Open items

Interviews, plain-English entry on the live site with a database-backed budget, report emails, a Lighthouse run, and README screenshots and a demo video.
