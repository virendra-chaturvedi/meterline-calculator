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