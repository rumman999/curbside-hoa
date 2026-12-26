"use client";
import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { compressImage, useStore } from "@/lib/store";
import { addDays, Case, COMMUNITY, draftNotice, fmtDate, fmtDateTime, ruleById, RULES, Severity, uid, unpaid, usd } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CureTag, Empty, Loading, Plaque, StatusTag } from "@/components/bits";
import { Illustration } from "@/components/illustration";

const sel = "mt-1 h-10 w-full rounded-[4px] border border-[#8A9A8E] bg-white px-2";

export default function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { cases, properties, ready, role, saveCase, deleteCase, log } = useStore();
  const router = useRouter();
  const c = cases.find((x) => x.id === id);
  const [err, setErr] = useState<string>();
  const [editing, setEditing] = useState(false);
  const [ruleId, setRuleId] = useState("");
  const [severity, setSeverity] = useState<Severity>("Low");
  const [cure, setCure] = useState("");
  const [text, setText] = useState("");
  const [proofNote, setProofNote] = useState("");
  const [proofPhoto, setProofPhoto] = useState<string>();
  const [appeal, setAppeal] = useState("");
  const [method, setMethod] = useState("");
  if (!ready) return <Loading />;
  if (!c) return <Empty>Case {id} was not found. It may have been deleted. <Link className="underline text-[#1F5C3F]" href="/cases">Back to cases</Link></Empty>;
  const p = properties.find((x) => x.id === c.propertyId);
  if (!p) return <Empty>This case&apos;s property no longer exists.</Empty>;
  const rule = ruleById(c.ruleId);
  const staff = role !== "Resident";
  const save = (next: Case) => { setErr(undefined); saveCase(next); };
  const priorFines = cases.filter((x) => x.propertyId === c.propertyId && x.ruleId === c.ruleId).reduce((n, x) => n + x.fines.length, 0);
  const nextFine = rule.fines[Math.min(priorFines, rule.fines.length - 1)];
  const defaultCure = addDays(new Date().toISOString(), rule.cureDays).slice(0, 10);

  function approve() {
    const cureIso = new Date((cure || defaultCure) + "T17:00:00").toISOString();
    if (new Date(cureIso).getTime() < Date.now()) return setErr("Cure date must be in the future.");
    const draft = { ...c!, cureDate: cureIso };
    const notice = text.trim() || draftNotice(draft, p!);
    let n: Case = { ...draft, status: "Notice sent", noticeText: notice };
    n = log(n, role, `Suggestion approved as ${rule.section} (${c!.severity}).`);
    n = log(n, "System", `Notice issued to ${p!.owner}. Cure by ${fmtDate(cureIso)}.`);
    save(n);
  }
  function saveEdit() {
    if (!ruleId) return setErr("Choose a rule.");
    const r2 = ruleById(ruleId);
    save(log({ ...c!, ruleId, severity }, role, `Case edited: ${r2.section} ${r2.title}, severity ${severity}.`));
    setEditing(false);
  }
  function reinspect(pass: boolean) {
    if (pass) return save(log({ ...c!, status: "Closed" }, role, "Re-inspection passed. Case closed."));
    let n: Case = log(c!, role, "Re-inspection failed.");
    const ord = ["1st", "2nd", "3rd+"][Math.min(priorFines, 2)];
    n = { ...n, status: "Fined", fines: [...n.fines, { id: uid("f"), amount: nextFine, issuedAt: new Date().toISOString() }], cureDate: addDays(new Date().toISOString(), rule.cureDays) };
    save(log(n, "System", `Fine of ${usd(nextFine)} assessed per schedule (${ord} offense). New cure date ${fmtDate(n.cureDate!)}.`));
  }
  function pay(fid: string) {
    if (method.trim().length < 2) return setErr("Enter how it was paid (e.g. Check #1234).");
    const f = c!.fines.find((x) => x.id === fid)!;
    save(log({ ...c!, fines: c!.fines.map((x) => (x.id === fid ? { ...x, paidAt: new Date().toISOString(), method: method.trim() } : x)) }, role, `Payment of ${usd(f.amount)} recorded (${method.trim()}).`));
    setMethod("");
  }
  function submitProof() {
    if (!proofPhoto && proofNote.trim().length < 5) return setErr("Add a photo or describe the fix.");
    save(log({ ...c!, status: "Proof submitted", proofPhoto, proofNote: proofNote.trim() }, "Resident", `Proof of correction uploaded${proofPhoto ? " with photo" : ""}.`));
  }
  function submitAppeal() {
    if (appeal.trim().length < 10) return setErr("Explain your appeal in at least 10 characters.");
    save(log({ ...c!, status: "Appealed", appealText: appeal.trim() }, "Resident", "Appeal filed."));
  }

  const open = ["Notice sent", "Proof submitted", "Appealed", "Fined"].includes(c.status);
  return (
    <div className="space-y-8">
      <Link href={staff ? "/cases" : "/resident"} className="text-sm underline">← {staff ? "All cases" : "My notices"}</Link>
      <section className="flex flex-wrap items-end gap-6">
        <Plaque number={p.number} size="xl" />
        <div className="space-y-1">
          <div className="text-lg font-semibold">{p.street} · {p.owner}</div>
          <h1 className="font-cond text-3xl font-bold uppercase">{rule.title}</h1>
          <div className="flex flex-wrap gap-2"><StatusTag status={c.status} /><CureTag c={c} /><span className="rounded-[4px] border border-[#8A9A8E] px-2 py-0.5 text-xs">{c.severity} severity</span><span className="text-xs text-[#45554B]">{c.id.toUpperCase()} · {rule.section}</span></div>
        </div>
      </section>
      {err && <p role="alert" className="font-semibold text-[#B3261E]">{err}</p>}

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="rounded-[4px] bg-[#E9EFE7] p-5 space-y-3">
            <h2 className="font-cond text-xl font-semibold uppercase">Inspection evidence</h2>
            {c.photo ? <img src={c.photo} alt="Inspection photo" className="max-h-96 w-full rounded-[4px] border border-[#C9D3C6] bg-white object-contain" /> : c.sample ? (
              <figure data-testid="sample-illustration">
                <Illustration ruleId={c.sample} number={p.number} className="w-full rounded-[4px] border border-[#C9D3C6]" />
                <figcaption className="mt-1 text-xs font-semibold uppercase tracking-wide">Sample illustration</figcaption>
              </figure>
            ) : <p className="text-sm text-[#45554B]">No photo on file.</p>}
            <p>&ldquo;{c.note}&rdquo;</p>
            <div className="border-t border-[#C9D3C6] pt-3 text-sm">
              <span className="rounded-[4px] border border-[#17231D] bg-white px-2 py-0.5 text-xs font-bold uppercase">{c.source}</span>
              <span className="ml-2 font-semibold">{c.confidence}% confidence</span>
              <p className="mt-2">{c.reason}</p>
            </div>
          </section>

          {c.status === "Pending review" && staff && (
            <section className="rounded-[4px] border-2 border-[#1F5C3F] p-5 space-y-4" data-testid="review">
              <h2 className="font-cond text-2xl font-semibold uppercase">Review suggestion</h2>
              {editing ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><Label htmlFor="er">Rule</Label><select id="er" className={sel} value={ruleId} onChange={(e) => setRuleId(e.target.value)}>{RULES.map((r) => <option key={r.id} value={r.id}>{r.section} — {r.title}</option>)}</select></div>
                  <div><Label htmlFor="es">Severity</Label><select id="es" className={sel} value={severity} onChange={(e) => setSeverity(e.target.value as Severity)}>{["Low", "Medium", "High"].map((s) => <option key={s}>{s}</option>)}</select></div>
                  <div className="flex gap-2"><Button onClick={saveEdit}>Save changes</Button><Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button></div>
                </div>
              ) : (
                <Button variant="outline" onClick={() => { setRuleId(c.ruleId); setSeverity(c.severity); setEditing(true); }}>Edit rule or severity</Button>
              )}
              <div><Label htmlFor="cure">Cure date</Label><Input id="cure" type="date" className="mt-1 w-48 rounded-[4px]" defaultValue={defaultCure} onChange={(e) => setCure(e.target.value)} /><p className="text-xs text-[#45554B]">Default from {rule.section}: {rule.cureDays} days.</p></div>
              <div><Label htmlFor="letter">Notice letter (leave blank to use the drafted letter)</Label><Textarea id="letter" rows={4} className="mt-1 rounded-[4px]" value={text} onChange={(e) => setText(e.target.value)} placeholder="Optional custom wording" /></div>
              <div className="flex flex-wrap gap-2">
                <Button size="lg" className="h-11 px-5" onClick={approve}>Approve &amp; send notice</Button>
                <Button size="lg" variant="outline" className="h-11" onClick={() => save(log({ ...c, status: "Dismissed" }, role, "Suggestion rejected; case dismissed."))}>Dismiss</Button>
              </div>
            </section>
          )}

          {c.noticeText && (
            <section aria-label="Notice letter" className="hanger mx-auto max-w-md px-6 pb-6 pt-24" data-testid="notice">
              <span className="hanger-cut" aria-hidden />
              <div className="border-y-4 border-[#17231D] py-2 text-center">
                <div className="font-cond text-sm font-semibold uppercase tracking-[0.2em]">{COMMUNITY.name}</div>
                <div className="font-cond text-4xl font-bold uppercase">Notice of violation</div>
              </div>
              <div className="my-4 flex items-center justify-between">
                <span className="font-cond text-6xl font-bold leading-none">{p.number}</span>
                <div className="text-right"><div className="text-xs uppercase">Correct by</div><div className="font-cond text-3xl font-bold text-[#B3261E]">{c.cureDate ? fmtDate(c.cureDate) : "—"}</div></div>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{c.noticeText}</pre>
              <div className="mt-4 border-t-2 border-dashed border-[#17231D] pt-2 text-xs">Fine schedule {rule.section}: {rule.fines.map(usd).join(" / ")} · {COMMUNITY.city}</div>
            </section>
          )}

          {(c.proofNote || c.proofPhoto || c.appealText) && (
            <section className="rounded-[4px] bg-[#E9EFE7] p-5 space-y-2">
              <h2 className="font-cond text-xl font-semibold uppercase">Resident response</h2>
              {c.proofPhoto && <img src={c.proofPhoto} alt="Proof of correction" className="max-h-60 rounded-[4px]" />}
              {c.proofNote && <p><b>Proof:</b> {c.proofNote}</p>}
              {c.appealText && <p><b>Appeal:</b> {c.appealText}</p>}
            </section>
          )}
        </div>

        <aside className="space-y-6">
          {open && role === "Resident" && c.status !== "Fined" && (
            <section className="rounded-[4px] border-2 border-[#1F5C3F] p-4 space-y-3" data-testid="resident-actions">
              <h2 className="font-cond text-xl font-semibold uppercase">Respond to notice</h2>
              <Label htmlFor="pp">Proof photo</Label>
              <input id="pp" type="file" accept="image/*" className="block w-full text-sm" onChange={async (e) => { const f = e.target.files?.[0]; if (f) try { setProofPhoto(await compressImage(f)); } catch (x) { setErr((x as Error).message); } }} />
              <Label htmlFor="pn">What did you fix?</Label>
              <Textarea id="pn" rows={2} value={proofNote} onChange={(e) => setProofNote(e.target.value)} className="rounded-[4px]" />
              <Button onClick={submitProof}>Upload proof</Button>
              <div className="border-t border-[#C9D3C6] pt-3 space-y-2">
                <Label htmlFor="ap">Appeal this notice</Label>
                <Textarea id="ap" rows={2} value={appeal} onChange={(e) => setAppeal(e.target.value)} className="rounded-[4px]" />
                <Button variant="outline" onClick={submitAppeal}>File appeal</Button>
              </div>
            </section>
          )}
          {open && staff && (
            <section className="rounded-[4px] border-2 border-[#1F5C3F] p-4 space-y-3" data-testid="reinspect">
              <h2 className="font-cond text-xl font-semibold uppercase">Re-inspection</h2>
              <p className="text-sm">Fail assesses {usd(nextFine)} per {rule.section} schedule.</p>
              <div className="flex flex-wrap gap-2"><Button onClick={() => reinspect(true)}>Passed — close case</Button><Button className="bg-[#B3261E] text-white hover:bg-[#8F1E18]" onClick={() => reinspect(false)}>Failed — assess fine</Button></div>
              {c.status === "Appealed" && role === "Manager" && (
                <div className="flex flex-wrap gap-2 border-t border-[#C9D3C6] pt-3">
                  <Button variant="outline" onClick={() => save(log({ ...c, status: "Notice sent" }, role, "Appeal denied. Notice stands."))}>Deny appeal</Button>
                  <Button variant="outline" onClick={() => save(log({ ...c, status: "Dismissed" }, role, "Appeal granted. Case dismissed."))}>Grant appeal</Button>
                </div>
              )}
            </section>
          )}
          {c.fines.length > 0 && (
            <section className="rounded-[4px] bg-[#E9EFE7] p-4 space-y-2" data-testid="fines">
              <h2 className="font-cond text-xl font-semibold uppercase">Fines · {usd(unpaid(c))} unpaid</h2>
              {c.fines.map((f) => (
                <div key={f.id} className="border-t border-[#C9D3C6] pt-2 text-sm">
                  <div className="flex justify-between"><span>{fmtDate(f.issuedAt)}</span><b className="tabular-nums">{usd(f.amount)}</b></div>
                  {f.paidAt ? <div>Paid {fmtDate(f.paidAt)} · {f.method}</div> : role === "Manager" ? (
                    <div className="mt-1 flex gap-2"><Input aria-label="Payment method" placeholder="Check #1234" value={method} onChange={(e) => setMethod(e.target.value)} className="h-9 rounded-[4px] bg-white" /><Button onClick={() => pay(f.id)}>Record payment</Button></div>
                  ) : <div className="text-[#B3261E] font-semibold">Unpaid</div>}
                </div>
              ))}
            </section>
          )}
          <section>
            <h2 className="font-cond text-xl font-semibold uppercase">Audit timeline</h2>
            <ol className="mt-2 border-l-2 border-[#17231D] pl-4 text-sm" data-testid="timeline">
              {c.timeline.map((t, i) => (
                <li key={i} className="mb-3"><div className="text-xs text-[#45554B]">{fmtDateTime(t.at)} · {t.actor}</div><div>{t.action}</div></li>
              ))}
            </ol>
          </section>
          {role === "Manager" && (
            <Button className="bg-[#B3261E] text-white hover:bg-[#8F1E18]" onClick={() => { if (confirm("Delete this case permanently?")) { deleteCase(c.id); router.push("/cases"); } }}>Delete case</Button>
          )}
        </aside>
      </div>
    </div>
  );
}
