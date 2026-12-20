# Project Retrospective — Meterline Calculator

A brief engineering and discovery retrospective covering Days 1–6 of the Meterline MVP build.

---

## What Went Well

- **Deterministic Cost Engine First:** Keeping all pricing, routing, caching, batching, and committed-capacity math deterministic inside `src/lib/calculator.ts` ensured reliable numbers independent of AI intake.
- **Fast Core Build:** Repo setup, Supabase schema, `/api/intake`, `/api/reports`, and dynamic `/r/[slug]` shareable report routes were implemented and pushed cleanly by Day 3.
- **Automated Verification Early:** Added `.github/workflows/ci.yml` to run type-checking (`tsc --noEmit`), linting, and production builds on every push to `main`.
- **Honest Customer Discovery:** LinkedIn outreach gave clear signal on both positive needs (task-level visibility, lean stacks like GPT-4o mini) and explicit ICP boundaries (freelancers not using LLM APIs, and teams running self-hosted local models).

---

## What Was Challenging (and How We Fixed It)

- **Field Mapping Bug in `src/app/page.tsx`:** The summary cards showed `$0` for current and optimized spend while savings displayed correctly because `page.tsx` checked `baselineMonthly` / `optimizedMonthly` instead of `currentMonthlySpend` / `optimizedMonthlySpend` returned by `calculator.ts`. Fixed by updating the fallback chain in `src/app/page.tsx`
- **Next.js 16 Prerender Error on `/r/[slug]`:** `npm run build` failed trying to prerender the dynamic report route. Setting `export const dynamic = "force-dynamic"` conflicted with `cacheComponents: true` in `next.config.ts`. Resolved by removing the route config and disabling both `cacheComponents` and `partialPrefetching` in `next.config.ts`
- **CI Workflow Setup:** Accidentally pasted PowerShell creation commands inside `.github/workflows/ci.yml`, causing YAML errors. Cleaned it up to pure YAML so GitHub Actions executes cleanly
- **Root-Cause Trace (Q1 — Suspected, Tried, Worked):** Initially I suspected the cost math in `src/lib/calculator.ts` or missing fields in `src/lib/pricing.ts` were zeroing out the summary cards. Logging intermediate totals disproved a math bug, so I next tried forcing dynamic rendering on `/r/[slug]` (`export const dynamic = "force-dynamic"`), which hit the conflict with `cacheComponents` and `partialPrefetching` in `next.config.ts`. Fixing the `page.tsx` field mapping (`currentMonthlySpend` / `optimizedMonthlySpend` alignment) plus removing the conflicting route directive and disabling those flags in `next.config.ts` resolved both the UI zeros and the build failure.

---

## What We Would Do Differently Next Time

- **Shared TypeScript Contracts:** Export and strictly reuse the `PortfolioResult` return type directly in UI components to catch field-name mismatches at compile time instead of runtime.
- **Check Framework Config Upfront:** Verify Next.js 16 experimental flags (`cacheComponents`, `partialPrefetching`) before creating dynamic database-backed routes.
- **Tighter ICP Filtering in Outreach:** Qualify LinkedIn outreach earlier around teams actively paying for per-token LLM APIs rather than local/self-hosted setups or non-LLM roles.
- **Reversed Decision (Q2 — What Changed My Mind):** Early in the build, I leaned on experimental Next.js route/config assumptions and loose UI field expectations to move faster across Days 1–4. Once those flags collided with `/r/[slug]` builds and caused field-mapping mismatches, speed turned into debugging drag. I reversed that approach in favor of strict TypeScript contracts, deterministic server/engine boundaries, and conservative App Router config before scaling features.

---

## Intake Prompt Evolution (Breaking Input & Fix)

Early plain-English intake drafts tried to extract workload lines and loosely infer missing pricing/cost hints in one pass, which broke on underspecified prompts like `"support bot on GPT-4-class, 40k chats, long system prompt, nightly 200k ticket tagger"` where output token counts and cache ratios were omitted. Unconstrained completions risked inconsistent JSON shapes or silent assumptions instead of explicit uncertainty.

I fixed it by narrowing the prompt strictly to Feature 1 fields, requiring explicit flags for inferred values, validating responses against a schema before any calculation runs, and wiring `/api/intake` to fall back cleanly to the manual form with a clear error message on timeouts, failures, or invalid output. All deterministic cost math stays outside the LLM path.

---

## AI Coding Tools Disclosure

I used AI tools—including Copilot inside my editor and chat-based assistance—primarily as a learning and troubleshooting aid where I needed clarity on unfamiliar Next.js, React, and TypeScript concepts, support while debugging complex issues, and help reasoning through tricky edge cases. All core implementation, architecture decisions, and document writing remained mine.

I did not trust AI outputs blindly for deterministic cost calculations, official pricing-source verification, schema/fallback edge cases, or unverified claims. One concrete error I caught was workflow/file drift when PowerShell creation commands ended up inside `.github/workflows/ci.yml`, breaking YAML validation until I restored pure YAML and re-verified checks.

---

## Self-Ratings (1–10)

- **Discipline (7/10):** Kept core features moving across early days, though skipping a Day 4 log entry and leaving partial docs early showed pacing gaps
- **Code quality (7/10):** Isolating deterministic math in `src/lib/calculator.ts` is sound, even though UI/config mismatches needed cleanup
- **Design sense (6/10):** Core calculator, comparison views, and shareable report flow are usable, while polish and mobile Lighthouse checks still need final verification
- **Problem-solving (8/10):** Isolated the `page.tsx` mapping mismatch, Next.js prerender conflict, and CI YAML issue to concrete root causes.
- **Product thinking (7/10):** Strong focus on zero-login intake, honest low-savings messaging, and lead-gen framing, with tighter rubric-first tracking needed earlier

---

## Next Milestone (Day 6)

- Deploy to Vercel with production environment variables.
- Run final end-to-end smoke tests on `/`, `/api/intake`, `/api/reports`, and `/r/[slug]`.
- Update `README.md` with the live production URL and submit.