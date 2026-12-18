"use client";
import {useState} from "react";
import {MODELS, getModelById} from "../lib/pricing";
import {calculateLLMCost} from "../lib/calculator";
export default function HomePage() 
{
  const [selectedModelId, setSelectedModelId] = useState("gpt-4o-mini");
  const [requestsPerDay, setRequestsPerDay] = useState(500);
  const [avgInputTokens, setAvgInputTokens] = useState(1500);
  const [avgOutputTokens, setAvgOutputTokens] = useState(400);
  const [cachePercent, setCachePercent] = useState(20);
  const [useBatching, setUseBatching] = useState(false);
  const selectedModel = getModelById(selectedModelId) || MODELS[0];
  const result = calculateLLMCost({
    model: selectedModel,
    requestsPerDay: requestsPerDay,
    avgInputTokens: avgInputTokens,
    avgOutputTokens: avgOutputTokens,
    cachedInputRatio: cachePercent / 100,
    useBatching: useBatching,
  });
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Meterline</h1>
          <p className="text-slate-600 mt-1">Simple LLM API cost and optimization estimator for daily traffic.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <h2 className="text-lg font-semibold">Inputs</h2>
            <div>
              <label className="block text-sm font-medium mb-1">Model</label>
              <select
                value={selectedModelId}
                onChange={(e) => setSelectedModelId(e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 bg-white">
                {MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.provider})
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-500 mt-1">Best for: {selectedModel.recommendedFor}</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Requests per day</label>
              <input
                type="number"
                value={requestsPerDay}
                onChange={(e) => setRequestsPerDay(Number(e.target.value))}
                className="w-full border border-slate-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Average input tokens / request</label>
              <input
                type="number"
                value={avgInputTokens}
                onChange={(e) => setAvgInputTokens(Number(e.target.value))}
                className="w-full border border-slate-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Average output tokens / request</label>
              <input
                type="number"
                value={avgOutputTokens}
                onChange={(e) => setAvgOutputTokens(Number(e.target.value))}
                className="w-full border border-slate-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Cached input ratio: {cachePercent}%</label>
              <input
                type="range"
                min={0}
                max={100}
                value={cachePercent}
                onChange={(e) => setCachePercent(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={useBatching}
                onChange={(e) => setUseBatching(e.target.checked)}
              />
              Use Batch API (async discount)
            </label>
          </section>
          <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <h2 className="text-lg font-semibold">Estimated Cost (30 Days)</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Cost per request (baseline):</span>
                <span className="font-medium">${result.costPerRequest.toFixed(6)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Monthly baseline cost:</span>
                <span className="font-medium">${result.monthlyBaselineCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Monthly optimized cost:</span>
                <span className="font-semibold text-emerald-700">${result.monthlyOptimizedCost.toFixed(2)}</span>
              </div>
            </div>
            <div className="border-t pt-4">
              <p className="text-xs text-slate-500">Estimated monthly savings</p>
              <p className="text-2xl font-bold text-emerald-700">
                ${result.monthlySavings.toFixed(2)}{" "}
                <span className="text-sm font-normal">({result.savingsPercent.toFixed(1)}%)</span>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}