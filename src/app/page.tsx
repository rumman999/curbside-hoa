"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { cureState, unpaid, usd } from "@/lib/data";
import { CaseRow, Empty, H1, Loading } from "@/components/bits";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { cases, properties, ready, role } = useStore();
  const router = useRouter();
  useEffect(() => { if (ready && role === "Resident") router.replace("/resident"); }, [ready, role, router]);
  if (!ready) return <Loading />;
  if (role === "Resident") return <Empty>Residents see their notices under <Link className="underline text-[#1F5C3F]" href="/resident">My notices</Link>.</Empty>;
  const prop = (id: string) => properties.find((p) => p.id === id);
  const overdue = cases.filter((c) => cureState(c) === "overdue" && c.status !== "Fined");
  const overdueFined = cases.filter((c) => cureState(c) === "overdue" && c.status === "Fined");
  const dueSoon = cases.filter((c) => cureState(c) === "due");
  const pending = cases.filter((c) => c.status === "Pending review");
  const counts = new Map<string, number>();
  cases.forEach((c) => counts.set(c.propertyId, (counts.get(c.propertyId) ?? 0) + 1));
  const repeat = [...counts.entries()].filter(([, n]) => n > 1);
  const unpaidCases = cases.filter((c) => unpaid(c) > 0);
  const unpaidTotal = unpaidCases.reduce((s, c) => s + unpaid(c), 0);
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <H1>Dashboard</H1>
        <Link href="/inspect"><Button size="lg" className="h-11 px-5 text-base">Log an inspection</Button></Link>
      </div>
      <section className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 rounded-[4px] border-2 border-[#B3261E] p-4 md:p-6" data-testid="overdue-panel">
          <div className="font-cond text-[120px] font-bold leading-none text-[#B3261E] tabular-nums">{overdue.length}</div>
          <h2 className="font-cond text-2xl font-semibold uppercase">Overdue notices</h2>
          <p className="text-sm text-[#45554B]">Notices past their cure date, not yet fined. <span data-testid="overdue-fined">{overdueFined.length} fined case{overdueFined.length === 1 ? " is" : "s are"} also past a cure date</span> (see <Link className="underline" href="/cases?status=Fined">fined cases</Link>).</p>
          <div className="mt-4">
            {overdue.length ? overdue.map((c) => <CaseRow key={c.id} c={c} p={prop(c.propertyId)} />) : <Empty>Nothing overdue.</Empty>}
          </div>
        </div>
        <div className="min-w-0 space-y-6">
          <div className="rounded-[4px] bg-[#E9EFE7] p-5">
            <div className="flex items-baseline justify-between"><h2 className="font-cond text-xl font-semibold uppercase">Unpaid fines</h2><span className="font-cond text-3xl font-bold tabular-nums" data-testid="unpaid-total">{usd(unpaidTotal)}</span></div>
            <ul className="mt-2 text-sm">
              {unpaidCases.length ? unpaidCases.map((c) => (
                <li key={c.id} className="flex justify-between border-t border-[#C9D3C6] py-1.5"><Link className="underline" href={`/cases/${c.id}`}>{prop(c.propertyId)?.number} {prop(c.propertyId)?.street}</Link><span className="tabular-nums">{usd(unpaid(c))}</span></li>
              )) : <li>No unpaid fines.</li>}
            </ul>
          </div>
          <div className="rounded-[4px] bg-[#E9EFE7] p-5">
            <h2 className="font-cond text-xl font-semibold uppercase">Repeat properties</h2>
            <p className="text-sm text-[#45554B]">Two or more cases on record.</p>
            <ul className="mt-2 text-sm">
              {repeat.length ? repeat.map(([pid, n]) => (
                <li key={pid} className="flex justify-between border-t border-[#C9D3C6] py-1.5"><Link className="underline" href={`/cases?q=${encodeURIComponent(prop(pid)?.number ?? "")}`}>{prop(pid)?.number} {prop(pid)?.street}</Link><span>{n} cases</span></li>
              )) : <li>No repeat properties.</li>}
            </ul>
          </div>
          <div className="rounded-[4px] border border-[#C9D3C6] p-5 text-sm">
            <p><Link className="font-semibold underline" href="/cases?status=Pending+review">{pending.length} awaiting review</Link> · <span className="font-semibold">{dueSoon.length} due within 5 days</span></p>
          </div>
        </div>
      </section>
      {dueSoon.length > 0 && (
        <section>
          <h2 className="font-cond text-2xl font-semibold uppercase">Due soon</h2>
          {dueSoon.map((c) => <CaseRow key={c.id} c={c} p={prop(c.propertyId)} />)}
        </section>
      )}
    </div>
  );
}
