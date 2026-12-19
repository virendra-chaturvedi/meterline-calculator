# Product Metrics — Meterline Calculator

Lightweight metrics to validate adoption, accuracy, and lead generation without bloating the MVP.

## North Star Metric
- **Shareable Reports Generated (`/api/reports`):** Measures users who completed an estimate and found it valuable enough to save or share.

## Funnel Metrics
| Stage | Event / Signal | Target Goal (MVP) |

| **Activation** | User parses a workload via `/api/intake` or edits lines manually | `>= 50%` of visitors |
| **Aha Moment** | User views *Current vs. Optimized* spend breakdown | `>= 40%` of visitors |
| **Sharing / Retention** | Report link generated (`/r/[slug]`) | `>= 20%` of active sessions |
| **High-Intent Lead** | `meterline_cta` band shown (`> $1,000/mo` savings) | Track conversion rate |

## Engineering & Reliability Metrics
- **CI Pass Rate:** `100%` (`tsc --noEmit`, `npm run lint`, `npm run build` green on `main`).
- **API Guardrails:** `0` uncaught errors on `/api/intake` and `/api/reports`; prompt input capped at `1,500` chars.