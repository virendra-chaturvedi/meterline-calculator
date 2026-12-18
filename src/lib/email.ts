export async function sendReportEmail(params: {
  to: string;
  reportUrl: string;
  monthlySavingsUsd: number;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.REPORT_FROM_EMAIL || "onboarding@resend.dev";
  if (!apiKey) {
    return { sent: false as const, reason: "missing_resend_key" };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: `Your Meterline LLM Cost Report (~$${Math.round(params.monthlySavingsUsd)}/mo savings)`,
      html: `
        <p>Your LLM workload optimization report is ready.</p>
        <p><a href="${params.reportUrl}">View your saved report</a></p>
        <p>This link strips your email and company name when shared publicly.</p>
      `,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    return { sent: false as const, reason: `resend_error:${errText}` };
  }
  return { sent: true as const };
}