# Model Tiers & Routing Logic

Meterline groups LLM models into three practical tiers so teams can map each workload line to the **lowest-cost tier that still meets quality requirements**. All cost math in Meterline is deterministic and driven by the token rates stored in `src/lib/calculator.ts` (and documented in `PRICING_SOURCES.md`).

---

## Tier Definitions

| Tier | Typical Role | Example Models | Best Fit Workloads |
| --- | --- | --- | --- |
| **Tier 1 — Flagship** | Highest reasoning & nuance | GPT Flagship, Claude Opus/Sonnet flagship | Complex multi-step reasoning, ambiguous customer escalations, high-stakes code/analysis |
| **Tier 2 — Balanced / Mid** | Strong quality at a fraction of flagship cost | GPT mid-tier, Claude Sonnet / balanced equivalents | Customer support chat, RAG synthesis, structured extraction, general summarization |
| **Tier 3 — Small / Fast** | Ultra-low token cost & latency | GPT-4o mini / small open-weights equivalents | Classification, routing, formatting, tool-call arguments, nightly batch summaries |

---

## How Meterline Applies Optimization Levers

For every workload line, Meterline evaluates savings in a strict deterministic order:

1. **Right-Sized Model Downgrade**  
   If a workload runs on a Flagship model but the user marks quality as *"Good enough (balanced)"* or *"Basic / deterministic"*, Meterline simulates moving to the lowest qualifying tier.
2. **Task-Level Routing**  
   Splits out simple/repetitive subtasks to a smaller Tier 3 model while keeping hard queries on the primary model.
3. **Prompt Caching**  
   Applies the cached-prefix share slider against input tokens to reduce repeated system-prompt and context costs.
4. **Batch Processing**  
   Applies batching discounts to non-real-time workloads (e.g., nightly ticket summaries or offline evals).
5. **Committed Capacity**  
   Models volume/committed-use discounts on top of the already optimized baseline.

---

## Guardrails & Honesty Rules

- **Already Efficient Stacks:** If a user is already running a lean Tier 3 stack (e.g., `gpt-4o-mini` with a small embedding model), Meterline surfaces an honest *"already efficient / low savings"* message rather than inflating projected savings.
- **No Self-Hosted GPU Modeling (Yet):** Current tiers cover **per-token API pricing only**. Self-hosted/local model setups (GPU infra and harness overhead) are intentionally out of scope for MVP.
- **Deterministic Math:** AI Intake (`/api/intake`) only drafts workload fields from plain English; all tier pricing and savings calculations remain strictly deterministic.