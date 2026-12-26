import { RULES, usd } from "@/lib/data";
import { H1 } from "@/components/bits";

export default function Rules() {
  return (
    <div className="space-y-4">
      <H1>Rules &amp; fine schedule</H1>
      <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm">
        <thead className="font-cond text-base uppercase"><tr className="border-b-2 border-[#17231D]"><th className="py-2">Section</th><th>Rule</th><th>Severity</th><th>Cure</th><th>1st / 2nd / 3rd+ fine</th><th>Detection keywords</th></tr></thead>
        <tbody>{RULES.map((r) => (
          <tr key={r.id} className="border-b border-[#C9D3C6]"><td className="py-2 font-semibold">{r.section}</td><td>{r.title}</td><td>{r.severity}</td><td>{r.cureDays} days</td><td className="tabular-nums">{r.fines.map(usd).join(" / ")}</td><td className="text-[#45554B]">{r.keywords.join(", ")}</td></tr>
        ))}</tbody>
      </table></div>
    </div>
  );
}
