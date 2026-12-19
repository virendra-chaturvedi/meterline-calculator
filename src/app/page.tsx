"use client";
import { useMemo, useState } from "react";
import {
  MODELS,
  type ModelSpec,
  type QualityRequirement,
  type TaskType,
} from "@/lib/pricing";
import {
  calculatePortfolio,
  type WorkloadLine,
} from "@/lib/calculator";
type DraftLine = WorkloadLine & {
  inferredFields?: string[];
};
const DEFAULT_LINES: WorkloadLine[] = [
  {
    id: "line-1",
    label: "Customer support chat",
    modelId: MODELS[0]?.id ?? "gpt-4o",
    requestsPerMonth: 100000,
    avgInputTokens: 800,
    avgOutputTokens: 250,
    taskType: "chat",
    qualityRequirement: "good_enough",
    cachedPrefixShare: 0.4,
    batchableShare: 0.1,
  },
];
const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat / Q&A",
  classification_extraction: "Classification / Extraction",
  summarisation: "Summarisation",
  code_generation: "Code Generation",
  rag_qa: "RAG Q&A",
  agentic_multi_step: "Agentic / Multi-step",
};
const QUALITY_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: "Must stay frontier",
  good_enough: "Good enough (balanced)",
  cheapest_that_works: "Cheapest that works",
};
function fmtUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value < 10 ? 2 : 0,
  }).format(value);
}
function getModelDisplayName(model: ModelSpec) {
  const record = model as unknown as Record<string, unknown>;
  if (typeof record.label === "string") return record.label;
  if (typeof record.name === "string") return record.name;
  return model.id;
}
export default function HomePage() {
  const [lines, setLines] = useState<WorkloadLine[]>(DEFAULT_LINES);
  const [intakeText, setIntakeText] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [intakeError, setIntakeError] = useState<string | null>(null);
  const [draftLines, setDraftLines] = useState<DraftLine[]>([]);
  const [leadEmail, setLeadEmail] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [leadRole, setLeadRole] = useState("");
  const [leadSpendBand, setLeadSpendBand] = useState("$1k–$10k");
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedReportUrl, setSavedReportUrl] = useState<string | null>(null);
  const [saveStatusNote, setSaveStatusNote] = useState<string | null>(null);
  const result = useMemo(() => calculatePortfolio(lines), [lines]);
  const resultRecord = result as unknown as Record<string, number>;
  const baselineMonthly =
    resultRecord.currentMonthlySpend ??
    resultRecord.baselineMonthly ??
    resultRecord.totalBaselineMonthly ??
    0;
  const optimizedMonthly =
    resultRecord.optimizedMonthlySpend ??
    resultRecord.optimizedMonthly ??
    resultRecord.totalOptimizedMonthly ??
    0;
  const monthlySavings =
    resultRecord.monthlySavings ??
    resultRecord.totalMonthlySavings ??
    Math.max(0, baselineMonthly - optimizedMonthly);
  function addLine() {
    const newId = `line-${Date.now()}`;
    setLines((prev) => [
      ...prev,
      {
        id: newId,
        label: `Workload ${prev.length + 1}`,
        modelId: MODELS[0]?.id ?? "gpt-4o",
        requestsPerMonth: 25000,
        avgInputTokens: 600,
        avgOutputTokens: 200,
        taskType: "chat",
        qualityRequirement: "good_enough",
        cachedPrefixShare: 0,
        batchableShare: 0,
      },
    ]);
  }
  function updateLine<K extends keyof WorkloadLine>(
    id: string,
    field: K,
    value: WorkloadLine[K]
  ) {
    setLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, [field]: value } : line))
    );
  }
  function removeLine(id: string) {
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));
  }
  async function handleParseWithAI(e: React.FormEvent) {
    e.preventDefault();
    if (!intakeText.trim()) {
      setIntakeError("Please describe your LLM workload in plain English.");
      return;
    }
    setIntakeLoading(true);
    setIntakeError(null);
    setDraftLines([]);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: intakeText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIntakeError(
          data?.error ||
            "AI intake is unavailable right now. You can edit the lines manually below."
        );
        return;
      }
      if (!Array.isArray(data?.lines) || data.lines.length === 0) {
        setIntakeError("Could not detect any workload lines. Please add more detail.");
        return;
      }
      const normalized: DraftLine[] = data.lines.map(
        (item: DraftLine, index: number) => ({
          ...item,
          id: item.id || `draft-${Date.now()}-${index}`,
        })
      );
      setDraftLines(normalized);
    } catch {
      setIntakeError("Network error while calling AI intake. Use manual form below.");
    } finally {
      setIntakeLoading(false);
    }
  }
  function updateDraftLine<K extends keyof DraftLine>(
    id: string,
    field: K,
    value: DraftLine[K]
  ) {
    setDraftLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, [field]: value } : line))
    );
  }
  function handleApplyDraft() {
    if (draftLines.length === 0) return;
    const cleaned: WorkloadLine[] = draftLines.map((item, idx) => ({
      id: `line-${Date.now()}-${idx}`,
      label: item.label,
      modelId: item.modelId,
      requestsPerMonth: item.requestsPerMonth,
      avgInputTokens: item.avgInputTokens,
      avgOutputTokens: item.avgOutputTokens,
      taskType: item.taskType,
      qualityRequirement: item.qualityRequirement,
      cachedPrefixShare: item.cachedPrefixShare,
      batchableShare: item.batchableShare,
    }));
    setLines(cleaned);
    setDraftLines([]);
  }
  async function handleSaveReport(e: React.FormEvent) {
    e.preventDefault();
    setSaveLoading(true);
    setSaveError(null);
    setSavedReportUrl(null);
    setSaveStatusNote(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: leadEmail,
          companyName: leadCompany,
          role: leadRole,
          monthlySpendBand: leadSpendBand,
          workload: lines,
          result: {
            ...result,
            monthlySavings,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setSaveError(data?.error || "Could not save report right now.");
        return;
      }
      setSavedReportUrl(data.reportUrl);
      if (data.dbSaved && data.emailSent) {
        setSaveStatusNote("Report saved and emailed to you!");
      } else if (data.dbSaved && !data.emailSent) {
        setSaveStatusNote("Report saved! (Email skipped: Resend key not set yet.)");
      } else {
        setSaveStatusNote(
          "Link generated! (DB/Email skipped until Supabase & Resend keys are added in .env.local.)"
        );
      }
    } catch {
      setSaveError("Network error while saving report.");
    } finally {
      setSaveLoading(false);
    }
  }
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Meterline LLM Cost Calculator
          </h1>
          <p className="text-sm text-slate-400">
            Estimate monthly LLM spend and see deterministic savings from prompt caching,
            batching, and right-sized model routing.
          </p>
        </header>
        <section className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Quick start: Plain-English AI Intake</h2>
            <p className="text-xs text-slate-400">
              Describe your workloads in one paragraph. AI only drafts the fields — all cost
              math stays deterministic.
            </p>
          </div>
          <form onSubmit={handleParseWithAI} className="space-y-3">
            <textarea
              rows={3}
              maxLength={1500}
              value={intakeText}
              onChange={(e) => setIntakeText(e.target.value)}
              placeholder='Example: "We run 120k support chats/month on GPT flagship with ~900 input and 250 output tokens, and 30k nightly ticket summaries that can be batched."'
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">{intakeText.length}/1500</span>
              <button
                type="submit"
                disabled={intakeLoading}
                className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {intakeLoading ? "Parsing..." : "Parse with AI"}
              </button>
            </div>
          </form>
          {intakeError && (
            <p className="rounded-lg border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-200">
              {intakeError}
            </p>
          )}
          {draftLines.length > 0 && (
            <div className="rounded-lg border border-indigo-500/40 bg-slate-950 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-indigo-300">
                  Review AI Draft ({draftLines.length} line{draftLines.length > 1 ? "s" : ""})
                </h3>
                <button
                  type="button"
                  onClick={handleApplyDraft}
                  className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white"
                >
                  Apply to Calculator
                </button>
              </div>
              <div className="space-y-3">
                {draftLines.map((line) => (
                  <div
                    key={line.id}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-lg border border-slate-800 p-3 text-xs"
                  >
                    <label className="space-y-1">
                      <span className="text-slate-400">Label</span>
                      <input
                        value={line.label}
                        onChange={(e) => updateDraftLine(line.id, "label", e.target.value)}
                        className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-400">Requests / mo</span>
                      <input
                        type="number"
                        min={0}
                        value={line.requestsPerMonth}
                        onChange={(e) =>
                          updateDraftLine(
                            line.id,
                            "requestsPerMonth",
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-400">Model</span>
                      <select
                        value={line.modelId}
                        onChange={(e) =>
                          updateDraftLine(line.id, "modelId", e.target.value)
                        }
                        className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1"
                      >
                        {MODELS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {getModelDisplayName(m)}
                          </option>
                        ))}
                      </select>
                    </label>
                    {line.inferredFields && line.inferredFields.length > 0 && (
                      <p className="sm:col-span-3 text-[11px] text-amber-300">
                        Estimated fields: {line.inferredFields.join(", ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
            <p className="text-xs text-slate-400">Current monthly spend</p>
            <p className="text-2xl font-bold mt-1">{fmtUsd(baselineMonthly)}</p>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
            <p className="text-xs text-slate-400">Optimized monthly spend</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {fmtUsd(optimizedMonthly)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
            <p className="text-xs text-slate-400">Estimated monthly savings</p>
            <p className="text-2xl font-bold text-emerald-300 mt-1">
              {fmtUsd(monthlySavings)}
            </p>
          </div>
        </section>
        <section className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Workload lines</h2>
            <button
              type="button"
              onClick={addLine}
              className="rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-medium"
            >
              + Add line
            </button>
          </div>
          <div className="space-y-4">
            {lines.map((line) => (
              <div
                key={line.id}
                className="rounded-lg border border-slate-800 bg-slate-950 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={line.label}
                    onChange={(e) => updateLine(line.id, "label", e.target.value)}
                    className="w-full max-w-sm rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-medium"
                  />
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="text-slate-400">Model</span>
                    <select
                      value={line.modelId}
                      onChange={(e) =>
                        updateLine(line.id, "modelId", e.target.value)
                      }
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-2"
                    >
                      {MODELS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {getModelDisplayName(m)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-400">Task type</span>
                    <select
                      value={line.taskType}
                      onChange={(e) =>
                        updateLine(line.id, "taskType", e.target.value as TaskType)
                      }
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-2"
                    >
                      {(Object.keys(TASK_LABELS) as TaskType[]).map((key) => (
                        <option key={key} value={key}>
                          {TASK_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-400">Quality requirement</span>
                    <select
                      value={line.qualityRequirement}
                      onChange={(e) =>
                        updateLine(
                          line.id,
                          "qualityRequirement",
                          e.target.value as QualityRequirement
                        )
                      }
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-2"
                    >
                      {(Object.keys(QUALITY_LABELS) as QualityRequirement[]).map((key) => (
                        <option key={key} value={key}>
                          {QUALITY_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-400">Requests / month</span>
                    <input
                      type="number"
                      min={0}
                      value={line.requestsPerMonth}
                      onChange={(e) =>
                        updateLine(
                          line.id,
                          "requestsPerMonth",
                          Math.max(0, Number(e.target.value))
                        )
                      }
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-2"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-400">Avg input tokens</span>
                    <input
                      type="number"
                      min={0}
                      value={line.avgInputTokens}
                      onChange={(e) =>
                        updateLine(
                          line.id,
                          "avgInputTokens",
                          Math.max(0, Number(e.target.value))
                        )
                      }
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-2"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-400">Avg output tokens</span>
                    <input
                      type="number"
                      min={0}
                      value={line.avgOutputTokens}
                      onChange={(e) =>
                        updateLine(
                          line.id,
                          "avgOutputTokens",
                          Math.max(0, Number(e.target.value))
                        )
                      }
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-2"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-400">
                      Cached prefix share ({Math.round(line.cachedPrefixShare * 100)}%)
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={line.cachedPrefixShare}
                      onChange={(e) =>
                        updateLine(line.id, "cachedPrefixShare", Number(e.target.value))
                      }
                      className="w-full"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-400">
                      Batchable share ({Math.round(line.batchableShare * 100)}%)
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={line.batchableShare}
                      onChange={(e) =>
                        updateLine(line.id, "batchableShare", Number(e.target.value))
                      }
                      className="w-full"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Save &amp; share this report</h2>
            <p className="text-xs text-slate-400">
              Get a shareable link. Your email and company name stay private and are never
              shown on the public link.
            </p>
          </div>
          <form onSubmit={handleSaveReport} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <label className="space-y-1">
                <span className="text-xs text-slate-400">Work email *</span>
                <input
                  type="email"
                  required
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-slate-400">Monthly LLM spend band</span>
                <select
                  value={leadSpendBand}
                  onChange={(e) => setLeadSpendBand(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
                >
                  <option value="Under $1k">Under $1k</option>
                  <option value="$1k–$10k">$1k–$10k</option>
                  <option value="$10k–$50k">$10k–$50k</option>
                  <option value="$50k+">$50k+</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs text-slate-400">Company name (optional)</span>
                <input
                  type="text"
                  value={leadCompany}
                  onChange={(e) => setLeadCompany(e.target.value)}
                  placeholder="Acme Inc."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-slate-400">Role (optional)</span>
                <input
                  type="text"
                  value={leadRole}
                  onChange={(e) => setLeadRole(e.target.value)}
                  placeholder="Engineering Lead / Founder"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={saveLoading}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {saveLoading ? "Saving..." : "Save & Email Report"}
            </button>
          </form>
          {saveError && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
              {saveError}
            </p>
          )}
          {savedReportUrl && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs space-y-1">
              {saveStatusNote && <p className="text-emerald-200">{saveStatusNote}</p>}
              <p className="text-slate-300">
                Shareable link:{" "}
                <a
                  href={savedReportUrl}
                  className="text-emerald-400 underline break-all"
                >
                  {savedReportUrl}
                </a>
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}