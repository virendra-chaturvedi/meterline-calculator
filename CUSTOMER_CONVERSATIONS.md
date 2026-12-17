# Customer Conversations

Research notes from developers and engineers running LLM APIs in production. Insights here directly inform Meterline's calculation metrics and feature priorities.

---

## Interview #1 — Lead AI Engineer (Anonymous by request)
* **Date:** Dec 16, 2026
* **Channel:** LinkedIn DM
* **Domain / Production Context:** LLM-powered clinical matching and automotive reservation platforms (AWS CloudWatch & structured application logs).

### Key Takeaways
1. **Separate Input vs. Output Token Tracking:** Output tokens significantly impact overall spend and must be tracked separately from input tokens.
2. **Transaction-Level Unit Economics:** Tracking only the overall monthly bill hides problems; teams monitor **cost per request/transaction**, model-wise spend, and feature/customer-wise breakdowns.
3. **Observability for Upfront Estimates:** An existing observability stack (CloudWatch metrics, structured logs, token counts) helps teams estimate and manage costs when launching or scaling new LLM workflows.
4. **Cost as an Engineering Metric:** API cost is treated alongside latency, throughput, and reliability—not as a separate finance-only number.
5. **Optimization Levers Used:** Smaller models for simpler tasks, prompt optimization, caching, batching, avoiding unnecessary LLM calls, and setting budget thresholds/alerts.

### How This Changed Meterline's Design
* Modeled **input tokens** and **output tokens** as distinct calculation inputs instead of a single blended token count.
* Made **cost per request / transaction** a first-class metric alongside total monthly spend.
* Structured optimization levers directly around real-world practices (model routing, caching, batching).

---

## Interview #2 — Virendra Meena, AI Product Builder
* **Date:** Dec 17, 2026
* **Channel:** LinkedIn DM
* **Domain / Context:** Portfolio & RAG-based AI projects (tool calling, database queries, structured output, chat).

### Key Takeaways
1. **Task-Level Visibility:** Uses Langfuse for observability to track token usage per task cleanly from day one.
2. **Real-World Use Cases:** Common workflows include RAG, database querying, tool calling, and structured outputs.

### How This Changed Meterline's Design
* Kept cost breakdowns simple and easy to track per request so builders can monitor spend early on.
* Included lightweight models (like `GPT-4o mini` and `Gemini 2.5 Flash`) suitable for chat, tool calling, and structured output tasks.

---

## Pending Outreach
* **AI-First Engineer (DRDO alum):** Initial positive response; follow-up message sent, waiting for reply.
* **Shikhar Jaiswal:** Replied saying he will connect once free.