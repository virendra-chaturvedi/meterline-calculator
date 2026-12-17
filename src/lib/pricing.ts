export interface ModelPricing
{
  id: string;
  name: string;
  provider: string;
  inputPerMillion: number;
  outputPerMillion: number;
  cachedInputDiscount: number;
  batchDiscount: number;
  recommendedFor: string;
}
export const MODELS: ModelPricing[]=[
{
  id: "gpt-4o",
  name: "GPT-4o",
  provider: "OpenAI",
  inputPerMillion: 2.5,
  outputPerMillion: 10.0,
  cachedInputDiscount: 0.5,
  batchDiscount: 0.5,
  recommendedFor: "Complex reasoning and high accuracy tasks",
},
{
  id: "gpt-4o-mini",
  name: "GPT-4o-mini",
  provider: "OpenAI",
  inputPerMillion: 0.15,
  outputPerMillion: 0.6,
  cachedInputDiscount: 0.5,
  batchDiscount: 0.5,
  recommendedFor: "Chat, tool calling and simplr tasks",
},
{
  id: "gemini-2.5-flash",
  name: "Gemini 2.5 Flash",
  provider: "Google",
  inputPerMillion: 0.15,
  outputPerMillion: 0.6,
  cachedInputDiscount: 0.75,
  batchDiscount: 0.5,
  recommendedFor: "Fast and high volume tasks",
},
{
  id: "claude-3.5-sonnet",
  name: "Claude 3.5 Sonnet",
  provider: "Anthropic",
  inputPerMillion: 3.0,
  outputPerMillion: 15.0,
  cachedInputDiscount: 0.9,
  batchDiscount: 0.5,
  recommendedFor: "Coding and detailed writing",
},
];
export function getModelById(id: string): ModelPricing | undefined 
{
 for(let i = 0; i < MODELS.length; i++) 
  {
   if (MODELS[i].id === id)
    {
      return MODELS[i];
    }
  }
  return undefined;
}