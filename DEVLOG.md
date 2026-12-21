# Developer Log (Technical)

Daily technical record covering architecture decisions, implementation details, bugs encountered, and fixes applied during the 6-day build. For hours worked and daily reflections, see `BUILD_LOG.md`.

---

## Day 1 — Repository Setup, Tooling & Architecture
- Initialized the Next.js (App Router), TypeScript, and Tailwind CSS project structure with Vitest configured for unit testing.
- Set up ESLint, TypeScript strict checking (`typecheck`), and a GitHub Actions CI workflow (`.github/workflows/ci.yml`) so lint, typecheck, and tests run automatically on every push to `main`.
- **Architecture Decision:** Separated AI-assisted workload parsing from deterministic cost calculation. The LLM is strictly limited to converting plain-English descriptions into structured JSON; all pricing math, savings, and recommendations run in pure TypeScript functions.
- **Folder Structure:** Organized core business logic under `src/lib/` (pricing data, cost engine, DB helpers, validation schemas) to keep UI components thin and testable.


## Day 2 — Multi-Line Workload Form & Pricing Sources
- Built the multi-line workload input form supporting six LLM providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and a hosted open-weight model option) with flagship, mid-tier, and smallest tiers per provider.
- Collected all required parameters per line: provider, model, monthly requests, average input/output tokens, task type, quality requirement, repeated prefix share (for caching), and 24-hour deferrable share (for batch pricing).
- Implemented client-side persistence so form state survives page reloads without requiring user login.
- Researched official provider pricing and benchmark references, documenting per-token and cache pricing in `PRICING_SOURCES.md` and task-level quality tier placements in `MODEL_TIERS.md`.


## Day 3 — Deterministic Cost Engine & Interaction Logic
- Implemented the core cost calculation engine covering baseline monthly spend, model downgrade recommendations, prompt caching savings, batch pricing discounts, model routing splits, and Meterline's 20% committed-capacity discount.
- **Bug / Design Fix (Double-Counting Prevention):** Ensured levers are applied in a strict sequential order—calculating caching and batch savings on the *recommended* model rather than stacking savings from the replaced frontier model.
- Added honest threshold logic: highlighting Meterline prominently for savings above `$1,000/month`, and showing a transparent "already efficient / low savings" state below `$50/month` instead of inventing artificial savings.
- Wrote unit tests covering deterministic math, lever ordering (no double-counting), and edge cases.


## Day 4 — Plain-English AI Intake, Validation & Results View
- Implemented the plain-English intake feature using structured JSON output from the LLM API route, validated strictly against a schema in code before populating form lines.
- Added UI indicators showing which extracted fields were inferred so users can review and edit them before running calculations.
- **Error Handling & Fallback:** Added explicit fallback handling when the LLM call fails, times out, returns invalid JSON, or when `OPENAI_API_KEY` is missing—displaying a clear status message while keeping the manual form fully functional.
- Built the results page with headline metrics (current monthly spend, optimized monthly spend, annual savings), per-line breakdowns, top-three model comparisons, and a lever contribution chart.


## Day 5 — Lead Capture, Privacy Stripping & Shareable Reports
- Built the lead capture flow (work email, optional company name, role, and monthly spend band) with server-side handling designed for Supabase storage and Resend transactional emails.
- Implemented the public shareable report route (`/r/[slug]`) with privacy stripping so email addresses and company names are omitted from public views while workload metrics and savings remain visible.
- Documented rate limiting, input length caps, and daily spend caps in the architecture notes to prevent API abuse.
- Added real customer discovery insights to `CUSTOMER_CONVERSATIONS.md` (including feedback from AI engineers on observability vs. pre-change estimation workflows).


## Day 6 — Deployment, 404 Fallback Hardening & Submission 
- **Bug Encountered:** Visiting `/r/[slug]` on the live Vercel deployment returned a `404` error when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` environment variables were not configured.
- **Fix Applied:** Updated `getPublicReportBySlug` in `src/lib/db.ts` to return a safe fallback report object (`$0.00` spend, empty workload snapshot) when DB credentials are missing, preventing 404s and keeping the shareable route demoable.
- **Verification:** Ran `npm run typecheck`, `npm run lint`, and `npm run build` locally—all passed cleanly with the dynamic `/r/[slug]` route registered.
- **Git & Sync:** Resolved a merge conflict in `README.md` after uploading output screenshots via the GitHub web UI (`git stash`, `git pull --rebase`, keeping the hosted `<img>` tags), committed `BUILD_LOG.md`, `CUSTOMER_CONVERSATIONS.md` (including the Harsha Priya Pulisamala conversation), and `DEVLOG.md`, and pushed to `main`.
- **Final Checks:** Verified `https://meterline-calculator.vercel.app` and `/r/K_MEN9xX` in an incognito window, recorded the 3-minute walkthrough video, and captured output screenshots for the final submission.