"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { CaseRow, Empty, H1, Loading } from "@/components/bits";
import { Label } from "@/components/ui/label";

export default function Resident() {
  const { properties, cases, ready } = useStore();
  const [pid, setPid] = useState("p-1");
  if (!ready) return <Loading />;
  const p = properties.find((x) => x.id === pid) ?? properties[0];
  const mine = p ? cases.filter((c) => c.propertyId === p.id && c.status !== "Pending review") : [];
  return (
    <div className="max-w-3xl space-y-4">
      <H1>My notices</H1>
      <div><Label htmlFor="me">Demo: I am the owner of</Label>
        <select id="me" value={p?.id ?? ""} onChange={(e) => setPid(e.target.value)} className="mt-1 h-10 w-full max-w-md rounded-[4px] border border-[#8A9A8E] bg-white px-2">
          {properties.map((x) => <option key={x.id} value={x.id}>{x.number} {x.street} — {x.owner}</option>)}
        </select>
      </div>
      {mine.length ? mine.map((c) => <CaseRow key={c.id} c={c} p={p} />) : <Empty>No notices for this property. Cases awaiting manager review are not shown to residents.</Empty>}
    </div>
  );
}
