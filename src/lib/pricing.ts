export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq_llama";
export type ModelTier = "flagship" | "mid" | "small";
export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic_multi_step";
export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";
export interface ModelSpec {
  id: string;
  label: string;
  provider: ProviderId;
  tier: ModelTier;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadMultiplier: number;
  batchMultiplier: number;   
  taskScores: Record<TaskType, 1 | 2 | 3>;
}
export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google (Gemini)",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq_llama: "Llama (Groq)",
};
export const MODELS: ModelSpec[] = [
  // OpenAI
  { id: "gpt-flagship", label: "GPT Flagship", provider: "openai", tier: "flagship", inputPer1M: 5, outputPer1M: 15, cacheReadMultiplier: 0.5, batchMultiplier: 0.5, taskScores: { chat: 3, classification_extraction: 3, summarisation: 3, code_generation: 3, rag_qa: 3, agentic_multi_step: 3 } },
  { id: "gpt-mid", label: "GPT Mid", provider: "openai", tier: "mid", inputPer1M: 1.5, outputPer1M: 6, cacheReadMultiplier: 0.5, batchMultiplier: 0.5, taskScores: { chat: 2, classification_extraction: 3, summarisation: 2, code_generation: 2, rag_qa: 2, agentic_multi_step: 2 } },
  { id: "gpt-small", label: "GPT Mini", provider: "openai", tier: "small", inputPer1M: 0.15, outputPer1M: 0.6, cacheReadMultiplier: 0.5, batchMultiplier: 0.5, taskScores: { chat: 1, classification_extraction: 2, summarisation: 1, code_generation: 1, rag_qa: 1, agentic_multi_step: 1 } },

  // Anthropic
  { id: "claude-flagship", label: "Claude Flagship", provider: "anthropic", tier: "flagship", inputPer1M: 15, outputPer1M: 75, cacheReadMultiplier: 0.1, batchMultiplier: 0.5, taskScores: { chat: 3, classification_extraction: 3, summarisation: 3, code_generation: 3, rag_qa: 3, agentic_multi_step: 3 } },
  { id: "claude-mid", label: "Claude Mid", provider: "anthropic", tier: "mid", inputPer1M: 3, outputPer1M: 15, cacheReadMultiplier: 0.1, batchMultiplier: 0.5, taskScores: { chat: 2, classification_extraction: 3, summarisation: 3, code_generation: 3, rag_qa: 2, agentic_multi_step: 2 } },
  { id: "claude-small", label: "Claude Haiku", provider: "anthropic", tier: "small", inputPer1M: 0.8, outputPer1M: 4, cacheReadMultiplier: 0.1, batchMultiplier: 0.5, taskScores: { chat: 1, classification_extraction: 2, summarisation: 2, code_generation: 1, rag_qa: 1, agentic_multi_step: 1 } },

  // Google (Gemini)
  { id: "gemini-flagship", label: "Gemini Pro", provider: "google", tier: "flagship", inputPer1M: 3.5, outputPer1M: 10.5, cacheReadMultiplier: 0.25, batchMultiplier: 0.5, taskScores: { chat: 3, classification_extraction: 3, summarisation: 3, code_generation: 3, rag_qa: 3, agentic_multi_step: 3 } },
  { id: "gemini-mid", label: "Gemini Mid", provider: "google", tier: "mid", inputPer1M: 0.75, outputPer1M: 3, cacheReadMultiplier: 0.25, batchMultiplier: 0.5, taskScores: { chat: 2, classification_extraction: 2, summarisation: 2, code_generation: 2, rag_qa: 2, agentic_multi_step: 2 } },
  { id: "gemini-small", label: "Gemini Flash-Lite", provider: "google", tier: "small", inputPer1M: 0.08, outputPer1M: 0.3, cacheReadMultiplier: 0.25, batchMultiplier: 0.5, taskScores: { chat: 1, classification_extraction: 2, summarisation: 2, code_generation: 1, rag_qa: 1, agentic_multi_step: 1 } },

  // Mistral
  { id: "mistral-flagship", label: "Mistral Large", provider: "mistral", tier: "flagship", inputPer1M: 2, outputPer1M: 6, cacheReadMultiplier: 0.5, batchMultiplier: 0.5, taskScores: { chat: 3, classification_extraction: 3, summarisation: 2, code_generation: 3, rag_qa: 2, agentic_multi_step: 2 } },
  { id: "mistral-mid", label: "Mistral Medium", provider: "mistral", tier: "mid", inputPer1M: 0.6, outputPer1M: 1.8, cacheReadMultiplier: 0.5, batchMultiplier: 0.5, taskScores: { chat: 2, classification_extraction: 2, summarisation: 2, code_generation: 2, rag_qa: 2, agentic_multi_step: 2 } },
  { id: "mistral-small", label: "Mistral Small", provider: "mistral", tier: "small", inputPer1M: 0.1, outputPer1M: 0.3, cacheReadMultiplier: 0.5, batchMultiplier: 0.5, taskScores: { chat: 1, classification_extraction: 2, summarisation: 1, code_generation: 1, rag_qa: 1, agentic_multi_step: 1 } },

  // DeepSeek
  { id: "ds-flagship", label: "DeepSeek Reasoner", provider: "deepseek", tier: "flagship", inputPer1M: 0.55, outputPer1M: 2.19, cacheReadMultiplier: 0.25, batchMultiplier: 0.5, taskScores: { chat: 2, classification_extraction: 3, summarisation: 2, code_generation: 3, rag_qa: 2, agentic_multi_step: 3 } },
  { id: "ds-mid", label: "DeepSeek Chat", provider: "deepseek", tier: "mid", inputPer1M: 0.27, outputPer1M: 1.1, cacheReadMultiplier: 0.25, batchMultiplier: 0.5, taskScores: { chat: 2, classification_extraction: 2, summarisation: 2, code_generation: 2, rag_qa: 2, agentic_multi_step: 2 } },
  { id: "ds-small", label: "DeepSeek Lite", provider: "deepseek", tier: "small", inputPer1M: 0.07, outputPer1M: 0.28, cacheReadMultiplier: 0.25, batchMultiplier: 0.5, taskScores: { chat: 1, classification_extraction: 2, summarisation: 1, code_generation: 1, rag_qa: 1, agentic_multi_step: 1 } },

  // Open-weight hosted (Groq Llama)
  { id: "llama-flagship", label: "Llama 405B (Groq)", provider: "groq_llama", tier: "flagship", inputPer1M: 1.2, outputPer1M: 3.0, cacheReadMultiplier: 1, batchMultiplier: 0.8, taskScores: { chat: 2, classification_extraction: 2, summarisation: 2, code_generation: 2, rag_qa: 2, agentic_multi_step: 2 } },
  { id: "llama-mid", label: "Llama 70B (Groq)", provider: "groq_llama", tier: "mid", inputPer1M: 0.59, outputPer1M: 0.79, cacheReadMultiplier: 1, batchMultiplier: 0.8, taskScores: { chat: 2, classification_extraction: 2, summarisation: 2, code_generation: 2, rag_qa: 2, agentic_multi_step: 2 } },
  { id: "llama-small", label: "Llama 8B (Groq)", provider: "groq_llama", tier: "small", inputPer1M: 0.05, outputPer1M: 0.08, cacheReadMultiplier: 1, batchMultiplier: 0.8, taskScores: { chat: 1, classification_extraction: 1, summarisation: 1, code_generation: 1, rag_qa: 1, agentic_multi_step: 1 } },
];
export function getModelById(id: string): ModelSpec {
  return MODELS.find((m) => m.id === id) ?? MODELS[0];
}