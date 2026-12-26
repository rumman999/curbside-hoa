"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { cureState, ruleById, Status } from "@/lib/data";
import { CaseRow, Empty, H1, Loading } from "@/components/bits";
import { Input } from "@/components/ui/input";

const STATUSES: Status[] = ["Pending review", "Notice sent", "Proof submitted", "Appealed", "Fined", "Closed", "Dismissed"];

function Cases() {
  const { cases, properties, ready } = useStore();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [status, setStatus] = useState(sp.get("status") ?? "");
  const [cure, setCure] = useState("");
  if (!ready) return <Loading />;
  const prop = (id: string) => properties.find((p) => p.id === id);
  const list = cases.filter((c) => {
    const p = prop(c.propertyId);
    const hay = `${p?.number} ${p?.street} ${p?.owner} ${ruleById(c.ruleId).title} ${c.note} ${c.id}`.toLowerCase();
    return (!q || hay.includes(q.toLowerCase())) && (!status || c.status === status) && (!cure || cureState(c) === cure);
  });
  return (
    <div className="space-y-4">
      <H1>Cases</H1>
      <div className="flex flex-wrap gap-2">
        <Input aria-label="Search cases" placeholder="Search address, owner, rule…" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 max-w-sm rounded-[4px]" />
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 rounded-[4px] border border-[#8A9A8E] bg-white px-2">
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Filter by cure date" value={cure} onChange={(e) => setCure(e.target.value)} className="h-10 rounded-[4px] border border-[#8A9A8E] bg-white px-2">
          <option value="">Any cure date</option><option value="overdue">Overdue</option><option value="due">Due soon</option>
        </select>
      </div>
      <p className="text-sm text-[#45554B]" data-testid="count">{list.length} of {cases.length} cases</p>
      {list.length ? <div>{list.map((c) => <CaseRow key={c.id} c={c} p={prop(c.propertyId)} />)}</div> : <Empty>No cases match these filters.</Empty>}
    </div>
  );
}
export default function Page() { return <Suspense fallback={<Loading />}><Cases /></Suspense>; }
