"use client";
import { useEffect, useMemo, useState } from "react";
import {
  MODELS,
  PROVIDER_LABELS,
  QualityRequirement,
  TaskType,
} from "@/lib/pricing";
import { WorkloadLine, calculatePortfolio } from "@/lib/calculator";
const STORAGE_KEY = "meterline_workloads_v1";
const DEFAULT_LINES: WorkloadLine[] = [
  {
    id: "line-1",
    label: "Support Chat Bot",
    modelId: "gpt-flagship",
    requestsPerMonth: 40000,
    avgInputTokens: 1200,
    avgOutputTokens: 300,
    taskType: "chat",
    qualityRequirement: "good_enough",
    cachedPrefixShare: 0.4,
    batchableShare: 0.1,
  },
];
const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat / Assistant",
  classification_extraction: "Classification / Extraction",
  summarisation: "Summarisation",
  code_generation: "Code Generation",
  rag_qa: "RAG / Q&A",
  agentic_multi_step: "Agentic / Multi-step",
};
const QUALITY_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest_that_works: "Cheapest that works",
};
function fmtUSD(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n < 10 ? 2 : 0,
  }).format(n);
}
export default function Home() {
  const [lines, setLines] = useState<WorkloadLine[]>(() => {
    if (typeof window === "undefined") return DEFAULT_LINES;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {}
    return DEFAULT_LINES;
  });
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines]);
  const result = useMemo(() => calculatePortfolio(lines), [lines]);
  const leverTotals = useMemo(() => {
    return result.lines.reduce(
      (acc, l) => ({
        downgrade: acc.downgrade + l.leverSavings.downgrade,
        routing: acc.routing + l.leverSavings.routing,
        caching: acc.caching + l.leverSavings.caching,
        batching: acc.batching + l.leverSavings.batching,
        committed: acc.committed + l.leverSavings.committedCapacity,
      }),
      { downgrade: 0, routing: 0, caching: 0, batching: 0, committed: 0 }
    );
  }, [result]);
  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }
  function addLine() {
    const newLine: WorkloadLine = {
      id: `line-${Date.now()}`,
      label: `Workload ${lines.length + 1}`,
      modelId: "claude-mid",
      requestsPerMonth: 10000,
      avgInputTokens: 800,
      avgOutputTokens: 200,
      taskType: "classification_extraction",
      qualityRequirement: "cheapest_that_works",
      cachedPrefixShare: 0.2,
      batchableShare: 0.5,
    };
    setLines((prev) => [...prev, newLine]);
  }
  function removeLine(id: string) {
    if (lines.length === 1) return;
    setLines((prev) => prev.filter((l) => l.id !== id));
  }
  const maxLever = Math.max(
    1,
    leverTotals.downgrade,
    leverTotals.routing,
    leverTotals.caching,
    leverTotals.batching,
    leverTotals.committed
  );
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="space-y-2">
          <p className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Meterline · LLM Cost Optimizer
          </p>
          <h1 className="text-3xl md:text-4xl font-bold">
            Find out what you&apos;re overpaying on LLM APIs
          </h1>
          <p className="text-slate-400 text-sm">
            Add your workload lines below. Changes save automatically in your browser.
          </p>
        </header>
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-5">
            <p className="text-xs text-slate-400">Current monthly spend</p>
            <p className="text-2xl font-bold mt-1">{fmtUSD(result.currentMonthlySpend)}</p>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-5">
            <p className="text-xs text-slate-400">Optimised monthly spend</p>
            <p className="text-2xl font-bold mt-1 text-emerald-400">
              {fmtUSD(result.optimizedMonthlySpend)}
            </p>
          </div>
          <div className="rounded-xl bg-emerald-950/40 border border-emerald-700/50 p-5">
            <p className="text-xs text-emerald-300">Annual savings</p>
            <p className="text-2xl font-bold mt-1 text-emerald-300">
              {fmtUSD(result.annualSavings)}
            </p>
            <p className="text-xs text-emerald-400/80 mt-1">
              {fmtUSD(result.monthlySavings)} / month
            </p>
          </div>
        </section>
        {result.bandMessage === "meterline_cta" && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-amber-200">
              You could save over <strong>$1,000/month</strong>. Meterline&apos;s routing gateway and committed capacity (20% off list) help capture this automatically.
            </p>
            <span className="text-xs font-semibold bg-amber-400 text-slate-950 px-3 py-1.5 rounded-lg whitespace-nowrap">
              Talk to Meterline
            </span>
          </div>
        )}
        {result.bandMessage === "already_efficient" && (
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300">
            Your setup is already lean (under <strong>$50/month</strong> in potential savings). We won&apos;t invent fake savings—check back when provider prices drop.
          </div>
        )}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Workload lines ({lines.length})</h2>
            <button
              onClick={addLine}
              className="text-sm bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg transition"
            >
              + Add workload line
            </button>
          </div>
          {lines.map((line) => (
            <div
              key={line.id}
              className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <input
                  type="text"
                  value={line.label}
                  onChange={(e) => updateLine(line.id, { label: e.target.value })}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-medium w-full max-w-xs"
                />
                {lines.length > 1 && (
                  <button
                    onClick={() => removeLine(line.id)}
                    className="text-xs text-rose-400 hover:text-rose-300"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <label className="space-y-1">
                  <span className="text-xs text-slate-400">Model</span>
                  <select
                    value={line.modelId}
                    onChange={(e) => updateLine(line.id, { modelId: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5"
                  >
                    {MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {PROVIDER_LABELS[m.provider]} — {m.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-slate-400">Requests / month</span>
                  <input
                    type="number"
                    min={0}
                    value={line.requestsPerMonth}
                    onChange={(e) =>
                      updateLine(line.id, { requestsPerMonth: Number(e.target.value) })
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-slate-400">Avg input tokens</span>
                  <input
                    type="number"
                    min={0}
                    value={line.avgInputTokens}
                    onChange={(e) =>
                      updateLine(line.id, { avgInputTokens: Number(e.target.value) })
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-slate-400">Avg output tokens</span>
                  <input
                    type="number"
                    min={0}
                    value={line.avgOutputTokens}
                    onChange={(e) =>
                      updateLine(line.id, { avgOutputTokens: Number(e.target.value) })
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-slate-400">Task type</span>
                  <select
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(line.id, { taskType: e.target.value as TaskType })
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5"
                  >
                    {Object.entries(TASK_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-slate-400">Quality requirement</span>
                  <select
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(line.id, {
                        qualityRequirement: e.target.value as QualityRequirement,
                      })
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5"
                  >
                    {Object.entries(QUALITY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-slate-400">
                    Cached prefix ({Math.round(line.cachedPrefixShare * 100)}%)
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={line.cachedPrefixShare}
                    onChange={(e) =>
                      updateLine(line.id, { cachedPrefixShare: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-500 mt-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-slate-400">
                    Batchable 24h ({Math.round(line.batchableShare * 100)}%)
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={line.batchableShare}
                    onChange={(e) =>
                      updateLine(line.id, { batchableShare: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-500 mt-2"
                  />
                </label>
              </div>
            </div>
          ))}
        </section>
        <section className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-3">
          <h2 className="text-lg font-semibold">Savings by lever (monthly)</h2>
          <p className="text-xs text-slate-400">
            Applied sequentially so savings are never double-counted: {result.leverOrder.join(" → ")}
          </p>
          <div className="space-y-2.5 pt-2">
            {[
              { label: "Model downgrade", val: leverTotals.downgrade },
              { label: "Routing (30% easy traffic)", val: leverTotals.routing },
              { label: "Prompt caching", val: leverTotals.caching },
              { label: "Batch pricing", val: leverTotals.batching },
              { label: "Committed capacity (20%)", val: leverTotals.committed },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">{item.label}</span>
                  <span className="font-semibold text-emerald-400">{fmtUSD(item.val)}</span>
                </div>
                <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${Math.max(0, (item.val / maxLever) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Per-line breakdown</h2>
          {result.lines.map((b) => (
            <div
              key={b.lineId}
              className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold">{b.label}</h3>
                  <p className="text-xs text-slate-400">
                    {b.currentModel.label} ({fmtUSD(b.baselineMonthly)}) →{" "}
                    <span className="text-emerald-400 font-medium">
                      {b.recommendedModel.label} ({fmtUSD(b.finalWithCommitted)})
                    </span>
                  </p>
                </div>
                <p className="text-sm font-bold text-emerald-400">
                  Save {fmtUSD(b.monthlySavings)}/mo
                </p>
              </div>
              <p className="text-xs text-slate-300">{b.reason}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {b.topThreeOptions.map((opt) => (
                  <div
                    key={opt.model.id}
                    className="rounded-lg bg-slate-800/70 border border-slate-700/60 p-3 text-xs space-y-1"
                  >
                    <p className="font-semibold text-slate-100">{opt.model.label}</p>
                    <p className="text-emerald-400">{fmtUSD(opt.estimatedMonthly)}/mo (est.)</p>
                    <p className="text-slate-400">{opt.tradeOff}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}