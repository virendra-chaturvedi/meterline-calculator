# Customer Conversations

Research notes from developers and engineers running LLM APIs in production. Insights here directly inform Meterline's calculation metrics and feature priorities.


## Conversation 1 — C.J. (Lead AI Engineer, Anonymous by request)
- **Role & Company Stage:** Lead AI Engineer (GenAI, RAG, Agentic AI, AWS/MLOps); company stage not disclosed
- **Approximate Monthly LLM Spend:** Not disclosed (tracked per-service, per-feature, and per-transaction)
- **Summary:** Async LinkedIn DM exchange covering multi-level LLM spend tracking, observability, cost controls, and upfront cost estimation for clinical matching and automotive reservation workflows.
- **Direct Quotes:**
  - "I track API spend at multiple levels rather than just looking at the overall monthly bill."
  - "My overall approach is to treat API cost as an engineering metric, just like latency, throughput, and reliability."
  - "Observability stack what you have build earlier , helps in managing that."
- **Most Surprising Takeaway:** Rather than relying only on a pre-launch spreadsheet, they lean on an existing observability stack (AWS CloudWatch metrics and structured logs) alongside per-transaction unit economics.
- **Product Impact:** Reinforced separating input vs. output tokens in Meterline, adding per-request cost visibility, and positioning the estimator as an upfront planning aid alongside runtime observability.


## Conversation 2 — Virendra Meena (AI Product Builder)
- **Role & Company Stage:** AI Product Builder; personal/portfolio projects (pre-production stage)
- **Approximate Monthly LLM Spend:** Very low / minimal ("no too much expenses till now", portfolio projects)
- **Summary:** Async LinkedIn DM exchange about his current LLM stack, RAG embedding setup, and how he monitors task-level token usage during development.
- **Direct Quotes:**
  - "For my projects I am using gpt 4.o mini as brain which tackle task like tool calling, database query, structured output, chat where needed in project and small opensource model for generating embedding in RAG project."
  - "Mainly my project are about portfolio projects, so there is no too much expenses till now,"
  - "And I use langfuse as observibility tool which tells how many token are used for these particular task.."
- **Most Surprising Takeaway:** Even at the portfolio-project stage with low spend, he already pairs a cheap main model (GPT-4o mini) with a small open-source embedding model and uses Langfuse for task-level token visibility.
- **Product Impact:** Validated supporting multi-line workloads (mixing a primary LLM with a smaller model for embeddings/side tasks) and keeping an honest "already efficient / low savings" message when a user is already on a lean stack like GPT-4o mini.


## Conversation 3 — Harsha Priya Pulisamala (Completed, Dec 21, 2026)
- **Role / Context:** AI Engineer @ NexusIQ Solutions.
- **Current LLM Stack:** Uses Langfuse for token/call tracing per feature; same model kept from the start without switching.
- **Summary:** LinkedIn DM conversation on how they track API spend and whether pre-change cost estimation is manual.
- **Direct Quotes:**
  - "We will be using langfuse for tracking"
  - "We are using same model from start and we haven't changed the model so no idea how it estimates after changing model and it will be tracing the tokens,llm call with respective application features"
- **Key Insight:** Teams relying on tracing tools like Langfuse still lack a clear way to estimate costs before switching models, reinforcing Meterline's pre-change model-routing/cost comparison workflow


## Conversation 4 - Aryan Sharma (Completed, Dec 18, 2026)
- **Role / Context:** Independent freelance Software Engineer.
- **Current LLM Stack:** None (not using LLM providers or APIs currently).
- **Key Insight:** Focused on client acquisition and freelance work; not an immediate target buyer for token-based API cost optimization.


## Conversation 5 - Aendra Shukla (Completed, Dec 18, 2026)
- **Role / Context:** Developer building agentic harnesses.
- **Current LLM Stack:** Locally hosted models (self-hosted).
- **Key Insight:** Highlights a key Meterline segment boundary—teams running local models care about GPU/infra/harness overhead rather than per-token API pricing.


## Conversation 6 — Pending (Follow-up sent)
Two additional engineers agreed to connect via LinkedIn DM and are awaiting replies on the follow-up questions:
- **Shikhar Jaiswal** (AI Engineer @TCS) — replied: *"Hello, once i will free i will make sure to get connect with you"*
- **Nitin Singh** (AI First Engineer, former intern at DRDO) — replied: *"Sure Virendra"* (follow-up question sent)

