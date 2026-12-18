# Pricing Sources & Verification

This document records the LLM provider catalog and pricing assumptions used by **Meterline** (`src/lib/pricing.ts`)

## Verification Status
- **Catalog Structure:** 6 providers × 3 tiers (flagship, mid, small = 18 models)
- **Rate Status:** Starter / reference values currently in `src/lib/pricing.ts`. Verify exact per-1M token input/output rates, prompt-caching multipliers, and batch discounts against official pricing pages before final submission.

## Providers Covered
1. **OpenAI** (`openai`) — Flagship, Mid, Mini (`gpt-flagship`, `gpt-mid`, `gpt-small`)
2. **Anthropic** (`anthropic`) — Flagship, Mid, Haiku (`claude-flagship`, `claude-mid`, `claude-small`)
3. **Google (Gemini)** (`google`) — Pro, Mid, Flash-Lite (`gemini-flagship`, `gemini-mid`, `gemini-small`)
4. **Mistral** (`mistral`) — Large, Medium, Small (`mistral-flagship`, `mistral-mid`, `mistral-small`)
5. **DeepSeek** (`deepseek`) — Reasoner, Chat, Lite (`ds-flagship`, `ds-mid`, `ds-small`)
6. **Llama (Groq)** (`groq_llama`) — 405B, 70B, 8B (`llama-flagship`, `llama-mid`, `llama-small`)

## Official Pages to Check During Audit
- OpenAI API Pricing: https://openai.com/api/pricing/
- Anthropic API Pricing: https://www.anthropic.com/pricing
- Google Gemini API Pricing: https://ai.google.dev/gemini-api/docs/pricing
- Mistral Pricing: https://mistral.ai/technology/#pricing
- DeepSeek API Pricing: https://api-docs.deepseek.com/quick_start/pricing
- Groq Pricing: https://groq.com/pricing/

## Modeling Assumptions
- All base token prices are modeled in USD per 1M tokens.
- Cache read discounts apply only to the repeated prefix share on the recommended model (no double counting)
- Batch pricing applies only to remaining eligible/uncached traffic
- Committed capacity is modeled as a flat 20% discount off remaining list spend