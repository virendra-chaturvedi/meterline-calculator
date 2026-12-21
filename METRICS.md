# Product Metrics — Meterline Calculator

Lightweight metrics to validate adoption, accuracy, and lead generation without bloating the MVP.

## North Star Metric
- **Shareable Reports Generated (`/api/reports`):** Measures users who completed an estimate and found it valuable enough to save or share.

## Funnel Metrics
| Stage | Event / Signal | Target Goal (MVP) |
| --- | --- | --- |
| **Activation** | User parses a workload via `/api/intake` or edits lines manually | `>= 50%` of visitors |
| **Aha Moment** | User views *Current vs. Optimized* spend breakdown | `>= 40%` of visitors |
| **Sharing / Retention** | Report link generated (`/r/[slug]`) | `>= 20%` of active sessions |
| **High-Intent Lead** | `meterline_cta` band shown (`> $1,000/mo` savings) | Track conversion rate |

## Engineering & Reliability Metrics
- **CI Pass Rate:** `100%` (`tsc --noEmit`, `npm run lint`, `npm run build` green on `main`).
- **API Guardrails:** `0` uncaught errors on `/api/intake` and `/api/reports`; prompt input capped at `1,500` chars.

## Instrumentation & Guardrail Notes
- **Fallback & Error Tracking:** Track `/api/intake` timeout/invalid-JSON fallback rate alongside manual-edit completion so AI outages do not block estimates.
- **Lead-Capture Quality:** Pair `meterline_cta` impressions (`> $1,000/month` savings) with email/report-save capture and actual audit follow-through.
- **Honest-Math Guardrail:** Monitor low-savings (`< $50/month`) sessions separately so optimization levers never inflate projected savings just to hit funnel goals.
- **Release Verification Cadence:** Re-check CI status, API error logs, and `/r/[slug]` rendering after each deployment window before counting weekly funnel numbers.