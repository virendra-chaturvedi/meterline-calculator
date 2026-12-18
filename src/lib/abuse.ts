type Bucket = { count: number; resetAt: number };
const memoryBuckets = new Map<string, Bucket>();
const dailySpendByDay = new Map<string, number>();
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const existing = memoryBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    memoryBuckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, resetAt };
  }
  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }
  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
}
export function getDailySpendCapUsd(): number {
  const raw = Number(process.env.LLM_DAILY_SPEND_CAP_USD || "5");
  return Number.isFinite(raw) && raw > 0 ? raw : 5;
}
export function canSpendEstimatedUsd(estimatedUsd: number): {
  allowed: boolean;
  spentToday: number;
  capUsd: number;
} {
  const capUsd = getDailySpendCapUsd();
  const dayKey = new Date().toISOString().slice(0, 10);
  const spentToday = dailySpendByDay.get(dayKey) || 0;
  if (spentToday + estimatedUsd > capUsd) {
    return { allowed: false, spentToday, capUsd };
  }
  return { allowed: true, spentToday, capUsd };
}
export function recordEstimatedSpendUsd(estimatedUsd: number) {
  const dayKey = new Date().toISOString().slice(0, 10);
  const current = dailySpendByDay.get(dayKey) || 0;
  dailySpendByDay.set(dayKey, Number((current + estimatedUsd).toFixed(6)));
}