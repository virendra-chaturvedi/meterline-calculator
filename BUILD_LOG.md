# Build Log

## Day 1 — Dec 16, 2026
- **Goal:** Set up repository structure, initialize Next.js + TypeScript starter, and begin outreach to developers using LLM APIs in production.
- **What I did:**
  - Messaged 15+ AI engineers/developers on LinkedIn to understand how they estimate and manage monthly LLM API spend.
  - Initialized the `meterline-calculator` project using Next.js (App Router), TypeScript, and Tailwind CSS.
  - Planned the separation between deterministic cost calculations (`src/lib/calculator.ts`) and server-side plain-English extraction (`src/app/api/extract/route.ts`).
- **Blockers / Open Questions:**
  - Waiting on full replies from developers for `CUSTOMER CONVERSATIONS.md`.
  - Need to verify the latest official token pricing tables for OpenAI, Anthropic, and Google Gemini before writing `pricing.ts`.


### Day 2 — Dec 17, 2026: Pricing Catalog & Cost Calculator Logic
* Updated `CUSTOMER_CONVERSATIONS.md` with Interview #2 insights (Virendra Meena) and current outreach status.
* Created `src/lib/pricing.ts` with a simple `ModelPricing` interface and baseline pricing data for `GPT-4o`, `GPT-4o mini`, `Gemini 2.5 Flash`, and `Claude 3.5 Sonnet`.
* Created `src/lib/calculator.ts` with beginner-friendly, step-by-step logic to compute baseline vs. optimized monthly costs (including prompt caching and batch discounts) and basic checks for negative values.
* Moved `src/lib` out of `src/app` to keep calculation logic cleanly separated from UI routes.


### Day 3 — Dec 18, 2026: Basic Calculator UI
* Built `src/app/page.tsx` with model selection, daily traffic/token inputs, prompt caching slider, batch API toggle, and live monthly cost breakdown.
* Connected UI directly to `src/lib/pricing.ts` and `src/lib/calculator.ts` using simple React `useState`.