# Requirements checklist

Due 22 December 2026, 11:59 PM IST. A box is ticked only when the work exists and has been checked.

## Day 1: Wed 16 Dec

- [x] COSTIQ name, logo, favicon and design tokens
- [x] Hero headline within the 10-word limit
- [x] Landing page, checked on desktop and mobile sizes
- [x] Workload form with several lines, validation and saved state
- [x] Prices and tiers for seven providers, with sources (Groq added 18 Dec, priced but unscored)
- [x] README, ARCHITECTURE, TESTS, PRICING_SOURCES and MODEL_TIERS started
- [x] Interview script, capture template and sourcing list
- [x] BUILD_LOG Day 1 entry
- [ ] Check one price per provider by hand (five of six matched on 16 Dec; Together AI still to check)
- [x] Public GitHub repository, with passing CI on `main`

## Day 2: Thu 17 Dec

- [x] Pricing engine: monthly, yearly and per-request cost for each line, with caching, batch and long-context rules
- [x] Plain-English intake: server route, strict validation, review step with marked values, and its tests
- [ ] Plain-English intake tried with a real API key on at least 15 descriptions, results in PROMPTS.md
- [x] Price page listing every model with its source
- [x] Savings engine with its tests, including no double counting (done on Day 3)
- [ ] First interview

## Day 3: Fri 18 Dec

- [x] Results page: headline savings, reason per line, top three models, lever chart
- [ ] Meterline offer above $1,000 a month; honest message below $50 with price-drop signup (offer and message done; signup needs the lead form)
- [ ] First deployment
- [ ] Second interview

## Day 4: Sat 19 Dec

- [ ] Daily AI spend cap and rate limits
- [x] Stored reports (local storage works; Supabase not yet connected)
- [ ] Third interview

## Day 5: Sun 20 Dec

- [x] Lead form (stored with consent; no confirmation email to the person yet)
- [x] Public report without email or company, with its own preview image
- [ ] At least one change made because of an interview

## Day 6: Mon 21 Dec

- [ ] Lighthouse mobile on the live site: Performance 85+, Accessibility 90+, Best Practices 90+
- [ ] No secrets in the repository or browser code
- [ ] README: three screenshots, demo video, five decisions, live URL
- [ ] PROMPTS, GTM, UNIT_ECONOMICS, LANDING_COPY, METRICS, RETRO and CUSTOMER_CONVERSATIONS
- [ ] Latest commit on `main` passes CI

## Tue 22 Dec

- [ ] Final check, then submit the Google Form

## Every day

- [ ] At least one meaningful commit. Five separate days are required.
- [ ] A truthful build log entry
