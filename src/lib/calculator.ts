import { ModelPricing } from "./pricing";
export interface CalculatorInput 
{
  model: ModelPricing;
  requestsPerDay: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  cachedInputRatio: number;
  useBatching: boolean;
}
export interface CostBreakdown {
  costPerRequest: number;
  monthlyBaselineCost: number;
  monthlyOptimizedCost: number;
  monthlySavings: number;
  savingsPercent: number;
}
export function calculateLLMCost(input: CalculatorInput): CostBreakdown 
{
  const daysInMonth = 30;
  let requestsPerDay = input.requestsPerDay;
  let inputTokens = input.avgInputTokens;
  let outputTokens = input.avgOutputTokens;
  let cacheRatio = input.cachedInputRatio;
  if (requestsPerDay < 0) requestsPerDay = 0;
  if (inputTokens < 0) inputTokens = 0;
  if (outputTokens < 0) outputTokens = 0;
  if (cacheRatio < 0) cacheRatio = 0;
  if (cacheRatio > 1) cacheRatio = 1;
  const monthlyRequests = requestsPerDay * daysInMonth;
  const inputCost = (inputTokens / 1000000) * input.model.inputPerMillion;
  const outputCost = (outputTokens / 1000000) * input.model.outputPerMillion;
  const costPerRequest = inputCost + outputCost;
  const monthlyBaselineCost = costPerRequest * monthlyRequests;
  const cacheSavings = inputCost * cacheRatio * input.model.cachedInputDiscount;
  let optimizedPerRequest = costPerRequest - cacheSavings;
  if (input.useBatching) 
  {
    const batchSavings = optimizedPerRequest * input.model.batchDiscount;
    optimizedPerRequest = optimizedPerRequest - batchSavings;
  }
  const monthlyOptimizedCost = optimizedPerRequest * monthlyRequests;
  const monthlySavings = monthlyBaselineCost - monthlyOptimizedCost;
  let savingsPercent = 0;
  if (monthlyBaselineCost > 0) 
  {
    savingsPercent = (monthlySavings / monthlyBaselineCost) * 100;
  }
  return{
    costPerRequest: costPerRequest,
    monthlyBaselineCost: monthlyBaselineCost,
    monthlyOptimizedCost: monthlyOptimizedCost,
    monthlySavings: monthlySavings,
    savingsPercent: savingsPercent,
  };
}