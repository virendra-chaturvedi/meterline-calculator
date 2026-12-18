# PROMPTS.md

## Scope & AI Boundary
- **Where AI is used:** Only in `src/app/api/intake/route.ts` to convert a user's plain-English workload description into structured draft lines.
- **Where AI is NOT used:** All cost calculations, sequential lever application, and model recommendations are deterministic in `src/lib/calculator.ts`

## System Prompt
Convert the user's plain-English LLM workload description into JSON.
Return ONLY valid JSON of shape: {"lines":[{...}]}.
Allowed modelId values: <catalog model IDs from src/lib/pricing.ts>.
Allowed taskType: chat, classification_extraction, summarisation, code_generation, rag_qa, agentic_multi_step.
Allowed qualityRequirement: must_stay_frontier, good_enough, cheapest_that_works.
cachedPrefixShare and batchableShare must be decimals between 0 and 1.
Include inferredFields array listing any numeric/share fields you estimated rather than reading explicitly.

## Request Parameters & Output Schema
- Model: `gpt-4o-mini` (server-side only via `OPENAI_API_KEY`)
- `temperature`: `0`
- `response_format`: `{ "type": "json_object" }`
- Server-side normalization:
  - `label`: non-empty string (max 60 chars)
  - `modelId`: validated against `MODELS` catalog; defaults to `gpt-flagship`
  - `requestsPerMonth`, `avgInputTokens`, `avgOutputTokens`: non-negative integers
  - `taskType` & `qualityRequirement`: validated against allowed enum lists
  - `cachedPrefixShare` & `batchableShare`: clamped to `[0, 1]`
  - `inferredFields`: array of estimated field names shown as badges in the review UI
## Why We Wrote It This Way
- Constraining `modelId`, `taskType`, and `qualityRequirement` prevents hallucinated labels from breaking UI selects or pricing lookups.
- Asking for `inferredFields` helps users spot guessed token counts/shares before clicking **Apply to Calculator**

## What Didn't Work (Early Iterations)
- Allowing free-form prose responses caused JSON parse failures.
- Trusting raw LLM numbers without clamping produced negative or >100% share values.

## Failure Modes & Fallback Behavior
- **Empty or >1500-char input:** HTTP `400` with validation message.
- **Missing `OPENAI_API_KEY`:** HTTP `503` with fallback notice; manual workload form stays usable
- **Upstream error (502), invalid schema (422), or 12s timeout (504):** Clear warning banner in UI; user can edit/add lines manually