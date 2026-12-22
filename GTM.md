# Go-to-market plan

How COSTIQ would reach its first users. This is a plan, not a record: nothing below has been run yet, no users have been acquired, and no customer interviews were completed (see [`CUSTOMER_CONVERSATIONS.md`](CUSTOMER_CONVERSATIONS.md)). Every channel is therefore a hypothesis to test.

## Who it is for

**Primary:** developers and engineering leads at startups and small product teams that already pay for an LLM API, usually through one provider, and have never compared their bill with the alternatives.

**Secondary:** founders and finance owners who see the AI line on the invoice grow and want to know whether it should.

**For Meterline, which pays for COSTIQ:** teams spending $1,000 a month or more, the point at which COSTIQ shows Meterline's committed-capacity offer.

**Not for:** people who use chat apps but not an API, and very large companies with their own provider contracts and FinOps teams.

## The problem, in the buyer's terms

LLM prices differ several times over between models of similar quality, change often, and come with discounts (caching, batch, long context) that each provider names and applies differently. Teams pick a model once, ship, and rarely look again. COSTIQ answers "Are we overpaying, by how much, and what would we have to change?" in a few minutes, without an account or an API key.

## Positioning

- **Promise:** Your AI spending. Under control.
- **Proof on the page:** a sample bill priced at real list prices with the arithmetic shown, and the rule "AI reads. Code counts."
- **Honesty as the edge:** every figure is a list-price estimate with a dated source; suggestions are labelled as tests to run, not guarantees; Meterline's offer is disclosed and kept out of the savings.

## Channels to test, in order

| # | Channel | Why it might work | First test |
|---|---|---|---|
| 1 | **Shared reports** | Every report has a public link without email or company, built to be pasted into a team chat or a ticket. Each one shows COSTIQ to the people who approve the change. | Count reports created and how often their links are opened by someone else. |
| 2 | **Developer communities** | The people who choose models are in LLM and startup groups on Discord, Slack, Reddit and Hacker News, and in college and hackathon groups. | Post one useful finding, such as the price gap between two models for one task, with a link to the audit. Never post COSTIQ alone. |
| 3 | **Search for specific questions** | People search for "GPT vs Claude cost", "how much does prompt caching save" and model-versus-model prices. | Turn the `/models` price page and the FAQ answers into pages for those questions; check Search Console after four weeks. |
| 4 | **Price-change posts** | Provider price changes are news to this audience, and the catalogue already holds dated prices. | When a provider changes a price, post what it means for a typical workload, with a link to rerun the audit. |
| 5 | **Meterline's own sales team** | Meterline already talks to teams with large bills. | Give them the audit as a free first step in sales conversations. |

Paid ads are left out until channels 1 and 2 show that people who run an audit come back or share it.

## Funnel

1. A visitor lands on the page and sees a priced sample.
2. Runs an audit, through plain English (off on the live site for now) or the form.
3. Sees savings and the suggested first change.
4. Shares a report link, or
5. For a bill of $1,000 a month or more, asks Meterline for a consultation.

[`METRICS.md`](METRICS.md) says how each step would be measured.

## First 30 days after launch

1. Complete the three customer interviews and change at least one thing because of them.
2. Switch plain-English entry on once its spending cap is in the database.
3. Add privacy-respecting page analytics, so the funnel can be measured.
4. Test channels 1 and 2 and keep only what brings audits.

## Risks

- **Advice that shrinks the bill reduces what Meterline can sell.** Keeping the offer separate and honest is a bet that trust is worth more than a bigger number.
- **Stale prices.** A wrong price kills trust. Every price is dated and was rechecked against the provider pages on 20 December 2026; it needs a regular check.
- **Quality worries.** Teams fear a cheaper model will do worse. COSTIQ shows public benchmark evidence but asks people to test on their own prompts, which slows the decision.
