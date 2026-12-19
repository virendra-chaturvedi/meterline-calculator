import { describe, expect, it } from "vitest";
type LineInput = {
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  inputRatePer1M: number;
  outputRatePer1M: number;
  cachedPrefixShare: number;
  cacheReadMultiplier: number; 
  batchableShare: number; 
  batchDiscount: number; 
  downgradeMultiplier: number; 
  committedDiscount: number; 
};
function calculateLine(line: LineInput) {
  const baseCost =
    (line.monthlyRequests * line.avgInputTokens * line.inputRatePer1M) / 1_000_000 +
    (line.monthlyRequests * line.avgOutputTokens * line.outputRatePer1M) / 1_000_000;
  const downgradedCost = baseCost * line.downgradeMultiplier;
  const isReplaced = line.downgradeMultiplier < 1;
  const effectiveCacheShare = isReplaced ? 0 : line.cachedPrefixShare;
  const cacheSavings =
    baseCost * effectiveCacheShare * (1 - line.cacheReadMultiplier);
  const afterCacheOrDowngrade = isReplaced
    ? downgradedCost
    : Math.max(0, downgradedCost - cacheSavings);
  const batchSavings = afterCacheOrDowngrade * line.batchableShare * line.batchDiscount;
  const afterBatch = Math.max(0, afterCacheOrDowngrade - batchSavings);
  const committedSavings = afterBatch * line.committedDiscount;
  const finalCost = Math.max(0, afterBatch - committedSavings);
  return { baseCost, cacheSavings, batchSavings, committedSavings, finalCost };
}
function validateIntakePayload(payload: unknown): { ok: boolean; inferredFields: string[] } {
  if (!payload || typeof payload !== "object") return { ok: false, inferredFields: [] };
  const obj = payload as Record<string, unknown>;
  if (!Array.isArray(obj.lines) || obj.lines.length === 0) return { ok: false, inferredFields: [] };
  for (const l of obj.lines) {
    if (!l || typeof l !== "object") return { ok: false, inferredFields: [] };
    const item = l as Record<string, unknown>;
    if (typeof item.model !== "string" || item.model.trim() === "") return { ok: false, inferredFields: [] };
    if (typeof item.monthlyRequests !== "number" || item.monthlyRequests <= 0) return { ok: false, inferredFields: [] };
  }
  const inferred = Array.isArray(obj.inferredFields)
    ? obj.inferredFields.filter((x): x is string => typeof x === "string")
    : [];
  return { ok: true, inferredFields: inferred };
}
describe("Meterline cost engine & intake validation", () => {
  it("1. calculates baseline monthly cost deterministically", () => {
    const res = calculateLine({
      monthlyRequests: 100_000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      inputRatePer1M: 2,
      outputRatePer1M: 8,
      cachedPrefixShare: 0,
      cacheReadMultiplier: 0.25,
      batchableShare: 0,
      batchDiscount: 0.5,
      downgradeMultiplier: 1,
      committedDiscount: 0,
    });
    expect(res.baseCost).toBeCloseTo(600, 5);
  });
  it("2. applies prompt caching on repeated prefix", () => {
    const res = calculateLine({
      monthlyRequests: 100_000,
      avgInputTokens: 1000,
      avgOutputTokens: 0,
      inputRatePer1M: 10,
      outputRatePer1M: 0,
      cachedPrefixShare: 0.5,
      cacheReadMultiplier: 0.2,
      batchableShare: 0,
      batchDiscount: 0.5,
      downgradeMultiplier: 1,
      committedDiscount: 0,
    });
    expect(res.cacheSavings).toBeCloseTo(400, 5);
  });
  it("3. does not double-count caching when model is downgraded", () => {
    const res = calculateLine({
      monthlyRequests: 100_000,
      avgInputTokens: 1000,
      avgOutputTokens: 0,
      inputRatePer1M: 10,
      outputRatePer1M: 0,
      cachedPrefixShare: 0.8,
      cacheReadMultiplier: 0.2,
      batchableShare: 0,
      batchDiscount: 0.5,
      downgradeMultiplier: 0.4,
      committedDiscount: 0,
    });
    expect(res.cacheSavings).toBe(0);
    expect(res.finalCost).toBeCloseTo(400, 5);
  });
  it("4. applies batch discount on eligible traffic", () => {
    const res = calculateLine({
      monthlyRequests: 100_000,
      avgInputTokens: 1000,
      avgOutputTokens: 0,
      inputRatePer1M: 10,
      outputRatePer1M: 0,
      cachedPrefixShare: 0,
      cacheReadMultiplier: 0.25,
      batchableShare: 0.5,
      batchDiscount: 0.5,
      downgradeMultiplier: 1,
      committedDiscount: 0,
    });
    expect(res.batchSavings).toBeCloseTo(250, 5);
  });
  it("5. applies 20% committed capacity discount after levers", () => {
    const res = calculateLine({
      monthlyRequests: 100_000,
      avgInputTokens: 1000,
      avgOutputTokens: 0,
      inputRatePer1M: 10,
      outputRatePer1M: 0,
      cachedPrefixShare: 0,
      cacheReadMultiplier: 0.25,
      batchableShare: 0,
      batchDiscount: 0.5,
      downgradeMultiplier: 1,
      committedDiscount: 0.2,
    });
    expect(res.finalCost).toBeCloseTo(800, 5);
  });
  it("6. keeps final cost non-negative for extreme discounts", () => {
    const res = calculateLine({
      monthlyRequests: 1000,
      avgInputTokens: 100,
      avgOutputTokens: 100,
      inputRatePer1M: 1,
      outputRatePer1M: 1,
      cachedPrefixShare: 1,
      cacheReadMultiplier: 0,
      batchableShare: 1,
      batchDiscount: 1,
      downgradeMultiplier: 0.5,
      committedDiscount: 0.5,
    });
    expect(res.finalCost).toBeGreaterThanOrEqual(0);
  });
  it("7. validates valid LLM intake JSON", () => {
    const check = validateIntakePayload({
      inferredFields: ["avgOutputTokens"],
      lines: [{ model: "gpt-4o-mini", monthlyRequests: 40000 }],
    });
    expect(check.ok).toBe(true);
    expect(check.inferredFields).toContain("avgOutputTokens");
  });
  it("8. rejects malformed LLM intake JSON", () => {
    expect(validateIntakePayload({ lines: [] }).ok).toBe(false);
    expect(validateIntakePayload("not json").ok).toBe(false);
  });
});