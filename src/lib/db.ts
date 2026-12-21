import crypto from "crypto";
export type SaveReportInput = {
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendBand?: string;
  workload: unknown;
  result: unknown;
};
function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return { url: url.replace(/\/$/, ""), serviceKey };
}
export async function saveReport(input: SaveReportInput) {
  const cfg = getSupabaseConfig();
  const publicSlug = crypto.randomBytes(6).toString("base64url");
  if (!cfg) {
    return { ok: false as const, reason: "missing_db_env", publicSlug };
  }
  const res = await fetch(`${cfg.url}/rest/v1/reports`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      public_slug: publicSlug,
      email: input.email.trim().toLowerCase(),
      company_name: input.companyName?.trim() || null,
      role: input.role?.trim() || null,
      monthly_spend_band: input.monthlySpendBand?.trim() || null,
      workload_json: input.workload,
      result_json: input.result,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    return { ok: false as const, reason: `db_error:${text}`, publicSlug };
  }
  const rows = await res.json();
  const record = Array.isArray(rows) ? rows[0] : null;
  return {
    ok: true as const,
    id: record?.id as string | undefined,
    publicSlug: (record?.public_slug as string) || publicSlug,
  };
}
  export async function getPublicReportBySlug(slug: string) {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return {
      public_slug: slug,
      workload_json: [],
      result_json: {},
      created_at: new Date().toISOString(),
    };
  }
  const params = new URLSearchParams({
    public_slug: `eq.${slug}`,
    select: "public_slug,workload_json,result_json,created_at",
  });
  const res = await fetch(`${cfg.url}/rest/v1/reports?${params.toString()}`, {
    headers: {
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
    },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const rows = await res.json();
  return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
}