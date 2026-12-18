import { NextResponse } from "next/server";
import {
  canSpendEstimatedUsd,
  checkRateLimit,
  getClientIp,
  recordEstimatedSpendUsd,
} from "@/lib/abuse";
const MAX_PROMPT_LENGTH = 1500;
const ESTIMATED_CALL_USD = 0.002;
const SYSTEM_PROMPT = `
You are an LLM workload parser for the Meterline Cost Calculator.
Your ONLY job is to convert plain-English descriptions of LLM usage into structured JSON workload lines.
Do NOT calculate prices, savings, or costs.
Return strictly valid JSON with this shape:
{
  "lines": [
    {
      "label": "Short workload name",
      "modelId": "gpt-4o",
      "requestsPerMonth": 100000,
      "avgInputTokens": 800,
      "avgOutputTokens": 250,
      "taskType": "chat",
      "qualityRequirement": "good_enough",
      "cachedPrefixShare": 0.2,
      "batchableShare": 0.1,
      "inferredFields": ["avgInputTokens", "avgOutputTokens"]
    }
  ]
}
Allowed taskType values:
"chat", "classification_extraction", "summarisation", "code_generation", "rag_qa", "agentic_multi_step"
Allowed qualityRequirement values:
"must_stay_frontier", "good_enough", "cheapest_that_works"
If the user does not specify a number, make a reasonable default estimate and list that field name in "inferredFields".
`.trim();
export async function POST(req: Request) {
  // 1. IP-based rate limit (15 requests/hour per IP)
  const ip = getClientIp(req);
  const rl = checkRateLimit(`intake:${ip}`, 15, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many AI intake requests from this IP. Please try again later." },
      { status: 429 }
    );
  }
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    if (!prompt) {
      return NextResponse.json(
        { error: "Please describe your LLM workload in plain English." },
        { status: 400 }
      );
    }
    if (prompt.length > MAX_PROMPT_LENGTH) {
      return NextResponse.json(
        { error: `Prompt is too long (max ${MAX_PROMPT_LENGTH} characters).` },
        { status: 400 }
      );
    }
    const spendCheck = canSpendEstimatedUsd(ESTIMATED_CALL_USD);
    if (!spendCheck.allowed) {
      return NextResponse.json(
        {
          error:
            "Daily AI intake budget reached. Please use the manual calculator form below.",
        },
        { status: 429 }
      );
    }
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "OPENAI_API_KEY is not configured yet. Please fill in the manual workload form below.",
        },
        { status: 503 }
      );
    }
    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: prompt },
        ],
      }),
    });
    if (!openaiRes.ok) {
      return NextResponse.json(
        {
          error:
            "AI intake service returned an error. You can continue using the manual form below.",
        },
        { status: 502 }
      );
    }
    const data = await openaiRes.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string") {
      return NextResponse.json(
        { error: "Could not parse AI response. Please try again." },
        { status: 502 }
      );
    }
    const parsed = JSON.parse(content);
    const rawLines = Array.isArray(parsed?.lines) ? parsed.lines : [];
    recordEstimatedSpendUsd(ESTIMATED_CALL_USD);
    return NextResponse.json({ lines: rawLines });
  } catch {
    return NextResponse.json(
      { error: "Invalid request or AI parsing error. Please use the manual form below." },
      { status: 500 }
    );
  }
}