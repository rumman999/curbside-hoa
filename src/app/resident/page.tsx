"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Case, COMMUNITY, cureState, fmtDate, ruleById, unpaid, usd } from "@/lib/data";
import { CaseRow, Empty, H1, Loading } from "@/components/bits";
import { Label } from "@/components/ui/label";

function nextAction(c: Case) {
  if (c.status === "Fined") return unpaid(c) > 0 ? `Pay ${usd(unpaid(c))} and correct the condition by ${fmtDate(c.cureDate!)}.` : `Correct the condition by ${fmtDate(c.cureDate!)} for re-inspection.`;
  if (c.status === "Proof submitted") return "Your proof is waiting for re-inspection. No action needed.";
  if (c.status === "Appealed") return "Your appeal is under review by the manager.";
  return cureState(c) === "overdue" ? `Overdue since ${fmtDate(c.cureDate!)}. Upload proof now to avoid a fine.` : `Correct by ${fmtDate(c.cureDate!)}, then upload proof, or file an appeal.`;
}

export default function Resident() {
  const { properties, cases, ready, role, setRole } = useStore();
  const [pid, setPid] = useState("p-1");
  useEffect(() => { if (ready && role !== "Resident") setRole("Resident"); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready) return <Loading />;
  const p = properties.find((x) => x.id === pid) ?? properties[0];
  const mine = p ? cases.filter((c) => c.propertyId === p.id && c.status !== "Pending review") : [];
  const current = mine.find((c) => ["Notice sent", "Proof submitted", "Appealed", "Fined"].includes(c.status));
  const rest = mine.filter((c) => c !== current);
  return (
    <div className="space-y-6">
      <H1>My notices</H1>
      <div><Label htmlFor="me">Demo: I am the owner of</Label>
        <select id="me" value={p?.id ?? ""} onChange={(e) => setPid(e.target.value)} className="mt-1 h-10 w-full max-w-md rounded-[4px] border border-[#8A9A8E] bg-white px-2">
          {properties.map((x) => <option key={x.id} value={x.id}>{x.number} {x.street} — {x.owner}</option>)}
        </select>
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start">
        {current && p ? (
          <section aria-label="Current notice" className="hanger w-full px-6 pb-6 pt-24" data-testid="current-notice">
            <span className="hanger-cut" aria-hidden />
            <div className="border-y-4 border-[#17231D] py-2 text-center">
              <div className="font-cond text-sm font-semibold uppercase tracking-[0.2em]">{COMMUNITY.name}</div>
              <div className="font-cond text-3xl font-bold uppercase">Notice of violation</div>
            </div>
            <div className="my-4 flex items-center justify-between gap-4">
              <span className="font-cond text-6xl font-bold leading-none">{p.number}</span>
              <div className="text-right"><div className="text-xs uppercase">Correct by</div><div className="font-cond text-3xl font-bold text-[#B3261E]">{current.cureDate ? fmtDate(current.cureDate) : "—"}</div></div>
            </div>
            <p className="font-semibold">{ruleById(current.ruleId).section}: {ruleById(current.ruleId).title}</p>
            <p className="mt-2 text-sm">&ldquo;{current.note}&rdquo;</p>
            <div className="mt-4 border-t-2 border-dashed border-[#17231D] pt-3">
              <div className="text-xs font-semibold uppercase">Next step</div>
              <p className="font-semibold" data-testid="next-action">{nextAction(current)}</p>
              <Link href={`/cases/${current.id}`} className="mt-3 inline-flex h-11 items-center rounded-[4px] bg-[#1F5C3F] px-5 font-semibold text-white hover:bg-[#184a32]">Open notice &amp; respond</Link>
            </div>
          </section>
        ) : <Empty>No open notice for this property.</Empty>}
        <div className="min-w-0">
          <h2 className="font-cond text-xl font-semibold uppercase">Notice history</h2>
          {rest.length ? rest.map((c) => <CaseRow key={c.id} c={c} p={p} />) : <p className="text-sm text-[#45554B]">No other notices. Cases awaiting manager review are not shown to residents.</p>}
        </div>
      </div>
    </div>
  );
}
