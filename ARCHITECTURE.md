# Architecture — Meterline

Meterline is a client-side Next.js (App Router) + TypeScript + Tailwind CSS web application for estimating and optimizing multi-line LLM API spend

## High-Level Flow
1. **Workload Input (`src/app/page.tsx`)**: Users manage one or more workload lines (model, requests/month, input/output tokens, task type, quality requirement, cached prefix %, batchable %)
2. **Persistence (`localStorage`)**: Workload lines are read on initial state load and saved on updates under `meterline_workloads_v1`
3. **Catalog (`src/lib/pricing.ts`)**: Defines 6 providers, 3 tiers per provider, task quality scores, and cache/batch multipliers
4. **Calculation Engine (`src/lib/calculator.ts`)**: Computes baseline spend, applies sequential non-double-counting levers, ranks top 3 options per line, and determines portfolio band messaging

## Non-Double-Counting Lever Sequence
1. **Model downgrade** (quality-gated by task type)
2. **Routing** (assumed 30% easy traffic to small tier when not already on small)
3. **Prompt caching** (applied to recommended model's repeated input prefix)
4. **Batch pricing** (applied to remaining eligible traffic)
5. **Committed capacity** (20% off remaining list subtotal)

## Key Files
- `src/lib/pricing.ts` — Model catalog, provider labels, types
- `src/lib/calculator.ts` — Line and portfolio cost/savings engine
- `src/app/page.tsx` — Interactive UI, lever bars, per-line breakdown
- `CUSTOMER_CONVERSATIONS.md` — Developer discovery notes & pending follow-ups
- `BUILD_LOG.md` — Build history and milestones