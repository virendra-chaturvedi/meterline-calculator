import {
  MODELS,
  ModelSpec,
  QualityRequirement,
  TaskType,
  getModelById,
} from "./pricing";
export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  cachedPrefixShare: number; 
  batchableShare: number;    
}
export interface LineBreakdown {
  lineId: string;
  label: string;
  currentModel: ModelSpec;
  recommendedModel: ModelSpec;
  baselineMonthly: number;
  afterDowngrade: number;
  afterRouting: number;
  afterCaching: number;
  afterBatching: number;
  finalWithCommitted: number;
  monthlySavings: number;
  leverSavings: {
    downgrade: number;
    routing: number;
    caching: number;
    batching: number;
    committedCapacity: number;
  };
  topThreeOptions: { model: ModelSpec; estimatedMonthly: number; tradeOff: string }[];
  reason: string;
}
export interface PortfolioResult {
  lines: LineBreakdown[];
  currentMonthlySpend: number;
  optimizedMonthlySpend: number;
  monthlySavings: number;
  annualSavings: number;
  leverOrder: string[];
  bandMessage: "meterline_cta" | "standard" | "already_efficient";
}
const ROUTING_EASY_SHARE = 0.3; 
const COMMITTED_DISCOUNT = 0.2;
function minScoreForRequirement(req: QualityRequirement): 1 | 2 | 3 {
  if (req === "must_stay_frontier") return 3;
  if (req === "good_enough") return 2;
  return 1;
}
function rawLineCost(model: ModelSpec, line: WorkloadLine): number {
  const totalInputTokens = line.requestsPerMonth * line.avgInputTokens;
  const totalOutputTokens = line.requestsPerMonth * line.avgOutputTokens;
  return (
    (totalInputTokens / 1_000_000) * model.inputPer1M +
    (totalOutputTokens / 1_000_000) * model.outputPer1M
  );
}
export function calculateLine(line: WorkloadLine): LineBreakdown {
  const reqs = Math.max(0, line.requestsPerMonth);
  const inTok = Math.max(0, line.avgInputTokens);
  const outTok = Math.max(0, line.avgOutputTokens);
  const cacheShare = Math.min(1, Math.max(0, line.cachedPrefixShare));
  const batchShare = Math.min(1, Math.max(0, line.batchableShare));
  const cleanLine: WorkloadLine = {
    ...line,
    requestsPerMonth: reqs,
    avgInputTokens: inTok,
    avgOutputTokens: outTok,
    cachedPrefixShare: cacheShare,
    batchableShare: batchShare,
  };
  const currentModel = getModelById(cleanLine.modelId);
  const baselineMonthly = rawLineCost(currentModel, cleanLine);
  const minScore = minScoreForRequirement(cleanLine.qualityRequirement);
  const eligible = MODELS.filter((m) => m.taskScores[cleanLine.taskType] >= minScore);
  const ranked = [...(eligible.length ? eligible : MODELS)].sort(
    (a, b) => rawLineCost(a, cleanLine) - rawLineCost(b, cleanLine)
  );
  const recommendedModel = ranked[0];
  const afterDowngrade = Math.min(baselineMonthly, rawLineCost(recommendedModel, cleanLine));
  const downgradeSavings = Math.max(0, baselineMonthly - afterDowngrade);
  const smallModel =
    MODELS.find((m) => m.provider === recommendedModel.provider && m.tier === "small") ??
    MODELS.find((m) => m.tier === "small") ??
    recommendedModel;
  let afterRouting = afterDowngrade;
  if (recommendedModel.tier !== "small" && ROUTING_EASY_SHARE > 0) {
    const routedCost =
      rawLineCost(recommendedModel, cleanLine) * (1 - ROUTING_EASY_SHARE) +
      rawLineCost(smallModel, cleanLine) * ROUTING_EASY_SHARE;
    afterRouting = Math.min(afterDowngrade, routedCost);
  }
  const routingSavings = Math.max(0, afterDowngrade - afterRouting);
  const totalInputTokens = reqs * inTok;
  const totalOutputTokens = reqs * outTok;
  const cachedInput = totalInputTokens * cacheShare;
  const uncachedInput = totalInputTokens - cachedInput;
  const cacheDiscountAmount =
    (cachedInput / 1_000_000) *
    recommendedModel.inputPer1M *
    Math.max(0, 1 - recommendedModel.cacheReadMultiplier);
  const afterCaching = Math.max(0, afterRouting - cacheDiscountAmount);
  const cachingSavings = Math.max(0, afterRouting - afterCaching);
  const batchFactor = Math.max(0, 1 - recommendedModel.batchMultiplier);
  const batchSavingsRaw =
    batchShare *
    ((uncachedInput / 1_000_000) * recommendedModel.inputPer1M +
      (totalOutputTokens / 1_000_000) * recommendedModel.outputPer1M) *
    batchFactor;
  const afterBatching = Math.max(0, afterCaching - batchSavingsRaw);
  const batchingSavings = Math.max(0, afterCaching - afterBatching);
  const finalWithCommitted = afterBatching * (1 - COMMITTED_DISCOUNT);
  const committedSavings = Math.max(0, afterBatching - finalWithCommitted);
  const monthlySavings = Math.max(0, baselineMonthly - finalWithCommitted);
  const topThreeOptions = ranked.slice(0, 3).map((m) => ({
    model: m,
    estimatedMonthly: rawLineCost(m, cleanLine) * (1 - COMMITTED_DISCOUNT),
    tradeOff:
      m.id === currentModel.id
        ? "Current model (no switching risk)"
        : m.tier === "small"
        ? "Lowest cost; verify edge-case accuracy"
        : "Balanced quality and price",
  }));
  const reason =
    recommendedModel.id === currentModel.id
      ? `Already on a cost-fit model for ${cleanLine.taskType}; savings come from caching, batching, and capacity.`
      : `Switching to ${recommendedModel.label} meets ${cleanLine.qualityRequirement} at lower token rates.`;
  return {
    lineId: cleanLine.id,
    label: cleanLine.label,
    currentModel,
    recommendedModel,
    baselineMonthly,
    afterDowngrade,
    afterRouting,
    afterCaching,
    afterBatching,
    finalWithCommitted,
    monthlySavings,
    leverSavings: {
      downgrade: downgradeSavings,
      routing: routingSavings,
      caching: cachingSavings,
      batching: batchingSavings,
      committedCapacity: committedSavings,
    },
    topThreeOptions,
    reason,
  };
}
export function calculatePortfolio(lines: WorkloadLine[]): PortfolioResult {
  const breakdowns = lines.map(calculateLine);
  const currentMonthlySpend = breakdowns.reduce((s, b) => s + b.baselineMonthly, 0);
  const optimizedMonthlySpend = breakdowns.reduce((s, b) => s + b.finalWithCommitted, 0);
  const monthlySavings = Math.max(0, currentMonthlySpend - optimizedMonthlySpend);
  let bandMessage: PortfolioResult["bandMessage"] = "standard";
  if (monthlySavings > 1000) bandMessage = "meterline_cta";
  else if (monthlySavings < 50) bandMessage = "already_efficient";
  return {
    lines: breakdowns,
    currentMonthlySpend,
    optimizedMonthlySpend,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    leverOrder: [
      "1. Model downgrade (quality-gated)",
      "2. Routing (30% easy traffic to small tier)",
      "3. Prompt caching (on recommended model)",
      "4. Batch pricing (on remaining eligible traffic)",
      "5. Committed capacity (20% off list price)",
    ],
    bandMessage,
  };
}