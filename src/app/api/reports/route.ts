import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/abuse";
import { saveReport } from "@/lib/db";
import { sendReportEmail } from "@/lib/email";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`leads:${ip}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many report requests from this IP. Try again later." },
      { status: 429 }
    );
  }
  try {
    const body = await req.json();
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const companyName =
      typeof body?.companyName === "string" ? body.companyName.slice(0, 120) : "";
    const role = typeof body?.role === "string" ? body.role.slice(0, 80) : "";
    const monthlySpendBand =
      typeof body?.monthlySpendBand === "string"
        ? body.monthlySpendBand.slice(0, 40)
        : "";
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    }
    if (!body?.workload || !body?.result) {
      return NextResponse.json(
        { error: "Workload and calculation results are required." },
        { status: 400 }
      );
    }
    const saved = await saveReport({
      email,
      companyName,
      role,
      monthlySpendBand,
      workload: body.workload,
      result: body.result,
    });
    const origin =
      process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
    const reportUrl = `${origin}/r/${saved.publicSlug}`;
    const monthlySavingsUsd = Number(body?.result?.monthlySavings) || 0;
    const emailResult = await sendReportEmail({
      to: email,
      reportUrl,
      monthlySavingsUsd,
    });
    return NextResponse.json({
      ok: true,
      slug: saved.publicSlug,
      reportUrl,
      dbSaved: saved.ok,
      emailSent: emailResult.sent,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not save report right now." },
      { status: 500 }
    );
  }
}