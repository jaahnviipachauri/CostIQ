# Unit economics

What one COSTIQ audit costs to serve, and what it would take for Meterline, which pays for COSTIQ, to break even. Costs come from the app's own code and price catalogue. Revenue-side inputs have not been measured: there are no customers or conversion data yet, so they are written as variables, not invented figures.

## Cost to serve one audit

| Step | What runs | Cost to COSTIQ |
|---|---|---|
| Landing page, form, cost engine, comparison, simulation | In the visitor's browser, from a static page | No per-visitor compute; only hosting bandwidth |
| Plain-English entry (optional) | One call to Claude Haiku 5.5 | **At most $0.0029 a call** (below) |
| Shareable report (optional) | One server request and one Supabase row | One database write; no AI |
| Report email (optional, not configured) | One Resend email | Resend's price per email, once an account exists |
| Consultation request (optional) | One server request and one Supabase row | One database write |

Most of the work happens in the browser, so the cost of an audit barely depends on how many people use the calculator.

### Plain-English entry, worked out

The server reserves the worst-case cost of every call before making it (`src/lib/server/anthropic-intake.ts`):

- Worst-case input: system prompt and output schema plus the longest allowed description (2,000 characters), counted generously at one token per character: **8,044 tokens**.
- Worst-case output: the call's limit of **4,096 tokens**.
- Claude Haiku 5.5 list price: $0.10 per million input tokens, $0.50 per million output tokens (`PRICING_SOURCES.md`).
- 8,044 × $0.10 / 1M + 4,096 × $0.50 / 1M = **$0.0029 a call at most**.
- The daily budget is $2, so at least **701 calls a day** fit inside it even if every call were the worst case. Real descriptions are shorter, so the true cost per call is lower; it has not been measured, because the feature has not run against the real API.

### Fixed costs

The live site runs on Vercel and Supabase. Their plans, limits and prices are set by those companies and change over time, so they are not copied here; check them at vercel.com/pricing and supabase.com/pricing before planning for real traffic. No paid tier was bought for this project.

## Revenue side, for Meterline

COSTIQ charges nothing. Meterline pays for it and hopes teams with large bills ask about committed capacity, which the site describes as "about 20% below list price". COSTIQ shows that offer when the current bill is $1,000 a month or more, prices it on the bill after COSTIQ's own savings, and never mixes it into the savings figures (`src/components/results/BillSizeNote.tsx`).

Meterline breaks even on COSTIQ when:

> (audits per month × share that submit a consultation request × share of those that become customers × Meterline's gross profit per customer) ≥ (hosting + AI + email + the people who answer requests)

None of these shares or the profit per customer is known yet. They are what [`METRICS.md`](METRICS.md) sets out to measure.

### One worked example, labelled as such

Take the landing page's sample: an e-commerce support bot on GPT-6.3 Astra at **$1,400 a month** list price (`src/lib/sample-audit.ts`, priced by the cost engine).

- COSTIQ's own strategies bring it to **$91.49 a month** at list prices. That saving goes to the customer and earns Meterline nothing.
- The bill is above $1,000 a month, so COSTIQ shows Meterline's offer, priced on the optimised bill: about 20% of $91.49, or about **$18.30 a month** more off. Meterline would then be selling about $73 a month of capacity. Its margin on that is not public, so its profit per customer cannot be stated.

The example shows the tension in the model: COSTIQ's honest advice can shrink a bill before Meterline ever sees it. That is why the offer appears only for bills of $1,000 a month or more and is kept separate from the savings.

## Biggest unknowns

1. How many audits turn into consultation requests. Nothing is measured yet (see `METRICS.md`).
2. Meterline's margin on committed capacity.
3. The real average cost of a plain-English call, once it runs against the API.
