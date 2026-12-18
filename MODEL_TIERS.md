# Model tiers

Generated from `src/lib/catalog/tiers.ts` by `npm run docs:pricing`; do not edit by hand. Results were read on 2026-12-16.

Tier 1 is frontier, tier 2 is capable and tier 3 is basic. "Must stay frontier" allows tier 1, "good enough is fine" allows tiers 1 and 2, and "cheapest that works" allows any tier above the floor.

## Where judgment was used

- **The cut-offs are ours.** They were chosen after looking at the scores, to separate visible groups. The benchmarks do not define tiers, and models close to a line could reasonably move.
- **The tests are stand-ins.** They are harder than most production work, especially for classification and summarisation. Run your own sample before switching.
- **One source.** Artificial Analysis tests the models under one method, which makes scores comparable but means its choices affect every placement.
- **Reasoning settings.** Scores use medium reasoning where published. Higher settings score better but produce more billable tokens. Models published only at maximum are capped at tier 2.
- **Same token counts.** The engine assumes a new model uses as many tokens as the old one. Tokenisers and reasoning length differ, so real costs will vary.
- **Hosting.** Scores for open-weight models may come from a different host or precision than Together AI's.

## Chat

Source: [Artificial Analysis Intelligence Index v5.0.2](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index). Chat is open-ended, so a broad index is the closest public proxy. Tier 1 starts at 45, tier 2 at 20. Below 4, a model is never recommended.

| Model | Tier | Can be recommended | Evidence |
|---|---|---|---|
| GPT-6.3 Astra | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 57.2 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| GPT-6.2 Sol | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 52.4 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Claude Fable 5.2 | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 56.3 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Claude Opus 5.5 | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 48.3 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Gemini 4 Carbon | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 58.4 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Gemini 4 Neon | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 54.9 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Kimi K3.1 Pro (open weights) | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 46.6 at the only published setting.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| GPT-6.1 Terra | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 38.1 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Claude Sonnet 5.5 | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 30.9 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Claude Haiku 5.5 | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 24.6 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Gemini 4 Hydrogen | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 41.1 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Mistral Large 4 | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 23.1 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| DeepSeek V4 Pro | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 20.8 at high reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| DeepSeek V4.1 Flash | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 40.6 at max reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Step 5 (open weights) | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 40.4 at the only published setting.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| GLM-5.3 Flash (open weights) | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 27.7 at max reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| GPT-6 Luna | 3 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 18.5 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| GPT-4o | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4.1 | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4o mini | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| Gemini 3.5 Flash-Lite | 3 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 11.7 at the only published setting.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Mistral Small 4 | 3 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 4.3 at the only published setting.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Ministral 3 (3B) | 3 | No | [No Artificial Analysis Intelligence Index v5.0.2 result we rely on is published.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) Without evidence, we price this model but never recommend it. |
| GPT-OSS 120B (open weights) | 3 | No | [No Artificial Analysis Intelligence Index v5.0.2 result we rely on is published.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) Without evidence, we price this model but never recommend it. |
| GPT-OSS 20B (open weights) | 3 | No | [No Artificial Analysis Intelligence Index v5.0.2 result we rely on is published.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) Without evidence, we price this model but never recommend it. |

## Classification or extraction

Source: [Artificial Analysis Intelligence Index v5.0.2](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index). Tagging and extraction are narrower than chat, so the capable bar is lower. Tier 1 starts at 45, tier 2 at 10. Below 4, a model is never recommended.

| Model | Tier | Can be recommended | Evidence |
|---|---|---|---|
| GPT-6.3 Astra | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 57.2 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| GPT-6.2 Sol | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 52.4 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Claude Fable 5.2 | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 56.3 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Claude Opus 5.5 | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 48.3 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Gemini 4 Carbon | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 58.4 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Gemini 4 Neon | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 54.9 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Kimi K3.1 Pro (open weights) | 1 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 46.6 at the only published setting.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| GPT-6.1 Terra | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 38.1 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| GPT-6 Luna | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 18.5 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Claude Sonnet 5.5 | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 30.9 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Claude Haiku 5.5 | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 24.6 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Gemini 4 Hydrogen | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 41.1 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Gemini 3.5 Flash-Lite | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 11.7 at the only published setting.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Mistral Large 4 | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 23.1 at medium reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| DeepSeek V4 Pro | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 20.8 at high reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| DeepSeek V4.1 Flash | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 40.6 at max reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Step 5 (open weights) | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 40.4 at the only published setting.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| GLM-5.3 Flash (open weights) | 2 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 27.7 at max reasoning.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| GPT-4o | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4.1 | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4o mini | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| Mistral Small 4 | 3 | Yes | [Artificial Analysis Intelligence Index v5.0.2: 4.3 at the only published setting.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) |
| Ministral 3 (3B) | 3 | No | [No Artificial Analysis Intelligence Index v5.0.2 result we rely on is published.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) Without evidence, we price this model but never recommend it. |
| GPT-OSS 120B (open weights) | 3 | No | [No Artificial Analysis Intelligence Index v5.0.2 result we rely on is published.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) Without evidence, we price this model but never recommend it. |
| GPT-OSS 20B (open weights) | 3 | No | [No Artificial Analysis Intelligence Index v5.0.2 result we rely on is published.](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index) Without evidence, we price this model but never recommend it. |

## Summarisation

Source: [GDP.pdf](https://artificialanalysis.ai/evaluations/gdp-pdf). GDP.pdf grades written answers grounded in long documents. Tier 1 starts at 23%, tier 2 at 13%. Below 5%, a model is never recommended.

| Model | Tier | Can be recommended | Evidence |
|---|---|---|---|
| GPT-6.3 Astra | 1 | Yes | [GDP.pdf: 32.4% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GPT-6.2 Sol | 1 | Yes | [GDP.pdf: 29.2% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GPT-6.1 Terra | 1 | Yes | [GDP.pdf: 28.4% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Claude Fable 5.2 | 1 | Yes | [GDP.pdf: 23.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Claude Opus 5.5 | 1 | Yes | [GDP.pdf: 25.6% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Gemini 4 Carbon | 1 | Yes | [GDP.pdf: 29.6% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Gemini 4 Neon | 1 | Yes | [GDP.pdf: 32.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Gemini 4 Hydrogen | 1 | Yes | [GDP.pdf: 32.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Kimi K3.1 Pro (open weights) | 1 | Yes | [GDP.pdf: 31.4% at the only published setting.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GPT-6 Luna | 2 | Yes | [GDP.pdf: 13.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Claude Sonnet 5.5 | 2 | Yes | [GDP.pdf: 20.2% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Claude Haiku 5.5 | 2 | Yes | [GDP.pdf: 15.2% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Gemini 3.5 Flash-Lite | 2 | Yes | [GDP.pdf: 13.6% at the only published setting.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Mistral Large 4 | 2 | Yes | [GDP.pdf: 16.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| DeepSeek V4.1 Flash | 2 | Yes | [GDP.pdf: 22.8% at max reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Step 5 (open weights) | 2 | Yes | [GDP.pdf: 17.8% at the only published setting.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GLM-5.3 Flash (open weights) | 2 | Yes | [GDP.pdf: 15.4% at max reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GPT-4o | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4.1 | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4o mini | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| Mistral Small 4 | 3 | No | [GDP.pdf: 0.0% at the only published setting.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Ministral 3 (3B) | 3 | No | [No GDP.pdf result we rely on is published.](https://artificialanalysis.ai/evaluations/gdp-pdf) Without evidence, we price this model but never recommend it. |
| DeepSeek V4 Pro | 3 | Yes | [GDP.pdf: 10.4% at high reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GPT-OSS 120B (open weights) | 3 | No | [No GDP.pdf result we rely on is published.](https://artificialanalysis.ai/evaluations/gdp-pdf) Without evidence, we price this model but never recommend it. |
| GPT-OSS 20B (open weights) | 3 | No | [No GDP.pdf result we rely on is published.](https://artificialanalysis.ai/evaluations/gdp-pdf) Without evidence, we price this model but never recommend it. |

## Code generation

Source: [Terminal-Bench 4.1](https://artificialanalysis.ai/evaluations/terminalbench-4-1). Tasks pass only if every automated test passes. Tier 1 starts at 50%, tier 2 at 15%. Below 2%, a model is never recommended.

| Model | Tier | Can be recommended | Evidence |
|---|---|---|---|
| GPT-6.3 Astra | 1 | Yes | [Terminal-Bench 4.1: 60.6% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| GPT-6.2 Sol | 1 | Yes | [Terminal-Bench 4.1: 53.5% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| Claude Fable 5.2 | 1 | Yes | [Terminal-Bench 4.1: 54.5% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| Claude Opus 5.5 | 1 | Yes | [Terminal-Bench 4.1: 53.0% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| Gemini 4 Carbon | 1 | Yes | [Terminal-Bench 4.1: 61.6% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| Gemini 4 Neon | 1 | Yes | [Terminal-Bench 4.1: 55.1% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| Kimi K3.1 Pro (open weights) | 1 | Yes | [Terminal-Bench 4.1: 68.2% at the only published setting.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| GPT-6.1 Terra | 2 | Yes | [Terminal-Bench 4.1: 31.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| Claude Sonnet 5.5 | 2 | Yes | [Terminal-Bench 4.1: 30.3% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| Claude Haiku 5.5 | 2 | Yes | [Terminal-Bench 4.1: 15.2% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| Gemini 4 Hydrogen | 2 | Yes | [Terminal-Bench 4.1: 28.3% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| Mistral Large 4 | 2 | Yes | [Terminal-Bench 4.1: 22.7% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| DeepSeek V4.1 Flash | 2 | Yes | [Terminal-Bench 4.1: 53.0% at max reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) Only its maximum reasoning setting is published, which flatters it against models measured at medium, so it is capped at tier 2. |
| Step 5 (open weights) | 2 | Yes | [Terminal-Bench 4.1: 44.4% at the only published setting.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| GLM-5.3 Flash (open weights) | 2 | Yes | [Terminal-Bench 4.1: 32.8% at max reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| GPT-6 Luna | 3 | Yes | [Terminal-Bench 4.1: 2.5% at medium reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| GPT-4o | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4.1 | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4o mini | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| Gemini 3.5 Flash-Lite | 3 | No | [Terminal-Bench 4.1: 1.0% at the only published setting.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| Mistral Small 4 | 3 | No | [Terminal-Bench 4.1: 0.0% at the only published setting.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| Ministral 3 (3B) | 3 | No | [No Terminal-Bench 4.1 result we rely on is published.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) Without evidence, we price this model but never recommend it. |
| DeepSeek V4 Pro | 3 | Yes | [Terminal-Bench 4.1: 6.1% at high reasoning.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) |
| GPT-OSS 120B (open weights) | 3 | No | [No Terminal-Bench 4.1 result we rely on is published.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) Without evidence, we price this model but never recommend it. |
| GPT-OSS 20B (open weights) | 3 | No | [No Terminal-Bench 4.1 result we rely on is published.](https://artificialanalysis.ai/evaluations/terminalbench-4-1) Without evidence, we price this model but never recommend it. |

## RAG or Q&A

Source: [GDP.pdf](https://artificialanalysis.ai/evaluations/gdp-pdf). GDP.pdf tests answering from supplied documents, which is the core of RAG. Tier 1 starts at 23%, tier 2 at 13%. Below 5%, a model is never recommended.

| Model | Tier | Can be recommended | Evidence |
|---|---|---|---|
| GPT-6.3 Astra | 1 | Yes | [GDP.pdf: 32.4% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GPT-6.2 Sol | 1 | Yes | [GDP.pdf: 29.2% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GPT-6.1 Terra | 1 | Yes | [GDP.pdf: 28.4% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Claude Fable 5.2 | 1 | Yes | [GDP.pdf: 23.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Claude Opus 5.5 | 1 | Yes | [GDP.pdf: 25.6% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Gemini 4 Carbon | 1 | Yes | [GDP.pdf: 29.6% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Gemini 4 Neon | 1 | Yes | [GDP.pdf: 32.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Gemini 4 Hydrogen | 1 | Yes | [GDP.pdf: 32.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Kimi K3.1 Pro (open weights) | 1 | Yes | [GDP.pdf: 31.4% at the only published setting.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GPT-6 Luna | 2 | Yes | [GDP.pdf: 13.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Claude Sonnet 5.5 | 2 | Yes | [GDP.pdf: 20.2% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Claude Haiku 5.5 | 2 | Yes | [GDP.pdf: 15.2% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Gemini 3.5 Flash-Lite | 2 | Yes | [GDP.pdf: 13.6% at the only published setting.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Mistral Large 4 | 2 | Yes | [GDP.pdf: 16.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| DeepSeek V4.1 Flash | 2 | Yes | [GDP.pdf: 22.8% at max reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Step 5 (open weights) | 2 | Yes | [GDP.pdf: 17.8% at the only published setting.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GLM-5.3 Flash (open weights) | 2 | Yes | [GDP.pdf: 15.4% at max reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GPT-4o | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4.1 | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4o mini | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| Mistral Small 4 | 3 | No | [GDP.pdf: 0.0% at the only published setting.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| Ministral 3 (3B) | 3 | No | [No GDP.pdf result we rely on is published.](https://artificialanalysis.ai/evaluations/gdp-pdf) Without evidence, we price this model but never recommend it. |
| DeepSeek V4 Pro | 3 | Yes | [GDP.pdf: 10.4% at high reasoning.](https://artificialanalysis.ai/evaluations/gdp-pdf) |
| GPT-OSS 120B (open weights) | 3 | No | [No GDP.pdf result we rely on is published.](https://artificialanalysis.ai/evaluations/gdp-pdf) Without evidence, we price this model but never recommend it. |
| GPT-OSS 20B (open weights) | 3 | No | [No GDP.pdf result we rely on is published.](https://artificialanalysis.ai/evaluations/gdp-pdf) Without evidence, we price this model but never recommend it. |

## Agentic or multi-step

Source: [AutomationBench-AA](https://artificialanalysis.ai/evaluations/automationbench-aa). It measures multi-step work across simulated business apps. Tier 1 starts at 60%, tier 2 at 40%. Below 20%, a model is never recommended.

| Model | Tier | Can be recommended | Evidence |
|---|---|---|---|
| GPT-6.3 Astra | 1 | Yes | [AutomationBench-AA: 72.3% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| GPT-6.2 Sol | 1 | Yes | [AutomationBench-AA: 70.3% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Claude Fable 5.2 | 1 | Yes | [AutomationBench-AA: 68.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Claude Opus 5.5 | 1 | Yes | [AutomationBench-AA: 61.2% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Gemini 4 Carbon | 1 | Yes | [AutomationBench-AA: 77.6% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Gemini 4 Neon | 1 | Yes | [AutomationBench-AA: 77.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Gemini 4 Hydrogen | 1 | Yes | [AutomationBench-AA: 72.0% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Kimi K3.1 Pro (open weights) | 1 | Yes | [AutomationBench-AA: 73.3% at the only published setting.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Step 5 (open weights) | 1 | Yes | [AutomationBench-AA: 65.5% at the only published setting.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| GPT-6.1 Terra | 2 | Yes | [AutomationBench-AA: 57.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| GPT-6 Luna | 2 | Yes | [AutomationBench-AA: 40.5% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Claude Sonnet 5.5 | 2 | Yes | [AutomationBench-AA: 54.9% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Mistral Large 4 | 2 | Yes | [AutomationBench-AA: 52.8% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| DeepSeek V4 Pro | 2 | Yes | [AutomationBench-AA: 46.2% at high reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| DeepSeek V4.1 Flash | 2 | Yes | [AutomationBench-AA: 73.4% at max reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) Only its maximum reasoning setting is published, which flatters it against models measured at medium, so it is capped at tier 2. |
| GLM-5.3 Flash (open weights) | 2 | Yes | [AutomationBench-AA: 60.4% at max reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) Only its maximum reasoning setting is published, which flatters it against models measured at medium, so it is capped at tier 2. |
| GPT-4o | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4.1 | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| GPT-4o mini | 3 | No | [OpenAI shuts this model down on 2027-01-14 and names GPT-6 Luna as its replacement.](https://developers.openai.com/api/docs/deprecations) Placed no higher than the replacement its own provider recommends. |
| Claude Haiku 5.5 | 3 | Yes | [AutomationBench-AA: 28.6% at medium reasoning.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Gemini 3.5 Flash-Lite | 3 | Yes | [AutomationBench-AA: 25.0% at the only published setting.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Mistral Small 4 | 3 | No | [AutomationBench-AA: 1.0% at the only published setting.](https://artificialanalysis.ai/evaluations/automationbench-aa) |
| Ministral 3 (3B) | 3 | No | [No AutomationBench-AA result we rely on is published.](https://artificialanalysis.ai/evaluations/automationbench-aa) Without evidence, we price this model but never recommend it. |
| GPT-OSS 120B (open weights) | 3 | No | [No AutomationBench-AA result we rely on is published.](https://artificialanalysis.ai/evaluations/automationbench-aa) Without evidence, we price this model but never recommend it. |
| GPT-OSS 20B (open weights) | 3 | No | [No AutomationBench-AA result we rely on is published.](https://artificialanalysis.ai/evaluations/automationbench-aa) Without evidence, we price this model but never recommend it. |
