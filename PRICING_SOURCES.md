# Pricing sources

Generated from `src/lib/catalog/models.ts` by `npm run docs:pricing`; do not edit by hand. CI fails if this file and the engine differ. Prices are USD list prices per 1 million tokens on each provider's standard paid tier: no free tier, priority tier or negotiated rate. The same prices are shown in the app at `/models`.

## How the prices were checked

- Every price was read from the provider page linked beside it on the date shown.
- On 16 December 2026 the author checked one model per provider by hand against those pages: OpenAI GPT-6.1 Terra, Anthropic Claude Sonnet 5.5, Google Gemini 4 Carbon, Mistral Large 4 and DeepSeek's Flash model. All matched. DeepSeek's page shows the off-peak price; COSTIQ uses the weekly blend described under DeepSeek.
- Together AI has not been checked by hand.
- On 20 December 2026 every base input and output price, for all 25 models, was compared again with the provider pages linked below, read by an automated fetch. All matched, including DeepSeek's weekly blend and Together AI's three models.

## OpenAI

- GPT-6.3 Astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Model ID: `gpt-6.3-astra`
- GPT-6.3 Astra above 272,000 input tokens: input $16.00 / output $60.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.3 Astra prompt caching: write $10.00 / read $0.40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Automatic; 30-minute lifetime; 1,024-token minimum — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- GPT-6.3 Astra batch: 50% off; combines with cache prices — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Model ID: `gpt-6.2-sol`
- GPT-6.2 Sol above 272,000 input tokens: input $4.00 / output $15.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol prompt caching: write $2.50 / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Automatic; 30-minute lifetime; 1,024-token minimum — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- GPT-6.2 Sol batch: 50% off; combines with cache prices — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.1 Terra: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Model ID: `gpt-6.1-terra`
- GPT-6.1 Terra above 272,000 input tokens: input $2.00 / output $7.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.1 Terra prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Automatic; 30-minute lifetime; 1,024-token minimum — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- GPT-6.1 Terra batch: 50% off; combines with cache prices — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Model ID: `gpt-6-luna`
- GPT-6 Luna above 272,000 input tokens: input $0.20 / output $0.75 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6 Luna prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Automatic; 30-minute lifetime; 1,024-token minimum — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- GPT-6 Luna batch: 50% off; combines with cache prices — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-4o: input $2.50 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Model ID: `gpt-4o`
  - Shuts down 2027-01-14. Priced for current users, never recommended.
- GPT-4o prompt caching: write $2.50 / read $1.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Automatic; 5-minute lifetime; 1,024-token minimum — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
  - Assumption: OpenAI says the minimum varies and entries last 5 to 10 minutes; we use 1,024 tokens and 5 minutes.
- GPT-4o batch: 50% off; not combined with cache prices — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-4.1: input $2.00 / output $8.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Model ID: `gpt-4.1`
  - Shuts down 2027-01-14. Priced for current users, never recommended.
- GPT-4.1 prompt caching: write $2.00 / read $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Automatic; 5-minute lifetime; 1,024-token minimum — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
  - Assumption: OpenAI says the minimum varies and entries last 5 to 10 minutes; we use 1,024 tokens and 5 minutes.
- GPT-4.1 batch: 50% off; not combined with cache prices — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-4o mini: input $0.15 / output $0.60 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Model ID: `gpt-4o-mini`
  - Shuts down 2027-01-14. Priced for current users, never recommended.
- GPT-4o mini prompt caching: write $0.15 / read $0.075 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Automatic; 5-minute lifetime; 1,024-token minimum — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
  - Assumption: OpenAI says the minimum varies and entries last 5 to 10 minutes; we use 1,024 tokens and 5 minutes.
- GPT-4o mini batch: 50% off; not combined with cache prices — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

## Anthropic

- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Model ID: `claude-fable-5-2`
- Claude Fable 5.2 prompt caching: write $10.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Must be switched on; 5-minute lifetime; 512-token minimum — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Claude Fable 5.2 batch: 50% off; combines with cache prices — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Opus 5.5: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Model ID: `claude-opus-5-5`
- Claude Opus 5.5 prompt caching: write $5.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Must be switched on; 5-minute lifetime; 512-token minimum — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Claude Opus 5.5 batch: 50% off; combines with cache prices — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Sonnet 5.5: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Model ID: `claude-sonnet-5-5`
- Claude Sonnet 5.5 prompt caching: write $2.50 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Must be switched on; 5-minute lifetime; 512-token minimum — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Claude Sonnet 5.5 batch: 50% off; combines with cache prices — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Model ID: `claude-haiku-5-5`
- Claude Haiku 5.5 above 100,000 input tokens: input $0.50 / output $2.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 5.5 prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Must be switched on; 5-minute lifetime; 512-token minimum — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Claude Haiku 5.5 batch: 50% off; combines with cache prices — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

## Google

- Gemini 4 Carbon: input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Model ID: `gemini-4-carbon`
- Gemini 4 Carbon prompt caching: write $4.00 / read $0.20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Automatic; 5-minute lifetime; 4,096-token minimum — https://ai.google.dev/gemini-api/docs/caching — checked 2026-12-16
  - Assumption: Google guarantees no lifetime today, so we use the 5-minute minimum it introduces on 2027-01-12. Cache writes will cost 1.25x input from that date.
- Gemini 4 Carbon batch: 50% off; combines with cache prices — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 4 Neon: input $3.00 / output $15.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Model ID: `gemini-4-neon`
- Gemini 4 Neon prompt caching: write $3.00 / read $0.15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Automatic; 5-minute lifetime; 4,096-token minimum — https://ai.google.dev/gemini-api/docs/caching — checked 2026-12-16
  - Assumption: Google guarantees no lifetime today, so we use the 5-minute minimum it introduces on 2027-01-12. Cache writes will cost 1.25x input from that date.
- Gemini 4 Neon batch: 50% off; combines with cache prices — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Model ID: `gemini-4-hydrogen`
- Gemini 4 Hydrogen prompt caching: write $1.50 / read $0.075 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Automatic; 5-minute lifetime; 4,096-token minimum — https://ai.google.dev/gemini-api/docs/caching — checked 2026-12-16
  - Assumption: Google guarantees no lifetime today, so we use the 5-minute minimum it introduces on 2027-01-12. Cache writes will cost 1.25x input from that date.
- Gemini 4 Hydrogen batch: 50% off; combines with cache prices — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Model ID: `gemini-3.5-flash-lite`
- Gemini 3.5 Flash-Lite prompt caching: write $0.30 / read $0.03 per 1M tokens, storage $1.00 per 1M tokens per hour — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Must be switched on; 60-minute lifetime; 4,096-token minimum — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Assumption: Google lists no minimum for this model, so we use the 4,096 tokens it lists for its other current models.
- Gemini 3.5 Flash-Lite batch: 50% off; not combined with cache prices — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

## Mistral

- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
  - Model ID: `mistral-large-4`
- Mistral Large 4 prompt caching: write $0.70 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
  - Must be switched on; 5-minute lifetime; 64-token minimum — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-16
  - Assumption: Mistral publishes no cache lifetime, so we use 5 minutes.
- Mistral Large 4 batch: 50% off; not combined with cache prices — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-16
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
  - Model ID: `mistral-small-4`
- Mistral Small 4 batch: 50% off; not combined with cache prices — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-16
- Ministral 3 (3B): input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
  - Model ID: `ministral-3-3b`
- Ministral 3 (3B) batch: 50% off; not combined with cache prices — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-16

## DeepSeek

- DeepSeek V4 Pro: input $0.7975 / output $2.3925 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Model ID: `deepseek-v4-pro`
  - Blend for traffic spread evenly over the week: off-peak $0.66 / $1.98, peak $1.32 / $3.96.
- DeepSeek V4 Pro prompt caching: write $0.7975 / read $0.026583 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Automatic; 120-minute lifetime; 1,024-token minimum — https://api-docs.deepseek.com/guides/kv_cache — checked 2026-12-16
  - Assumption: DeepSeek says entries usually last a few hours to a few days and gives no minimum on this page; we use 2 hours and 1,024 tokens.
- DeepSeek V4.1 Flash: input $0.18125 / output $0.725 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Model ID: `deepseek-flash`
  - Blend for traffic spread evenly over the week: off-peak $0.15 / $0.60, peak $0.30 / $1.20.
- DeepSeek V4.1 Flash prompt caching: write $0.18125 / read $0.003625 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Automatic; 120-minute lifetime; 1,024-token minimum — https://api-docs.deepseek.com/guides/kv_cache — checked 2026-12-16
  - Assumption: DeepSeek says entries usually last a few hours to a few days and gives no minimum on this page; we use 2 hours and 1,024 tokens.

## Together AI

- Kimi K3.1 Pro (open weights): input $2.00 / output $10.00 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
  - Model ID: `together-kimi-k3.1-pro`
- Kimi K3.1 Pro (open weights) prompt caching: write $2.00 / read $0.20 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
  - Automatic; 60-minute lifetime; 1,024-token minimum — https://docs.together.ai/docs/inference/chat/prompt-caching — checked 2026-12-16
  - Assumption: Together says entries typically last about an hour and the minimum varies by model; we use 1,024 tokens.
- Step 5 (open weights): input $1.00 / output $2.70 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
  - Model ID: `together-step-5`
- Step 5 (open weights) prompt caching: write $1.00 / read $0.10 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
  - Automatic; 60-minute lifetime; 1,024-token minimum — https://docs.together.ai/docs/inference/chat/prompt-caching — checked 2026-12-16
  - Assumption: Together says entries typically last about an hour and the minimum varies by model; we use 1,024 tokens.
- GLM-5.3 Flash (open weights): input $0.15 / output $0.50 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
  - Model ID: `together-glm-5.3-flash`
- GLM-5.3 Flash (open weights) prompt caching: write $0.15 / read $0.03 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
  - Automatic; 60-minute lifetime; 1,024-token minimum — https://docs.together.ai/docs/inference/chat/prompt-caching — checked 2026-12-16
  - Assumption: Together says entries typically last about an hour and the minimum varies by model; we use 1,024 tokens.

## Groq

- GPT-OSS 120B (open weights): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
  - Model ID: `groq-gpt-oss-120b`
- GPT-OSS 120B (open weights) prompt caching: write $0.33 / read $0.165 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
  - Automatic; 120-minute lifetime; 1,024-token minimum — https://console.groq.com/docs/prompt-caching — checked 2026-12-18
  - Assumption: Groq gives a minimum of 128 to 1,024 tokens depending on the model without saying which; we use 1,024. Entries expire after 2 hours unused.
- GPT-OSS 120B (open weights) batch: 50% off; not combined with cache prices — https://console.groq.com/docs/batch — checked 2026-12-18
- GPT-OSS 20B (open weights): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
  - Model ID: `groq-gpt-oss-20b`
- GPT-OSS 20B (open weights) prompt caching: write $0.17 / read $0.085 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
  - Automatic; 120-minute lifetime; 1,024-token minimum — https://console.groq.com/docs/prompt-caching — checked 2026-12-18
  - Assumption: Groq gives a minimum of 128 to 1,024 tokens depending on the model without saying which; we use 1,024. Entries expire after 2 hours unused.
- GPT-OSS 20B (open weights) batch: 50% off; not combined with cache prices — https://console.groq.com/docs/batch — checked 2026-12-18

## Gaps and exclusions

- DeepSeek sells two current text models, so it has no mid-tier entry.
- Together AI publishes no batch discount for its chat models, so none is claimed.
- Mistral lists no cached price for Mistral Small 4 or Ministral 3, so no caching saving is claimed.
- Gemini 3.8 Flash and 3.6 Flash are excluded: their prices double on 2027-01-01, which would overstate annual savings.
- Llama on Groq is excluded because Groq lists its price as "Contact Sales". Together AI covers hosted open-weight models instead.
- Regional, priority and fast-mode prices, free tiers, tool fees and taxes are excluded.
