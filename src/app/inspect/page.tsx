"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { compressImage, useStore } from "@/lib/store";
import { Case, ruleEngine, RULES, Severity, Suggestion, uid } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { H1, Loading, Plaque } from "@/components/bits";

function Inspect() {
  const { properties, ready, saveCase, role } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [pid, setPid] = useState(params.get("property") ?? "");
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState<string>();
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [sug, setSug] = useState<Suggestion>();
  const [ruleId, setRuleId] = useState("");
  const [severity, setSeverity] = useState<Severity>("Low");
  const [aiOn, setAiOn] = useState(false);
  useEffect(() => { fetch("/api/analyze").then((r) => r.json()).then((d) => setAiOn(d.ai)).catch(() => {}); }, []);
  if (!ready) return <Loading />;
  if (role === "Resident") return <p>Switch to Inspector or Manager to log inspections.</p>;
  const prop = properties.find((p) => p.id === pid);

  async function analyze() {
    setErr(undefined);
    if (!prop) return setErr("Choose a property first.");
    if (note.trim().length < 8) return setErr("Describe what you observed (at least 8 characters).");
    setBusy(true);
    let s: Suggestion = ruleEngine(note);
    if (aiOn) {
      try {
        const r = await fetch("/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ note, photo, address: `${prop.number} ${prop.street}` }) });
        const d = await r.json();
        if (d.ai && d.ruleId) s = { ruleId: d.ruleId, severity: d.severity, confidence: d.confidence, reason: d.reason, source: "AI analysis (Claude)", matched: [] };
        else if (d.error) setErr(`${d.error}. Showing rule-based suggestion instead.`);
      } catch { setErr("AI unavailable. Showing rule-based suggestion instead."); }
    }
    setSug(s);
    setRuleId(s.ruleId ?? "");
    setSeverity(s.severity);
    setBusy(false);
  }

  function submit() {
    if (!prop || !sug) return;
    if (!ruleId) return setErr("Choose the community rule this violates.");
    const edited = ruleId !== sug.ruleId || severity !== sug.severity;
    const now = new Date().toISOString();
    const c: Case = {
      id: uid("c"), propertyId: prop.id, ruleId, status: "Pending review", severity, confidence: sug.confidence,
      reason: sug.reason, source: sug.source, note: note.trim(), photo, createdAt: now, fines: [],
      timeline: [{ at: now, actor: role, action: `Inspection logged${photo ? " with photo" : ""}. ${sug.source}: ${RULES.find((r) => r.id === sug.ruleId)?.title ?? "no match"} (${sug.confidence}% confidence).${edited ? " Inspector edited rule/severity before submitting." : ""}` }],
    };
    saveCase(c);
    router.push(`/cases/${c.id}`);
  }

  return (
    <div className="max-w-3xl space-y-6">
      <H1>New inspection</H1>
      <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
        <div className="min-w-40">{prop ? <Plaque number={prop.number} size="xl" /> : <div className="font-cond grid h-28 w-40 place-items-center rounded-[4px] border-2 border-dashed border-[#8A9A8E] text-[#45554B]">No property</div>}</div>
        <div className="space-y-4">
          <div>
            <Label htmlFor="prop">Property</Label>
            <select id="prop" value={pid} onChange={(e) => { setPid(e.target.value); setSug(undefined); }} className="mt-1 h-10 w-full rounded-[4px] border border-[#8A9A8E] bg-white px-2">
              <option value="">Select a property…</option>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.number} {p.street} — {p.owner}</option>)}
            </select>
          </div>
          <div>
            <Label htmlFor="photo">Photo evidence (optional, compressed to 800px)</Label>
            <input id="photo" type="file" accept="image/*" capture="environment" className="mt-1 block w-full text-sm file:mr-3 file:rounded-[4px] file:border-0 file:bg-[#E9EFE7] file:px-3 file:py-2 file:font-semibold"
              onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { setPhoto(await compressImage(f)); } catch (x) { setErr((x as Error).message); } }} />
            {photo && <img src={photo} alt="Inspection photo preview" className="mt-2 max-h-56 rounded-[4px] border border-[#C9D3C6]" />}
          </div>
          <div>
            <Label htmlFor="note">Inspector note</Label>
            <Textarea id="note" rows={3} value={note} onChange={(e) => { setNote(e.target.value); setSug(undefined); }} placeholder="e.g. Boat on trailer parked in driveway" className="mt-1 rounded-[4px]" />
          </div>
          {err && <p role="alert" className="text-sm font-semibold text-[#B3261E]">{err}</p>}
          <Button size="lg" className="h-11 px-5" onClick={analyze} disabled={busy}>{busy ? "Analyzing…" : "Suggest violation"}</Button>
          {!aiOn && <p className="text-xs text-[#45554B]">AI photo analysis is off (no ANTHROPIC_API_KEY on the server). Suggestions come from the keyword rules engine.</p>}
        </div>
      </div>

      {sug && (
        <section className="rounded-[4px] bg-[#E9EFE7] p-5 space-y-4" data-testid="suggestion">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-[4px] border border-[#17231D] bg-white px-2 py-0.5 text-xs font-bold uppercase">{sug.source}</span>
            <span className="font-cond text-2xl font-bold">{sug.confidence}% confidence</span>
          </div>
          <p className="text-sm">{sug.reason}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="rule">Violation (edit if needed)</Label>
              <select id="rule" value={ruleId} onChange={(e) => setRuleId(e.target.value)} className="mt-1 h-10 w-full rounded-[4px] border border-[#8A9A8E] bg-white px-2">
                <option value="">Choose a rule…</option>
                {RULES.map((r) => <option key={r.id} value={r.id}>{r.section} — {r.title}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="sev">Severity</Label>
              <select id="sev" value={severity} onChange={(e) => setSeverity(e.target.value as Severity)} className="mt-1 h-10 w-full rounded-[4px] border border-[#8A9A8E] bg-white px-2">
                {["Low", "Medium", "High"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <Button size="lg" className="h-11 px-5" onClick={submit}>Create case for review</Button>
        </section>
      )}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<Loading />}><Inspect /></Suspense>;
}
