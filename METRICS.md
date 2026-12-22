# Metrics

What COSTIQ would measure, and what it can measure today. **No usage data has been collected.** The live site has no page analytics (there is no analytics code in `src/`), and the only records are the reports and consultation requests that visitors choose to save, plus short-lived rate-limit rows. So this file defines the metrics and says where each one would come from; it reports no usage numbers.

## The one number that matters

**Audits that lead to an action:** a shared report link, or a consultation request from a team spending $1,000 a month or more. Running the calculator is not enough; the brief's goal is that people act on it, and Meterline's goal is conversations with teams that have large bills.

## Funnel

| Step | Metric | Source | Can it be measured today? |
|---|---|---|---|
| Visit | Landing page visitors | Page analytics | **No.** Needs privacy-respecting analytics. |
| Start | Visitors who reach `/workload` | Page analytics | **No.** |
| Audit | Visitors who calculate a cost | An event when results appear | **No.** The calculation runs in the browser and is not reported anywhere. |
| Save | Reports created | `public.reports` in Supabase | **Yes.** Count rows by `created_at`. |
| Share | Report pages opened by someone other than the creator | Page analytics on `/report/[id]` | **No.** |
| Lead | Consultation requests | `public.leads` in Supabase | **Yes.** Count rows; each stores the report's headline figures. |
| Qualified lead | Requests whose report shows $1,000 a month or more | `public.leads` with its stored figures | **Yes.** |

Example queries for the two counts that exist today:

```sql
select date_trunc('week', created_at) as week, count(*) from public.reports group by 1 order by 1;
select date_trunc('week', created_at) as week, count(*) from public.leads group by 1 order by 1;
```

## Quality of the product

| Metric | Target | Status |
|---|---|---|
| Price accuracy: catalogue prices that match the provider page | 100% | 25 of 25 matched on 20 December 2026, by an automated fetch of the provider pages (`PRICING_SOURCES.md`) |
| Cost engine correctness | Every automated test passes | 225 unit tests and 62 browser tests passed on 21 December 2026 (how they are run: `TESTS.md`) |
| Plain-English entry: share of descriptions filled in correctly | Not set | **Not measured.** It has not run against the real API. `PROMPTS.md` says how it will be tested: at least 15 varied descriptions. |
| Lighthouse on the live site, phone: Performance, Accessibility, Best Practices | 85+, 90+, 90+ | **Not measured.** |

## Cost and reliability

| Metric | Limit | Where it is enforced |
|---|---|---|
| AI spend per day | $2 | `src/app/api/intake/route.ts`; the feature is off on the live site |
| Worst-case AI cost per call | $0.0029 | Computed in `UNIT_ECONOMICS.md` |
| Reports per address per hour | 20 | Shared through Supabase (migration `0003`) |
| Report emails per address per hour | 5 | Shared through Supabase |
| Consultation requests per address per hour | 5 | Shared through Supabase |

## What to add first

1. Privacy-respecting page analytics with no cookies and no personal data, to measure visits, starts and shared-report opens.
2. One anonymous event when results appear, carrying only the bill-size band (such as "$1,000 to $10,000 a month"), never the workload.
3. A weekly look at the counts above, next to the channel tests in [`GTM.md`](GTM.md).
