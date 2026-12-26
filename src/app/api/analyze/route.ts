import { NextResponse } from "next/server";
import { RULES } from "@/lib/data";

// Uses Claude only when ANTHROPIC_API_KEY is configured; otherwise the client falls back to the rule engine.
export async function GET() {
  return NextResponse.json({ ai: Boolean(process.env.ANTHROPIC_API_KEY) });
}

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ ai: false }, { status: 200 });
  const { note, photo, address } = (await req.json()) as { note: string; photo?: string; address: string };
  const rules = RULES.map((r) => `${r.id} | ${r.section} | ${r.title} | default severity ${r.severity}`).join("\n");
  const content: unknown[] = [];
  const m = photo?.match(/^data:(image\/\w+);base64,(.+)$/);
  if (m) content.push({ type: "image", source: { type: "base64", media_type: m[1], data: m[2] } });
  content.push({
    type: "text",
    text: `You are an HOA inspection assistant. Property: ${address}. Inspector note: "${note}".\nCommunity rules:\n${rules}\nReturn only JSON: {"ruleId": one id above or null, "severity": "Low"|"Medium"|"High", "confidence": 0-100 integer, "reason": one or two sentences citing what you saw in the photo and note}.`,
  });
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 400, messages: [{ role: "user", content }] }),
    });
    if (!res.ok) return NextResponse.json({ ai: false, error: `AI service returned ${res.status}` });
    const data = await res.json();
    const text: string = data.content?.[0]?.text ?? "";
    const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    return NextResponse.json({ ai: true, ...json });
  } catch {
    return NextResponse.json({ ai: false, error: "AI analysis failed" });
  }
}
