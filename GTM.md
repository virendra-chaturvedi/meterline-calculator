# Go-To-Market (GTM) Strategy — Meterline Calculator

## Target Customer (ICP)

**Primary ICP:**
- Early-stage AI startups, SaaS product teams, and engineering leads **actively paying per-token LLM API bills** (OpenAI, Anthropic, etc.).
- Teams running multi-workload production apps (e.g., customer support chat, RAG synthesis, structured extraction, batch summaries) who want fast upfront cost estimates before refactoring prompts or switching models.

**Explicit Non-ICP (Validated via Customer Discovery):**
- Freelance/independent developers not currently using LLM APIs (e.g., Aryan Sharma).
- Teams running exclusively **self-hosted / local GPU models** where infra and harness overhead matter more than per-token API pricing (e.g., Aendra Shukla).

---

## Core Value Proposition

> **"See where your LLM API bill is going—and how much you can realistically save—in 60 seconds, with zero API keys required."**

- **Zero Friction:** No SDK install, no proxy setup, no billing data upload.
- **Honest Math:** Deterministic calculations that clearly flag *"already efficient"* stacks instead of inflating projected savings.
- **Shareable Output:** Instant `/r/[slug]` report links engineers can drop directly into Slack, PR descriptions, or leadership updates.

---

## Acquisition Channels

1. **Direct LinkedIn Outreach (Founder-Led):**
   - Continue targeted DMs to AI/GenAI engineers and engineering managers using production LLM APIs.
   - Ask one question about their current stack and share a customized `/r/[slug]` sample report.
2. **Developer Communities & Build-in-Public:**
   - Share short before/after breakdowns (e.g., flagship-only vs. tiered routing + caching + batching) on LinkedIn, X/Twitter, and relevant AI engineering Discords/subreddits.
3. **Organic Search & High-Intent Templates:**
   - Publish simple cost-estimation guides for common stacks (e.g., *"How much does a 100k-message/month RAG support bot actually cost?"*) linking directly to the calculator.

---

## Conversion Funnel

1. **Top of Funnel:** Developer lands on `/` from LinkedIn DM, post, or search.
2. **Activation:** User describes their workload in plain English (**Parse with AI**) or tweaks workload lines manually.
3. **Aha Moment:** Sees side-by-side *Current vs. Optimized* monthly spend and top savings levers.
4. **Retention / Viral Loop:** Generates a shareable `/r/[slug]` report link and shares it internally with their team.
5. **High-Intent Lead (Future):** Teams with `> $1,000/month` in projected savings see the `meterline_cta` band inviting them to discuss deeper runtime optimization or observability setup.