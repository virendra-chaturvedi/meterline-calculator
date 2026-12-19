# Project Retrospective — Meterline Calculator

A brief engineering and discovery retrospective covering Days 1–4 of the Meterline MVP build.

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

---

## What We Would Do Differently Next Time

- **Shared TypeScript Contracts:** Export and strictly reuse the `PortfolioResult` return type directly in UI components to catch field-name mismatches at compile time instead of runtime.
- **Check Framework Config Upfront:** Verify Next.js 16 experimental flags (`cacheComponents`, `partialPrefetching`) before creating dynamic database-backed routes.
- **Tighter ICP Filtering in Outreach:** Qualify LinkedIn outreach earlier around teams actively paying for per-token LLM APIs rather than local/self-hosted setups or non-LLM roles.

---

## Next Milestone (Day 5)

- Deploy to Vercel with production environment variables.
- Run final end-to-end smoke tests on `/`, `/api/intake`, `/api/reports`, and `/r/[slug]`.
- Update `README.md` with the live production URL and submit.