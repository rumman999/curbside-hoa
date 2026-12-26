"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { compressImage, useStore } from "@/lib/store";
import { Case, ruleEngine, RULES, Severity, Suggestion, uid } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CaseRow, H1, Loading, Plaque } from "@/components/bits";

function Inspect() {
  const { properties, cases, ready, saveCase, role } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [pid, setPid] = useState(params.get("property") ?? "");
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState<string>();
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [fallback, setFallback] = useState<string>();
  const [sug, setSug] = useState<Suggestion>();
  const [ruleId, setRuleId] = useState("");
  const [severity, setSeverity] = useState<Severity>("Low");
  if (!ready) return <Loading />;
  if (role === "Resident") return <p>Switch to Inspector or Manager to log inspections.</p>;
  const prop = properties.find((p) => p.id === pid);
  const past = prop ? cases.filter((c) => c.propertyId === prop.id) : [];

  async function analyze() {
    setErr(undefined);
    setFallback(undefined);
    if (!prop) return setErr("Choose a property first.");
    if (note.trim().length < 8) return setErr("Describe what you observed (at least 8 characters).");
    setBusy(true);
    let s: Suggestion = ruleEngine(note);
    let used = 0;
    try { used = Number(sessionStorage.getItem("curbside-ai-calls") ?? 0); } catch {}
    if (used < 5) {
      try { sessionStorage.setItem("curbside-ai-calls", String(used + 1)); } catch {}
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 22000);
        const r = await fetch("/api/analyze", { method: "POST", signal: ctrl.signal, headers: { "content-type": "application/json" }, body: JSON.stringify({ note, photo, address: `${prop.number} ${prop.street}` }) });
        clearTimeout(t);
        const d = await r.json();
        if (d.ok) {
          s = {
            ruleId: d.ruleId, severity: d.severity, confidence: d.confidence, source: "AI suggestion", matched: [], aiDraft: d.notice || undefined,
            reason: d.ruleId ? d.reason : `No clear violation found. ${d.reason}`,
          };
        } else setFallback("AI was unavailable, so this is a rule-based suggestion.");
      } catch { setFallback("AI did not respond in time, so this is a rule-based suggestion."); }
    } else setFallback("AI suggestion limit reached for this visit, so this is a rule-based suggestion.");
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
      reason: sug.reason, source: sug.source, aiDraft: sug.aiDraft, note: note.trim(), photo, createdAt: now, fines: [],
      timeline: [{ at: now, actor: role, action: `Inspection logged${photo ? " with photo" : ""}. ${sug.source}: ${RULES.find((r) => r.id === sug.ruleId)?.title ?? "no match"} (${sug.confidence}% confidence).${edited ? " Inspector edited rule/severity before submitting." : ""}` }],
    };
    saveCase(c);
    router.push(`/cases/${c.id}`);
  }

  return (
    <div className="space-y-6">
      <H1>New inspection</H1>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 space-y-4">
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
                      </div>
          <div>
            <Label htmlFor="note">Inspector note</Label>
            <Textarea id="note" rows={3} value={note} onChange={(e) => { setNote(e.target.value); setSug(undefined); }} placeholder="e.g. Boat on trailer parked in driveway" className="mt-1 rounded-[4px]" />
          </div>
          {err && <p role="alert" className="text-sm font-semibold text-[#B3261E]">{err}</p>}
          <Button size="lg" className="h-11 px-5" onClick={analyze} disabled={busy}>{busy ? "Analyzing…" : "Suggest violation"}</Button>
        </div>
        <aside className="min-w-0 space-y-4" aria-label="Live preview" data-testid="preview">
          {prop ? (
            <div className="flex flex-wrap items-end gap-4">
              <Plaque number={prop.number} size="xl" />
              <div><div className="font-semibold">{prop.street}</div><div className="text-sm text-[#45554B]">{prop.owner}</div></div>
            </div>
          ) : <div className="font-cond grid h-32 place-items-center rounded-[4px] border-2 border-dashed border-[#8A9A8E] text-xl uppercase text-[#45554B]">Choose a property to preview</div>}
          {photo ? <img src={photo} alt="Inspection photo preview" className="max-h-72 w-full rounded-[4px] border border-[#C9D3C6] object-contain" /> : prop && <p className="rounded-[4px] border border-dashed border-[#8A9A8E] p-3 text-sm text-[#45554B]">No photo added yet.</p>}
          {prop && (
            <div>
              <h2 className="font-cond text-xl font-semibold uppercase">Past cases at {prop.number}</h2>
              {past.length ? past.map((c) => <CaseRow key={c.id} c={c} p={prop} />) : <p className="text-sm text-[#45554B]">No previous cases on record.</p>}
            </div>
          )}
      {sug && (
        <section className="rounded-[4px] bg-[#E9EFE7] p-5 space-y-4" data-testid="suggestion">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-[4px] border border-[#17231D] bg-white px-2 py-0.5 text-xs font-bold uppercase">{sug.source}</span>
            <span className="font-cond text-2xl font-bold">{sug.confidence}% confidence</span>
          </div>
          <p className="text-sm">{sug.reason}</p>
          {fallback && <p className="text-sm font-semibold">{fallback}</p>}
          {sug.aiDraft && <p className="border-l-4 border-[#1F5C3F] bg-white p-3 text-sm"><b>Draft notice paragraph:</b> {sug.aiDraft}</p>}
          <p className="text-xs text-[#45554B]">A person must approve this suggestion before any notice is sent.</p>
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
        </aside>
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<Loading />}><Inspect /></Suspense>;
}
