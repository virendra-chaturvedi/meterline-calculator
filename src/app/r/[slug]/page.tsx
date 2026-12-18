import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicReportBySlug } from "@/lib/db";
type ReportPageProps = {
  params: Promise<{ slug: string }>;
};
function fmtUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value < 10 ? 2 : 0,
  }).format(value);
}
export async function generateMetadata({
  params,
}: ReportPageProps): Promise<Metadata> {
  const { slug } = await params;
  const report = await getPublicReportBySlug(slug);
  if (!report) {
    return {
      title: "Report not found | Meterline",
      description: "This shared LLM cost report could not be found.",
    };
  }
  const res = (report.result_json ?? {}) as Record<string, unknown>;
  const baseline =
    Number(res.baselineMonthly ?? res.totalBaselineMonthly ?? 0) || 0;
  const optimized =
    Number(res.optimizedMonthly ?? res.totalOptimizedMonthly ?? 0) || 0;
  const savings =
    Number(
      res.monthlySavings ??
        res.totalMonthlySavings ??
        Math.max(0, baseline - optimized)
    ) || 0;
  const title = `Save ~${fmtUsd(savings)}/mo on LLM spend | Meterline`;
  const description = `Baseline ${fmtUsd(baseline)}/mo -> Optimized ${fmtUsd(optimized)}/mo. Privacy-stripped public report.`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
export default async function SharedReportPage({ params }: ReportPageProps) {
  const { slug } = await params;
  const report = await getPublicReportBySlug(slug);
  if (!report) {
    notFound();
  }
  const workload = Array.isArray(report.workload_json)
    ? (report.workload_json as Array<Record<string, unknown>>)
    : [];
  const res = (report.result_json ?? {}) as Record<string, unknown>;
  const baseline =
    Number(res.baselineMonthly ?? res.totalBaselineMonthly ?? 0) || 0;
  const optimized =
    Number(res.optimizedMonthly ?? res.totalOptimizedMonthly ?? 0) || 0;
  const savings =
    Number(
      res.monthlySavings ??
        res.totalMonthlySavings ??
        Math.max(0, baseline - optimized)
    ) || 0;
  const createdLabel = report.created_at
    ? new Date(String(report.created_at)).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-emerald-400">
              Shared Meterline Report
            </p>
            <h1 className="text-2xl font-bold mt-1">LLM Cost Optimization Report</h1>
            {createdLabel && (
              <p className="text-xs text-slate-400 mt-1">
                Generated on {createdLabel} · Email &amp; company info omitted for privacy
              </p>
            )}
          </div>

          <Link
            href="/"
            className="rounded-lg bg-slate-800 hover:bg-slate-700 px-3.5 py-2 text-xs font-medium"
          >
            Calculate your own
          </Link>
        </div>
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
            <p className="text-xs text-slate-400">Baseline monthly spend</p>
            <p className="text-2xl font-bold mt-1">{fmtUsd(baseline)}</p>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
            <p className="text-xs text-slate-400">Optimized monthly spend</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {fmtUsd(optimized)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
            <p className="text-xs text-slate-400">Estimated monthly savings</p>
            <p className="text-2xl font-bold text-emerald-300 mt-1">
              {fmtUsd(savings)}
            </p>
          </div>
        </section>
        <section className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-3">
          <h2 className="text-base font-semibold">Workload snapshot</h2>
          {workload.length === 0 ? (
            <p className="text-xs text-slate-400">No workload lines attached.</p>
          ) : (
            <div className="space-y-2">
              {workload.map((line, index) => (
                <div
                  key={String(line.id ?? index)}
                  className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="font-medium text-slate-200">
                    {String(line.label ?? `Workload ${index + 1}`)}
                  </span>
                  <span className="text-slate-400">
                    Model: {String(line.modelId ?? "n/a")} ·{" "}
                    {Number(line.requestsPerMonth ?? 0).toLocaleString()} req/mo
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}