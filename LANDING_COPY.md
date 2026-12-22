# Landing copy

The words on the live landing page (https://cost-iq-psi.vercel.app), as shipped on 21 December 2026, with the reason behind each choice. The product name, tagline, headline, supporting line and calls to action live in one place, [`src/lib/brand.ts`](src/lib/brand.ts), so emails, preview images and metadata reuse them.

## Identity

| Element | Copy |
|---|---|
| Name | COSTIQ |
| Tagline | Spend Smarter. Infer Better. |
| Category | AI Cost Intelligence & LLM Optimisation Platform |
| Page title | COSTIQ: Spend Smarter. Infer Better. |
| Meta description | Understand your LLM API costs, compare models, uncover hidden inefficiencies and discover smarter ways to spend. |

## Hero

- **Headline:** Your AI spending. Under control.
- **Supporting line:** Understand your LLM API costs, compare models, uncover hidden inefficiencies and discover smarter ways to spend.
- **Primary call to action:** Run your own audit
- **Secondary call to action:** How COSTIQ works
- **Trust line:** Free analysis. No account required. No email until you see your results.

Why: the headline names the reader's problem (spending) and the outcome (control) in five words, inside the brief's ten-word limit. The trust line answers the three questions that stop people from trying a free tool: cost, sign-up, and being chased by email.

## Intelligence pulse (beside the hero)

- **Caption:** Intelligence pulse · Sample · Support bot
- **Rows:** Today $1,400 · Model $350 (−$1,050) · Routing $151 (−$200) · Cache $102 (−$49) · Batch $91 (−$10)
- **Total:** Redlined, a month: $1,400 → $91
- **Disclosure:** Invented volumes, real list prices, priced by the same engine as your audit.

Why: it shows the product's answer before asking for anything. The disclosure says what is invented (the workload) and what is real (prices and arithmetic).

## Line 00, the description box

- **Label:** Line 00 · Describe your workload
- **Quick fill:** Support bot · RAG search · Batch extraction
- **Button:** Run cost audit
- **When plain-English entry is off:** Plain-English entry is switched off on this copy of COSTIQ. Your text will be waiting on the next page, beside the form.

Why: the message says what is off and what happens to the text already typed, instead of a generic error.

## Sample bill and red-pen review

- **Sample:** E-commerce support, 50,000 requests a month, GPT-6.3 Astra: $600.00 input + $800.00 output = **$1,400.00** at list price.
- **Section A, "Four lines nobody questioned":** GPT-6.3 Astra on every request (−$1,050.00 a month) · All 50,000 requests on one model (−$199.50) · 1,500 input tokens, 0% cached (−$48.84) · Every request answered immediately (−$10.17).
- **Section B:** Bloated baseline $1,400.00 · Of which unnecessary: $1,308.51 a month · Optimised floor $91.49.
- **Section C, strategy diff:** Each saving is measured after the ones above it, so the lines add up to the difference and nothing is counted twice. Meterline's committed-capacity discount is never part of these figures.

Why: an invoice with red-pen corrections shows where money goes in a form finance and engineering both recognise. Every figure is computed by the cost engine at the catalogue's list prices.

## How it works (Section D)

1. **Describe:** Write what you run in plain English, or fill in the form. No account, no API key.
2. **Verify:** Every value the AI read from your text is marked. You check and edit it before anything is priced.
3. **Compare:** Cheaper models in a quality tier you accept, priced with exact arithmetic at list prices.
4. **Optimise and share:** Routing, caching and batch savings in a fixed order, then a public link with no email or company on it.

## Auditor's charter

**AI reads. Code counts.** AI reads the description and fills in the form, marks every value it worked out, and nothing else: it never sees a price and never picks a model. Deterministic code looks up list prices with a source for every figure, does the arithmetic exactly, and applies savings in a fixed order.

Why: the main reason to distrust an AI cost tool is that the AI might make up numbers. This section says exactly where AI stops.

## Meterline note

> Leaving significant spend uncaptured? Meterline sells committed LLM capacity, about 20% below list price, and helps teams set up routing, caching and migration tests without dropping quality.
>
> Meterline pays for COSTIQ. Its offer is always shown apart from your savings, never mixed into them.

**Call to action:** Check whether your bill qualifies.

Why: the sponsor is disclosed on the page where it makes its offer, and its discount is kept out of the savings figures so the audit stays neutral. Meterline is the brief's fictional company; the 20% figure is its offer, not a COSTIQ calculation.

## Questions answered on the page (Section G)

Is the calculator free? · Do I need an account? · How accurate are the estimates? · How do you select alternative models? · Is my workload data stored? · What is prompt caching? · What is batch pricing?

## Words we avoid

- "Guaranteed savings": every figure is a list-price estimate.
- "AI-powered pricing": prices and arithmetic are deterministic.
- Testimonials, logos or user counts: there are none yet, so none are shown.
