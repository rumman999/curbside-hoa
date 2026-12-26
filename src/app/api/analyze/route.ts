import { NextResponse } from "next/server";
import { RULES } from "@/lib/data";
import { AI_BACKUP_MODEL, AI_MODEL } from "@/lib/ai";

const TIMEOUT_MS = 20_000;
const MAX_PER_VISITOR = 5; // per server instance per hour, best effort
const hits = new Map<string, { n: number; t: number }>();

type Fail = { ok: false; reason: string };
const fail = (reason: string) => NextResponse.json({ ok: false, reason } satisfies Fail);

export async function POST(req: Request) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return fail("unavailable");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "anon";
  const now = Date.now();
  const h = hits.get(ip);
  if (h && now - h.t < 3600_000 && h.n >= MAX_PER_VISITOR) return fail("limit");
  hits.set(ip, h && now - h.t < 3600_000 ? { n: h.n + 1, t: h.t } : { n: 1, t: now });

  let body: { note?: string; photo?: string; address?: string };
  try { body = await req.json(); } catch { return fail("bad request"); }
  const note = String(body.note ?? "").slice(0, 1000);
  const photo = typeof body.photo === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(body.photo) && body.photo.length < 1_500_000 ? body.photo : undefined;
  if (note.trim().length < 8) return fail("bad request");

  const rules = RULES.map((r) => `${r.id} | ${r.section} | ${r.title} | default severity ${r.severity}`).join("\n");
  const prompt = `You inspect homes for an HOA. Property: ${String(body.address ?? "").slice(0, 100)}.
Inspector note: "${note}"
${photo ? "A photo is attached." : "No photo was provided."}
Community rules (id | section | title | default severity):
${rules}
Decide which single rule is violated, using the photo first and the note second. If the photo and note show no clear violation of these rules, set "ruleId" to null and say so in "reason".
Reply with only JSON: {"ruleId": string|null, "severity": "Low"|"Medium"|"High", "confidence": integer 0-100, "reason": "one or two short sentences naming what is visible", "notice": "at most 60 words for the owner: the condition and what to fix"}`;

  const content: unknown[] = [{ type: "text", text: prompt }];
  if (photo) content.push({ type: "image_url", image_url: { url: photo } });

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal: ctrl.signal,
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Title": "Curbside HOA" },
      body: JSON.stringify({
        models: [AI_MODEL, AI_BACKUP_MODEL],
        messages: [{ role: "user", content }],
        max_tokens: 500,
        temperature: 0.2,
        response_format: { type: "json_object" },
      }),
    });
    if (res.status === 402) return fail("spending limit");
    if (!res.ok) return fail(`service error ${res.status}`);
    const data = await res.json();
    const text: string = data.choices?.[0]?.message?.content ?? "";
    const raw = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const ruleId = raw.ruleId === null ? null : String(raw.ruleId);
    if (ruleId !== null && !RULES.some((r) => r.id === ruleId)) return fail("unknown rule");
    const severity = ["Low", "Medium", "High"].includes(raw.severity) ? raw.severity : null;
    const confidence = Number(raw.confidence);
    if (!severity || !Number.isFinite(confidence) || typeof raw.reason !== "string" || !raw.reason.trim()) return fail("bad json");
    return NextResponse.json({
      ok: true,
      ruleId,
      severity,
      confidence: Math.max(0, Math.min(100, Math.round(confidence))),
      reason: raw.reason.trim().slice(0, 400),
      notice: typeof raw.notice === "string" ? wholeSentences(raw.notice.trim().slice(0, 600)) : "",
      model: String(data.model ?? AI_MODEL),
    });
  } catch (e) {
    return fail((e as Error).name === "AbortError" ? "timeout" : "error");
  } finally {
    clearTimeout(timer);
  }
}

// Drop a trailing partial sentence so a cut-off draft never reaches a notice.
function wholeSentences(t: string) {
  const end = Math.max(t.lastIndexOf(". "), t.lastIndexOf(".\n"), t.endsWith(".") ? t.length - 1 : -1);
  return end > 0 ? t.slice(0, end + 1) : t;
}
