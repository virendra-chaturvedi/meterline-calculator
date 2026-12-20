# Unit Economics — Meterline Calculator

An overview of Meterline's operating cost structure, zero-cost MVP stack, and how the calculator scales as usage grows.

---

## Operating Cost Breakdown (MVP Stage)

| Component | Tier | Plan | Monthly Cost | Notes |
| --- | --- | --- | --- | --- |
| **Frontend & API Hosting** | Vercel (Hobby) | `$0` | Serves `/`, `/api/intake`, `/api/reports`, and dynamic `/r/[slug]` routes |
| **Database** | Supabase (Free) | `$0` | Stores generated reports (`public.reports`) and slug lookups |
| **CI/CD** | GitHub Actions (Public Repo) | `$0` | Runs `tsc --noEmit`, `npm run lint`, and `npm run build` on push to `main` |
| **AI Intake (`/api/intake`)** | Low-cost LLM API | Minimal / Pay-per-use | Only invoked when a user clicks **Parse with AI**; manual calculator usage costs `$0` |
| **Core Cost Engine** | Client/Server Deterministic TS | `$0` | Zero external API calls required for calculations |

---

## Unit Cost per User Session

- **Manual Calculation Session:** `$0.00` (runs entirely deterministically via `src/lib/calculator.ts`).
- **AI-Assisted Intake Session:** One short structured-extraction prompt (capped at 1,500 input characters) parsed to JSON workload lines—keeping variable cost per intake negligible (fractions of a cent on small/balanced models).
- **Shareable Report View (`/r/[slug]`):** One lightweight Supabase read per page load.

---

## Cost Controls & Abuse Protection

- **Input Length Cap:** AI intake prompt is strictly limited (`1500` chars) to bound token usage per request.
- **Rate Limiting / Abuse Guardrails:** Server-side checks in `src/lib/abuse.ts` protect `/api/intake` and `/api/reports` from runaway requests.
- **Deterministic First:** Users can add, edit, and recalculate unlimited workload lines without triggering additional LLM API calls.

---

## Path to Revenue (Post-MVP)

Because the calculator itself costs near-zero to run per user, Meterline works as a **high-margin acquisition funnel**:
- Users with `> $1,000/month` in projected savings trigger the `meterline_cta` band.
- Potential monetization paths include:
  - **Advisory / Audit:** One-time LLM cost & routing audit for teams with significant monthly spend.
  - **Pro / Team Tier:** Saved workspaces, live usage imports, and multi-model benchmarking alerts.

---

## Scaling & Margin Guardrails

- **Free-Tier Cliffs:** Track storage growth in `public.reports`, bandwidth on `/r/[slug]`, and `/api/intake` call volume so migrations to paid hosting or database tiers happen before hard limits break sessions.
- **Variable Cost vs. Lead Value:** Keep AI intake strictly optional and short-prompted so low-intent or zero-savings visitors never create meaningful marginal burn.
- **Audit Gross Margin:** Scope post-MVP cost audits around concrete architecture deliverables (routing rules, cache hit-rate targets, and CI/eval checks) rather than open-ended consulting hours.

---